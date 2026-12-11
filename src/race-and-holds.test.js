import assert from "node:assert/strict";
import test from "node:test";
import { BASELINE, JOBS, packValues, readRaceAdded, recordRaceEvent, unpackValues } from "./briefing-data.js";
import { commitResolutions, resolveFlag, verifyFlags, RELATION_SUPPORTS } from "./flag-verify.js";

const withOpenAI = (d, value) => ({
  ...d,
  valuations: d.valuations.map((x) => (x.name === "OpenAI" ? { ...x, value } : x)),
});
const quoted = JOBS.markets.apply(BASELINE, { stocks: { ANT: 118.47 } });
const cap = quoted.valuations.find((x) => x.name === "Anthropic").value;
const last = (d) => d.race[d.race.length - 1];

test("the Nov ’26 race point is frozen at the IPO-day close", () => {
  assert.deepEqual(last(quoted), { t: "Nov ’26", OpenAI: 852, Anthropic: 1270 });
  const read = unpackValues(BASELINE, packValues(quoted, null));
  assert.equal(last(read).Anthropic, 1270);
});

test("a new OpenAI mark adds one point paired with Anthropic's current market cap", () => {
  const next = recordRaceEvent(quoted, withOpenAI(quoted, 1000), "2026-12-14T10:00:00Z");
  assert.deepEqual(last(next), { t: "Dec ’26", OpenAI: 1000, Anthropic: cap });
  assert.equal(next.race.length, BASELINE.race.length + 1);
  assert.equal(next.raceAdded.length, 1);
  assert.equal(last(quoted).OpenAI, 852, "earlier points are untouched");
});

test("added points survive the values.json round trip", () => {
  const next = recordRaceEvent(quoted, withOpenAI(quoted, 1000), "2026-12-14T10:00:00Z");
  const read = unpackValues(BASELINE, packValues(next, null));
  assert.deepEqual(last(read), { t: "Dec ’26", OpenAI: 1000, Anthropic: cap });
  assert.equal(readRaceAdded([{ t: "x", date: "nope", OpenAI: 1, Anthropic: 1 }, { t: "", date: "2026-12-14", OpenAI: 1, Anthropic: 1 }]).length, 0);
});

test("an unchanged mark adds nothing, and a mark that snaps back retracts the new point", () => {
  assert.equal(recordRaceEvent(quoted, quoted, "2026-12-14T10:00:00Z"), quoted);
  const up = recordRaceEvent(quoted, withOpenAI(quoted, 1250), "2026-11-12T10:00:00Z");
  assert.equal(last(up).OpenAI, 1250);
  const back = recordRaceEvent(withOpenAI(up, 1250), withOpenAI(up, 852), "2026-11-15T10:00:00Z");
  assert.equal(back.race.length, BASELINE.race.length);
  assert.equal(back.raceAdded.length, 0);
});

test("two rounds in one month keep distinct labels", () => {
  const a = recordRaceEvent(quoted, withOpenAI(quoted, 1000), "2026-12-02T10:00:00Z");
  const b = recordRaceEvent(withOpenAI(a, 1000), withOpenAI(a, 1400), "2026-12-29T10:00:00Z");
  assert.deepEqual(b.race.slice(-2).map((r) => r.t), ["Dec ’26", "Dec 29 ’26"]);
});

test("flag resolution no longer moves the race chart", () => {
  const flag = { field: "val", name: "OpenAI", prior: 852, candidate: 1000, unit: "billion USD", reason: "changed" };
  const out = commitResolutions(quoted, [resolveFlag(flag, { outcome: RELATION_SUPPORTS, secondUrl: "https://example.test/x" })]);
  assert.equal(out.valuations.find((x) => x.name === "OpenAI").value, 1000);
  assert.equal(last(out).OpenAI, 852);
});

const tied = JOBS.users.apply(BASELINE, { users: { "Meta AI": 1_000_000_000, ChatGPT: 1_000_000_000, Gemini: 1_000_000_000 } });

test("three tied user counts are held even when a second source repeats the rounding", async () => {
  assert.equal(tied.users.find((u) => u.name === "ChatGPT").users, BASELINE.users.find((u) => u.name === "ChatGPT").users);
  assert.equal(tied.panelFlags.length, 3);
  assert.ok(tied.panelFlags.every((f) => f.gate === "identical-users"));
  const supports = resolveFlag(tied.panelFlags[0], { outcome: RELATION_SUPPORTS, secondUrl: "https://example.test/1b" });
  assert.equal(supports.publish, tied.panelFlags[0].prior);
  assert.equal(supports.check.status, "unconfirmed");
  const skipped = resolveFlag(tied.panelFlags[0], { outcome: "skipped", skipReason: "spend cap" });
  assert.equal(skipped.publish, tied.panelFlags[0].prior);
  let lookups = 0;
  const resolutions = await verifyFlags(tied.panelFlags, {
    canStart: () => ({ ok: true }),
    lookup: async () => { lookups += 1; return null; },
    judge: async () => ({ outcome: RELATION_SUPPORTS }),
  });
  assert.equal(lookups, 0, "held flags are not sent for a lookup");
  assert.ok(resolutions.every((r) => r.publish === r.check.value && r.check.status === "unconfirmed"));
});

test("a user count that falls to a third or less is held; a rise is not", () => {
  const prior = BASELINE.users.find((u) => u.name === "Claude").users;
  const dropped = JOBS.users.apply(BASELINE, { users: { Claude: Math.floor(prior / 4) } });
  assert.equal(dropped.users.find((u) => u.name === "Claude").users, prior);
  assert.equal(dropped.panelFlags[0].gate, "users-drop");
  const held = resolveFlag(dropped.panelFlags[0], { outcome: RELATION_SUPPORTS, secondUrl: "https://example.test/c" });
  assert.equal(held.publish, prior);
  const rose = JOBS.users.apply(BASELINE, { users: { Claude: prior * 2 } });
  assert.equal(rose.users.find((u) => u.name === "Claude").users, prior * 2);
  assert.equal(rose.panelFlags, undefined);
});
