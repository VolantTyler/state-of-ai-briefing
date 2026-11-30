import assert from "node:assert/strict";
import test from "node:test";
import {
  AA_INDEX_VERSION, BASELINE, BRAND_COLOR, EDITION, JOBS, MIN_AA_ROWS, SRC, TRACKERS,
  aaIndexVersion, brandFill, csvToHistory, formatUserMillions, identicalRevenueNote,
  checksStamp, identicalCompanyGroups, normalizeUserMillions, packValues, panelTimes, parseAaVersion,
  snapshot, unpackValues,
} from "./briefing-data.js";
import {
  SEARCH_MAX_USES, SECOND_SOURCE_MAX_USES, SHARE_REFRESH_DAYS, SHARE_SKIPPED, VALUATIONS_FULL_RUN_SKIP,
  VALUATIONS_MIN_START_MS, WEB_SEARCH_TOOL, orderedModelJobs, parseJobsQuery,
  secondSourceSearchTool, shareRefreshDue, shareSkipReason, valuationsTimeSkipReason, webSearchTool,
} from "./refresh-policy.js";

const SINGLE_TOPIC = ["models", "users", "share", "capital", "energy"];

test("web search uses the filtered tool and caps each call", () => {
  assert.equal(WEB_SEARCH_TOOL, "web_search_20260318");
  assert.equal(SEARCH_MAX_USES.valuations, 4);
  assert.equal(SEARCH_MAX_USES.models, 2);
  assert.equal(SEARCH_MAX_USES.share, 2);
  assert.equal(SEARCH_MAX_USES.energy, 4);
  assert.equal(SEARCH_MAX_USES.users, 3);
  assert.equal(SEARCH_MAX_USES.capital, 3);
  for (const id of SINGLE_TOPIC) {
    /* Energy covers two topics (forecasts and the build-out), so it gets 4. */
    assert.ok(SEARCH_MAX_USES[id] >= 2 && SEARCH_MAX_USES[id] <= (id === "energy" ? 4 : 3), id);
    const tool = webSearchTool(id);
    assert.equal(tool.type, WEB_SEARCH_TOOL);
    assert.equal(tool.name, "web_search");
    assert.equal(tool.max_uses, SEARCH_MAX_USES[id]);
    assert.equal(tool.response_inclusion, "excluded");
    assert.equal(tool.allowed_callers, undefined);
    assert.equal(tool.user_location, undefined);
    assert.equal(tool.max_content_tokens, undefined);
    assert.match(JOBS[id].prompt, /Do not search again/);
    assert.match(JOBS[id].prompt, /final text block must be a single JSON object/);
  }
  const models = webSearchTool("models");
  assert.deepEqual(models.allowed_domains, ["artificialanalysis.ai"]);
  assert.equal(webSearchTool("users").allowed_domains, undefined);
  const haiku = webSearchTool("models", "claude-haiku-4-5-20251001");
  assert.deepEqual(haiku.allowed_callers, ["direct"]);
  assert.deepEqual(webSearchTool("energy", "claude-haiku-4-5").allowed_callers, ["direct"]);
  const valuations = webSearchTool("valuations", "claude-sonnet-4-6");
  assert.equal(valuations.type, "web_search_20260318");
  assert.equal(valuations.max_uses, 4);
  assert.equal(valuations.response_inclusion, undefined);
  assert.deepEqual(valuations.allowed_callers, ["direct"]);
  assert.deepEqual(webSearchTool("valuations").allowed_callers, ["direct"]);
  assert.equal(valuations.allowed_domains, undefined);
  assert.equal(SEARCH_MAX_USES.markets, undefined);
  assert.equal(SEARCH_MAX_USES.verify, undefined);
  assert.throws(() => webSearchTool("markets"), /no search cap/);
  assert.equal(SECOND_SOURCE_MAX_USES, 1);
  const second = secondSourceSearchTool();
  assert.equal(second.type, WEB_SEARCH_TOOL);
  assert.equal(second.name, "web_search");
  assert.equal(second.max_uses, 1);
  assert.deepEqual(second.allowed_callers, ["direct"]);
  assert.equal(second.response_inclusion, undefined);
});

