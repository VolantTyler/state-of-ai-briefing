/* From raw headlines to scored events.

   1. Drop what was already judged (seen ids, kept 14 days).
   2. Keyword pre-filter in plain code: an item must name a tracked entity
      or carry a strong trigger phrase. This is what keeps the model prompt
      small (and under Haiku 5.5's 100K short-prompt card).
   3. Merge near-duplicate headlines so one story from five outlets is one
      item with five sources.
   4. One Haiku 5.5 call, no tools, scores each item 0–3 and names the panel.

   The event the site shows is the outlet's own headline and link. The model
   only scores and routes; it writes no prose that ships. */

import { createHash } from "node:crypto";
import { sanitizeMetric } from "./metrics.js";

export const SEEN_TTL_DAYS = 14;
export const EVENT_TTL_DAYS = 14;
export const MAX_EVENTS = 60;
export const MAX_TRIAGE_ITEMS = 60;
export const SHOW_MATERIALITY = 2;

/* Panel ids match the dashboard. `other` is notable AI news no panel owns. */
export const TRIAGE_PANELS = {
  valuations: "private valuations, funding rounds, IPO pricing and market caps of AI companies",
  markets: "public AI and chip stocks, earnings, index moves",
  models: "frontier model releases and benchmark leaderboards",
  users: "user counts for AI assistants",
  share: "market share between AI assistants",
  storeRanks: "app store rankings of AI apps",
  capital: "AI company revenue, hyperscaler capex, large deals and M&A",
  energy: "data center build-out, gigawatt campuses, power deals, grid",
  china: "Chinese AI labs and their models, chips and funding",
  other: "notable AI news no panel above covers (regulation, research milestones, enterprise adoption)",
};

const ENTITY_WORDS = [
  "anthropic", "claude", "openai", "chatgpt", "gpt-", "xai", "grok", "deepmind", "gemini", "databricks",
  "nvidia", "amd", "broadcom", "tsmc", "coreweave", "nebius", "oracle", "microsoft", "alphabet", "google",
  "amazon", "aws", "meta", "llama", "mistral", "deepseek", "moonshot", "kimi", "qwen", "alibaba", "zhipu",
  "minimax", "hugging face", "perplexity", "cursor", "anduril", "stargate", "colossus", "hyperion", "fairwater",
  "artificial intelligence", " ai ", "ai-", "llm", "data center", "datacenter", "data centre",
];

/* Strong triggers pass the filter even without an entity: they are rare
   and nearly always on-topic in these feeds. Weak ones need an entity. */
const STRONG_TRIGGERS = [
  "s-1", "f-1", "424b4", "ipo", "files to go public", "prices shares", "begins trading", "gigawatt",
  "millennium prize", "fortune 500", "acquire", "acquisition", "merger",
];
const WEAK_TRIGGERS = [
  "valuation", "funding", "raises", "round", "billion", "trillion", "market cap", "revenue", "capex",
  "launch", "releases", "benchmark", "leaderboard", " gw", "megawatt", "campus", "breaks ground", "energized",
  "power", "nuclear", "users", "weekly active", "app store", "export", "chip", "regulat", "lawsuit",
];

export const itemId = (url) => createHash("sha1").update(String(url).trim()).digest("hex").slice(0, 16);

const haystack = (item) => ` ${`${item.title} ${item.snippet || ""}`.toLowerCase()} `;

export const prefilterScore = (item) => {
  const text = haystack(item);
  const entity = ENTITY_WORDS.some((w) => text.includes(w));
  const strong = STRONG_TRIGGERS.filter((w) => text.includes(w)).length;
  const weak = WEAK_TRIGGERS.filter((w) => text.includes(w)).length;
  if (item.sourceId === "edgar") return 3 + strong; /* the query already scoped it to AI filings */
  if (!entity && !strong) return 0;
  if (entity && !strong && !weak) return 0;
  return (entity ? 1 : 0) + strong * 2 + Math.min(weak, 3);
};

const words = (title) => new Set(String(title).toLowerCase().replace(/[^a-z0-9$%. ]+/g, " ").split(/\s+/).filter((w) => w.length > 2));

const jaccard = (a, b) => {
  let both = 0;
  for (const w of a) if (b.has(w)) both += 1;
  const union = a.size + b.size - both;
  return union ? both / union : 0;
};

/* Greedy clustering by headline overlap. The first item of a cluster is the
   one with the most specific outlet (not Google News' aggregate label). */
export const mergeDuplicates = (items, threshold = 0.55) => {
  const clusters = [];
  for (const item of items) {
    const w = words(item.title);
    const home = clusters.find((c) => jaccard(c.words, w) >= threshold);
    if (home) {
      home.item.sources.push({ outlet: item.outlet, url: item.url });
      if (item.id) home.item.memberIds.push(item.id);
      for (const word of w) home.words.add(word);
    } else {
      clusters.push({ words: w, item: { ...item, sources: [{ outlet: item.outlet, url: item.url }], memberIds: item.id ? [item.id] : [] } });
    }
  }
  return clusters.map((c) => c.item);
};

