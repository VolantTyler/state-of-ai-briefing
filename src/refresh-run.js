import { mkdir, writeFile } from "node:fs/promises";
import { TypeSafeClient } from "@typesafe-ai/sdk";
import {
  BASELINE, JOBS, packValues, unpackValues, panelDigest,
  historyToCSV, csvToHistory, logHistory, recordRaceEvent,
} from "./briefing-data.js";
import { appendStoreRankDay, fetchStoreRanks } from "./store-ranks.js";
import { fetchMarketQuotes } from "./market-quotes.js";
import { fetchAaLeaderboard } from "./aa-leaderboard.js";
import {
  MODEL_JOB_ORDER, SHARE_SKIPPED, VALUATIONS_FULL_RUN_SKIP,
  orderedModelJobs, resolveJobSelection, secondSourceSearchTool, shareRefreshDue, shareSkipReason,
  valuationsTimeSkipReason, webSearchTool,
} from "./refresh-policy.js";
import {
  attemptWithRetry, budgetConfigFromEnv, callWindowMs, createBudget, settleWithinBudget, shouldRetry,
} from "./refresh-budget.js";
import {
  HAIKU_MODEL, JOB_MAX_TOKENS, callWithPauseCap, createUsageLog, modelForJob,
  refreshMaxUsd, spendCapBlocks, spendCapReason,
} from "./refresh-usage.js";
import { postModelMessage } from "./model-fallback.js";
import { eventContextFor } from "./news-escalate.js";
import { LEDGER_PATH, recordSpend } from "./spend-ledger.js";
import { buildDegradedAlert, runContextFromEnv, truncateAlert } from "./grok-alert.js";
import { buildStaleAlert, nextFailStreak, stalePanelsFromMeta } from "./panel-streak.js";
import {
  commitResolutions, judgeSecondSource, passageFromReply, secondSourcePrompt, typesafeUsageRecord, verifyFlags,
} from "./flag-verify.js";
import { writeWithFreshSha } from "./refresh-lock.js";
import {
  citationsFromContent, judgeValuations, renderJevActions,
} from "../api/valuation-judgment.js";

/* ————————————————————————————————————————————————
   Data refresh.

   `runRefresh` is the job. `scripts/refresh.js` calls it from GitHub
   Actions. Nothing in the browser ever touches the Anthropic API. The
   output is the panel files plus public/data/usage.json, committed back
   through the GitHub contents API. A push of those commits is what makes
   Vercel rebuild and serve the files from the CDN. Git history *is* the
   trend log: every refresh is a dated commit you can diff, replay or
   revert.

   Actions concurrency is the overlap guard. This path does not write
   dev/refresh-lock.json.
   ———————————————————————————————————————————————— */

const GH = "https://api.github.com";
const VALUES_PATH = "public/data/values.json";
const TREND_PATH = "public/data/trend.csv";
const STORE_RANKS_PATH = "public/data/store-ranks.json";
const JEV_LOG_PATH = "dev/jev-actions.md";
const USAGE_PATH = "public/data/usage.json";

/* Model-backed panels. Markets and store ranks are plain HTTP and may
   retry on a much shorter remainder. */
const MODEL_JOBS = new Set(MODEL_JOB_ORDER);

export const VALUATION_SEARCH = `Search the web for one recent US-dollar figure for each company: Anthropic, OpenAI, xAI, Databricks, Z.ai (also called Zhipu), DeepSeek, Anduril, Moonshot AI, MiniMax.

For each company report only the company name, the dollar figure, and whether it is a valuation, a round size, a market cap, or a price still being negotiated. Cite the source passage for that figure, in the source's words. Batch several companies into each query. Stop when every company has one cited figure. Do not search again to cross-check or add background.`;

/* `runRefresh` points this at the env it was given. Helpers below read it
   at call time, so a test can pass a bag without leaking into the next one. */
let activeEnv = process.env;
let budgetRemainingMs = () => Number.POSITIVE_INFINITY;
let fallbackUses = [];

/* Anthropic first. A usage-limit, credit, or other non-retryable 4xx — and
   a 429 only after that retry is done — goes to OpenRouter once. The key
   is optional: without it the Anthropic error still fails the call. */
const postModel = (args) => postModelMessage({
  fetchImpl: fetch,
  env: activeEnv,
  remainingMs: () => budgetRemainingMs(),
  onFallback: (info) => { fallbackUses.push(info); },
  ...args,
});

const env = (k) => {
  const v = activeEnv[k];
  if (!v) throw new Error(`missing env var ${k}`);
  return v;
};

const branchName = () => activeEnv.GITHUB_BRANCH || "main";

/* The workflow passes an installation token as GITHUB_TOKEN. A caller that
   still sets only GH_CONTENTS_TOKEN keeps working. */
const githubToken = () => {
  const token = activeEnv.GITHUB_TOKEN || activeEnv.GH_CONTENTS_TOKEN;
  if (!token) throw new Error("missing env var GITHUB_TOKEN");
  return token;
};

/* Data commits on main use this identity, and Vercel production deploys
   them. The contents API would otherwise author the commit as whoever the
   token authenticates: the PAT owner, or `<app>[bot]` for an installation
   token. Set GITHUB_COMMIT_NAME and GITHUB_COMMIT_EMAIL together to override. */
export const DEFAULT_COMMIT_IDENTITY = {
  name: "Tyler Stahl",
  email: "tylerstahl@gmail.com",
};

const commitIdentity = () => {
  const name = activeEnv.GITHUB_COMMIT_NAME || "";
  const email = activeEnv.GITHUB_COMMIT_EMAIL || "";
  if (!name && !email) return DEFAULT_COMMIT_IDENTITY;
  if (!name || !email) {
    throw new Error("GITHUB_COMMIT_NAME and GITHUB_COMMIT_EMAIL must both be set");
  }
  return { name, email };
};

/* ——— GitHub contents API ———
   Reads carry the blob sha, and writes must echo it back. That sha is the
   optimistic lock: if anything else touched the file since we read it, the
   PUT is rejected rather than silently clobbering. */
const ghHeaders = () => ({
  Authorization: `Bearer ${githubToken()}`,
  Accept: "application/vnd.github+json",
  "X-GitHub-Api-Version": "2022-11-28",
  "User-Agent": "state-of-ai-briefing",
});

const ghRead = async (path) => {
  const branch = branchName();
  const res = await fetch(`${GH}/repos/${env("GITHUB_REPO")}/contents/${path}?ref=${branch}`, {
    headers: ghHeaders(),
  });
  if (res.status === 404) return { sha: null, text: null };
  if (!res.ok) throw new Error(`GitHub read ${path}: ${res.status}`);
  const j = await res.json();
  return { sha: j.sha, text: Buffer.from(j.content, "base64").toString("utf8") };
};

