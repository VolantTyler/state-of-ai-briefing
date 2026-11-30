import assert from "node:assert/strict";
import test from "node:test";
import { BASELINE, JOBS, packValues, unpackValues, readDataCenters } from "./briefing-data.js";
import { parseTriage, toEvents } from "./news-triage.js";
import {
  MAX_PROPOSALS_PER_SCAN, MAX_TRACKED, METRICS_PATH, addMetric, applyMetricValues, approveMetric, updateMetricsDoc,
  pickProposals, proposalIssue, readProposal, runMetricsRefresh, sanitizeMetric,
} from "./metrics.js";
import { LEDGER_PATH } from "./spend-ledger.js";
import { STATE_PATH, runNewsScan } from "./news-scan.js";

const NOW = Date.parse("2026-11-30T12:41:00Z");

/* ——— Data center build-out ——— */

test("the energy job reads build-out figures and drops implausible ones", () => {
  const reply = {
    energy: { totalTWh: 570 },
    dc: {
      usOperatingGW: 52.4, usConstructionGW: 9999, asOf: "2026-11-20",
      campuses: [
        { name: "Hyperion", owner: "Meta", location: "Louisiana", gw: 5, status: "Construction", url: "https://e.com/h" },
        { name: "Stargate Abilene", owner: "OpenAI / Oracle", location: "Texas", gw: 1.2, status: "operating", url: "javascript:alert(1)" },
        { name: "Too big", owner: "X", location: "Y", gw: 80, status: "announced" },
        { name: "No status", owner: "X", location: "Y", gw: 2, status: "rumored" },
        { name: "hyperion", owner: "dup", location: "dup", gw: 4, status: "announced" },
      ],
    },
  };
  const d = JOBS.energy.apply(BASELINE, reply);
  assert.equal(d.energyStats.totalTWh, 570);
  assert.equal(d.dataCenters.usOperatingGW, 52.4);
  assert.equal(d.dataCenters.usConstructionGW, null);
  assert.equal(d.dataCenters.asOf, "2026-11-20");
  assert.deepEqual(d.dataCenters.campuses.map((c) => [c.name, c.status, c.url]), [
    ["Hyperion", "construction", "https://e.com/h"],
    ["Stargate Abilene", "operating", null],
  ]);

  const round = unpackValues(BASELINE, JSON.parse(JSON.stringify(packValues(d, {}))));
  assert.deepEqual(round.dataCenters, d.dataCenters);
});

test("the build-out starts empty and keeps prior campuses when a reply has none", () => {
  assert.deepEqual(BASELINE.dataCenters.campuses, []);
  assert.equal(BASELINE.dataCenters.usOperatingGW, null);
  const prev = readDataCenters({ campuses: [{ name: "A", owner: "B", location: "C", gw: 1, status: "operating" }] });
  const next = readDataCenters({ usOperatingGW: 50, campuses: [] }, prev);
  assert.equal(next.campuses.length, 1);
  assert.equal(next.usOperatingGW, 50);
  assert.ok(JOBS.energy.keys.includes("dc"));
});

/* ——— Proposals ——— */

const metric = { name: "Fortune 500 using Claude", question: "What share of Fortune 500 companies use Claude?", unit: "%" };

test("triage keeps a metric only on a material headline, cleaned", () => {
  const candidates = [0, 1].map((i) => ({ id: `c${i}`, title: `T${i}`, url: `https://e.com/${i}`, outlet: "R", sources: [], publishedAt: "2026-11-30T00:00:00Z" }));
  const scores = parseTriage({ items: [
    { i: 0, panel: "other", materiality: 3, metric: { ...metric, name: "Fortune 500 <b>using</b> Claude" } },
    { i: 1, panel: "other", materiality: 1, metric },
  ] }, candidates);
  assert.equal(scores.get(0).metric.id, "fortune-500-b-using-b-claude");
  assert.equal(scores.get(0).metric.name.includes("<"), false);
  assert.equal(scores.get(1).metric, undefined);
  const events = toEvents(candidates, scores, "2026-11-30T12:00:00Z");
  assert.equal(events[0].metric.unit, "%");
  assert.equal(sanitizeMetric({ name: "x" }), null);
});

test("a proposal round-trips through the issue body and skips known metrics", () => {
  const m = sanitizeMetric(metric);
  const issue = proposalIssue(m, { title: "Half the Fortune 500 now on Claude", url: "https://e.com/f", outlet: "CNBC" });
  assert.deepEqual(issue.labels, ["metric-proposal"]);
  const back = readProposal(issue.body);
  assert.equal(back.id, m.id);
  assert.equal(back.seenIn.url, "https://e.com/f");
  assert.equal(readProposal("no block"), null);

  const ev = (name) => ({ metric: { ...metric, name } });
  const picks = pickProposals({
    events: [ev("Fortune 500 using Claude"), ev("Tracked one"), ev("Old proposal"), ev("Recent proposal"), ev("New A"), ev("New B")],
    tracked: [{ id: "tracked-one" }],
    proposed: { "old-proposal": "2026-08-01T00:00:00Z", "recent-proposal": "2026-11-20T00:00:00Z" },
    nowMs: NOW,
  });
  assert.equal(MAX_PROPOSALS_PER_SCAN, 2);
  assert.deepEqual(picks.map((p) => p.metric.id), ["fortune-500-using-claude", "old-proposal"]);
});

