import assert from "node:assert/strict";
import test from "node:test";
import {
  STREAK_ALERT_RUNS, STREAK_REMIND_EVERY, buildStaleAlert, nextFailStreak, stalePanelsFromMeta, streakDue,
} from "./panel-streak.js";
import { PROSE_STALE_DAYS, proseStamp, refreshStamp } from "./panel-freshness.js";

const DAY = 24 * 60 * 60 * 1000;

test("the streak counts up from whatever the last run left", () => {
  assert.equal(nextFailStreak(undefined), 1);
  assert.equal(nextFailStreak({}), 1);
  assert.equal(nextFailStreak({ failStreak: 2 }), 3);
  assert.equal(nextFailStreak({ failStreak: "junk" }), 1);
});

test("the alert fires on the threshold run and on weekly reminders, not every night", () => {
  const due = [];
  for (let n = 1; n <= 20; n += 1) if (streakDue(n)) due.push(n);
  assert.deepEqual(due, [STREAK_ALERT_RUNS, STREAK_ALERT_RUNS + STREAK_REMIND_EVERY, STREAK_ALERT_RUNS + 2 * STREAK_REMIND_EVERY]);
});

test("only panels that failed this run and hit a due streak are reported", () => {
  const meta = {
    models: { failed: true, failStreak: 3, checkedAt: "2026-11-20T16:59:06.514Z", error: "anthropic 401 sk-ant-secret123" },
    users: { failed: true, failStreak: 2 },
    markets: { failed: false, checkedAt: "2026-11-29T16:57:27.664Z" },
  };
  const panels = stalePanelsFromMeta(meta, ["models", "users"]);
  assert.deepEqual(panels.map((p) => p.id), ["models"]);
  assert.equal(panels[0].lastCheckedAt, "2026-11-20T16:59:06.514Z");
  assert.equal(panels[0].error.includes("sk-ant-secret123"), false);
});

test("the stale alert names the panels and how long they have been down", () => {
  const alert = buildStaleAlert({
    runAt: "2026-12-02T08:20:00.000Z",
    panels: [{ id: "models", failStreak: 3, lastCheckedAt: "2026-11-20T16:59:06.514Z", error: "anthropic 401" }],
  });
  assert.equal(alert.event, "panel_stale");
  assert.equal(alert.urgency, "high");
  assert.match(alert.subject, /models failed 3\+ runs in a row · 2026-12-02/);
  assert.match(alert.message, /models: 3 runs in a row · last good check 2026-11-20/);
});

test("the panel corner names a multi-run streak but not a single bad night", () => {
  const now = Date.parse("2026-11-30T09:00:00.000Z");
  const base = { checkedAt: "2026-11-20T16:59:06.514Z", failed: true, erroredAt: "2026-11-30T08:20:00.000Z" };
  assert.doesNotMatch(refreshStamp({ ...base, failStreak: 1 }, "models", null, now).text, /in a row/);
  assert.match(refreshStamp({ ...base, failStreak: 9 }, "models", null, now).text, /Refresh failed 40 minutes ago · 9 runs in a row · showing values from 9 days ago/);
});

test("prose carries its own date and turns clay after a month", () => {
  const written = "2026-11-23";
  const fresh = proseStamp(written, Date.parse("2026-11-30T12:00:00Z"));
  assert.equal(fresh.text, "Written Nov 23, 2026");
  assert.equal(fresh.tone, "faint");
  const old = proseStamp(written, Date.parse("2026-11-23T00:00:00Z") + (PROSE_STALE_DAYS + 5) * DAY);
  assert.equal(old.text, `Written Nov 23, 2026 · ${PROSE_STALE_DAYS + 5} days ago`);
  assert.equal(old.tone, "warn");
  assert.equal(proseStamp(null), null);
  assert.equal(proseStamp("not a date"), null);
});