const ghRequest = async (path, method, body) => {
  const res = await fetch(`${GH}/repos/${env("GITHUB_REPO")}/contents/${path}`, {
    method,
    headers: { ...ghHeaders(), "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  if (!res.ok) {
    const error = new Error(`GitHub ${method} ${path}: ${res.status} ${text}`);
    error.status = res.status;
    error.body = text;
    throw error;
  }
  return text ? JSON.parse(text) : null;
};

const ghPut = (path, text, sha, message) => {
  const identity = commitIdentity();
  return ghRequest(path, "PUT", {
    message,
    content: Buffer.from(text, "utf8").toString("base64"),
    branch: branchName(),
    author: identity,
    committer: identity,
    ...(sha ? { sha } : {}),
  });
};

/* Data files re-read the blob sha immediately before the PUT and retry once
   on a 409 or a sha 422. */
const ghWrite = (path, text, message) => writeWithFreshSha({
  read: () => ghRead(path),
  write: (sha) => ghPut(path, text, sha, message),
});

/* ——— Anthropic ——— */

/* Text the model actually wrote. Tool-result blocks are not included: those
   are search pages, and a brace inside one is not the panel's answer. */
const textPieces = (blocks) => (blocks || [])
  .filter((block) => block && typeof block.text === "string" && block.text)
  .map((block) => block.text);

const balancedObjects = (text) => {
  const found = [];
  let depth = 0;
  let start = -1;
  let inStr = false;
  let esc = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inStr) {
      if (esc) esc = false;
      else if (ch === "\\") esc = true;
      else if (ch === '"') inStr = false;
      continue;
    }
    if (ch === '"') { inStr = true; continue; }
    if (ch === "{") { if (depth === 0) start = i; depth++; continue; }
    if (ch === "}") {
      depth--;
      if (depth === 0 && start !== -1) { found.push(text.slice(start, i + 1)); start = -1; }
      else if (depth < 0) depth = 0;
    }
  }
  return { found, open: depth > 0 || inStr };
};

const fencedBodies = (text) => {
  const out = [];
  const re = /```(?:json)?\s*([\s\S]*?)```/gi;
  let match = re.exec(text);
  while (match) {
    if (match[1] && match[1].trim()) out.push(match[1].trim());
    match = re.exec(text);
  }
  return out;
};

/* Last parseable object across every text block, a ```json fence, and the
   blocks joined together. Joining alone drops a later object when an earlier
   block leaves a quote open. A trailing unclosed brace does not throw away
   an object that already parsed. */
export const extractJSON = (blocks) => {
  const pieces = textPieces(blocks);
  const sources = pieces.length > 1 ? [...pieces, pieces.join("\n")] : pieces;
  const candidates = [];
  let open = false;
  for (const source of sources) {
    for (const body of fencedBodies(source)) {
      const fenced = balancedObjects(body);
      candidates.push(...(fenced.found.length ? fenced.found : [body]));
      if (fenced.open) open = true;
    }
    const scan = balancedObjects(source.replace(/```json|```/gi, ""));
    candidates.push(...scan.found);
    if (scan.open) open = true;
  }
  for (let i = candidates.length - 1; i >= 0; i--) {
    try { return JSON.parse(candidates[i]); } catch (e) { /* an earlier object may be the real one */ }
  }
  if (open) throw new Error("truncated JSON in reply (raise max_tokens?)");
  throw new Error("no JSON in reply");
};

export const RAW_REPLY_LOG_CHARS = 300;

export const replyPreview = (blocks, n = RAW_REPLY_LOG_CHARS) => {
  const text = textPieces(blocks).join("\n");
  const body = text || (blocks || []).map((block) => block && block.type).filter(Boolean).join(",");
  return body.length > n ? body.slice(0, n) : body;
};

export const JSON_REFORMAT_MAX_TOKENS = 1500;

export const VALUATIONS_REPLY_LOG_CHARS = 1500;

/* Actions can show this when the valuations search returns text and no
   citation blocks. The preview is the model's text, not a second search. */
export const valuationsNoCitationsRecord = (blocks) => ({
  source: "state-of-ai-briefing",
  event: "valuations_no_citations",
  blockTypes: (blocks || []).map((block) => String((block && block.type) || "unknown")),
  rawReply: replyPreview(blocks, VALUATIONS_REPLY_LOG_CHARS),
});

/* Citations win. A pause_turn with none is continued, not logged. A finished
   reply with none is a failure: log the text, then throw. Do not mine the
   prose for passages. */
export const takeValuationPassages = (content, stopReason) => {
  const found = citationsFromContent(content);
  if (found.length) return found;
  if (stopReason === "pause_turn") return null;
  console.log(JSON.stringify(valuationsNoCitationsRecord(content)));
  throw new Error("no cited passages in reply");
};

export const jsonReformatPrompt = (raw, shape = "") => {
  const hint = shape
    ? `Use this shape, and only values the answer already states:\n${shape}\n\n`
    : "";
  /* The models reformat only sees the reply text, not the search results.
     An empty list fails the min-rows check and keeps the previous board,
     which is safer than a row the text never stated. */
  const modelsGuard = /"models"\s*:/.test(shape)
    ? 'If the answer does not already contain a full models list, return {"version":"","models":[]} and do not invent rows.\n\n'
    : "";
  return `Reformat the answer below as one JSON object and nothing else. No prose and no markdown fence. Use only facts already in the answer. Do not search.\n\n${hint}${modelsGuard}${raw}`;
};

const jsonShape = (prompt) => {
  const match = String(prompt || "").match(/\{[\s\S]*\}\s*$/);
  return match ? match[0].trim() : "";
};

/* One cheap follow-up when the searched reply has no parseable object.
   `reformat` is omitted on pause_turn so the caller can continue the search
   first. The follow-up must not call web search. */
export const recoverJsonReply = async ({ blocks, stopReason, reformat, onUnparsed }) => {
  try {
    return { value: extractJSON(blocks), reformatted: false };
  } catch (error) {
    if (stopReason === "pause_turn") return { value: null, reformatted: false };
    const rawReply = replyPreview(blocks);
    error.rawReply = rawReply;
    if (onUnparsed) onUnparsed(error);
    if (!reformat) throw error;
    const raw = textPieces(blocks).join("\n").slice(0, 12_000);
    if (!raw.trim()) throw error;
    let secondBlocks;
    try {
      secondBlocks = await reformat(raw, error);
    } catch (reformatError) {
      const wrapped = new Error(`${error.message}; reformat failed (${reformatError.message}); raw: ${rawReply}`);
      wrapped.billed = true;
      wrapped.aborted = Boolean(reformatError && reformatError.aborted);
      wrapped.spendCap = Boolean(reformatError && reformatError.spendCap);
      wrapped.rawReply = rawReply;
      throw wrapped;
    }
    try {
      return { value: extractJSON(secondBlocks), reformatted: true };
    } catch (second) {
      const wrapped = new Error(`${error.message}; reformat failed (${second.message}); raw: ${rawReply}`);
      wrapped.billed = true;
      wrapped.rawReply = replyPreview(secondBlocks) || rawReply;
      throw wrapped;
    }
  }
};