test("jobs query selects a subset and the default run puts valuations last", () => {
  const all = Object.keys(JOBS);
  const implicit = parseJobsQuery(undefined, all);
  assert.equal(implicit.explicit, false);
  assert.deepEqual(implicit.ids, all);
  assert.deepEqual(orderedModelJobs(all, false), ["models", "users", "share", "capital", "energy", "valuations"]);

  const only = parseJobsQuery(" valuations ", all);
  assert.equal(only.explicit, true);
  assert.deepEqual(only.ids, ["valuations"]);
  assert.deepEqual(orderedModelJobs(only.ids, true), ["valuations"]);

  const ordered = parseJobsQuery("valuations,models,models", all);
  assert.deepEqual(ordered.ids, ["valuations", "models"]);
  assert.deepEqual(orderedModelJobs(ordered.ids, true), ["valuations", "models"]);
  assert.deepEqual(parseJobsQuery(["energy", "markets"], all).ids, ["energy", "markets"]);

  const unknown = parseJobsQuery("models,nope", all);
  assert.match(unknown.error, /unknown jobs: nope/);
  assert.equal(parseJobsQuery("", all).explicit, false);
});

test("web-share is skipped until seven UTC days after the last success", () => {
  assert.equal(SHARE_REFRESH_DAYS, 7);
  const meta = {
    share: {
      checkedAt: "2026-09-27T08:26:23.077Z",
      at: "2026-09-10T08:25:35.922Z",
      changedAt: "2026-09-10T08:25:35.922Z",
      failed: false,
    },
  };
  assert.equal(shareRefreshDue(meta, "2026-09-27T08:26:23.077Z"), false);
  assert.equal(shareRefreshDue(meta, "2026-10-03T08:00:00.000Z"), false);
  /* The check finished after the cron hour. Seven calendar days later the
     morning run is still short of 7×24h, and it is due anyway. */
  assert.equal(shareRefreshDue(meta, "2026-10-04T08:00:00.000Z"), true);
  assert.equal(shareRefreshDue(meta, "2026-10-05T08:00:00.000Z"), true);
});

test("the 21:00Z share skip names the last success and the next due date", () => {
  const meta = {
    share: {
      at: "2026-09-27T08:26:23.077Z",
      checkedAt: "2026-09-27T08:26:23.077Z",
      changedAt: "2026-09-10T08:25:35.922Z",
    },
  };
  assert.equal(shareRefreshDue(meta, "2026-10-02T21:00:03.208Z"), false);
  assert.equal(
    shareSkipReason(meta, "2026-10-02T21:00:03.208Z"),
    "weekly; last run 2026-09-27, next due 2026-10-04",
  );
  assert.match(VALUATIONS_FULL_RUN_SKIP, /\?jobs=valuations/);
  assert.equal(VALUATIONS_MIN_START_MS, 120_000);
  assert.match(valuationsTimeSkipReason(30_000), /30000ms/);
});

test("a skipped share night is not a failure and does not move the clock", () => {
  assert.equal(SHARE_SKIPPED.skipped, "share");
  const recentFailure = {
    share: {
      checkedAt: "2026-09-27T08:26:23.077Z",
      failed: true,
      error: "anthropic 400: credit balance is too low",
      erroredAt: "2026-09-28T08:25:03.882Z",
    },
  };
  assert.equal(shareRefreshDue(recentFailure, "2026-09-28T08:25:03.882Z"), false);
  assert.equal(shareRefreshDue({ share: { at: "2026-09-20T08:00:00.000Z" } }, "2026-09-27T08:00:00.000Z"), true);
  assert.equal(shareRefreshDue({}, "2026-09-28T08:00:00.000Z"), true);
  assert.equal(shareRefreshDue({ share: { checkedAt: "not-a-date" } }, "2026-09-28T08:00:00.000Z"), true);
  assert.equal(shareRefreshDue(null, "2026-09-28T08:00:00.000Z"), true);
});

