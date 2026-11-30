/* Per-call Anthropic usage and a list-price estimate.

   The nightly handler used to keep the reply text and drop `usage`, so a
   run left no token or search counts anywhere. This module keeps the
   provider usage object, prices the fields Anthropic publishes, and says
   so when a field has no rate in the table. */

import { MODEL_JOB_ORDER, SEARCH_MAX_USES, SIMPLE_MODEL_JOBS } from "./refresh-policy.js";

/* Claude API list prices, standard global inference.
   Not batch, and not the 1.1× US-only inference multiplier.
   Checked 2026-11-30 against:
     https://platform.claude.com/docs/en/about-claude/pricing
     https://platform.claude.com/docs/en/agents-and-tools/tool-use/web-search-tool
   Token rates are USD per million tokens. Web search is $10 per 1,000 searches. */
export const PRICE_CHECKED = "2026-11-30";
export const PRICE_SOURCE = "https://platform.claude.com/docs/en/about-claude/pricing";
export const WEB_SEARCH_PRICE_SOURCE = "https://platform.claude.com/docs/en/agents-and-tools/tool-use/web-search-tool";

const HAIKU_4_5_RATES = {
  inputPerMTok: 1,
  cacheWrite5mPerMTok: 1.25,
  cacheWrite1hPerMTok: 2,
  cacheReadPerMTok: 0.1,
  outputPerMTok: 5,
};

/* Haiku 5.5 has two rate cards chosen by prompt length. The pricing page
   says a request's prompt length "counts all of its input tokens, including
   cache reads and cache writes", and a request over 100,000 tokens pays the
   long card for the whole request. */
export const HAIKU_5_5_LONG_PROMPT_TOKENS = 100_000;

export const MODEL_PRICES = {
  /* Current Sonnet. Same tokenizer family as Sonnet 5. */
  "claude-sonnet-5-5": {
    inputPerMTok: 2,
    cacheWrite5mPerMTok: 2.5,
    cacheWrite1hPerMTok: 4,
    cacheReadPerMTok: 0.1,
    outputPerMTok: 10,
  },
  /* Current Haiku. The same text is about 30% more tokens than on Haiku 4.5
     (newer tokenizer), so compare dollars, not token counts, across the switch. */
  "claude-haiku-5-5": {
    inputPerMTok: 0.1,
    cacheWrite5mPerMTok: 0.125,
    cacheWrite1hPerMTok: 0.2,
    cacheReadPerMTok: 0.01,
    outputPerMTok: 0.5,
    longPrompt: {
      overTokens: HAIKU_5_5_LONG_PROMPT_TOKENS,
      inputPerMTok: 0.5,
      cacheWrite5mPerMTok: 0.625,
      cacheWrite1hPerMTok: 1,
      cacheReadPerMTok: 0.05,
      outputPerMTok: 2.5,
    },
  },
  /* Previous defaults. Kept so an ANTHROPIC_MODEL_<JOB> override can still
     pin them, and so older usage.json records price the same way. */
  "claude-sonnet-4-6": {
    inputPerMTok: 3,
    cacheWrite5mPerMTok: 3.75,
    cacheWrite1hPerMTok: 6,
    cacheReadPerMTok: 0.3,
    outputPerMTok: 15,
  },
  "claude-haiku-4-5": HAIKU_4_5_RATES,
  "claude-haiku-4-5-20251001": HAIKU_4_5_RATES,
};

/* Claude API ids from the models overview. Both are fixed ids with no
   dated snapshot. Moved from claude-sonnet-4-6 and claude-haiku-4-5-20251001
   on 2026-11-30: list price is 1/3 lower on Sonnet and 1/10 on Haiku. */
export const SONNET_MODEL = "claude-sonnet-5-5";
export const HAIKU_MODEL = "claude-haiku-5-5";

