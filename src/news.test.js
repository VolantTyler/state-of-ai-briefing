import assert from "node:assert/strict";
import test from "node:test";
import { parseEdgar, parseFeed, parseGdelt, parseHn, sourceUrl } from "./news-sources.js";
import {
  itemId, mergeDuplicates, mergeEvents, parseTriage, prefilterScore, pruneSeen, selectForTriage, toEvents, triagePrompt,
} from "./news-triage.js";
import { EVENTS_PATH, STATE_PATH, runNewsScan } from "./news-scan.js";
import { recentEvents } from "./news-events.js";

const NOW = Date.parse("2026-11-30T12:41:00Z");
const feedSource = { id: "techcrunch-ai", label: "TechCrunch AI", kind: "feed", url: "https://feed.example/rss" };

const RSS = `<?xml version="1.0"?><rss version="2.0"><channel><title>x</title>
<item><title><![CDATA[Anthropic prices IPO at $83 &amp; raises $81B]]></title><link>https://example.com/a</link>
<pubDate>Wed, 18 Nov 2026 21:00:00 GMT</pubDate><description>&lt;p&gt;The listing values the lab at $1.27T.&lt;/p&gt;</description></item>
<item><title>No link here</title></item>
</channel></rss>`;

const ATOM = `<feed xmlns="http://www.w3.org/2005/Atom"><entry><title>Meta energizes Hyperion phase 2</title>
<link rel="alternate" href="https://example.com/b"/><updated>2026-11-29T10:00:00Z</updated><summary>1.5 GW online</summary></entry></feed>`;

test("RSS and Atom items parse with decoded text, and items without a link are dropped", () => {
  const items = parseFeed(RSS, feedSource);
  assert.equal(items.length, 1);
  assert.equal(items[0].title, "Anthropic prices IPO at $83 & raises $81B");
  assert.equal(items[0].url, "https://example.com/a");
  assert.equal(items[0].publishedAt, "2026-11-18T21:00:00.000Z");
  assert.equal(items[0].snippet, "The listing values the lab at $1.27T.");

  const atom = parseFeed(ATOM, { id: "register-dc", label: "The Register", kind: "feed" });
  assert.equal(atom[0].url, "https://example.com/b");
  assert.equal(atom[0].snippet, "1.5 GW online");
});

test("Google News titles lose the outlet suffix, which becomes the outlet", () => {
  const xml = `<rss><channel><item><title>OpenAI files confidentially for IPO - Reuters</title><link>https://news.google.com/x</link><source url="https://reuters.com">Reuters</source></item></channel></rss>`;
  const [item] = parseFeed(xml, { id: "gn-ipo", label: "Google News · AI IPOs", kind: "feed" });
  assert.equal(item.title, "OpenAI files confidentially for IPO");
  assert.equal(item.outlet, "Reuters");
});

test("EDGAR, GDELT and Hacker News JSON map to items", () => {
  const edgar = parseEdgar({ hits: { hits: [{ _source: { adsh: "0001234567-26-000123", ciks: ["0001234567"], display_names: ["OpenAI Group PBC  (CIK 0001234567)"], form: "S-1", file_date: "2026-11-28" } }] } }, { id: "edgar", label: "SEC EDGAR" });
  assert.equal(edgar[0].title, "OpenAI Group PBC files S-1");
  assert.equal(edgar[0].url, "https://www.sec.gov/Archives/edgar/data/1234567/000123456726000123/0001234567-26-000123-index.htm");

  const gdelt = parseGdelt({ articles: [{ title: "x AI data center gigawatt", url: "https://e.com/g", domain: "e.com", seendate: "20261130T081500Z" }] }, { id: "gdelt", label: "GDELT" });
  assert.equal(gdelt[0].publishedAt, "2026-11-30T08:15:00.000Z");

  const hn = parseHn({ hits: [{ title: "Show HN", objectID: "42", points: 300, created_at: "2026-11-30T01:00:00Z" }] }, { id: "hn" });
  assert.equal(hn[0].url, "https://news.ycombinator.com/item?id=42");
});

test("the EDGAR query gets a date window ending today", () => {
  const url = sourceUrl({ kind: "edgar", url: "https://efts.sec.gov/LATEST/search-index?q=x&dateRange=custom", windowDays: 3 }, NOW);
  assert.match(url, /startdt=2026-11-27&enddt=2026-11-30$/);
});

test("the pre-filter keeps entity + trigger and strong triggers, drops the rest", () => {
  assert.ok(prefilterScore({ title: "Anthropic raises at $400 billion valuation" }) > 0);
  assert.ok(prefilterScore({ title: "Startup files S-1 for IPO" }) > 0);
  assert.equal(prefilterScore({ title: "Local bakery wins award" }), 0);
  assert.equal(prefilterScore({ title: "What I learned using ChatGPT" }), 0);
});