test("job names are trimmed, lowercased, and split on commas or spaces", () => {
  const all = Object.keys(JOBS);
  assert.deepEqual(parseJobsQuery("Valuations", all).ids, ["valuations"]);
  assert.deepEqual(parseJobsQuery(" valuations ", all).ids, ["valuations"]);
  assert.deepEqual(parseJobsQuery("models, Energy", all).ids, ["models", "energy"]);
  assert.deepEqual(parseJobsQuery("models Energy", all).ids, ["models", "energy"]);
  assert.deepEqual(parseJobsQuery("models,, energy", all).ids, ["models", "energy"]);
  assert.deepEqual(parseJobsQuery([" Models ", "energy"], all).ids, ["models", "energy"]);
  const unknown = parseJobsQuery("models, Nope", all);
  assert.match(unknown.error, /unknown jobs: nope/);
  assert.equal(parseJobsQuery(" , ", all).error, "jobs is empty");
});

test("models apply keeps a current index version and rejects fewer than five rows", () => {
  const prompt = JOBS.models.prompt;
  assert.match(prompt, /current index version/);
  assert.match(prompt, /"version":"v4\.3\.2"/);
  assert.match(prompt, /at most once/);
  assert.match(prompt, /parentheses/);
  assert.match(prompt, /Chinese models/);
  assert.match(prompt, /eight distinct model families/);
  assert.match(prompt, /Do not search again/);
  assert.match(prompt, /final text block must be a single JSON object/);
  assert.doesNotMatch(prompt, /v4\.2/);
  assert.equal(MIN_AA_ROWS, 5);

  const row = (model, score, extra = {}) => ({ model, lab: "Lab", score, cn: false, ...extra });
  const namesBefore = BASELINE.aaIndex.map((item) => item.model);
  assert.throws(
    () => JOBS.models.apply(BASELINE, { version: "v4.3.2", models: [row("Claude Fable 5.1", 66)] }),
    (error) => error.message === "too few rows: 1" && error.panelError === true,
  );
  assert.deepEqual(BASELINE.aaIndex.map((item) => item.model), namesBefore);

  assert.throws(() => JOBS.models.apply(BASELINE, {
    models: [
      row("A", 10),
      { model: "", lab: "Lab", score: 9 },
      { model: "B", lab: "Lab", score: 0 },
      row("C", 8),
      row("D", 7),
      row("E", 6),
    ],
  }), /too few rows: 4/);

  const five = [1, 2, 3, 4, 5].map((n) => row(`Model ${n}`, 40 + n));
  const next = JOBS.models.apply({ ...BASELINE, aaVersion: "v4.2" }, { version: "4.3.2", models: five });
  assert.equal(next.aaIndex.length, 5);
  assert.equal(next.aaIndex[0].model, "Model 5");
  assert.equal(next.aaIndex[0].score, 45);
  assert.equal(next.aaVersion, "v4.3.2");
  assert.equal(parseAaVersion("not a version"), "");

  const kept = JOBS.models.apply({ ...BASELINE, aaVersion: "v4.2" }, { models: five });
  assert.equal(kept.aaVersion, "v4.2");

  const nine = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => row(`M${n}`, n));
  assert.equal(JOBS.models.apply(BASELINE, { version: "v4.3.2", models: nine }).aaIndex.length, 8);

  const packed = packValues(next, null);
  assert.equal(packed.aaVersion, "v4.3.2");
  assert.equal(packed.aa.length, 5);
  const unpacked = unpackValues(BASELINE, { aa: packed.aa, aaVersion: packed.aaVersion });
  assert.equal(unpacked.aaVersion, "v4.3.2");
  assert.equal(unpacked.aaIndex[0].score, 45);
  assert.equal(snapshot(unpacked).scale, "v4.3.2");
  assert.equal(AA_INDEX_VERSION, "v4.3.2");
  assert.equal(snapshot(BASELINE).scale, AA_INDEX_VERSION);
  assert.equal(aaIndexVersion({}), AA_INDEX_VERSION);
  assert.equal(EDITION.version, "v2.7");
  assert.match(TRACKERS[0].detail, /v4\.3\.2/);
  assert.match(TRACKERS[0].detail, /not comparable to v4\.2/);
  assert.equal(SRC.models[0][0], "Artificial Analysis — Intelligence Index v4.3.2");
  assert.equal(SRC.models[0][1], "https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index");
  assert.ok(SRC.models.every(([label, url]) => !/v4\.2/.test(label) && !/v4-3-2/.test(url)));
  assert.equal(brandFill("Gemini 4 Argon", "#000"), BRAND_COLOR.Google);
  assert.equal(brandFill("Gemini-4 Argon", "#000"), BRAND_COLOR.Google);
  assert.equal(brandFill("Gemini 4.0 Argon", "#000"), BRAND_COLOR.Google);
  assert.equal(brandFill("gemini-4-argon", "#000"), BRAND_COLOR.Google);
  assert.equal(brandFill("Gemini 4 Argon (max)", "#000"), BRAND_COLOR.Google);
  assert.equal(brandFill("Gemini-4-Argon", "#000"), BRAND_COLOR.Google);
  assert.equal(brandFill("Gemini 3.8 Flash", "#000"), BRAND_COLOR.Google);
  assert.equal(brandFill("Claude Fable 5.1", "#000"), BRAND_COLOR.Anthropic);
  assert.equal(brandFill("Mystery Model", "#abc"), "#abc");
  assert.equal(BASELINE.revenue.find((row) => row.name === "xAI").value, 0.5);
  assert.match(JOBS.models.prompt, /at least five distinct families/);
});