/* Request fields that differ by model.

   Haiku 5.5 and Sonnet 5.5 run adaptive thinking when `thinking` is unset,
   where the 4.x models did not think at all. Thinking is billed as output
   and counts toward max_tokens, so effort is set explicitly:
   - Haiku 5.5 defaults to `medium`. Panels keep it; reformat and verify
     calls pass `low`. Haiku 5.5 has no server-side refusal fallback.
   - Sonnet 5.5 defaults to `high`; valuations runs at `medium`, the level
     the migration guide suggests for multistep tool use. Its requests opt
     into the server-side refusal fallback, which re-runs a declined request
     on Sonnet 5 at the same price.
   Older models get no extra fields: `effort` is a 400 on Haiku 4.5. */
export const SERVER_FALLBACK_BETA = "server-side-fallback-2026-07-01";
const EFFORT_MODELS = { "claude-haiku-5-5": "medium", "claude-sonnet-5-5": "medium" };
const SERVER_FALLBACK_MODELS = new Set(["claude-sonnet-5-5"]);

export const modelRequestFields = (model, { effort } = {}) => {
  const fields = {};
  const headers = {};
  if (Object.prototype.hasOwnProperty.call(EFFORT_MODELS, model)) {
    fields.output_config = { effort: effort || EFFORT_MODELS[model] };
  }
  if (SERVER_FALLBACK_MODELS.has(model)) {
    fields.fallbacks = "default";
    headers["anthropic-beta"] = SERVER_FALLBACK_BETA;
  }
  return { fields, headers };
};

export const WEB_SEARCH_USD_PER_REQUEST = 10 / 1000;

/* These show up under usage.server_tool_use and have no per-call fee on
   top of tokens. Dynamic filtering's code execution is included when web
   search is on the request. Web fetch is token-only. Counts are still kept. */
export const SERVER_TOOLS_INCLUDED_IN_TOKENS = {
  code_execution_requests: "Code execution provisioned for dynamic filtering has no charge beyond input and output tokens.",
  web_fetch_requests: "Web fetch has no per-request fee; fetched content is billed as tokens.",
};

/* max_tokens sent on each Messages call. A server-side search loop can
   sample once per iteration, so output_tokens in `usage` can be up to
   max_uses × max_tokens, not max_tokens once. */
export const JOB_MAX_TOKENS = {
  /* Cited passages are short. 8000 was more output than the judgment reads,
     and each search iteration can sample up to this cap. 4000 held the
     answer alone on the 4.x models; the 5.5 models think first, and that
     thinking counts toward this cap, so 2000 more is left for it. */
  valuations: 6000,
  models: 6000,
  users: 6000,
  share: 6000,
  capital: 6000,
  energy: 6000,
};

const MTOK = 1_000_000;

const round6 = (n) => Math.round((n + Number.EPSILON) * 1e6) / 1e6;

const finiteOrZero = (value) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
};

/* Per-job env wins. Simple panels then default to Haiku even when
   ANTHROPIC_MODEL is set to Sonnet — that variable still selects valuations
   and any other non-simple model job. */
export const modelForJob = (jobId, env = process.env) => {
  const specific = env[`ANTHROPIC_MODEL_${String(jobId || "").toUpperCase()}`];
  if (typeof specific === "string" && specific.trim()) return specific.trim();
  if (SIMPLE_MODEL_JOBS.includes(jobId)) return HAIKU_MODEL;
  if (typeof env.ANTHROPIC_MODEL === "string" && env.ANTHROPIC_MODEL.trim()) return env.ANTHROPIC_MODEL.trim();
  return SONNET_MODEL;
};

export const DEFAULT_REFRESH_MAX_USD = 1;

export const refreshMaxUsd = (env = process.env) => {
  const raw = env.REFRESH_MAX_USD;
  if (raw == null || String(raw).trim() === "") return DEFAULT_REFRESH_MAX_USD;
  const n = Number(String(raw).trim());
  if (!Number.isFinite(n) || n < 0) {
    throw new Error(`REFRESH_MAX_USD must be a non-negative number, got ${JSON.stringify(raw)}`);
  }
  return n;
};

