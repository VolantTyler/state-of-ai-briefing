/* One news scan: fetch free sources, filter, one Haiku triage call.

   Runs every 4 hours from .github/workflows/news-scan.yml. A scan with no
   new on-topic headlines makes no model call at all.

   Writes:
   - dev/news-state.json every scan: seen ids and the last scan's per-source
     status. vercel.json skips the deploy for commits that touch only dev/.
   - public/data/events.json only when the event list changed, so a quiet
     scan does not redeploy the site. */

import { NEWS_SOURCES, DEFAULT_USER_AGENT, fetchSource } from "./news-sources.js";
import {
  mergeEvents, parseTriage, pruneSeen, selectForTriage, toEvents, triagePrompt,
} from "./news-triage.js";
import { dispatchRefresh, planEscalation } from "./news-escalate.js";
import { extractJSON } from "./refresh-run.js";
import { LEDGER_PATH, monthSpend, monthlyMaxUsd, recordSpend } from "./spend-ledger.js";
import { METRICS_PATH, PROPOSAL_MEMORY_DAYS, openProposals, pickProposals } from "./metrics.js";
import { HAIKU_MODEL, createUsageLog, postAnthropicMessage } from "./refresh-usage.js";

export const EVENTS_PATH = "public/data/events.json";
export const STATE_PATH = "dev/news-state.json";
export const TRIAGE_MAX_TOKENS = 4000;
/* One triage call is about $0.002 at Haiku 5.5's short-prompt rates. The
   cap is a backstop against a runaway prompt, not a budget. */
export const DEFAULT_NEWS_SCAN_MAX_USD = 0.05;
export const TRIAGE_TIMEOUT_MS = 120_000;

export const scanMaxUsd = (env) => {
  const raw = env.NEWS_SCAN_MAX_USD;
  const n = raw == null || String(raw).trim() === "" ? DEFAULT_NEWS_SCAN_MAX_USD : Number(raw);
  if (!Number.isFinite(n) || n < 0) throw new Error(`NEWS_SCAN_MAX_USD must be a non-negative number, got ${JSON.stringify(raw)}`);
  return n;
};

/* Rough pre-call price: 4 characters per token, Haiku short card, full output. */
export const triageCeilingUsd = (prompt) => (prompt.length / 4) * 0.1 / 1e6 + TRIAGE_MAX_TOKENS * 0.5 / 1e6;