test("near-duplicate headlines merge into one item with every outlet", () => {
  const merged = mergeDuplicates([
    { title: "Anthropic prices IPO at $83 a share", outlet: "CNBC", url: "https://a" },
    { title: "Anthropic prices its IPO at $83 per share", outlet: "Reuters", url: "https://b" },
    { title: "Nvidia to buy Hugging Face", outlet: "FT", url: "https://c" },
  ]);
  assert.equal(merged.length, 2);
  assert.deepEqual(merged[0].sources.map((s) => s.outlet), ["CNBC", "Reuters"]);
});

test("seen headlines are skipped and seen ids expire after 14 days", () => {
  const items = [
    { title: "OpenAI files S-1", url: "https://x/1", outlet: "A" },
    { title: "OpenAI raises funding round at record valuation", url: "https://x/2", outlet: "B" },
  ];
  const seen = { [itemId("https://x/1")]: "2026-11-29T00:00:00Z" };
  const { newIds, droppedIds, candidates } = selectForTriage(items, seen);
  assert.deepEqual(newIds, [itemId("https://x/2")]);
  assert.deepEqual(droppedIds, []);
  assert.deepEqual(candidates[0].memberIds, [itemId("https://x/2")]);
  assert.equal(candidates.length, 1);
  assert.deepEqual(Object.keys(pruneSeen({ a: "2026-11-01T00:00:00Z", b: "2026-11-29T00:00:00Z" }, NOW)), ["b"]);
});

test("triage rows are validated: unknown panels become other, scores are clamped, strays ignored", () => {
  const candidates = [{ id: "a" }, { id: "b" }];
  const scores = parseTriage({ items: [
    { i: 0, panel: "valuations", materiality: 3 },
    { i: 1, panel: "made-up", materiality: 9 },
    { i: 7, panel: "energy", materiality: 3 },
    { i: 0, panel: "energy", materiality: 1 },
  ] }, candidates);
  assert.deepEqual(scores.get(0), { panel: "valuations", materiality: 3 });
  assert.deepEqual(scores.get(1), { panel: "other", materiality: 3 });
  assert.equal(scores.size, 2);
});

test("the triage prompt numbers every headline and asks for JSON only", () => {
  const prompt = triagePrompt([{ title: "T", outlet: "O", sources: [{}, {}], publishedAt: "2026-11-30T00:00:00Z", snippet: "S" }], "2026-11-30");
  assert.match(prompt, /0\. \(2026-11-30, O \[2 outlets\]\) T — S/);
  assert.match(prompt, /Reply with one JSON object/);
});

test("events below materiality 2 are not kept; old events expire; newest first", () => {
  const candidates = [
    { id: "a", title: "A", url: "https://a", outlet: "X", sources: [], publishedAt: "2026-11-30T10:00:00Z" },
    { id: "b", title: "B", url: "https://b", outlet: "X", sources: [], publishedAt: "2026-11-30T09:00:00Z" },
  ];
  const scores = new Map([[0, { panel: "valuations", materiality: 3 }], [1, { panel: "other", materiality: 1 }]]);
  const incoming = toEvents(candidates, scores, "2026-11-30T12:41:00Z");
  assert.deepEqual(incoming.map((e) => e.id), ["a"]);
  const merged = mergeEvents([{ id: "old", publishedAt: "2026-11-01T00:00:00Z" }, { id: "c", publishedAt: "2026-11-30T11:00:00Z" }], incoming, NOW);
  assert.deepEqual(merged.map((e) => e.id), ["c", "a"]);
});

test("the strip shows the last 7 days, most material first, and skips bad links", () => {
  const rows = recentEvents([
    { id: "1", title: "a", url: "https://a", materiality: 2, publishedAt: "2026-11-30T10:00:00Z" },
    { id: "2", title: "b", url: "https://b", materiality: 3, publishedAt: "2026-11-29T10:00:00Z" },
    { id: "3", title: "c", url: "javascript:alert(1)", materiality: 3, publishedAt: "2026-11-30T10:00:00Z" },
    { id: "4", title: "d", url: "https://d", materiality: 3, publishedAt: "2026-11-20T10:00:00Z" },
  ], NOW);
  assert.deepEqual(rows.map((e) => e.id), ["2", "1"]);
});

/* ——— End to end, with fake sources, model and repo ——— */

const fakeContents = (files = {}) => {
  const writes = [];
  return {
    writes,
    readJson: async (path, fallback) => (files[path] ? JSON.parse(files[path]) : fallback),
    write: async (path, text) => { writes.push({ path, text }); files[path] = text; },
    read: async (path) => ({ sha: files[path] ? "s" : null, text: files[path] || null }),
    put: async (path, text) => { writes.push({ path, text }); files[path] = text; },
  };
};

const jsonRes = (body, status = 200) => ({
  ok: status < 300, status,
  json: async () => body,
  text: async () => (typeof body === "string" ? body : JSON.stringify(body)),
});

const scanSources = [feedSource];

const anthropicReply = (items) => jsonRes({
  content: [{ type: "thinking", thinking: "", signature: "s" }, { type: "text", text: JSON.stringify({ items }) }],
  stop_reason: "end_turn",
  usage: { input_tokens: 2000, output_tokens: 200 },
});

