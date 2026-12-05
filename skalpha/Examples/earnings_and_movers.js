/**
 * Market movers & earnings calendar: fetch /day-watch top gainers/losers,
 * batch-enrich them with live /quotes/realtime prices, then query a 7-day
 * /earnings-calendar/days window and inspect /earnings-calendar/tickers for the
 * busiest day.
 *
 * Usage (Node 18+):
 *     export RAPIDAPI_KEY="your_key_here"
 *     node earnings_and_movers.js
 */

const HOST = process.env.RAPIDAPI_HOST || 'skalpha1.p.rapidapi.com';
const BASE_URL = `https://${HOST}`;
const API_KEY = process.env.RAPIDAPI_KEY;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function get(path, { params = null, maxRetries = 4, timeoutMs = 25000 } = {}) {
  if (!API_KEY) {
    console.error('Set RAPIDAPI_KEY in your environment first.');
    process.exit(1);
  }
  const url = new URL(`${BASE_URL}${path}`);
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== null) url.searchParams.set(k, String(v));
    }
  }
  const headers = { 'X-RapidAPI-Key': API_KEY, 'X-RapidAPI-Host': HOST };
  let backoffMs = 1500;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    let res;
    try {
      res = await fetch(url, { headers, signal: AbortSignal.timeout(timeoutMs) });
    } catch (err) {
      if (attempt === maxRetries) throw err;
      await sleep(backoffMs);
      backoffMs *= 2;
      continue;
    }
    if (res.status === 200) return res.json();
    if (res.status === 204) return null;
    if (res.status === 429 || res.status >= 500) {
      if (attempt === maxRetries) throw new Error(`HTTP ${res.status} after ${maxRetries} attempts`);
      const retryAfter = Number(res.headers.get('retry-after')) * 1000;
      await sleep(Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter : backoffMs);
      backoffMs *= 2;
      continue;
    }
    throw new Error(`HTTP ${res.status}`);
  }
  return null;
}

async function main() {
  const dw = (await get('/api/skalpha/day-watch', { params: { sort: 'percent_change' } })) ?? {};
  const attrs = dw.data?.attributes ?? {};
  const gainers = (attrs.top_gainers ?? []).slice(0, 5);
  const losers = (attrs.top_losers ?? []).slice(0, 5);

  const ids = [...gainers, ...losers].map((x) => x.id).join(',');
  const quotesById = new Map();
  if (ids) {
    const qRes = (await get('/api/skalpha/quotes/realtime', { params: { sa_ids: ids } })) ?? {};
    for (const q of qRes.real_time_quotes ?? []) {
      quotesById.set(String(q.sa_id), q);
    }
  }

  for (const [label, group] of [['Top Gainers', gainers], ['Top Losers', losers]]) {
    console.log(`=== ${label} ===`);
    for (const item of group) {
      const q = quotesById.get(String(item.id)) ?? {};
      const last = q.last;
      const prev = q.prev_close;
      const pct = last != null && prev ? `${(((last - prev) / prev) * 100) >= 0 ? '+' : ''}${(((last - prev) / prev) * 100).toFixed(2)}%` : '—';
      const price = last != null ? `$${last.toFixed(2)}` : '—';
      console.log(`  ${item.slug.padEnd(8)} ${item.name.slice(0, 34).padEnd(34)} ${price.padStart(10)}  ${pct.padStart(8)}`);
    }
    console.log();
  }

  const now = Date.now();
  const start = new Date(now - 3 * 86400e3).toISOString().slice(0, 10);
  const end = new Date(now + 4 * 86400e3).toISOString().slice(0, 10);
  const daysRes = await get('/api/skalpha/earnings-calendar/days', {
    params: {
      filter_start_date: start,
      filter_end_date: end,
      filter_with_rating: 'false',
      filter_currency: 'USD',
    },
  });
  const days = daysRes?.data ?? [];
  if (!days.length) {
    console.log('No earnings calendar days in range (204).');
    return;
  }

  console.log('=== Earnings Calendar Window ===');
  for (const d of days) {
    const da = d.attributes ?? {};
    const top = (da.top_companies ?? []).slice(0, 5).join(', ');
    console.log(`  ${da.date}  (${String(da.ticker_count ?? 0).padStart(3)} companies)  top: ${top}`);
  }

  const busiest = days.reduce((a, b) => ((b.attributes?.ticker_count ?? 0) > (a.attributes?.ticker_count ?? 0) ? b : a));
  const selected = busiest.attributes.date;
  const tickersRes = await get('/api/skalpha/earnings-calendar/tickers', {
    params: { filter_selected_date: selected, filter_with_rating: 'false', filter_currency: 'USD' },
  });
  const tickers = tickersRes?.data ?? [];
  console.log(`\nTop reporters on ${selected}:`);
  for (const t of tickers.slice(0, 8)) {
    const ta = t.attributes ?? {};
    const mcap = ta.marketcap ? `$${(ta.marketcap / 1e9).toFixed(1)}B` : '—';
    console.log(
      `  ${String(ta.slug || '?').padEnd(8)} ${String(ta.name || '?').slice(0, 30).padEnd(30)} ${mcap.padStart(9)}  ${ta.release_time || 'TBD'}`,
    );
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
