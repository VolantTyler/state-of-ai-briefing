import { truncateAlert } from "./grok-alert.js";

/* ——— Repeated failures ———

   Every failed run already sends a `refresh_failed` alert, so one bad
   night is loud. What was missing is the difference between one bad night
   and a panel that has been dead for a week: the eleventh identical
   "partial failure" email reads exactly like the first, and the page kept
   saying "Refresh failed 5 hours ago" on panels that had not refreshed in
   ten days.

   `failStreak` on a panel's meta counts attempted runs in a row that did
   not check it. A clean check clears it. A skip (the web-share weekly rule,
   a spend cap, valuations outside Sunday) is not an attempt, so it neither
   adds to nor clears the count.

   GUESS: three runs. For a nightly panel that is three nights; for
   valuations, which only runs on Sunday, it is three weeks. */
export const STREAK_ALERT_RUNS = 3;

/* GUESS: after the first alert, remind once a week of runs rather than
   every night, so a panel that stays broken is not silent but is not a
   nightly email either. */
export const STREAK_REMIND_EVERY = 7;

export const nextFailStreak = (prior) => {
  const n = Number(prior && prior.failStreak);
  return (Number.isFinite(n) && n > 0 ? Math.floor(n) : 0) + 1;
};

/* True on the run that reaches the threshold and on every reminder after. */
export const streakDue = (streak, threshold = STREAK_ALERT_RUNS, every = STREAK_REMIND_EVERY) => {
  const n = Number(streak) || 0;
  if (n < threshold) return false;
  return (n - threshold) % every === 0;
};

/* Panels that crossed the threshold (or hit a reminder) on this run.
   Only panels that failed this run are considered. */
export const stalePanelsFromMeta = (meta, failures = [], options = {}) => {
  const out = [];
  for (const id of failures) {
    const m = meta && meta[id];
    if (!m || !m.failed) continue;
    if (!streakDue(m.failStreak, options.threshold, options.every)) continue;
    out.push({
      id,
      failStreak: m.failStreak,
      lastCheckedAt: m.checkedAt || m.at || null,
      error: truncateAlert(m.error || "", 300) || null,
    });
  }
  return out;
};

export const buildStaleAlert = ({ runAt = null, panels = [], context = null } = {}) => {
  const stamp = (runAt || new Date().toISOString()).slice(0, 10);
  const names = panels.map((p) => p.id);
  const longest = panels.reduce((n, p) => Math.max(n, p.failStreak || 0), 0);
  const subject = `State of AI: ${names.join(", ")} failed ${longest}+ runs in a row · ${stamp}`;
  const lines = [
    `${panels.length === 1 ? "One panel has" : `${panels.length} panels have`} failed ${STREAK_ALERT_RUNS} or more refresh runs in a row.`,
    "The dashboard is still showing their last good values.",
    "",
  ];
  if (context && context.runUrl) lines.push(`runUrl: ${context.runUrl}`, "");
  for (const p of panels) {
    lines.push(`${p.id}: ${p.failStreak} runs in a row · last good check ${p.lastCheckedAt || "never"}`);
    if (p.error) lines.push(`  ${p.error}`);
  }
  return {
    source: "state-of-ai-briefing",
    event: "panel_stale",
    urgency: "high",
    runAt: runAt || null,
    ...(context ? {
      repo: context.repo || null,
      workflow: context.workflow || null,
      runUrl: context.runUrl || null,
    } : {}),
    threshold: STREAK_ALERT_RUNS,
    panels,
    subject,
    errorSummary: truncateAlert(
      panels.map((p) => `${p.id}: ${p.failStreak} runs${p.error ? ` (${p.error})` : ""}`).join("; "),
      500,
    ),
    message: lines.join("\n"),
  };
};
