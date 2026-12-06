/**
 * Odds and news: fetch daily 1X2 odds with opening movement, inspect TV / betting
 * metadata on one match (`/odds-detail`), and load headlines -> an article body.
 *
 * Usage (Node 18+):
 *     export RAPIDAPI_KEY="your_key_here"
 *     node odds_and_news.js
 *     SPORT_ID=1 EVENT_ID=GK1VG236 node odds_and_news.js
 */

const HOST = process.env.RAPIDAPI_HOST || 'livescoresapi.p.rapidapi.com';
const BASE_URL = `https://${HOST}`;
const API_KEY = process.env.RAPIDAPI_KEY;
const SPORT_ID = process.env.SPORT_ID || '1';
const EVENT_ID = process.env.EVENT_ID || 'GK1VG236';

async function get(path, params = {}, maxRetries = 4, timeoutMs = 25000) {
  if (!API_KEY) {
    console.error('Set RAPIDAPI_KEY in your environment first.');
    process.exit(1);
  }

  const url = new URL(`${BASE_URL}${path}`);
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null) url.searchParams.set(k, String(v));
  }

  const headers = { 'X-RapidAPI-Key': API_KEY, 'X-RapidAPI-Host': HOST };
  let backoffMs = 1500;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    let res;
    try {
      res = await fetch(url, { headers, signal: AbortSignal.timeout(timeoutMs) });
    } catch (err) {
      if (attempt === maxRetries) throw err;
      await new Promise((r) => setTimeout(r, backoffMs));
      backoffMs *= 2;
      continue;
    }

    if (res.status === 200) return res.json();
    if (res.status === 204) return null;

    if (res.status === 429 || res.status >= 500) {
      if (attempt === maxRetries) throw new Error(`HTTP ${res.status} on ${path}`);
      const retryAfter = Number(res.headers.get('retry-after'));
      const waitMs = Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1000 : backoffMs;
      await new Promise((r) => setTimeout(r, waitMs));
      backoffMs *= 2;
      continue;
    }

    throw new Error(`HTTP ${res.status} ${res.statusText} on ${path}`);
  }
  return null;
}

async function main() {
  const oddsRes = (await get(`/api/livescores/sports/${SPORT_ID}/odds`, { dayOffset: '0', lang: 'en' })) || {};
  const records = oddsRes.records || [];
  console.log(`Day 1X2 odds for sportId=${SPORT_ID} (${records.length} events):`);
  for (const rec of records.slice(0, 6)) {
    const f = rec.fields || {};
    console.log(
      `  event=${f.sharedindexes_event_id}  ` +
        `1=${f.oddsindexes_odds_1 || '-'} (open ${f.oddsindexes_odds_1_previous || '-'}) | ` +
        `X=${f.odds0 || '-'} | ` +
        `2=${f.oddsindexes_odds_2 || '-'} (open ${f.oddsindexes_odds_2_previous || '-'})  ` +
        `[bookmaker=${f.main_bookmaker_id || '-'}]`,
    );
  }

  const detail = (await get(`/api/livescores/matches/${EVENT_ID}/odds-detail`)) || {};
  const header = detail.header || {};
  if (header.bookmaker_id || header.tv_live_streaming) {
    let broadcasters = [];
    try {
      const tvMap = typeof header.tv_live_streaming === 'string'
        ? JSON.parse(header.tv_live_streaming)
        : header.tv_live_streaming || {};
      broadcasters = Object.values(tvMap).flat().map((b) => b?.BN).filter(Boolean);
    } catch (_) {
      broadcasters = [];
    }
    console.log(
      `\nMatch ${EVENT_ID} odds-detail: bookmaker=${header.bookmaker_id || '-'} | ` +
        `TV channels=${broadcasters.slice(0, 5).join(', ') || 'none'}`,
    );
  }

  const newsRes = (await get('/api/livescores/news', { sportId: SPORT_ID, sectionId: '59' })) || {};
  const articles = newsRes.data?.sections?.[0]?.articles || [];
  console.log(`\nNews articles (${articles.length}):`);
  for (const art of articles.slice(0, 4)) {
    const pub = art.published
      ? new Date(Number(art.published) * 1000).toISOString().slice(0, 10)
      : '—';
    console.log(`  [${art.id}] ${pub}  ${art.title}`);
  }

  if (articles.length) {
    const firstId = articles[0].id;
    const artRes = (await get(`/api/livescores/news/articles/${firstId}`)) || {};
    const art = artRes.data?.findCatArticleById;
    if (art) {
      console.log(`\nLoaded article detail (${firstId}): ${art.title} (${art.type})`);
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