export const spendCapBlocks = (estimatedUsd, maxUsd) => Number(estimatedUsd) >= Number(maxUsd);

export const spendCapReason = (estimatedUsd, maxUsd) => {
  const spent = Number(estimatedUsd);
  const cap = Number(maxUsd);
  return `spend cap: running estimate $${spent.toFixed(4)} >= REFRESH_MAX_USD ${cap}; prior values kept`;
};

/* One continuation re-sends the whole paused context, which is where today's
   pause_turn calls picked up hundreds of thousands of input tokens. Stop
   after one, and don't start it when the partial reply is already usable. */
export const MAX_PAUSE_CONTINUATIONS = 1;

const billError = (error) => {
  const billed = error instanceof Error ? error : new Error(String(error));
  billed.billed = true;
  if (billed.httpStatus == null) billed.httpStatus = 200;
  return billed;
};

export async function callWithPauseCap({
  initialMessages,
  request,
  accept,
  maxContinuations = MAX_PAUSE_CONTINUATIONS,
  allowContinuation = () => ({ ok: true }),
}) {
  let messages = initialMessages;
  let continued = 0;
  for (;;) {
    let result;
    try {
      result = await request({ messages, continuation: continued });
    } catch (error) {
      /* A continuation is a second billed request. If it fails unpaid, the
         first request already was paid, so the job must not be searched again. */
      if (continued > 0 && error && typeof error === "object") {
        error.billed = true;
        if (error.httpStatus == null) error.httpStatus = 200;
      }
      throw error;
    }
    const content = result && result.content;
    const stopReason = result && result.stopReason;
    if (stopReason !== "pause_turn") {
      try {
        return await accept(content, stopReason);
      } catch (error) {
        throw billError(error);
      }
    }
    let usable = null;
    try { usable = await accept(content, stopReason); } catch (error) { usable = null; }
    if (usable != null) return usable;
    if (continued >= maxContinuations) {
      throw billError(new Error("anthropic pause_turn; continuation cap reached with no usable answer"));
    }
    const decision = await allowContinuation();
    if (!decision || decision.ok === false) {
      const error = billError(new Error(
        (decision && decision.message) || "anthropic pause_turn; continuation not started",
      ));
      if (decision && decision.aborted) error.aborted = true;
      if (decision && decision.spendCap) error.spendCap = true;
      throw error;
    }
    continued += 1;
    messages = [...messages, { role: "assistant", content }];
  }
}

/* `cache_creation_input_tokens` is the total. The 5-minute / 1-hour split
   lives on `cache_creation` when Anthropic sends it. Pricing the total and
   the split would bill the write twice, so the split wins. Without a split,
   the total is priced as a 5-minute write — that is the API default — and
   `assumed5m` says the rate was inferred. */
export const cacheWriteTokens = (usage) => {
  if (!usage || typeof usage !== "object") {
    return { ephemeral5m: null, ephemeral1h: null, assumed5m: false };
  }
  const creation = usage.cache_creation;
  const hasSplit = creation && typeof creation === "object" && (
    Number.isFinite(Number(creation.ephemeral_5m_input_tokens))
    || Number.isFinite(Number(creation.ephemeral_1h_input_tokens))
  );
  if (hasSplit) {
    return {
      ephemeral5m: finiteOrZero(creation.ephemeral_5m_input_tokens),
      ephemeral1h: finiteOrZero(creation.ephemeral_1h_input_tokens),
      assumed5m: false,
    };
  }
  const total = Number(usage.cache_creation_input_tokens);
  if (Number.isFinite(total) && total > 0) {
    return { ephemeral5m: total, ephemeral1h: 0, assumed5m: true };
  }
  return { ephemeral5m: 0, ephemeral1h: 0, assumed5m: false };
};