export async function runNewsScan({
  env = process.env,
  fetchImpl = fetch,
  now = Date.now,
  contents,
  sources = NEWS_SOURCES,
  log = (line) => console.log(line),
}) {
  const startedMs = now();
  const scannedAt = new Date(startedMs).toISOString();
  const userAgent = env.NEWS_USER_AGENT || DEFAULT_USER_AGENT;

  const [eventsDoc, stateDoc] = await Promise.all([
    contents.readJson(EVENTS_PATH, { events: [] }),
    contents.readJson(STATE_PATH, { seen: {} }),
  ]);
  const seen = pruneSeen(stateDoc && stateDoc.seen, startedMs);

  const fetched = await Promise.all(sources.map((s) => fetchSource(s, { fetchImpl, now, userAgent })));
  const items = fetched.flatMap((f) => f.items);
  const statuses = fetched.map((f) => f.status);
  for (const s of statuses) log(JSON.stringify({ event: "news_source", ...s }));

  const { droppedIds, candidates } = selectForTriage(items, seen);
  let triaged = 0;
  let scores = new Map();
  let incoming = [];
  let triageError = null;
  const usageLog = createUsageLog({ now, log });

  if (candidates.length) {
    const prompt = triagePrompt(candidates, scannedAt.slice(0, 10));
    const cap = scanMaxUsd(env);
    if (!env.ANTHROPIC_API_KEY) {
      triageError = "ANTHROPIC_API_KEY unset";
    } else if (triageCeilingUsd(prompt) > cap) {
      triageError = `triage prompt over NEWS_SCAN_MAX_USD ${cap}`;
    } else {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), TRIAGE_TIMEOUT_MS);
      try {
        const result = await postAnthropicMessage({
          fetchImpl,
          apiKey: env.ANTHROPIC_API_KEY,
          model: HAIKU_MODEL,
          prompt,
          maxTokens: TRIAGE_MAX_TOKENS,
          effort: "low",
          tool: null,
          jobId: "news-triage",
          attempt: 1,
          signal: controller.signal,
          usageLog,
          now,
        });
        scores = parseTriage(extractJSON(result.content), candidates);
        triaged = scores.size;
        incoming = toEvents(candidates, scores, scannedAt);
      } catch (error) {
        triageError = String(error && error.message || error).slice(0, 300);
      } finally {
        clearTimeout(timer);
      }
    }
  }

  /* Only headlines the model actually scored are marked seen, with every
     headline merged into them. A failed triage, a reply that skipped an
     item, and on-topic overflow past the cap all wait for the next scan.
     Off-topic ones are always marked. */
  const nextSeen = { ...seen };
  for (const id of droppedIds) nextSeen[id] = scannedAt;
  candidates.forEach((c, i) => {
    if (!scores.has(i)) return;
    for (const id of c.memberIds && c.memberIds.length ? c.memberIds : [c.id]) nextSeen[id] = scannedAt;
  });

  const priorEvents = (eventsDoc && Array.isArray(eventsDoc.events)) ? eventsDoc.events : [];
  const events = mergeEvents(priorEvents, incoming, startedMs);
  const eventsChanged = events.length !== priorEvents.length
    || events.some((e, i) => !priorEvents[i] || priorEvents[i].id !== e.id);
  const usd = usageLog.estimatedUsd();

  /* Escalation: materiality-3 events dispatch their panel's refresh. */
  const ledger = await contents.readJson(LEDGER_PATH, { months: {} });
  const ceilingUsd = monthlyMaxUsd(env);
  const priorEscalations = ((stateDoc && stateDoc.escalations) || [])
    .filter((h) => startedMs - Date.parse(h.at) < 7 * 86_400_000);
  const plan = planEscalation({
    events: incoming, history: priorEscalations, nowMs: startedMs,
    monthUsd: monthSpend(ledger, startedMs) + usd, ceilingUsd,
  });
  const escalation = { jobs: [], skipped: plan.skipped, error: null };
  if (plan.jobs.length) {
    try {
      await dispatchRefresh({ jobs: plan.jobs, context: plan.context, env, fetchImpl });
      escalation.jobs = plan.jobs;
      for (const job of plan.jobs) {
        priorEscalations.push({ at: scannedAt, job, urls: plan.context[job].map((h) => h.url) });
      }
    } catch (error) {
      escalation.error = String(error && error.message || error).slice(0, 300);
    }
  }
  log(JSON.stringify({ event: "news_escalation", ...escalation }));

  /* Milestones: a headline tagged with a new metric opens a proposal issue. */
  const proposed = Object.fromEntries(Object.entries((stateDoc && stateDoc.proposed) || {})
    .filter(([, at]) => startedMs - Date.parse(at) < PROPOSAL_MEMORY_DAYS * 86_400_000));
  const proposals = { opened: [], error: null };
  const tagged = incoming.filter((e) => e.metric);
  if (tagged.length) {
    const metricsDoc = await contents.readJson(METRICS_PATH, { metrics: [] });
    const picks = pickProposals({ events: tagged, tracked: (metricsDoc && metricsDoc.metrics) || [], proposed, nowMs: startedMs });
    if (picks.length) {
      try {
        proposals.opened = await openProposals({ picks, env, fetchImpl });
      } catch (error) {
        proposals.error = String(error && error.message || error).slice(0, 300);
      }
      /* Remember every pick, opened or not, so a failing API is not retried
         every 4 hours with the same headline. */
      for (const { metric } of picks) proposed[metric.id] = scannedAt;
    }
  }
  if (tagged.length) log(JSON.stringify({ event: "news_metric_proposals", ...proposals }));
  if (usd > 0) {
    await recordSpend({
      readFile: () => contents.read(LEDGER_PATH),
      put: (text, sha) => contents.put(LEDGER_PATH, text, sha, `data: spend ledger ${scannedAt.slice(0, 10)} (news)`),
      usd, atMs: startedMs, source: "news", log,
    });
  }
  const scan = {
    at: scannedAt,
    fetched: items.length,
    considered: candidates.length,
    triaged,
    added: incoming.length,
    estimatedUsd: usd,
    model: candidates.length && !triageError ? HAIKU_MODEL : null,
    error: triageError,
    escalated: escalation.jobs,
    escalationSkipped: escalation.skipped,
    escalationError: escalation.error,
    proposals: proposals.opened,
    proposalError: proposals.error,
    sources: statuses,
  };

  if (eventsChanged) {
    const doc = { updatedAt: scannedAt, events };
    await contents.write(EVENTS_PATH, JSON.stringify(doc, null, 2) + "\n", `data: news events ${scannedAt.slice(0, 16)}Z (+${incoming.length})`);
  }
  await contents.write(STATE_PATH, JSON.stringify({ lastScan: scan, escalations: priorEscalations, proposed, seen: nextSeen }, null, 1) + "\n", `data: news scan ${scannedAt.slice(0, 16)}Z`);

  log(JSON.stringify({ event: "news_scan", ...scan, sources: undefined }));
  return { ok: !triageError, scan, events: incoming, eventsChanged, escalated: escalation.jobs };
}
