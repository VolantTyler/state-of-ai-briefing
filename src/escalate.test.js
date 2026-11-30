import assert from "node:assert/strict";
import test from "node:test";
import { MAX_ESCALATIONS_PER_DAY, eventContextFor, planEscalation } from "./news-escalate.js";
import { addSpend, monthSpend, monthlyMaxUsd, recordSpend } from "./spend-ledger.js";
import { STATE_PATH, runNewsScan } from "./news-scan.js";
import { LEDGER_PATH } from "./spend-ledger.js";

const NOW = Date.parse("2026-11-30T12:41:00Z");
const ev = (id, panel, materiality = 3) => ({
  id, panel, materiality, title: `Headline ${id}`, url: `https://e.com/${id}`, outlet: "Reuters", publishedAt: "2026-11-30T10:00:00Z",
});

test("only materiality-3 events on panels with a refresh job escalate, one dispatch per panel", () => {
  const plan = planEscalation({
    events: [ev("a", "valuations"), ev("b", "valuations"), ev("c", "energy", 2), ev("d", "storeRanks"), ev("e", "other")],
    nowMs: NOW, ceilingUsd: 10,
  });
  assert.deepEqual(plan.jobs, ["valuations"]);
  assert.deepEqual(plan.context.valuations.map((h) => h.url), ["https://e.com/a", "https://e.com/b"]);
  assert.equal(plan.skipped.length, 2);
});

test("a panel refreshed in the last 12 hours waits, and the day allows at most 3 panels", () => {
  const history = [{ at: "2026-11-30T06:00:00Z", job: "energy" }];
  const cooled = planEscalation({ events: [ev("a", "energy")], history, nowMs: NOW, ceilingUsd: 10 });
  assert.deepEqual(cooled.jobs, []);
  assert.match(cooled.skipped[0].reason, /under 12h/);

  const busy = [
    { at: "2026-11-30T01:00:00Z", job: "models" },
    { at: "2026-11-30T02:00:00Z", job: "users" },
  ];
  const plan = planEscalation({ events: [ev("a", "capital"), ev("b", "share")], history: busy, nowMs: NOW, ceilingUsd: 10 });
  assert.equal(MAX_ESCALATIONS_PER_DAY, 3);
  assert.deepEqual(plan.jobs, ["capital"]);
  assert.match(plan.skipped[0].reason, /daily limit/);
});

test("the monthly ceiling stops a dispatch that would pass it", () => {
  const plan = planEscalation({ events: [ev("a", "valuations")], nowMs: NOW, monthUsd: 9.8, ceilingUsd: 10 });
  assert.deepEqual(plan.jobs, []);
  assert.match(plan.skipped[0].reason, /monthly ceiling \$10/);
  assert.equal(monthlyMaxUsd({}), 10);
  assert.throws(() => monthlyMaxUsd({ REFRESH_MONTHLY_MAX_USD: "lots" }));
});

test("the ledger adds by month and source", () => {
  let ledger = addSpend(null, { usd: 0.2, atMs: NOW, source: "refresh" });
  ledger = addSpend(ledger, { usd: 0.002, atMs: NOW, source: "news" });
  ledger = addSpend(ledger, { usd: 5, atMs: Date.parse("2026-10-31T12:00:00Z"), source: "refresh" });
  assert.equal(monthSpend(ledger, NOW), 0.202);
  assert.deepEqual(ledger.months["2026-11"].bySource, { refresh: 0.2, news: 0.002 });
  assert.equal(monthSpend(ledger, Date.parse("2026-12-01T00:00:00Z")), 0);
});

test("a ledger write that loses a sha race re-reads and adds on top, so no run's spend is lost", async () => {
  /* A tiny contents store with real shas: a put with a stale sha gets 409. */
  let file = { sha: "v0", text: null };
  let version = 0;
  const readFile = async () => ({ ...file });
  const put = async (text, sha) => {
    if ((sha || "v0") !== file.sha) { const e = new Error("409 sha does not match"); e.status = 409; e.body = "does not match"; throw e; }
    version += 1;
    file = { sha: `v${version}`, text };
  };
  /* Both runs read v0, then each writes. The second must not erase the first. */
  const firstRead = await readFile();
  let raced = false;
  const racingRead = async () => {
    if (!raced) { raced = true; await put(JSON.stringify(addSpend(null, { usd: 1, atMs: NOW, source: "refresh" })), firstRead.sha); return firstRead; }
    return readFile();
  };
  await recordSpend({ readFile: racingRead, put, usd: 0.5, atMs: NOW, source: "news", log: () => {} });
  const ledger = JSON.parse(file.text);
  assert.equal(monthSpend(ledger, NOW), 1.5);
  assert.deepEqual(ledger.months["2026-11"].bySource, { refresh: 1, news: 0.5 });

  const logs = [];
  const broken = await recordSpend({ readFile, put: async () => { throw new Error("500"); }, usd: 1, atMs: NOW, source: "news", log: (l) => logs.push(l) });
  assert.equal(broken, null);
  assert.match(logs[0], /spend_ledger_write_failed/);
});