export const normalizeAnthropicUsage = (data) => {
  const usage = data && data.usage && typeof data.usage === "object" ? data.usage : null;
  const serverToolUse = {};
  if (usage && usage.server_tool_use && typeof usage.server_tool_use === "object") {
    for (const [key, value] of Object.entries(usage.server_tool_use)) serverToolUse[key] = value;
  }
  return {
    inputTokens: usage ? finiteOrZero(usage.input_tokens) : null,
    outputTokens: usage ? finiteOrZero(usage.output_tokens) : null,
    cacheCreationInputTokens: usage ? finiteOrZero(usage.cache_creation_input_tokens) : null,
    cacheReadInputTokens: usage ? finiteOrZero(usage.cache_read_input_tokens) : null,
    cacheCreation: usage && usage.cache_creation && typeof usage.cache_creation === "object"
      ? { ...usage.cache_creation }
      : null,
    cacheWrite: cacheWriteTokens(usage),
    serverToolUse,
    serviceTier: usage && typeof usage.service_tier === "string" ? usage.service_tier : null,
    usage,
  };
};

/* All input a request sent, for the Haiku 5.5 rate-card threshold. */
export const promptTokens = (normalized) => {
  if (!normalized) return 0;
  const cache = normalized.cacheWrite || {};
  const written = Number.isFinite(Number(normalized.cacheCreationInputTokens))
    ? Number(normalized.cacheCreationInputTokens)
    : finiteOrZero(cache.ephemeral5m) + finiteOrZero(cache.ephemeral1h);
  return finiteOrZero(normalized.inputTokens) + finiteOrZero(normalized.cacheReadInputTokens) + written;
};

/* The rate card a call is billed on. `longPromptCard` is set when the long
   card applied, so the record says why the price jumped. */
export const ratesForPrompt = (model, tokens) => {
  const base = MODEL_PRICES[model];
  if (!base) return null;
  const { longPrompt, ...card } = base;
  if (longPrompt && Number(tokens) > longPrompt.overTokens) {
    const { overTokens, ...longCard } = longPrompt;
    return { ...longCard, longPromptCard: overTokens };
  }
  return card;
};

const tokenUsd = (tokens, perMTok) => (Number(tokens) || 0) * perMTok / MTOK;

/* Prices one call from the table above. `estimatedUsd` is only the lines
   that have a rate. `estimateComplete` is false when the model is missing
   from the table, the provider omitted usage, a server-tool count has no
   rate, or the response says it was not standard global inference. */