test("user counts are stored in millions and mixed units are normalized", () => {
  assert.equal(normalizeUserMillions(1_200_000_000), 1200);
  assert.equal(normalizeUserMillions(950_000_000), 950);
  assert.equal(normalizeUserMillions(420), 420);
  assert.equal(normalizeUserMillions(117.4), 117);
  assert.equal(normalizeUserMillions(1_500_000_000), 1500);
  assert.equal(normalizeUserMillions(0), null);
  assert.equal(normalizeUserMillions(-4), null);
  assert.equal(normalizeUserMillions(0.4), null);
  assert.equal(normalizeUserMillions(1e12), null);
  assert.equal(formatUserMillions(1200), "1,200M");
  assert.equal(formatUserMillions(420), "420M");
  assert.equal(formatUserMillions(1500), "1,500M");

  const mixed = JOBS.users.apply(BASELINE, {
    users: {
      "Meta AI": 1_500_000_000,
      ChatGPT: 1_000_000_000,
      Gemini: 1_000_000_000,
      Copilot: 420,
      Claude: 245,
      Grok: 117,
    },
  });
  assert.deepEqual(mixed.users.map((row) => [row.name, row.users]), [
    ["Meta AI", 1500],
    ["ChatGPT", 1000],
    ["Gemini", 1000],
    ["Copilot", 420],
    ["Claude", 245],
    ["Grok", 117],
  ]);
  const kept = JOBS.users.apply(BASELINE, { users: { Grok: 0.2, ChatGPT: "nope" } });
  assert.equal(kept.users.find((row) => row.name === "Grok").users, BASELINE.users.find((row) => row.name === "Grok").users);
  assert.equal(kept.users.find((row) => row.name === "ChatGPT").users, BASELINE.users.find((row) => row.name === "ChatGPT").users);

  const unpacked = unpackValues(BASELINE, {
    users: { "Meta AI": 1_200_000_000, ChatGPT: 1000, Gemini: 950, Copilot: 420, Claude: 245, Grok: 117 },
  });
  assert.equal(unpacked.users.find((row) => row.name === "Meta AI").users, 1200);
  assert.equal(unpacked.users.find((row) => row.name === "ChatGPT").users, 1000);

  const history = csvToHistory("date,anthropic,openai,nvda,msft,chatgpt,claude,gemini,topScore,scale\n2026-10-08,965,852,237.47,529.76,1000000000,245,1000000000,58,v4.3.2\n");
  assert.equal(history[0].chatgpt, 1000);
  assert.equal(history[0].gemini, 1000);
  assert.equal(history[0].claude, 245);
  assert.match(JOBS.users.prompt, /1200, not 1200000000/);
});

