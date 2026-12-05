/**
 * Quickstart: authenticate, check US market session status, and fetch real-time
 * + extended-hours quotes for a watchlist of tickers.
 *
 * Usage (Node 18+):
 *     export RAPIDAPI_KEY="your_key_here"
 *     node quickstart.js
 *     SLUGS=aapl,msft,nvda,tgt node quickstart.js
 */

const HOST = process.env.RAPIDAPI_HOST || 'skalpha1.p.rapidapi.com';
const BASE_URL = `https://${HOST}`;
const API_KEY = process.env.RAPIDAPI_KEY;
const SLUGS = process.env.SLUGS || 'aapl,msft,nvda,amzn,goog';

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
      const wait = Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter : backoffMs;
      console.error(`  HTTP ${res.status} — retrying in ${wait / 1000}s (${attempt}/${maxRetries})`);
      await sleep(wait);
      backoffMs *= 2;
      continue;
    }

    const text = await res.text();
    throw new Error(`HTTP ${res.status}: ${text.slice(0, 200)}`);
  }
  return null;
}

async function main() {
  const session = (await get('/api/skalpha/market-open')) ?? {};
  const attrs = session.data?.attributes ?? {};
  const nextOpen = attrs.nextMarketOpen
    ? new Date(attrs.nextMarketOpen * 1000).toISOString().replace('T', ' ').slice(0, 16) + ' UTC'
    : '—';
  console.log(`US Market Open: ${attrs.marketOpen}  |  Next Open: ${nextOpen}\n`);

  const payload = await get('/api/skalpha/quotes/realtime', { params: { sa_slugs: SLUGS } });
  const quotes = payload?.real_time_quotes ?? [];
  if (!quotes.length) {
    console.log('No quotes returned (204).');
    return;
  }

  console.log(
    `${'Symbol'.padEnd(8)} ${'Last'.padStart(10)} ${'Change'.padStart(10)} ${'Chg %'.padStart(8)}  ${'Extended'.padStart(18)}  ${'Volume'.padStart(14)}`,
  );
  console.log('-'.repeat(76));
  for (const q of quotes) {
    const last = q.last;
    const prev = q.prev_close;
    let chgStr = '—';
    let pctStr = '—';
    if (last != null && prev) {
      const chg = last - prev;
      const pct = (chg / prev) * 100;
      chgStr = `${chg >= 0 ? '+' : ''}${chg.toFixed(2)}`;
      pctStr = `${pct >= 0 ? '+' : ''}${pct.toFixed(2)}%`;
    }
    const extStr = q.ext_price != null && q.ext_market ? `${q.ext_market}: $${q.ext_price.toFixed(2)}` : '—';
    const volStr = q.volume != null ? Math.round(q.volume).toLocaleString('en-US') : '—';
    console.log(
      `${String(q.symbol || '?').padEnd(8)} ${(last != null ? `$${last.toFixed(2)}` : '—').padStart(10)} ${chgStr.padStart(10)} ${pctStr.padStart(8)}  ${extStr.padStart(18)}  ${volStr.padStart(14)}`,
    );
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