export const estimateCallCost = (record) => {
  const unpriced = [];
  const notes = [];
  const normalized = record.inputTokens === undefined && record.usage
    ? { ...record, ...normalizeAnthropicUsage({ usage: record.usage }) }
    : record;
  const rates = ratesForPrompt(normalized.model, promptTokens(normalized));
  const server = normalized.serverToolUse || {};
  const webSearchRequests = finiteOrZero(server.web_search_requests);
  const searchUsd = webSearchRequests * WEB_SEARCH_USD_PER_REQUEST;

  if (!normalized.usage && normalized.inputTokens == null && normalized.outputTokens == null) {
    unpriced.push("usage-not-reported");
  }
  if (normalized.serviceTier && normalized.serviceTier !== "standard") {
    unpriced.push(`service_tier:${normalized.serviceTier}`);
    notes.push("Table is standard-tier list price.");
  }
  if (rates && rates.longPromptCard) {
    notes.push(`Prompt over ${rates.longPromptCard} tokens (input + cache reads + cache writes): priced on the long-prompt rate card. A server-tool loop reports its iterations summed, so this can overstate a call whose single requests each stayed under.`);
  }
  if (normalized.cacheWrite && normalized.cacheWrite.assumed5m) {
    notes.push("cache_creation_input_tokens priced as a 5-minute cache write; the response had no 5m/1h split.");
  }

  for (const [key, value] of Object.entries(server)) {
    if (key === "web_search_requests") continue;
    if (Object.prototype.hasOwnProperty.call(SERVER_TOOLS_INCLUDED_IN_TOKENS, key)) {
      if (typeof value === "number" && value > 0) notes.push(SERVER_TOOLS_INCLUDED_IN_TOKENS[key]);
      continue;
    }
    if (typeof value === "number" && value > 0) unpriced.push(`server_tool_use.${key}`);
  }

  if (!rates) {
    if (normalized.model) unpriced.push(`model:${normalized.model}`);
    return {
      estimatedUsd: round6(searchUsd),
      estimateComplete: false,
      unpriced,
      notes,
      webSearchUsd: round6(searchUsd),
      inputUsd: null,
      outputUsd: null,
      cacheReadUsd: null,
      cacheWrite5mUsd: null,
      cacheWrite1hUsd: null,
    };
  }

  const cache = normalized.cacheWrite || { ephemeral5m: 0, ephemeral1h: 0 };
  const inputUsd = tokenUsd(normalized.inputTokens, rates.inputPerMTok);
  const outputUsd = tokenUsd(normalized.outputTokens, rates.outputPerMTok);
  const cacheReadUsd = tokenUsd(normalized.cacheReadInputTokens, rates.cacheReadPerMTok);
  const cacheWrite5mUsd = tokenUsd(cache.ephemeral5m, rates.cacheWrite5mPerMTok);
  const cacheWrite1hUsd = tokenUsd(cache.ephemeral1h, rates.cacheWrite1hPerMTok);
  const estimatedUsd = inputUsd + outputUsd + cacheReadUsd + cacheWrite5mUsd + cacheWrite1hUsd + searchUsd;
  return {
    estimatedUsd: round6(estimatedUsd),
    estimateComplete: unpriced.length === 0,
    unpriced,
    notes,
    webSearchUsd: round6(searchUsd),
    inputUsd: round6(inputUsd),
    outputUsd: round6(outputUsd),
    cacheReadUsd: round6(cacheReadUsd),
    cacheWrite5mUsd: round6(cacheWrite5mUsd),
    cacheWrite1hUsd: round6(cacheWrite1hUsd),
  };
};

const addCount = (into, key, value) => {
  if (typeof value !== "number" || !Number.isFinite(value)) return false;
  into[key] = (into[key] || 0) + value;
  return true;
};

const blankJob = () => ({
  attempts: 0,
  inputTokens: 0,
  outputTokens: 0,
  cacheCreationInputTokens: 0,
  cacheReadInputTokens: 0,
  serverToolUse: {},
  durationMs: 0,
  stopReasons: [],
  estimatedUsd: 0,
  estimateComplete: true,
  unpriced: [],
  timedOut: false,
  billedAttempts: 0,
  unbilledAttempts: 0,
  likelyBilledAttempts: 0,
});

const addCallToJob = (job, call) => {
  job.attempts += 1;
  job.inputTokens += call.inputTokens || 0;
  job.outputTokens += call.outputTokens || 0;
  job.cacheCreationInputTokens += call.cacheCreationInputTokens || 0;
  job.cacheReadInputTokens += call.cacheReadInputTokens || 0;
  job.durationMs += call.durationMs || 0;
  if (call.stopReason && !job.stopReasons.includes(call.stopReason)) job.stopReasons.push(call.stopReason);
  if (call.estimatedUsd != null) job.estimatedUsd = round6(job.estimatedUsd + call.estimatedUsd);
  if (call.estimateComplete === false) job.estimateComplete = false;
  for (const item of call.unpriced || []) {
    if (!job.unpriced.includes(item)) job.unpriced.push(item);
  }
  for (const [key, value] of Object.entries(call.serverToolUse || {})) addCount(job.serverToolUse, key, value);
  if (call.billed === true) job.billedAttempts += 1;
  else if (call.billed === false) job.unbilledAttempts += 1;
  if (call.likelyBilled) job.likelyBilledAttempts += 1;
  if (call.aborted) job.timedOut = true;
};