/* Every selected id is in exactly one of the three. A hole is a bug, not
   a quiet success. `ok` is true only when nothing failed. `partial` is
   true when at least one selected panel was refreshed and at least one
   failed. A weekly skip is not a failure. */
export const partitionRefreshJobs = ({ ids, refreshed, failures, skipped }) => {
  const skipIds = Object.keys(skipped || {});
  const listed = [...refreshed, ...failures, ...skipIds];
  const counts = new Map();
  for (const id of listed) counts.set(id, (counts.get(id) || 0) + 1);
  const duplicates = [...counts].filter(([, n]) => n > 1).map(([id]) => id);
  const missing = ids.filter((id) => !counts.has(id));
  const extra = [...new Set(listed.filter((id) => !ids.includes(id)))];
  if (duplicates.length || missing.length || extra.length) {
    throw new Error(
      `selected jobs must be in exactly one of refreshed, failures, skipped; missing=${missing.join(",") || "-"}; extra=${extra.join(",") || "-"}; duplicates=${duplicates.join(",") || "-"}`,
    );
  }
  return {
    ok: failures.length === 0,
    partial: failures.length > 0 && refreshed.length > 0,
    jobs: [...ids],
    refreshed: [...refreshed],
    failures: [...failures],
    skipped: { ...skipped },
  };
};

const fetchWithSignal = (signal) => (url, options = {}) => fetch(url, { ...options, signal });

const billError = (error) => {
  const billed = error instanceof Error ? error : new Error(String(error));
  billed.billed = true;
  if (billed.httpStatus == null) billed.httpStatus = 200;
  return billed;
};

/* `pause_turn` means the server-side search loop stopped. Continuing
   re-sends the whole assistant message, including search results, as input.
   At most one continuation, and none when the partial reply already parses
   or the spend cap / time budget says not to start another call.
   A finished reply that still has no JSON gets one Haiku reformat with no
   tools. That second call is logged on its own. It is not another search. */
const askClaude = async ({ prompt, jobId, attempt, signal, usageLog, allowContinuation }) => {
  const model = modelForJob(jobId, activeEnv);
  const logUnparsed = (error) => {
    console.log(JSON.stringify({
      source: "state-of-ai-briefing",
      event: "refresh_json_unparsed",
      jobId,
      error: String(error && error.message || error),
      rawReply: error && error.rawReply || "",
    }));
  };
  return callWithPauseCap({
    initialMessages: [{ role: "user", content: prompt + eventContextFor(jobId, activeEnv.REFRESH_EVENT_CONTEXT) }],
    allowContinuation,
    request: ({ messages, continuation }) => postModel({
      apiKey: env("ANTHROPIC_API_KEY"),
      model,
      messages,
      maxTokens: JOB_MAX_TOKENS[jobId],
      tool: webSearchTool(jobId, model),
      jobId,
      attempt,
      continuation,
      retriesExhausted: attempt >= 2,
      signal,
      usageLog,
    }),
    accept: async (content, stopReason) => {
      if (stopReason === "pause_turn") {
        try { return extractJSON(content); } catch (e) { return null; }
      }
      const decision = await allowContinuation();
      const outcome = await recoverJsonReply({
        blocks: content,
        stopReason,
        onUnparsed: logUnparsed,
        reformat: decision && decision.ok !== false
          ? async (raw) => {
            const reformatted = await postModel({
              apiKey: env("ANTHROPIC_API_KEY"),
              model,
              messages: [{ role: "user", content: jsonReformatPrompt(raw, jsonShape(prompt)) }],
              maxTokens: JSON_REFORMAT_MAX_TOKENS,
              effort: "low",
              tool: null,
              jobId,
              attempt,
              continuation: "reformat",
              retriesExhausted: attempt >= 2,
              signal,
              usageLog,
            });
            return reformatted.content;
          }
          : null,
      });
      return outcome.value;
    },
  });
};

/* The trace is for reading the judgments. It is not part of the site.
   A local write helps a manual run; the GitHub write is what lasts on Vercel. */
const persistJevLog = async (markdown) => {
  if (!markdown) return;
  try {
    await mkdir("dev", { recursive: true });
    await writeFile(JEV_LOG_PATH, markdown);
  } catch (e) { /* the deployment filesystem may be read-only */ }
  await ghWrite(JEV_LOG_PATH, markdown, `data: valuation trace ${new Date().toISOString().slice(0, 10)}`);
};

/* ——— Failure alerts ———
   Email via AgentMail + wake a Cursor Grok Bot webhook routine. Both channels
   are optional and best-effort: a notify failure must never mask the refresh
   result. Alerts fire on total failure, partial panel failure, and crashes.
   When every panel succeeds, the same Grok Bot webhook gets a
   `refresh_succeeded` ping (same auth, silent skip when unset, and a notify
   error still must not change the refresh result or response) so a deduped
   failure can clear. That ping does not send email.
   Set these as GitHub Actions secrets. There is no repo `.env`. A notify
   error never changes the refresh result. */

const truncate = (s, n = 400) => {
  const t = String(s || "");
  return t.length > n ? `${t.slice(0, n - 1)}…` : t;
};