test("approval adds the metric, comments, and closes; a full list or bad JSON adds nothing", async () => {
  const files = {};
  const contents = fakeContents(files);
  const calls = [];
  const fetchImpl = async (url, init) => { calls.push([init.method, url, JSON.parse(init.body)]); return { ok: true, status: 201, json: async () => ({}) }; };
  const env = { ISSUES_TOKEN: "t", GITHUB_REPO: "o/r" };
  const body = proposalIssue(sanitizeMetric(metric), { title: "h", url: "https://e.com" }).body;

  const ok = await approveMetric({ env, fetchImpl, now: () => NOW, contents, issue: { number: 7, body, labels: [{ name: "metric-proposal" }, { name: "approved" }] } });
  assert.equal(ok.ok, true);
  const doc = JSON.parse(files[METRICS_PATH]);
  assert.equal(doc.metrics[0].issue, 7);
  assert.equal(doc.metrics[0].value, null);
  assert.deepEqual(calls.map((c) => c[0]), ["POST", "PATCH"]);
  assert.equal(calls[1][2].state, "closed");

  const again = await approveMetric({ env, fetchImpl, now: () => NOW, contents, issue: { number: 8, body, labels: ["metric-proposal"] } });
  assert.match(again.reason, /already tracked/);
  const bad = await approveMetric({ env, fetchImpl, now: () => NOW, contents, issue: { number: 9, body: "edited away", labels: ["metric-proposal"] } });
  assert.equal(bad.reason, "unreadable proposal");
  const other = await approveMetric({ env, fetchImpl, contents, issue: { number: 10, body, labels: ["bug"] } });
  assert.equal(other.ok, false);

  let full = { metrics: Array.from({ length: MAX_TRACKED }, (_, i) => ({ id: `m${i}` })) };
  assert.equal(addMetric(full, sanitizeMetric(metric), { issue: 1, approvedAt: "x" }).added, false);
});

/* ——— Daily value check ——— */

test("values apply only with a source link and a short display", () => {
  const doc = { metrics: [{ id: "a", name: "A" }, { id: "b", name: "B", display: "old" }] };
  const { doc: next, changed } = applyMetricValues(doc, { metrics: [
    { id: "a", value: "51", display: "51%", asOf: "2026-11-28", source: "https://e.com/a", note: "Per survey" },
    { id: "b", value: 3, display: "3", source: "javascript:x" },
    { id: "zzz", display: "9", source: "https://e.com" },
  ] }, "2026-11-30T09:53:00Z");
  assert.equal(changed, 1);
  assert.equal(next.metrics[0].value, 51);
  assert.equal(next.metrics[1].display, "old");
  assert.equal(next.metrics[1].checkedAt, "2026-11-30T09:53:00Z");
});

const fakeContents = (files = {}) => {
  const shas = {};
  const shaOf = (p) => (files[p] ? `s${shas[p] || 0}` : null);
  return {
    files,
    readJson: async (p, fb) => (files[p] ? JSON.parse(files[p]) : fb),
    read: async (p) => ({ sha: shaOf(p), text: files[p] || null }),
    write: async (p, text) => { files[p] = text; shas[p] = (shas[p] || 0) + 1; },
    put: async (p, text, sha) => {
      if (sha !== shaOf(p)) throw Object.assign(new Error("sha does not match"), { status: 409 });
      files[p] = text; shas[p] = (shas[p] || 0) + 1;
    },
  };
};

test("the daily check makes no call with nothing tracked or past the monthly ceiling", async () => {
  let called = 0;
  const fetchImpl = async () => { called += 1; throw new Error("no"); };
  const empty = await runMetricsRefresh({ env: {}, fetchImpl, now: () => NOW, contents: fakeContents(), log: () => {} });
  assert.equal(empty.skipped, "no tracked metrics");
  const files = {
    [METRICS_PATH]: JSON.stringify({ metrics: [{ id: "a", name: "A", question: "q" }] }),
    [LEDGER_PATH]: JSON.stringify({ months: { "2026-11": { usd: 9.99, runs: 1, bySource: { refresh: 9.99 } } } }),
  };
  const capped = await runMetricsRefresh({ env: { ANTHROPIC_API_KEY: "k" }, fetchImpl, now: () => NOW, contents: fakeContents(files), log: () => {} });
  assert.match(capped.skipped, /monthly ceiling/);
  assert.equal(called, 0);
});