test("three assistants at the same user count keep their previous values", () => {
  const prior = {
    ...BASELINE,
    users: BASELINE.users.map((row) => {
      if (row.name === "Meta AI") return { ...row, users: 1200 };
      if (row.name === "ChatGPT") return { ...row, users: 1100 };
      if (row.name === "Gemini") return { ...row, users: 1000 };
      return row;
    }),
  };
  const held = JOBS.users.apply(prior, {
    users: { "Meta AI": 1000, ChatGPT: 1000, Gemini: 1000, Copilot: 130 },
  });
  assert.equal(held.users.find((row) => row.name === "Meta AI").users, 1200);
  assert.equal(held.users.find((row) => row.name === "ChatGPT").users, 1100);
  assert.equal(held.users.find((row) => row.name === "Gemini").users, 1000);
  assert.equal(held.users.find((row) => row.name === "Copilot").users, 130);
  assert.equal(held.users.find((row) => row.name === "Claude").users, 245);
  assert.deepEqual(held.panelFlags.map((row) => row.name), ["Meta AI", "ChatGPT", "Gemini"]);
  assert.equal(
    held.panelFlags[0].reason,
    "identical users rejected: Meta AI, ChatGPT, and Gemini all 1000; previous values kept",
  );
  assert.equal(held.panelFlags[0].prior, 1200);
  assert.equal(held.panelFlags[1].candidate, 1000);
  assert.equal(held.panelFlags[0].field, "users");

  const pair = JOBS.users.apply(prior, { users: { ChatGPT: 1000, Gemini: 1000 } });
  assert.equal(pair.users.find((row) => row.name === "ChatGPT").users, 1000);
  assert.equal(pair.users.find((row) => row.name === "Gemini").users, 1000);
  assert.equal(pair.users.find((row) => row.name === "Meta AI").users, 1200);
  assert.equal(pair.panelFlags, undefined);

  const converted = JOBS.users.apply(prior, {
    users: { "Meta AI": 1000, ChatGPT: 1_000_000_000, Gemini: 1000 },
  });
  assert.equal(converted.users.find((row) => row.name === "Meta AI").users, 1200);
  assert.equal(converted.users.find((row) => row.name === "ChatGPT").users, 1100);
  assert.equal(converted.users.find((row) => row.name === "Gemini").users, 1000);
  assert.equal(converted.panelFlags.length, 3);
});

test("an exact revenue tie is flagged and is not written yet", () => {
  const ties = identicalCompanyGroups({ Anthropic: 70, OpenAI: 70, xAI: 0.5 });
  assert.equal(identicalRevenueNote(ties), "identical revenue rejected: Anthropic and OpenAI both 70; previous values kept");

  const next = JOBS.capital.apply(BASELINE, {
    capex: { Alphabet: 210 },
    revenue: { Anthropic: 70, OpenAI: 70, xAI: 0.5 },
  });
  assert.equal(next.revenue.find((row) => row.name === "Anthropic").value, 65);
  assert.equal(next.revenue.find((row) => row.name === "OpenAI").value, 40);
  assert.equal(next.revenue.find((row) => row.name === "xAI").value, 0.5);
  assert.equal(next.capex.find((row) => row.name === "Alphabet").value, 210);
  assert.equal(next.panelSuspicion, undefined);
  assert.deepEqual(next.panelFlags.map((row) => row.name).sort(), ["Anthropic", "OpenAI"]);
  assert.match(next.panelFlags[0].reason, /Anthropic and OpenAI both 70/);

  const distinct = JOBS.capital.apply(BASELINE, { revenue: { Anthropic: 65, OpenAI: 70, xAI: 0.5 } });
  assert.equal(distinct.revenue.find((row) => row.name === "Anthropic").value, 65);
  assert.equal(distinct.revenue.find((row) => row.name === "OpenAI").value, 70);
  assert.equal(distinct.panelFlags, undefined);
  assert.equal(distinct.panelSuspicion, undefined);

  const three = identicalCompanyGroups({ Anthropic: 10, OpenAI: 10, xAI: 10 });
  assert.match(identicalRevenueNote(three), /Anthropic, OpenAI, and xAI all 10/);
  assert.equal(panelTimes({ suspicious: true, error: "tie", checkedAt: "2026-10-08T00:00:00.000Z" }).suspicious, true);
  assert.equal(checksStamp(null), null);
  assert.match(JOBS.capital.prompt, /Do not copy one company's run rate onto another/);
});