export const buildAlert = ({ severity, runAt, failures = [], errors = {}, error, usage = null, timedOut = [], skipped = null, context = null }) => {
  const stamp = (runAt || new Date().toISOString()).slice(0, 10);
  const subject =
    severity === "fatal" ? `State of AI refresh crashed · ${stamp}`
    : severity === "all" ? `State of AI refresh failed (all panels) · ${stamp}`
    : `State of AI refresh partial failure · ${stamp}`;

  const safeErrors = Object.fromEntries(
    Object.entries(errors).map(([k, v]) => [k, truncateAlert(v, 500)]),
  );
  const safeError = error ? truncateAlert(error, 500) : null;
  const errorSummary = truncateAlert(
    safeError
    || failures.map((id) => (safeErrors[id] ? `${id}: ${safeErrors[id]}` : id)).join("; ")
    || "refresh failed",
    500,
  ) || "refresh failed";

  const lines = [
    `severity: ${severity}`,
    `runAt: ${runAt || "(unknown)"}`,
  ];
  if (context && context.runUrl) lines.push(`runUrl: ${context.runUrl}`);
  if (failures.length) lines.push(`failures: ${failures.join(", ")}`);
  if (skipped && Object.keys(skipped).length) lines.push(`skipped: ${JSON.stringify(skipped)}`);
  if (timedOut.length) lines.push(`timedOut: ${timedOut.join(", ")}`);
  if (safeError) lines.push(`error: ${truncate(safeError)}`);
  if (usage && usage.totals && usage.totals.estimatedUsd != null) {
    const complete = usage.totals.estimateComplete ? "complete" : "incomplete";
    lines.push(`estimatedUsd: ${usage.totals.estimatedUsd} (${complete})`);
  }
  for (const id of failures) {
    if (safeErrors[id]) lines.push(`  ${id}: ${truncate(safeErrors[id], 240)}`);
  }
  lines.push("", "Dashboard keeps prior values until the next successful refresh.");

  return {
    source: "state-of-ai-briefing",
    event: "refresh_failed",
    urgency: "high",
    severity,
    runAt: runAt || null,
    ...(context ? {
      repo: context.repo || null,
      workflow: context.workflow || null,
      runUrl: context.runUrl || null,
      job: context.job || null,
      step: context.step || null,
    } : {}),
    failures,
    errors: safeErrors,
    error: safeError,
    errorSummary,
    subject,
    message: lines.join("\n"),
    usage,
    timedOut,
    ...(skipped && Object.keys(skipped).length ? { skipped } : {}),
  };
};

const sendEmailAlert = async (alert) => {
  const key = activeEnv.AGENTMAIL_API_KEY;
  const inbox = activeEnv.AGENTMAIL_INBOX_ID;
  const to = activeEnv.NOTIFY_EMAIL;
  if (!key || !inbox || !to) return { skipped: "email unset" };

  const res = await fetch(
    `https://api.agentmail.to/v0/inboxes/${encodeURIComponent(inbox)}/messages/send`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        to: [to],
        subject: alert.subject,
        text: alert.message,
        labels: ["state-of-ai", "refresh-failed", alert.severity],
      }),
    },
  );
  if (!res.ok) throw new Error(`agentmail ${res.status}: ${truncate(await res.text(), 200)}`);
  return { ok: true };
};

const notifyGrokBot = async (body) => {
  const url = activeEnv.GROK_BOT_WEBHOOK_URL;
  const key = activeEnv.GROK_BOT_WEBHOOK_KEY;
  if (!url || !key) {
    console.log("Grok Bot alert skipped: GROK_BOT_WEBHOOK_URL or GROK_BOT_WEBHOOK_KEY is not set.");
    return { skipped: "grok bot unset" };
  }

  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      "User-Agent": "state-of-ai-briefing",
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`grok bot ${res.status}: ${truncate(await res.text(), 200)}`);
  return { ok: true };
};

/* Webhook only. Email stays on the failure path. Errors are swallowed so a
   bad webhook cannot turn a finished refresh into a 500. */
export const successWebhookBody = ({ runAt, panels, usage, skipped = null }) => ({
  source: "state-of-ai-briefing",
  event: "refresh_succeeded",
  runAt,
  panels,
  usage: usage || null,
  ...(skipped && Object.keys(skipped).length ? { skipped } : {}),
});

const notifySuccess = async ({ runAt, panels, usage, skipped = null }) => {
  try {
    await notifyGrokBot(successWebhookBody({ runAt, panels, usage, skipped }));
  } catch (e) { /* a notify error must never change the refresh result or response */ }
};

const FAILURE_SUMMARY_PATH = ".refresh-error-summary.txt";
const GROK_NOTIFIED_PATH = ".refresh-grok-notified";

const notifyFailure = async (payload) => {
  const alert = buildAlert({ ...payload, context: runContextFromEnv(activeEnv) });
  try {
    await writeFile(FAILURE_SUMMARY_PATH, `${alert.errorSummary}\n`);
  } catch (e) { /* the workflow step still posts a generic line */ }
  const results = await Promise.allSettled([
    sendEmailAlert(alert),
    notifyGrokBot(alert),
  ]);
  const grokBot = results[1].status === "fulfilled"
    ? results[1].value
    : { error: String(results[1].reason?.message || results[1].reason) };
  if (grokBot && grokBot.ok) {
    try { await writeFile(GROK_NOTIFIED_PATH, "sent\n"); } catch (e) { /* the workflow step may post again */ }
  }
  return {
    email: results[0].status === "fulfilled" ? results[0].value : { error: String(results[0].reason?.message || results[0].reason) },
    grokBot,
  };
};

/* Lower urgency than a failed job. The panels that fell back still
   published, so this does not change ok/partial and it does not email. */
const degradedSections = (failureIds = []) => {
  const failed = new Set(failureIds);
  const seen = new Set();
  const out = [];
  for (const info of fallbackUses) {
    if (!info || failed.has(info.jobId) || seen.has(info.jobId)) continue;
    seen.add(info.jobId);
    out.push(info);
  }
  return out;
};

const notifyDegraded = async (runAt, fallbacks) => {
  if (!fallbacks || !fallbacks.length) return null;
  const context = runContextFromEnv(activeEnv);
  const alert = buildDegradedAlert({ runAt, fallbacks, ...context });
  console.log(JSON.stringify({
    source: "state-of-ai-briefing",
    event: "refresh_degraded",
    urgency: "low",
    sections: fallbacks.map((row) => row.jobId),
    model: fallbacks[0] && fallbacks[0].model || null,
  }));
  try {
    return await notifyGrokBot(alert);
  } catch (e) {
    console.log("Grok Bot degraded alert failed");
    return { error: "post failed" };
  }
};

/* A panel that has failed several runs in a row gets its own alert, on
   top of the nightly `refresh_failed`, on the run that crosses the line
   and on weekly reminders after. Same two channels, best-effort. */
const notifyStale = async (runAt, panels) => {
  if (!panels || !panels.length) return null;
  const alert = { ...buildStaleAlert({ runAt, panels, context: runContextFromEnv(activeEnv) }), severity: "stale" };
  console.log(JSON.stringify({
    source: "state-of-ai-briefing",
    event: "panel_stale",
    panels: panels.map((p) => `${p.id}:${p.failStreak}`),
  }));
  const results = await Promise.allSettled([sendEmailAlert(alert), notifyGrokBot(alert)]);
  const pick = (r) => (r.status === "fulfilled" ? r.value : { error: String(r.reason?.message || r.reason) });
  return { panels: panels.map((p) => p.id), email: pick(results[0]), grokBot: pick(results[1]) };
};

export const jobsQueryFromRequest = (req) => {
  if (req && req.query && Object.prototype.hasOwnProperty.call(req.query, "jobs")) {
    return req.query.jobs;
  }
  const raw = req && req.url;
  if (!raw) return null;
  try {
    return new URL(raw, "http://localhost").searchParams.get("jobs");
  } catch (e) {
    return null;
  }
};