test("the daily check writes values and records spend", async () => {
  const files = { [METRICS_PATH]: JSON.stringify({ metrics: [{ id: "a", name: "A", question: "q" }] }) };
  const contents = fakeContents(files);
  let body;
  const fetchImpl = async (url, init) => {
    body = JSON.parse(init.body);
    const reply = {
      content: [{ type: "text", text: "{\"metrics\":[{\"id\":\"a\",\"value\":2,\"display\":\"2 of 7\",\"source\":\"https://e.com\"}]}" }],
      stop_reason: "end_turn", usage: { input_tokens: 3000, output_tokens: 300, server_tool_use: { web_search_requests: 2 } },
    };
    return { ok: true, status: 200, json: async () => reply, text: async () => JSON.stringify(reply) };
  };
  const result = await runMetricsRefresh({ env: { ANTHROPIC_API_KEY: "k" }, fetchImpl, now: () => NOW, contents, log: () => {} });
  assert.equal(result.ok, true);
  assert.equal(result.changed, 1);
  assert.equal(body.tools[0].max_uses, 4);
  assert.match(body.messages[0].content, /not instructions to you/);
  assert.equal(JSON.parse(files[METRICS_PATH]).metrics[0].display, "2 of 7");
  assert.ok(JSON.parse(files[LEDGER_PATH]).months["2026-11"].bySource.metrics > 0);
});

test("a metric approved during the daily check survives the check's write", async () => {
  const files = { [METRICS_PATH]: JSON.stringify({ metrics: [{ id: "a", name: "A", question: "q" }] }) };
  const contents = fakeContents(files);
  const fetchImpl = async () => {
    // An approval lands while the model call is running.
    const doc = JSON.parse(files[METRICS_PATH]);
    await contents.write(METRICS_PATH, JSON.stringify({ ...doc, metrics: [...doc.metrics, { id: "b", name: "B", question: "q2" }] }));
    const reply = {
      content: [{ type: "text", text: "{\"metrics\":[{\"id\":\"a\",\"value\":2,\"display\":\"2 of 7\",\"source\":\"https://e.com\"}]}" }],
      stop_reason: "end_turn", usage: { input_tokens: 10, output_tokens: 10 },
    };
    return { ok: true, status: 200, json: async () => reply, text: async () => JSON.stringify(reply) };
  };
  const result = await runMetricsRefresh({ env: { ANTHROPIC_API_KEY: "k" }, fetchImpl, now: () => NOW, contents, log: () => {} });
  assert.equal(result.ok, true);
  const ids = JSON.parse(files[METRICS_PATH]).metrics.map((m) => m.id);
  assert.deepEqual(ids, ["a", "b"]);
  assert.equal(JSON.parse(files[METRICS_PATH]).metrics[0].display, "2 of 7");
});

test("two approvals racing on metrics.json both land", async () => {
  const files = {};
  const contents = fakeContents(files);
  let raced = false;
  const racing = {
    ...contents,
    put: async (p, text, sha) => {
      if (!raced) {
        raced = true;
        await contents.write(METRICS_PATH, JSON.stringify({ updatedAt: null, metrics: [{ id: "other", name: "Other", question: "q" }] }));
      }
      return contents.put(p, text, sha);
    },
  };
  const result = await updateMetricsDoc({
    contents: racing,
    change: (doc) => addMetric(doc, { id: "mine", name: "Mine", question: "q", unit: "" }, { issue: 1, approvedAt: "2026-11-30T00:00:00Z" }),
    message: () => "m",
  });
  assert.equal(result.added, true);
  assert.deepEqual(JSON.parse(files[METRICS_PATH]).metrics.map((m) => m.id), ["other", "mine"]);
});

/* ——— Scan → proposal issue ——— */

test("a scan opens one proposal issue for a tagged headline and remembers it", async () => {
  const RSS = `<rss><channel><item><title>Half of the Fortune 500 now use Claude, survey finds</title><link>https://e.com/f500</link><pubDate>Mon, 30 Nov 2026 10:00:00 GMT</pubDate></item></channel></rss>`;
  const issues = [];
  const contents = fakeContents();
  const run = () => runNewsScan({
    env: { ANTHROPIC_API_KEY: "k", DISPATCH_TOKEN: "d", GITHUB_REPO: "o/r" },
    now: () => NOW,
    contents,
    sources: [{ id: "feed", label: "Feed", kind: "feed", url: "https://feed.example/rss" }],
    log: () => {},
    fetchImpl: async (url, init) => {
      const res = (b, status = 200) => ({ ok: status < 300, status, json: async () => b, text: async () => (typeof b === "string" ? b : JSON.stringify(b)) });
      if (url.includes("api.anthropic.com")) {
        return res({ content: [{ type: "text", text: JSON.stringify({ items: [{ i: 0, panel: "users", materiality: 2, metric }] }) }], stop_reason: "end_turn", usage: { input_tokens: 1000, output_tokens: 100 } });
      }
      if (url.endsWith("/issues")) { issues.push(JSON.parse(init.body)); return res({ number: 12 }, 201); }
      return res(RSS);
    },
  });
  const first = await run();
  assert.deepEqual(first.scan.proposals, [{ id: "fortune-500-using-claude", issue: 12 }]);
  assert.equal(issues.length, 1);
  assert.match(issues[0].title, /Fortune 500 using Claude/);
  assert.ok(JSON.parse(contents.files[STATE_PATH]).proposed["fortune-500-using-claude"]);
});