export const priceTableStamp = () => ({
  source: PRICE_SOURCE,
  webSearchSource: WEB_SEARCH_PRICE_SOURCE,
  checked: PRICE_CHECKED,
  label: "Estimate from Claude API standard list prices, global inference, not batch. USD.",
  models: MODEL_PRICES,
  webSearchUsdPerRequest: WEB_SEARCH_USD_PER_REQUEST,
  serverToolsIncludedInTokens: SERVER_TOOLS_INCLUDED_IN_TOKENS,
});

export const summarizeUsage = (calls, {
  runAt = null,
  timedOut = [],
  wallClockMs = null,
  fatal = false,
  budget = null,
  spendCap = null,
} = {}) => {
  const jobs = {};
  const totals = blankJob();
  const unpriced = [];
  /* Typesafe rows stay on `calls` so the input-token log is in the file.
     They are not Anthropic usage, and a null output count must not mark
     the Anthropic estimate incomplete. */
  const priced = calls.filter((call) => call.provider !== "typesafe");
  for (const call of priced) {
    if (!jobs[call.jobId]) jobs[call.jobId] = blankJob();
    addCallToJob(jobs[call.jobId], call);
    addCallToJob(totals, call);
    for (const item of call.unpriced || []) {
      if (!unpriced.includes(item)) unpriced.push(item);
    }
  }
  for (const id of timedOut) {
    if (!jobs[id]) jobs[id] = blankJob();
    jobs[id].timedOut = true;
  }
  const tokensIncomplete = priced.some((call) => call.inputTokens == null || call.outputTokens == null);
  let estimateComplete = totals.estimateComplete && !tokensIncomplete;
  /* A job cut off before its response was read has no meter reading.
     Anthropic may still have billed the in-flight request. */
  for (const id of timedOut) {
    const job = jobs[id];
    const recorded = job && job.attempts > 0 && !job.unpriced.includes("usage-not-reported");
    if (!recorded) {
      estimateComplete = false;
      if (!unpriced.includes("timed-out")) unpriced.push("timed-out");
    }
  }
  return {
    runAt,
    fatal: Boolean(fatal),
    wallClockMs,
    budget,
    timedOut: [...timedOut],
    priceTable: priceTableStamp(),
    ...(spendCap ? { spendCap } : {}),
    calls,
    jobs,
    totals: {
      calls: priced.length,
      inputTokens: totals.inputTokens,
      outputTokens: totals.outputTokens,
      cacheCreationInputTokens: totals.cacheCreationInputTokens,
      cacheReadInputTokens: totals.cacheReadInputTokens,
      serverToolUse: totals.serverToolUse,
      summedCallDurationMs: totals.durationMs,
      wallClockMs,
      estimatedUsd: totals.estimatedUsd,
      estimateComplete,
      unpriced,
      tokensIncomplete,
      billedAttempts: totals.billedAttempts,
      unbilledAttempts: totals.unbilledAttempts,
      likelyBilledAttempts: totals.likelyBilledAttempts,
    },
  };
};

/* Search-fee and output-token ceiling for one attempt and no retry.
   Each job is priced on the model it will actually call. Output assumes
   every search iteration emits a full max_tokens and that
   usage.output_tokens sums those iterations. Input tokens are not capped
   by this code and are not in the figure. */
