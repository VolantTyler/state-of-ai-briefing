import assert from "node:assert/strict";
import test from "node:test";
import { BASELINE, JOBS, LISTED_COMPANIES, packValues, unpackValues, withListedCaps } from "./briefing-data.js";

const value = (d, name) => d.valuations.find((x) => x.name === name).value;
const { sharesBillions } = LISTED_COMPANIES.Anthropic;

test("a listed company's value is its close times shares, not a funding round", () => {
  const next = JOBS.markets.apply(BASELINE, { stocks: { ANT: 118.47 } });
  assert.equal(value(next, "Anthropic"), Math.round(118.47 * sharesBillions));
  assert.equal(next.race[next.race.length - 1].Anthropic, value(next, "Anthropic"));
});

test("a stored private-round mark is replaced when values.json is read", () => {
  const stored = packValues(JOBS.markets.apply(BASELINE, { stocks: { ANT: 118.47 } }), null);
  stored.val.Anthropic = 965; // what the Dec 5 refresh wrote
  const read = unpackValues(BASELINE, stored);
  assert.equal(value(read, "Anthropic"), Math.round(118.47 * sharesBillions));
  assert.equal(read.race[read.race.length - 1].Anthropic, value(read, "Anthropic"));
});

test("the valuations search cannot move or flag a listed company", () => {
  const base = JOBS.markets.apply(BASELINE, { stocks: { ANT: 118.47 } });
  const cap = value(base, "Anthropic");
  const applied = JOBS.valuations.apply(base, {
    valuations: { Anthropic: 965, OpenAI: 900 },
    flagged: [{
      company: "Anthropic",
      billions: 965,
      reason: "changed",
      source: "https://example.test/series-h",
      snippet: "Anthropic closed its Series H at a $965 billion valuation.",
    }],
    kept: [{ company: "Anthropic", reason: "none" }],
  });
  assert.equal(value(applied, "Anthropic"), cap);
  assert.equal(applied.race[applied.race.length - 1].Anthropic, cap);
  const touchesAnthropic = (rows) => (rows || []).some((row) => row.name === "Anthropic");
  assert.equal(touchesAnthropic(applied.panelFlags), false);
  assert.equal(touchesAnthropic(applied.panelNotes), false);
  assert.equal(value(applied, "OpenAI"), 900, "private companies still follow the search");
});

test("companies that are not listed are left alone", () => {
  assert.equal(withListedCaps(BASELINE).valuations.find((x) => x.name === "OpenAI").value, 852);
  const noQuote = { ...BASELINE, stocks: BASELINE.stocks.filter((s) => s.ticker !== "ANT") };
  assert.equal(withListedCaps(noQuote), noQuote);
});