test("event context lists headlines as leads, quotes them, and drops bad links", () => {
  const raw = JSON.stringify({ valuations: [
    { title: "Anthropic \"prices\" IPO", url: "https://e.com/1", outlet: "CNBC", publishedAt: "2026-11-18T00:00:00Z" },
    { title: "evil", url: "javascript:alert(1)" },
  ] });
  const text = eventContextFor("valuations", raw);
  assert.match(text, /Treat them as leads, not facts/);
  assert.match(text, /- "Anthropic 'prices' IPO" \(CNBC, 2026-11-18\) https:\/\/e.com\/1/);
  assert.equal(text.includes("javascript"), false);
  assert.equal(eventContextFor("energy", raw), "");
  assert.equal(eventContextFor("valuations", "not json"), "");
  assert.equal(eventContextFor("valuations", ""), "");
});

/* ——— Scan → dispatch, end to end ——— */

const RSS = `<rss><channel><item><title>Anthropic prices IPO at $83 per share</title><link>https://e.com/ipo</link><pubDate>Mon, 30 Nov 2026 10:00:00 GMT</pubDate></item></channel></rss>`;

const res = (body, status = 200) => ({
  ok: status < 300, status, json: async () => body, text: async () => (typeof body === "string" ? body : JSON.stringify(body)),
});

const fakeContents = (files = {}) => ({
  files,
  readJson: async (path, fallback) => (files[path] ? JSON.parse(files[path]) : fallback),
  read: async (path) => ({ sha: files[path] ? "s" : null, text: files[path] || null }),
  write: async (path, text) => { files[path] = text; },
  put: async (path, text) => { files[path] = text; },
});

const scan = (contents, calls, now = NOW) => runNewsScan({
  env: { ANTHROPIC_API_KEY: "k", DISPATCH_TOKEN: "d", GITHUB_REPO: "o/r" },
  now: () => now,
  contents,
  sources: [{ id: "feed", label: "Feed", kind: "feed", url: "https://feed.example/rss" }],
  log: () => {},
  fetchImpl: async (url, init) => {
    if (url.includes("api.anthropic.com")) {
      return res({ content: [{ type: "text", text: "{\"items\":[{\"i\":0,\"panel\":\"valuations\",\"materiality\":3}]}" }], stop_reason: "end_turn", usage: { input_tokens: 1000, output_tokens: 100 } });
    }
    if (url.includes("/dispatches")) { calls.push(JSON.parse(init.body)); return res("", 204); }
    return res(RSS);
  },
});

test("a materiality-3 headline dispatches its panel with the headline as context, and records spend", async () => {
  const calls = [];
  const contents = fakeContents();
  const result = await scan(contents, calls);
  assert.deepEqual(result.escalated, ["valuations"]);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].ref, "main");
  assert.equal(calls[0].inputs.jobs, "valuations");
  assert.equal(JSON.parse(calls[0].inputs.context).valuations[0].url, "https://e.com/ipo");
  const state = JSON.parse(contents.files[STATE_PATH]);
  assert.equal(state.escalations[0].job, "valuations");
  assert.ok(JSON.parse(contents.files[LEDGER_PATH]).months["2026-11"].bySource.news > 0);
});

test("a scan past the monthly ceiling scores the event but does not dispatch", async () => {
  const calls = [];
  const contents = fakeContents({ [LEDGER_PATH]: JSON.stringify({ months: { "2026-11": { usd: 9.99, runs: 40, bySource: { refresh: 9.99 } } } }) });
  const result = await scan(contents, calls);
  assert.deepEqual(result.escalated, []);
  assert.equal(calls.length, 0);
  assert.match(result.scan.escalationSkipped[0].reason, /monthly ceiling/);
});
