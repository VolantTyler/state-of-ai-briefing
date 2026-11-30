/* Free news sensors for the reactive refresh.

   Nothing here calls a model. Each source is fetched on its own with a
   short timeout, and one that fails (blocked, moved, rate-limited) is
   recorded and skipped, so a dead feed never stops the scan. The scan
   writes a per-source line to events.json, which is how a feed that has
   gone quiet gets noticed.

   Sources were chosen for what this briefing tracks: AI company money
   (rounds, IPOs, filings), frontier models, and data center build-out. */

export const SOURCE_TIMEOUT_MS = 15_000;
export const MAX_ITEMS_PER_SOURCE = 40;

/* A generic client name. SEC asks automated clients for a contact; set
   NEWS_USER_AGENT in the workflow to supply one. No address is baked in. */
export const DEFAULT_USER_AGENT = "state-of-ai-briefing-news-scan/1.0";

const gnews = (id, label, query) => ({
  id,
  label,
  kind: "feed",
  url: `https://news.google.com/rss/search?q=${encodeURIComponent(query)}+when:2d&hl=en-US&gl=US&ceid=US:en`,
});

export const NEWS_SOURCES = [
  { id: "openai", label: "OpenAI News", kind: "feed", url: "https://openai.com/news/rss.xml" },
  { id: "techcrunch-ai", label: "TechCrunch AI", kind: "feed", url: "https://techcrunch.com/category/artificial-intelligence/feed/" },
  { id: "dcd", label: "Datacenter Dynamics", kind: "feed", url: "https://www.datacenterdynamics.com/en/rss/" },
  { id: "dcf", label: "Data Center Frontier", kind: "feed", url: "https://www.datacenterfrontier.com/rss" },
  { id: "register-dc", label: "The Register · data centre", kind: "feed", url: "https://www.theregister.com/data_centre/headlines.atom" },
  { id: "nvidia", label: "NVIDIA Newsroom", kind: "feed", url: "https://nvidianews.nvidia.com/releases.xml" },
  gnews("gn-labs", "Google News · AI labs", "Anthropic OR OpenAI OR xAI OR \"Google DeepMind\" OR Databricks"),
  gnews("gn-ipo", "Google News · AI IPOs", "AI (IPO OR \"S-1\" OR \"files to go public\" OR valuation OR \"funding round\")"),
  gnews("gn-dc", "Google News · data centers", "\"data center\" (gigawatt OR GW OR campus OR \"breaks ground\" OR energized)"),
  gnews("gn-capex", "Google News · hyperscaler capex", "(Microsoft OR Alphabet OR Amazon OR Meta) capex AI"),
  gnews("gn-milestones", "Google News · AI milestones", "AI (\"Millennium Prize\" OR \"Fortune 500\" OR \"first AI\")"),
  {
    id: "hn",
    label: "Hacker News",
    kind: "hn",
    url: "https://hn.algolia.com/api/v1/search_by_date?tags=story&numericFilters=points%3E150&hitsPerPage=50",
  },
  {
    id: "gdelt",
    label: "GDELT",
    kind: "gdelt",
    url: "https://api.gdeltproject.org/api/v2/doc/doc?query=%28%22artificial%20intelligence%22%20OR%20%22data%20center%22%29%20%28IPO%20OR%20gigawatt%20OR%20acquisition%20OR%20valuation%29%20sourcelang%3Aenglish&mode=artlist&format=json&maxrecords=50&timespan=12h&sort=datedesc",
  },
  {
    id: "edgar",
    label: "SEC EDGAR",
    kind: "edgar",
    /* Full-text search over the last few days of filings; the scan fills in
       the date window. Forms: registration, final prospectus, material event. */
    url: "https://efts.sec.gov/LATEST/search-index?q=%22artificial%20intelligence%22&forms=S-1,S-1/A,F-1,424B4&dateRange=custom",
    windowDays: 3,
  },
];

/* ——— Parsing ———
   No XML dependency: feeds are read with tolerant regexes. Anything a
   regex cannot make sense of is dropped, not guessed. */

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: "\"", apos: "'", nbsp: " " };

export const decodeEntities = (text) => String(text || "")
  .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
  .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
  .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
  .replace(/&([a-z]+);/gi, (m, name) => ENTITIES[name.toLowerCase()] ?? m);

export const stripTags = (html) => decodeEntities(String(html || ""))
  .replace(/<[^>]+>/g, " ")
  .replace(/\s+/g, " ")
  .trim();

const tag = (block, name) => {
  const match = new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, "i").exec(block);
  return match ? match[1] : "";
};