/* New, on-topic, merged, capped. `seen` is { [id]: firstSeenIso }.
   `droppedIds` are the off-topic ones, safe to mark seen now. On-topic
   headlines past the cap are in neither list, so the next scan sees them
   again. Each candidate's `memberIds` are the headlines merged into it. */
export const selectForTriage = (items, seen, { max = MAX_TRIAGE_ITEMS } = {}) => {
  const fresh = [];
  const ids = new Set();
  const droppedIds = [];
  for (const item of items) {
    const id = itemId(item.url);
    if (seen[id] || ids.has(id)) continue;
    ids.add(id);
    const score = prefilterScore(item);
    if (score > 0) fresh.push({ ...item, id, score });
    else droppedIds.push(id);
  }
  const merged = mergeDuplicates(fresh.sort((a, b) => b.score - a.score));
  return { newIds: [...ids], droppedIds, candidates: merged.slice(0, max) };
};

export const pruneSeen = (seen, nowMs, ttlDays = SEEN_TTL_DAYS) => {
  const cutoff = nowMs - ttlDays * 86_400_000;
  const out = {};
  for (const [id, at] of Object.entries(seen || {})) {
    if (Date.parse(at) >= cutoff) out[id] = at;
  }
  return out;
};

export const triagePrompt = (candidates, todayIso) => {
  const panels = Object.entries(TRIAGE_PANELS).map(([id, desc]) => `- ${id}: ${desc}`).join("\n");
  const list = candidates.map((c, i) => {
    const date = c.publishedAt ? c.publishedAt.slice(0, 10) : "undated";
    const extra = c.sources.length > 1 ? ` [${c.sources.length} outlets]` : "";
    const snippet = c.snippet ? ` — ${c.snippet.slice(0, 200)}` : "";
    return `${i}. (${date}, ${c.outlet}${extra}) ${c.title}${snippet}`;
  }).join("\n");
  return `You triage AI-industry headlines for a dashboard. Today is ${todayIso}.

Dashboard panels:
${panels}

For each headline below, decide which single panel it affects and how material it is:
3 = a figure a panel shows should change now (an IPO prices, a large round closes at a stated valuation, a gigawatt campus comes online or is cancelled, a new model tops a leaderboard, an official milestone is reached)
2 = notable news a reader of that panel should see, but no number changes yet
1 = minor or incremental
0 = not about the AI industry, an opinion piece, or a rumor with no named source

Judge only from the headline and snippet. Do not guess facts that are not stated.

Most headlines carry no metric. Only when a headline scored 2 or 3 reports a measurable milestone that no panel tracks and that would be worth following over time (for example, the share of Fortune 500 companies using a given assistant, or how many famous open math problems AI systems have solved), add "metric":{"name":"short name","question":"one question whose answer is the current figure","unit":"%"} to that item.

Headlines:
${list}

Reply with one JSON object and nothing else: {"items":[{"i":0,"panel":"valuations","materiality":3}]}. Include every headline once.`;
};

/* Accepts the model's object, keeps only well-formed rows for known items. */
export const parseTriage = (parsed, candidates) => {
  const rows = parsed && Array.isArray(parsed.items) ? parsed.items : [];
  const out = new Map();
  for (const row of rows) {
    const i = Number(row && row.i);
    if (!Number.isInteger(i) || i < 0 || i >= candidates.length || out.has(i)) continue;
    const panel = Object.prototype.hasOwnProperty.call(TRIAGE_PANELS, row.panel) ? row.panel : "other";
    const m = Math.round(Number(row.materiality));
    const materiality = Number.isFinite(m) ? Math.max(0, Math.min(3, m)) : 0;
    const metric = materiality >= 2 ? sanitizeMetric(row.metric) : null;
    out.set(i, { panel, materiality, ...(metric ? { metric } : {}) });
  }
  return out;
};

/* Builds event rows from scored candidates and merges them into the stored
   list: newest first, expired dropped, capped. */
export const toEvents = (candidates, scores, scannedAt) => candidates
  .map((c, i) => ({ c, s: scores.get(i) }))
  .filter(({ s }) => s && s.materiality >= SHOW_MATERIALITY)
  .map(({ c, s }) => ({
    id: c.id,
    title: c.title,
    url: c.url,
    outlet: c.outlet,
    sources: c.sources.slice(0, 6),
    publishedAt: c.publishedAt || scannedAt,
    seenAt: scannedAt,
    panel: s.panel,
    materiality: s.materiality,
    ...(s.metric ? { metric: s.metric } : {}),
  }));

export const mergeEvents = (existing, incoming, nowMs) => {
  const cutoff = nowMs - EVENT_TTL_DAYS * 86_400_000;
  const byId = new Map();
  for (const e of [...(existing || []), ...incoming]) {
    if (!e || !e.id || Date.parse(e.publishedAt || e.seenAt) < cutoff) continue;
    if (!byId.has(e.id)) byId.set(e.id, e);
  }
  return [...byId.values()]
    .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt))
    .slice(0, MAX_EVENTS);
};
