/* Month-to-date model spend across every workflow, at list price.

   usage.json only holds the last refresh, so it cannot answer "how much
   this month". The nightly refresh and the news scan each add their run's
   estimate here. Escalations read it and stop dispatching once the month
   reaches REFRESH_MONTHLY_MAX_USD. The nightly refresh itself is not
   stopped by this ceiling: it is the floor that keeps every panel checked. */

export const LEDGER_PATH = "dev/spend-ledger.json";
export const DEFAULT_MONTHLY_MAX_USD = 10;
const KEEP_MONTHS = 12;

export const monthKey = (ms) => new Date(ms).toISOString().slice(0, 7);

export const monthlyMaxUsd = (env = process.env) => {
  const raw = env.REFRESH_MONTHLY_MAX_USD;
  if (raw == null || String(raw).trim() === "") return DEFAULT_MONTHLY_MAX_USD;
  const n = Number(String(raw).trim());
  if (!Number.isFinite(n) || n < 0) {
    throw new Error(`REFRESH_MONTHLY_MAX_USD must be a non-negative number, got ${JSON.stringify(raw)}`);
  }
  return n;
};

const round4 = (n) => Math.round(n * 1e4) / 1e4;

export const addSpend = (ledger, { usd, atMs, source }) => {
  const months = { ...((ledger && ledger.months) || {}) };
  const key = monthKey(atMs);
  const prior = months[key] || { usd: 0, runs: 0, bySource: {} };
  const amount = Number(usd) > 0 ? Number(usd) : 0;
  months[key] = {
    usd: round4(prior.usd + amount),
    runs: prior.runs + 1,
    bySource: { ...prior.bySource, [source]: round4((prior.bySource[source] || 0) + amount) },
  };
  const kept = Object.keys(months).sort().slice(-KEEP_MONTHS);
  return { months: Object.fromEntries(kept.map((k) => [k, months[k]])) };
};

export const monthSpend = (ledger, nowMs) => {
  const entry = ledger && ledger.months && ledger.months[monthKey(nowMs)];
  return entry ? Number(entry.usd) || 0 : 0;
};

/* Read, add, write, with the caller's contents client. Never throws: a
   ledger that cannot be written must not fail the run that spent the money. */
export const recordSpend = async ({ read, write, usd, atMs, source, log = console.log }) => {
  try {
    const current = await read();
    const next = addSpend(current, { usd, atMs, source });
    await write(JSON.stringify(next, null, 2) + "\n");
    return next;
  } catch (error) {
    log(JSON.stringify({ event: "spend_ledger_write_failed", source, error: String(error && error.message || error) }));
    return null;
  }
};