const atomLink = (block) => {
  const alt = /<link[^>]*rel=["']alternate["'][^>]*href=["']([^"']+)["']/i.exec(block)
    || /<link[^>]*href=["']([^"']+)["'][^>]*rel=["']alternate["']/i.exec(block)
    || /<link[^>]*href=["']([^"']+)["']/i.exec(block);
  return alt ? decodeEntities(alt[1]) : "";
};

const isoOrNull = (raw) => {
  const ms = Date.parse(String(raw || "").trim());
  return Number.isFinite(ms) ? new Date(ms).toISOString() : null;
};

/* RSS 2.0 <item> and Atom <entry>. Google News titles end in " - Outlet";
   that suffix is split off as the outlet name. */
export const parseFeed = (xml, source) => {
  const text = String(xml || "");
  const blocks = [...text.matchAll(/<item[\s>][\s\S]*?<\/item>/gi), ...text.matchAll(/<entry[\s>][\s\S]*?<\/entry>/gi)]
    .map((m) => m[0]);
  const items = [];
  for (const block of blocks.slice(0, MAX_ITEMS_PER_SOURCE)) {
    let title = stripTags(tag(block, "title"));
    const rssLink = stripTags(tag(block, "link"));
    const url = rssLink || atomLink(block);
    if (!title || !/^https?:\/\//i.test(url)) continue;
    let outlet = stripTags(tag(block, "source")) || source.label;
    if (source.id.startsWith("gn-")) {
      const cut = title.lastIndexOf(" - ");
      if (cut > 0) { outlet = title.slice(cut + 3).trim() || outlet; title = title.slice(0, cut).trim(); }
    }
    items.push({
      sourceId: source.id,
      outlet,
      title,
      url,
      publishedAt: isoOrNull(tag(block, "pubDate") || tag(block, "published") || tag(block, "updated") || tag(block, "dc:date")),
      snippet: stripTags(tag(block, "description") || tag(block, "summary") || tag(block, "content")).slice(0, 300),
    });
  }
  return items;
};

export const parseHn = (json, source) => {
  const hits = json && Array.isArray(json.hits) ? json.hits : [];
  return hits.slice(0, MAX_ITEMS_PER_SOURCE)
    .filter((hit) => hit && hit.title && (hit.url || hit.objectID))
    .map((hit) => ({
      sourceId: source.id,
      outlet: "Hacker News",
      title: String(hit.title),
      url: hit.url || `https://news.ycombinator.com/item?id=${hit.objectID}`,
      publishedAt: isoOrNull(hit.created_at),
      snippet: `${hit.points || 0} points`,
    }));
};

/* GDELT dates look like 20261130T081500Z. */
const gdeltDate = (raw) => {
  const m = /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z$/.exec(String(raw || ""));
  return m ? `${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:${m[6]}.000Z` : null;
};

export const parseGdelt = (json, source) => {
  const articles = json && Array.isArray(json.articles) ? json.articles : [];
  return articles.slice(0, MAX_ITEMS_PER_SOURCE)
    .filter((a) => a && a.title && a.url)
    .map((a) => ({
      sourceId: source.id,
      outlet: a.domain || source.label,
      title: String(a.title),
      url: String(a.url),
      publishedAt: gdeltDate(a.seendate),
      snippet: "",
    }));
};

/* EDGAR full-text search returns Elasticsearch hits. `adsh` is the
   accession number; the filing index lives under the first CIK. */
export const parseEdgar = (json, source) => {
  const hits = json && json.hits && Array.isArray(json.hits.hits) ? json.hits.hits : [];
  const items = [];
  for (const hit of hits.slice(0, MAX_ITEMS_PER_SOURCE)) {
    const s = hit && hit._source;
    if (!s || !s.adsh || !Array.isArray(s.ciks) || !s.ciks.length) continue;
    const cik = String(Number(s.ciks[0]));
    const name = Array.isArray(s.display_names) && s.display_names[0] ? String(s.display_names[0]).replace(/\s*\(CIK.*$/, "") : "Unknown filer";
    const form = s.form || s.file_type || "filing";
    items.push({
      sourceId: source.id,
      outlet: "SEC EDGAR",
      title: `${name} files ${form}`,
      url: `https://www.sec.gov/Archives/edgar/data/${cik}/${String(s.adsh).replace(/-/g, "")}/${s.adsh}-index.htm`,
      publishedAt: isoOrNull(s.file_date),
      snippet: `Form ${form}`,
      form,
    });
  }
  return items;
};

const day = (ms) => new Date(ms).toISOString().slice(0, 10);

export const sourceUrl = (source, nowMs) => {
  if (source.kind !== "edgar") return source.url;
  const start = day(nowMs - (source.windowDays || 3) * 86_400_000);
  return `${source.url}&startdt=${start}&enddt=${day(nowMs)}`;
};

const PARSERS = { feed: parseFeed, hn: parseHn, gdelt: parseGdelt, edgar: parseEdgar };

/* One source, never throws. Returns its items and a status line. */
export const fetchSource = async (source, { fetchImpl = fetch, now = Date.now, userAgent = DEFAULT_USER_AGENT } = {}) => {
  const started = now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), SOURCE_TIMEOUT_MS);
  try {
    const res = await fetchImpl(sourceUrl(source, started), {
      signal: controller.signal,
      headers: { "User-Agent": userAgent, Accept: source.kind === "feed" ? "application/rss+xml, application/atom+xml, text/xml, */*" : "application/json" },
    });
    if (!res.ok) return { items: [], status: { id: source.id, ok: false, error: `HTTP ${res.status}`, ms: now() - started } };
    const body = source.kind === "feed" ? await res.text() : await res.json();
    const items = PARSERS[source.kind](body, source);
    return { items, status: { id: source.id, ok: true, count: items.length, ms: now() - started } };
  } catch (error) {
    const message = error && error.name === "AbortError" ? "timeout" : String(error && error.message || error).slice(0, 160);
    return { items: [], status: { id: source.id, ok: false, error: message, ms: now() - started } };
  } finally {
    clearTimeout(timer);
  }
};