export async function runRefresh({
  jobs = null,
  env: envBag = null,
  budget: budgetOverride = null,
  now = Date.now,
  startedAt = null,
} = {}) {
  const previousEnv = activeEnv;
  activeEnv = envBag || process.env;
  try {
    return await runRefreshWithEnv({ jobs, budget: budgetOverride, now, startedAt });
  } finally {
    activeEnv = previousEnv;
  }
}

async function runRefreshWithEnv({ jobs, budget: budgetOverride, now, startedAt }) {
  const fromEnv = budgetConfigFromEnv(activeEnv);
  const merged = { ...fromEnv, ...(budgetOverride || {}) };
  const jobBudgetMs = merged.maxDurationMs - merged.tailReserveMs;
  if (!(jobBudgetMs > 0)) {
    throw new Error("REFRESH_TAIL_RESERVE_MS must be shorter than REFRESH_MAX_DURATION_MS");
  }
  const budgetSettings = { ...merged, jobBudgetMs };
  const allIds = Object.keys(JOBS);
  const selected = resolveJobSelection(jobs, allIds);
  if (selected.error) return { status: 400, body: { ok: false, error: selected.error } };
  if (selected.preset === "daily") selected.ids = selected.ids.filter((id) => id !== "valuations");
  console.log(JSON.stringify({
    source: "state-of-ai-briefing",
    event: "refresh_start",
    preset: selected.preset,
    jobs: selected.ids,
    budget: budgetSettings,
  }));

  let jevMarkdown = null;
  const saveTrace = async () => {
    if (!jevMarkdown) return;
    try { await persistJevLog(jevMarkdown); } catch (e) { /* the panel data still stands */ }
  };
  const runAt = new Date(now()).toISOString();
  const usageLog = createUsageLog({ now });
  const budget = createBudget({
    startedAt: startedAt == null ? now() : startedAt,
    maxDurationMs: budgetSettings.maxDurationMs,
    tailReserveMs: budgetSettings.tailReserveMs,
    now,
  });
  fallbackUses = [];
  budgetRemainingMs = () => budget.remainingMs();
  const callCapMs = budgetSettings.callTimeoutMs;
  const valuationsCallCapMs = budgetSettings.valuationsCallTimeoutMs;
  const valuationsMinStartMs = budgetSettings.valuationsMinStartMs;
  let usageSummary = null;
  let maxUsd = null;
  const skippedForSpend = [];
  const noteSpendSkip = (jobId, estimatedUsd, reason) => {
    if (skippedForSpend.some((row) => row.jobId === jobId)) return;
    skippedForSpend.push({ jobId, estimatedUsd, reason });
    console.log(JSON.stringify({
      source: "state-of-ai-briefing",
      event: "refresh_spend_cap",
      runAt,
      jobId,
      estimatedUsd,
      maxUsd,
      reason,
    }));
  };
  const spendCapSummary = () => (maxUsd == null ? null : {
    maxUsd,
    estimatedUsd: usageLog.estimatedUsd(),
    skipped: skippedForSpend,
  });
  const publishUsage = (extra = {}) => {
    if (usageSummary) return usageSummary;
    usageLog.abortOpen();
    usageSummary = usageLog.summary({
      runAt,
      wallClockMs: now() - budget.startedAt,
      budget: {
        maxDurationMs: budget.maxDurationMs,
        tailReserveMs: budget.tailReserveMs,
        jobBudgetMs: budget.maxDurationMs - budget.tailReserveMs,
        callTimeoutMs: callCapMs,
        valuationsCallTimeoutMs: valuationsCallCapMs,
        valuationsMinStartMs,
      },
      spendCap: spendCapSummary(),
      ...extra,
    });
    console.log(JSON.stringify({
      source: "state-of-ai-briefing",
      event: "refresh_usage",
      runAt,
      timedOut: usageSummary.timedOut,
      totals: usageSummary.totals,
      spendCap: usageSummary.spendCap || null,
    }));
    return usageSummary;
  };

  let vFile = null;
  let tFile = null;
  let rankFile = null;
  let data = null;
  let meta = null;
  let history = null;
  let usageWritten = false;

  const writeUsage = async (summary, note) => {
    if (usageWritten) return;
    await ghWrite(
      USAGE_PATH,
      JSON.stringify(summary, null, 2) + "\n",
      `data: usage ${runAt.slice(0, 10)}${note || ""}`,
    );
    usageWritten = true;
    /* Month-to-date spend for the escalation ceiling. Never fails the run. */
    const runUsd = Number(summary && summary.spendCap && summary.spendCap.estimatedUsd) || 0;
    if (runUsd > 0) {
      await recordSpend({
        readFile: () => ghRead(LEDGER_PATH),
        put: (text, sha) => ghPut(LEDGER_PATH, text, sha, `data: spend ledger ${runAt.slice(0, 10)} (refresh)`),
        usd: runUsd,
        atMs: Date.parse(runAt),
        source: "refresh",
      });
    }
  };

  const finish = (status, body) => ({ status, body });

  const valuesText = (summary) => {
    const packed = packValues(data, meta, runAt);
    packed.usage = summary;
    return JSON.stringify(packed, null, 2) + "\n";
  };

  try {
    maxUsd = refreshMaxUsd(activeEnv);

    /* 1 — current state from the repo, falling back to the baseline */
    [vFile, tFile] = await Promise.all([
      ghRead(VALUES_PATH), ghRead(TREND_PATH),
    ]);
    let prevMeta = {};
    data = BASELINE;
    if (vFile.text) {
      try {
        const parsed = JSON.parse(vFile.text);
        data = unpackValues(BASELINE, parsed);
        prevMeta = parsed.meta && typeof parsed.meta === "object" ? parsed.meta : {};
      } catch (e) { /* corrupt file — fall through to baseline */ }
    }
    const dataAtStart = data;
    history = tFile.text ? csvToHistory(tFile.text) : [];
    rankFile = await ghRead(STORE_RANKS_PATH);

    /* 2 — panels. Fast HTTP jobs run together. Model jobs run one at a time
       so the spend cap can refuse the next Claude call after the estimate
       crosses REFRESH_MAX_USD. A blank job list is the daily set, which
       does not include valuations. `jobs=valuations` runs that panel alone.
       Any other explicit list keeps the caller's order. A non-explicit
       selection still refuses to start valuations.

       The wall clock is the configured job budget. A single non-valuation
       call also stops at the per-call cap. Valuations may use the rest of
       the job budget, and it is not started when less than its minimum
       remains. Whatever is still running at that deadline is aborted,
       written as `time budget exhausted`, and included in the failure
       alert. Stopping here, ahead of the Actions job timeout, is what
       leaves a commit and an email. A platform kill would not.

       Retry once only when the first attempt was not billed (network, 429,
       5xx) and the deadline still has room for another attempt of at least
       as long as the first one. A 200 whose JSON or valuation judgment
       failed has already paid for its search; a second call would bill that
       job twice. A 400 such as the workspace limit or an empty credit
       balance will not succeed on another Anthropic try. That call, and any
       other non-retryable 4xx, is sent once through OpenRouter when
       OPENROUTER_API_KEY is set. A 429 takes that path only after the
       Anthropic retry is done. A spend-cap refusal is not a retry either. */
    const ids = selected.ids;
    const allowContinuation = (signal) => {
      if ((signal && signal.aborted) || budget.expired()) {
        return { ok: false, message: "time budget exhausted", aborted: true };
      }
      const spent = usageLog.estimatedUsd();
      if (spendCapBlocks(spent, maxUsd)) {
        return { ok: false, message: spendCapReason(spent, maxUsd), spendCap: true };
      }
      return { ok: true };
    };
    const runValuations = async (attempt, signal) => {
      const model = modelForJob("valuations", activeEnv);
      const passages = await callWithPauseCap({
        initialMessages: [{ role: "user", content: VALUATION_SEARCH + eventContextFor("valuations", activeEnv.REFRESH_EVENT_CONTEXT) }],
        allowContinuation: () => allowContinuation(signal),
        request: ({ messages, continuation }) => postModel({
          apiKey: env("ANTHROPIC_API_KEY"),
          model,
          messages,
          maxTokens: JOB_MAX_TOKENS.valuations,
          tool: webSearchTool("valuations", model),
          jobId: "valuations",
          attempt,
          continuation,
          retriesExhausted: attempt >= 2,
          signal,
          usageLog,
        }),
        accept: (content, stopReason) => takeValuationPassages(content, stopReason),
      });
      const at = new Date().toISOString();
      let client;
      try {
        client = new TypeSafeClient({ timeout: 30_000 });
      } catch (e) {
        jevMarkdown = renderJevActions({
          ran: true, at, passageCount: passages.length,
          error: String(e.message || e), results: [],
        });
        throw billError(e);
      }
      const judgmentMs = Math.max(0, Math.min(30_000, budget.remainingMs() - 1000));
      let timer;
      const judgment = judgeValuations({
        companies: data.valuations.map((row) => ({ name: row.name, value: row.value })),
        passages,
        ask: (request) => client.systemOne(request),
      }).then(
        (value) => ({ ok: true, value }),
        (error) => ({ ok: false, error }),
      );
      try {
        const outcome = await Promise.race([
          judgment,
          new Promise((resolve) => {
            timer = setTimeout(() => {
              resolve({
                ok: false,
                error: Object.assign(
                  billError(new Error("time budget exhausted during valuation judgment")),
                  { aborted: true },
                ),
              });
            }, judgmentMs);
          }),
        ]);
        if (!outcome.ok) {
          const failure = outcome.error;
          jevMarkdown = renderJevActions({
            ran: true, at, passageCount: passages.length,
            error: String(failure && failure.message || failure), results: failure && failure.results || [],
          });
          throw billError(failure);
        }
        jevMarkdown = renderJevActions({
          ran: true, at, passageCount: passages.length, results: outcome.value.results,
        });
        return {
          valuations: outcome.value.accepted,
          flagged: outcome.value.flagged,
          kept: outcome.value.kept,
        };
      } finally {
        clearTimeout(timer);
      }
    };
    const runJob = (id, signal) => attemptWithRetry(async (attempt) => {
      if (signal.aborted || budget.expired()) {
        throw Object.assign(new Error("time budget exhausted"), { aborted: true });
      }
      /* A share week that is not due never calls the model. The sentinel is
         not a result and not an error — the panel's prior values and
         timestamps stay where the last successful check left them. */
      if (id === "share" && !shareRefreshDue(prevMeta, runAt)) return SHARE_SKIPPED;
      if (id === "storeRanks") return fetchStoreRanks(fetchWithSignal(signal));
      if (id === "markets") return fetchMarketQuotes(fetchWithSignal(signal));
      /* The Intelligence Index is on the public leaderboard page. That fetch
         is not a model call, so a spend cap does not skip it. Haiku search
         remains the fallback when the page cannot be read. */
      if (id === "models") {
        try {
          const board = await fetchAaLeaderboard(fetchWithSignal(signal), signal);
          console.log(JSON.stringify({
            source: "state-of-ai-briefing",
            event: "models_leaderboard_fetched",
            version: board.version,
            rows: board.models.length,
            top: board.models[0] ? board.models[0].model : null,
          }));
          return board;
        } catch (error) {
          const aborted = Boolean(signal && signal.aborted)
            || Boolean(error && (error.aborted || error.name === "AbortError"));
          if (aborted) {
            const failure = error instanceof Error ? error : new Error(String(error));
            failure.aborted = true;
            throw failure;
          }
          console.log(JSON.stringify({
            source: "state-of-ai-briefing",
            event: "models_page_fetch_failed",
            error: String(error && error.message || error).slice(0, 300),
          }));
        }
      }
      if (MODEL_JOBS.has(id)) {
        const spent = usageLog.estimatedUsd();
        if (spendCapBlocks(spent, maxUsd)) {
          throw Object.assign(new Error(spendCapReason(spent, maxUsd)), { spendCap: true });
        }
      }
      if (id === "valuations") return runValuations(attempt, signal);
      return askClaude({
        prompt: JOBS[id].prompt,
        jobId: id,
        attempt,
        signal,
        usageLog,
        allowContinuation: () => allowContinuation(signal),
      });
    }, {
      remainingMs: () => budget.remainingMs(),
      decide: (info) => shouldRetry({ ...info, kind: MODEL_JOBS.has(id) ? "model" : "fast" }),
    });
    const fastIds = ids.filter((id) => !MODEL_JOBS.has(id));
    const modelIds = orderedModelJobs(ids, selected.explicit);
    const fastSettledPromise = settleWithinBudget(
      fastIds.map((id) => ({ id, run: (signal) => runJob(id, signal) })),
      { remainingMs: () => callWindowMs(budget.remainingMs(), callCapMs) },
    );
    const modelSettled = {};
    const skipReasons = {};
    const rememberSkip = (id, reason) => {
      skipReasons[id] = reason;
      modelSettled[id] = { status: "fulfilled", value: { skipped: id }, error: null, timedOut: false };
    };
    for (const id of modelIds) {
      if (id === "share" && !shareRefreshDue(prevMeta, runAt)) {
        rememberSkip(id, shareSkipReason(prevMeta, runAt));
        continue;
      }
      if (id === "valuations" && !selected.explicit) {
        rememberSkip(id, VALUATIONS_FULL_RUN_SKIP);
        continue;
      }
      if (id === "valuations" && budget.remainingMs() < valuationsMinStartMs) {
        rememberSkip(id, valuationsTimeSkipReason(budget.remainingMs()));
        continue;
      }
      const spent = usageLog.estimatedUsd();
      if (spendCapBlocks(spent, maxUsd)) {
        const reason = spendCapReason(spent, maxUsd);
        noteSpendSkip(id, spent, reason);
        rememberSkip(id, reason);
        continue;
      }
      const slot = await settleWithinBudget(
        [{ id, run: (signal) => runJob(id, signal) }],
        {
          remainingMs: () => callWindowMs(
            budget.remainingMs(),
            id === "valuations" ? valuationsCallCapMs : callCapMs,
          ),
        },
      );
      modelSettled[id] = slot[id];
      if (slot[id] && slot[id].error && slot[id].error.spendCap) {
        const reason = slot[id].error.message;
        noteSpendSkip(id, usageLog.estimatedUsd(), reason);
        skipReasons[id] = reason;
      }
    }
    const fastSettled = await fastSettledPromise;
    const settled = { ...fastSettled, ...modelSettled };
    const timedOut = ids.filter((id) => settled[id] && settled[id].timedOut);

    /* A second source starts only after the primary jobs, and only when
       the clock and the dollar cap both still have room. Haiku is fixed
       here so an ANTHROPIC_MODEL_* override cannot move this call. */
    const VERIFY_MIN_REMAINING_MS = 15_000;
    const canStartVerify = () => {
      if (budget.expired() || budget.remainingMs() < VERIFY_MIN_REMAINING_MS) {
        return { ok: false, reason: "time budget" };
      }
      if (!activeEnv.ANTHROPIC_API_KEY) return { ok: false, reason: "missing ANTHROPIC_API_KEY" };
      const spent = usageLog.estimatedUsd();
      if (spendCapBlocks(spent, maxUsd)) return { ok: false, reason: "spend cap" };
      return { ok: true };
    };
    const lookupSecondSource = async (flag) => {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), Math.max(0, budget.remainingMs() - 1000));
      const model = HAIKU_MODEL;
      try {
        const parsed = await callWithPauseCap({
          initialMessages: [{ role: "user", content: secondSourcePrompt(flag) }],
          maxContinuations: 0,
          allowContinuation: () => ({ ok: false, message: "second source does not continue a pause" }),
          request: ({ messages, continuation }) => postModel({
            apiKey: env("ANTHROPIC_API_KEY"),
            model,
            messages,
            maxTokens: JSON_REFORMAT_MAX_TOKENS,
            effort: "low",
            tool: secondSourceSearchTool(),
            jobId: "verify",
            attempt: flag.attempt,
            continuation,
            retriesExhausted: true,
            signal: controller.signal,
            usageLog,
          }),
          accept: async (content, stopReason) => {
            if (stopReason === "pause_turn") {
              try { return extractJSON(content); } catch (e) { return null; }
            }
            const decision = canStartVerify();
            const outcome = await recoverJsonReply({
              blocks: content,
              stopReason,
              reformat: decision && decision.ok !== false
                ? async (raw) => {
                  const reformatted = await postModel({
                    apiKey: env("ANTHROPIC_API_KEY"),
                    model,
                    messages: [{ role: "user", content: jsonReformatPrompt(raw) }],
                    maxTokens: JSON_REFORMAT_MAX_TOKENS,
                    effort: "low",
                    tool: null,
                    jobId: "verify",
                    attempt: flag.attempt,
                    continuation: "reformat",
                    retriesExhausted: true,
                    signal: controller.signal,
                    usageLog,
                  });
                  return reformatted.content;
                }
                : null,
            });
            return outcome.value;
          },
        });
        return passageFromReply(parsed, flag.firstSource && flag.firstSource.url);
      } finally {
        clearTimeout(timer);
      }
    };
    let judgeClient = null;
    const judgePassage = async (flag, passage) => {
      if (!judgeClient) judgeClient = new TypeSafeClient({ timeout: 10_000 });
      const judged = await judgeSecondSource({
        flag,
        passage,
        ask: (request) => judgeClient.systemOne(request),
      });
      usageLog.finish(typesafeUsageRecord({
        attempt: flag.attempt,
        model: judged.model,
        usage: judged.usage,
      }));
      return judged;
    };

    meta = { ...prevMeta };
    const pendingFlags = [];
    const digestBefore = {};
    const failures = [];
    const refreshed = [];
    const skipped = { ...skipReasons };
    let storeRankDay = null;
    ids.forEach((id) => {
      if (Object.prototype.hasOwnProperty.call(skipped, id)) return;
      const slot = settled[id];
      if (!slot) {
        failures.push(id);
        meta[id] = { ...(meta[id] || {}), failed: true, error: "no result recorded", erroredAt: new Date().toISOString(), failStreak: nextFailStreak(meta[id]) };
        return;
      }
      if (slot.status === "fulfilled" && slot.value === SHARE_SKIPPED) {
        skipped[id] = shareSkipReason(prevMeta, runAt);
        return;
      }
      if (slot.error && slot.error.spendCap) {
        skipped[id] = slot.error.message;
        return;
      }
      let why = slot.status === "rejected" ? String(slot.error && slot.error.message || slot.error) : null;
      if (slot.timedOut && !(why && /time budget/.test(why))) why = "time budget exhausted";
      if (slot.status === "fulfilled") {
        try {
          /* A successful fetch always advances `checkedAt`; `changedAt` only
             moves if the panel's slice of the wire format actually differs.
             A panel checked nightly that finds no new number therefore reads
             as current, not as abandoned — which is the whole point of the
             split. `at` is still written as the old alias so anything reading
             the previous shape keeps working. */
          const before = panelDigest(data, id);
          let applied = JOBS[id].apply(data, slot.value) || data;
          const flags = Array.isArray(applied.panelFlags) ? applied.panelFlags : [];
          const notes = Array.isArray(applied.panelNotes) ? applied.panelNotes : [];
          if (flags.length || notes.length || Object.prototype.hasOwnProperty.call(applied, "panelSuspicion")) {
            applied = { ...applied };
            delete applied.panelFlags;
            delete applied.panelNotes;
            delete applied.panelSuspicion;
          }
          if (notes.length) applied = commitResolutions(applied, notes);
          for (const flag of flags) pendingFlags.push(flag);
          data = applied;
          digestBefore[id] = before;
          if (id === "storeRanks" && slot.value && slot.value.day) storeRankDay = slot.value.day;
          const changed = panelDigest(data, id) !== before;
          const prior = meta[id] || {};
          const now = new Date().toISOString();
          meta[id] = {
            at: now,
            checkedAt: now,
            /* Falling back to `now` matters on a panel that has never been
               seen to move: without it `changedAt` stays null forever and
               the page can never say "checked nightly, still nothing new" —
               which is the one message a genuinely steady panel needs. The
               clock therefore starts at the first check we can vouch for,
               and "no change in 9 days" means nine days of checks that all
               came back with the same number. */
            changedAt: changed ? now : (prior.changedAt || now),
            failed: false,
          };
          refreshed.push(id);
          return;
        } catch (e) {
          /* Reply parsed but didn't fit the panel's shape. The model call,
             when there was one, is already in the usage log. A panelError
             already says why (for example "too few rows: 1"); other throws
             stay under the bad-shape prefix. */
          const message = String((e && e.message) || e);
          why = e && e.panelError ? message : `bad shape: ${message}`;
        }
      }
      /* Keep the last-good timestamps so the panel can still say how old its
         numbers are, and record *why* this run failed — a bare boolean
         left the markets panel undiagnosable for weeks. `checkedAt` is
         deliberately not advanced: the run happened, but it did not
         successfully check this panel. */
      meta[id] = {
        ...(meta[id] || {}),
        failed: true,
        error: (why || "unknown").slice(0, 300),
        erroredAt: new Date().toISOString(),
        /* Runs in a row that did not check this panel. A clean check
           rewrites meta[id] from scratch above, which clears it. */
        failStreak: nextFailStreak(meta[id]),
      };
      failures.push(id);
    });

    if (pendingFlags.length) {
      const numbered = pendingFlags.map((flag, index) => ({ ...flag, attempt: index + 1 }));
      const resolutions = await verifyFlags(numbered, {
        canStart: canStartVerify,
        lookup: lookupSecondSource,
        judge: judgePassage,
      });
      data = commitResolutions(data, resolutions);
      for (const id of refreshed) {
        const before = digestBefore[id];
        const stamp = meta[id];
        if (before == null || !stamp || stamp.failed) continue;
        const changed = panelDigest(data, id) !== before;
        const prior = prevMeta[id] || {};
        meta[id] = {
          ...stamp,
          changedAt: changed ? stamp.checkedAt : (prior.changedAt || stamp.checkedAt),
        };
      }
    }
    /* A new OpenAI mark, from the search or from a second source, adds a point
       to the race chart. Both write paths are finished by here. */
    data = recordRaceEvent(dataAtStart, data, runAt);
    const summary = publishUsage({ timedOut });

    const outcome = partitionRefreshJobs({ ids, refreshed, failures, skipped });
    if (failures.length > 0 && refreshed.length === 0) {
      /* Every attempted job failed — almost certainly an API or network
         problem. A skipped web-share week, a spend-cap stop, and a
         valuations skip are not attempts and not failures.
         Yesterday's values stay exactly as they are; `data` is untouched
         because no `apply` succeeded, so this write moves only `meta` and
         `lastRunAt`.

         It is still worth writing. Bailing out entirely, which is what this
         used to do, left a totally failed night with no trace anywhere in
         the repo — indistinguishable from a cron that never fired, which is
         the ambiguity the page is now trying to resolve. One commit a night
         is a cheap price for being able to tell those apart. */
      const errors = Object.fromEntries(failures.map((id) => [id, meta[id].error]));
      try { await writeUsage(summary, " (all panels failed)"); } catch (e) { /* the alert still fires */ }
      try {
        await ghWrite(
          VALUES_PATH,
          valuesText(summary),
          `data: refresh ${runAt.slice(0, 10)} (all panels failed, values unchanged)`,
        );
      } catch (e) { /* the run already failed; a failed write changes nothing */ }
      await saveTrace();
      const degraded = await notifyDegraded(runAt, degradedSections(failures));
      const notified = await notifyFailure({
        severity: "all", runAt, failures, errors, usage: summary, timedOut, skipped: outcome.skipped,
      });
      const stale = await notifyStale(runAt, stalePanelsFromMeta(meta, failures));
      return finish(502, {
        ...outcome,
        error: "all panels failed",
        errors,
        timedOut,
        usage: summary,
        notified,
        ...(stale ? { stale } : {}),
        ...(degraded ? { degraded } : {}),
      });
    }

    /* 3 — write the files back. Usage goes first so a later write failure
       still leaves the meter reading in git. */
    const nextHistory = historyToCSV(logHistory(data, history)) + "\n";
    const stamp = runAt.slice(0, 10);
    const note = failures.length ? ` (${failures.join(", ")} kept prior values)` : "";
    const errors = Object.fromEntries(failures.map((id) => [id, meta[id].error]));

    await writeUsage(summary);
    await ghWrite(VALUES_PATH, valuesText(summary), `data: refresh ${stamp}${note}`);
    await ghWrite(TREND_PATH, nextHistory, `data: trend log ${stamp}`);
    if (storeRankDay) {
      let prevRanks = { days: [] };
      if (rankFile.text) {
        try { prevRanks = JSON.parse(rankFile.text); } catch (e) { prevRanks = { days: [] }; }
      }
      const nextRanks = JSON.stringify(appendStoreRankDay(prevRanks, storeRankDay), null, 2) + "\n";
      await ghWrite(STORE_RANKS_PATH, nextRanks, `data: store ranks ${stamp}`);
    }
    await saveTrace();

    const degraded = await notifyDegraded(runAt, degradedSections(failures));
    const notified = failures.length
      ? await notifyFailure({
        severity: "partial", runAt, failures, errors, usage: summary, timedOut, skipped: outcome.skipped,
      })
      : undefined;
    const stale = failures.length ? await notifyStale(runAt, stalePanelsFromMeta(meta, failures)) : null;

    if (!failures.length) {
      await notifySuccess({ runAt, panels: ids.length, usage: summary, skipped: outcome.skipped });
    }

    return finish(200, {
      ...outcome,
      errors,
      timedOut,
      usage: summary,
      ...(notified ? { notified } : {}),
      ...(stale ? { stale } : {}),
      ...(degraded ? { degraded } : {}),
    });
  } catch (e) {
    await saveTrace();
    const error = String(e.message || e);
    const summary = publishUsage({ fatal: true });
    try { await writeUsage(summary, " (fatal)"); } catch (writeError) { /* the alert still fires */ }
    if (vFile && data && meta) {
      try {
        await ghWrite(
          VALUES_PATH,
          valuesText(summary),
          `data: refresh ${runAt.slice(0, 10)} (fatal)`,
        );
      } catch (writeError) { /* the alert still fires */ }
    }
    const degraded = await notifyDegraded(runAt, degradedSections());
    const notified = await notifyFailure({
      severity: "fatal", runAt, error, usage: summary, timedOut: summary.timedOut || [],
    });
    return finish(500, {
      ok: false, error, jobs: selected.ids, usage: summary, notified,
      ...(degraded ? { degraded } : {}),
    });
  }
}
