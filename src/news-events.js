/* Which news-scan events the "This week in AI" strip shows. Plain module
   so node --test can import it; App.jsx renders the result. */

export const EVENT_WINDOW_DAYS = 7;
export const EVENT_ROWS = 8;

/* Materiality 2+, last 7 days, http(s) links only, most material first. */
export const recentEvents = (events, nowMs = Date.now(), days = EVENT_WINDOW_DAYS, max = EVENT_ROWS) => {
  const cutoff = nowMs - days * 86_400_000;
  return (Array.isArray(events) ? events : [])
    .filter((e) => e && e.title && /^https?:\/\//.test(e.url || "") && Number(e.materiality) >= 2 && Date.parse(e.publishedAt) >= cutoff)
    .sort((a, b) => (Number(b.materiality) - Number(a.materiality)) || (Date.parse(b.publishedAt) - Date.parse(a.publishedAt)))
    .slice(0, max);
};