export const nightlyCapCeiling = ({ includeShare = false, env = {} } = {}) => {
  const jobs = MODEL_JOB_ORDER.filter((id) => includeShare || id !== "share");
  const byJob = {};
  let searches = 0;
  let outputTokensAtCap = 0;
  let outputUsdRaw = 0;
  let outputKnown = true;
  for (const id of jobs) {
    const model = modelForJob(id, env);
    /* A ceiling, so a model with a long-prompt card is priced on it. */
    const base = MODEL_PRICES[model];
    const rates = base && base.longPrompt ? base.longPrompt : base;
    const uses = SEARCH_MAX_USES[id];
    const maxTokens = JOB_MAX_TOKENS[id];
    const outputTokens = uses * maxTokens;
    searches += uses;
    outputTokensAtCap += outputTokens;
    if (!rates) outputKnown = false;
    else outputUsdRaw += outputTokens * rates.outputPerMTok / MTOK;
    byJob[id] = { model, searches: uses, outputTokensAtCap: outputTokens };
  }
  const searchUsd = round6(searches * WEB_SEARCH_USD_PER_REQUEST);
  const outputUsd = outputKnown ? round6(outputUsdRaw) : null;
  return {
    jobs,
    byJob,
    searches,
    searchUsd,
    outputTokensAtCap,
    outputUsd,
    usdExcludingInput: outputUsd == null ? null : round6(searchUsd + outputUsd),
    inputTokens: "uncapped",
    attempts: 1,
  };
};

/* The non-streaming Messages API returns `usage` only on the completed
   response body. Aborting the HTTP request does not yield a partial meter.
   Streaming would expose `message_start` usage before the end, and this
   client does not stream. Record the elapsed time and that the request
   was already sent, and do not store a measured $0. */
export const ABORT_UNMETERED_NOTE =
  "Non-streaming Messages returns usage only on the completed response. This request was aborted before that body was read, so its token cost was not measured. The request had already been sent and was likely billed.";

export const abortedUnmetered = (durationMs, cost = {}) => {
  const unpriced = [...(cost.unpriced || [])];
  for (const item of ["usage-not-reported", "aborted-likely-billed"]) {
    if (!unpriced.includes(item)) unpriced.push(item);
  }
  const notes = [...(cost.notes || [])];
  if (!notes.includes(ABORT_UNMETERED_NOTE)) notes.push(ABORT_UNMETERED_NOTE);
  return {
    ...cost,
    estimatedUsd: null,
    estimateComplete: false,
    unpriced,
    notes,
    likelyBilled: true,
    billed: null,
    aborted: true,
    error: `aborted after ${durationMs}ms; response was not read; request was likely billed`,
  };
};

const usageLogLine = (record) => JSON.stringify({
  source: "state-of-ai-briefing",
  event: "anthropic_usage",
  ...record,
});

export const createUsageLog = ({ now = Date.now, log = (line) => console.log(line) } = {}) => {
  const calls = [];
  const open = new Map();
  const keyOf = (record) => `${record.jobId}:${record.attempt}:${record.continuation || 0}`;
  return {
    calls,
    estimatedUsd() {
      return round6(calls.reduce((sum, call) => sum + (Number(call.estimatedUsd) || 0), 0));
    },
    start(partial) {
      open.set(keyOf(partial), { continuation: 0, ...partial, startedAt: now() });
    },
    finish(record) {
      const key = keyOf(record);
      open.delete(key);
      if (calls.some((call) => keyOf(call) === key)) return;
      calls.push(record);
      log(usageLogLine(record));
    },
    abortOpen() {
      for (const [key, partial] of open) {
        const durationMs = Math.max(0, now() - partial.startedAt);
        const record = {
          jobId: partial.jobId,
          attempt: partial.attempt,
          continuation: partial.continuation || 0,
          model: partial.model || null,
          durationMs,
          stopReason: null,
          httpStatus: null,
          inputTokens: null,
          outputTokens: null,
          cacheCreationInputTokens: null,
          cacheReadInputTokens: null,
          cacheCreation: null,
          cacheWrite: { ephemeral5m: null, ephemeral1h: null, assumed5m: false },
          serverToolUse: {},
          serviceTier: null,
          usage: null,
          ...abortedUnmetered(durationMs),
        };
        open.delete(key);
        calls.push(record);
        log(usageLogLine(record));
      }
    },
    summary(extra) {
      return summarizeUsage(calls, extra);
    },
  };
};