test("a scan scores new headlines with one Haiku call and writes events and state", async () => {
  const bodies = [];
  const fetchImpl = async (url, init) => {
    if (url.includes("api.anthropic.com")) { bodies.push(JSON.parse(init.body)); return anthropicReply([{ i: 0, panel: "valuations", materiality: 3 }]); }
    return jsonRes(RSS);
  };
  const contents = fakeContents();
  const result = await runNewsScan({ env: { ANTHROPIC_API_KEY: "k" }, fetchImpl, now: () => NOW, contents, sources: scanSources, log: () => {} });
  assert.equal(result.ok, true);
  assert.equal(bodies.length, 1);
  assert.equal(bodies[0].model, "claude-haiku-5-5");
  assert.equal(bodies[0].tools, undefined);
  assert.deepEqual(bodies[0].output_config, { effort: "low" });
  const events = JSON.parse(contents.writes.find((w) => w.path === EVENTS_PATH).text).events;
  assert.equal(events[0].title, "Anthropic prices IPO at $83 & raises $81B");
  const state = JSON.parse(contents.writes.find((w) => w.path === STATE_PATH).text);
  assert.equal(Object.keys(state.seen).length, 1);
  assert.equal(state.lastScan.sources[0].ok, true);
});

test("a second scan of the same headlines makes no model call and does not rewrite events", async () => {
  let modelCalls = 0;
  const fetchImpl = async (url) => {
    if (url.includes("api.anthropic.com")) { modelCalls += 1; return anthropicReply([{ i: 0, panel: "valuations", materiality: 3 }]); }
    return jsonRes(RSS);
  };
  const contents = fakeContents();
  await runNewsScan({ env: { ANTHROPIC_API_KEY: "k" }, fetchImpl, now: () => NOW, contents, sources: scanSources, log: () => {} });
  contents.writes.length = 0;
  await runNewsScan({ env: { ANTHROPIC_API_KEY: "k" }, fetchImpl, now: () => NOW + 4 * 3_600_000, contents, sources: scanSources, log: () => {} });
  assert.equal(modelCalls, 1);
  assert.deepEqual(contents.writes.map((w) => w.path), [STATE_PATH]);
});

test("a failed triage leaves headlines unseen for the next scan, and a dead source is recorded", async () => {
  const fetchImpl = async (url) => {
    if (url.includes("api.anthropic.com")) return jsonRes({ type: "error", error: { message: "overloaded" } }, 529);
    if (url.includes("dead")) return jsonRes("nope", 403);
    return jsonRes(RSS);
  };
  const contents = fakeContents();
  const result = await runNewsScan({
    env: { ANTHROPIC_API_KEY: "k" }, fetchImpl, now: () => NOW, contents,
    sources: [...scanSources, { id: "dead", label: "Dead", kind: "feed", url: "https://dead" }], log: () => {},
  });
  assert.equal(result.ok, false);
  const state = JSON.parse(contents.writes.find((w) => w.path === STATE_PATH).text);
  assert.deepEqual(state.seen, {});
  assert.deepEqual(state.lastScan.sources.map((s) => s.ok), [true, false]);
  assert.equal(contents.writes.some((w) => w.path === EVENTS_PATH), false);
});

test("only scored headlines are marked seen: overflow past the cap and skipped items wait", () => {
  const items = [
    { title: "Anthropic raises funding at a new valuation", url: "https://x/a", outlet: "A" },
    { title: "OpenAI raises funding at a new valuation round", url: "https://x/b", outlet: "B" },
    { title: "Weather is nice today", url: "https://x/c", outlet: "C" },
  ];
  const { droppedIds, candidates } = selectForTriage(items, {}, { max: 1 });
  assert.deepEqual(droppedIds, [itemId("https://x/c")]);
  assert.equal(candidates.length, 1);
});

test("a reply that skips a candidate leaves it unseen for the next scan", async () => {
  const two = `<rss><channel>
<item><title>Anthropic prices IPO at $83 per share</title><link>https://e.com/1</link><pubDate>Mon, 30 Nov 2026 10:00:00 GMT</pubDate></item>
<item><title>Nvidia data center revenue sets a record</title><link>https://e.com/2</link><pubDate>Mon, 30 Nov 2026 09:00:00 GMT</pubDate></item>
</channel></rss>`;
  const fetchImpl = async (url) => (url.includes("api.anthropic.com")
    ? anthropicReply([{ i: 0, panel: "valuations", materiality: 3 }])
    : jsonRes(two));
  const contents = fakeContents();
  await runNewsScan({ env: { ANTHROPIC_API_KEY: "k" }, fetchImpl, now: () => NOW, contents, sources: scanSources, log: () => {} });
  const state = JSON.parse(contents.writes.find((w) => w.path === STATE_PATH).text);
  assert.equal(Object.keys(state.seen).length, 1);
});