const truncate = (value, n = 500) => {
  const text = String(value || "");
  return text.length > n ? `${text.slice(0, n - 1)}…` : text;
};

/* One Messages call. Records provider usage whether the reply parsed or
   not. A non-2xx body that itself carries `usage` is kept and marked billed. */
export const postAnthropicMessage = async ({
  fetchImpl = fetch,
  apiKey,
  model,
  prompt,
  maxTokens,
  tool,
  jobId,
  attempt,
  continuation = 0,
  messages = null,
  effort,
  signal,
  usageLog,
  now = Date.now,
}) => {
  const started = now();
  const shape = modelRequestFields(model, { effort });
  const wireMessages = Array.isArray(messages) && messages.length
    ? messages
    : [{ role: "user", content: prompt }];
  usageLog.start({ jobId, attempt, continuation, model });
  const finishError = (fields) => {
    const durationMs = Math.max(0, now() - started);
    const normalized = normalizeAnthropicUsage(fields.data);
    const sawUsage = Boolean(fields.data && fields.data.usage);
    let cost = estimateCallCost({ model, ...normalized });
    let billed = fields.billed;
    let aborted = Boolean(fields.aborted);
    let likelyBilled = false;
    let errorText = fields.error ? truncate(fields.error) : null;
    if (aborted && !sawUsage) {
      const marked = abortedUnmetered(durationMs, cost);
      cost = marked;
      billed = marked.billed;
      aborted = true;
      likelyBilled = true;
      errorText = marked.error;
    }
    const record = {
      jobId,
      attempt,
      continuation,
      model,
      durationMs,
      stopReason: fields.data && fields.data.stop_reason || null,
      httpStatus: fields.httpStatus ?? null,
      ...normalized,
      ...cost,
      billed,
      likelyBilled,
      aborted,
      error: errorText,
    };
    usageLog.finish(record);
    const error = new Error(fields.message);
    error.httpStatus = record.httpStatus;
    error.billed = fields.billed === true;
    error.aborted = Boolean(fields.aborted);
    error.usageRecord = record;
    return error;
  };

  let res;
  try {
    res = await fetchImpl("https://api.anthropic.com/v1/messages", {
      method: "POST",
      signal,
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
        ...shape.headers,
      },
      body: JSON.stringify({
        model,
        max_tokens: maxTokens,
        messages: wireMessages,
        ...(tool ? { tools: [tool] } : {}),
        ...shape.fields,
      }),
    });
  } catch (e) {
    const aborted = Boolean(signal && signal.aborted) || e.name === "AbortError";
    throw finishError({
      data: null,
      httpStatus: null,
      billed: null,
      aborted,
      error: e.message,
      message: aborted ? "time budget exhausted" : `anthropic network: ${e.message}`,
    });
  }

  const text = await res.text();
  let data = null;
  try { data = JSON.parse(text); } catch (e) { data = null; }
  const sawUsage = Boolean(data && data.usage);
  if (!res.ok) {
    throw finishError({
      data,
      httpStatus: res.status,
      billed: sawUsage,
      aborted: false,
      error: text,
      message: `anthropic ${res.status}: ${text}`,
    });
  }
  if (!data || !data.content) {
    throw finishError({
      data,
      httpStatus: res.status,
      billed: sawUsage,
      aborted: false,
      error: "empty response",
      message: "empty response",
    });
  }

  const normalized = normalizeAnthropicUsage(data);
  const cost = estimateCallCost({ model, ...normalized });
  const record = {
    jobId,
    attempt,
    continuation,
    model,
    durationMs: Math.max(0, now() - started),
    stopReason: data.stop_reason || null,
    httpStatus: res.status,
    ...normalized,
    ...cost,
    billed: true,
    aborted: false,
    error: null,
  };
  usageLog.finish(record);
  return { content: data.content, stopReason: data.stop_reason || null, usageRecord: record };
};
