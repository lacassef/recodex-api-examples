/**
 * Price chart: resolve a ticker's numeric id, fetch /charts/lua, compute
 * split/dividend-adjusted closes (close * adj), total return, 52W range, max
 * drawdown, and SMA-20 / SMA-50.
 *
 * Usage (Node 18+):
 *     export RAPIDAPI_KEY="your_key_here"
 *     node price_chart.js
 *     SYMBOL=nvda PERIOD=1Y node price_chart.js
 */

const HOST = process.env.RAPIDAPI_HOST || 'skalpha1.p.rapidapi.com';
const BASE_URL = `https://${HOST}`;
const API_KEY = process.env.RAPIDAPI_KEY;
const SYMBOL = process.env.SYMBOL || 'aapl';
const PERIOD = process.env.PERIOD || '1Y';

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

const avg = (arr) => arr.reduce((sum, x) => sum + x, 0) / arr.length;

async function main() {
  const search = await get('/api/skalpha/search', { params: { term: SYMBOL, limit: 1, symbols: 1 } });
  const hit = search?.symbols?.[0];
  if (!hit) {
    console.error(`Ticker '${SYMBOL}' not found.`);
    process.exit(1);
  }

  const chart = await get('/api/skalpha/charts/lua', {
    params: { ticker_id: hit.id, period: PERIOD },
  });
  const attrs = chart?.attributes ?? {};
  const keys = Object.keys(attrs).sort();
  if (!keys.length) {
    console.error(`No chart data returned for ${hit.name} (${PERIOD}).`);
    process.exit(1);
  }

  const bars = keys.map((ts) => {
    const b = attrs[ts];
    return { ts, ...b, adjClose: b.close * (b.adj ?? 1) };
  });

  const first = bars[0];
  const latest = bars[bars.length - 1];
  const periodHigh = Math.max(...bars.map((b) => b.high));
  const periodLow = Math.min(...bars.map((b) => b.low));
  const totalReturn = (latest.adjClose / first.adjClose - 1) * 100;

  let peak = first.adjClose;
  let maxDd = 0;
  for (const b of bars) {
    peak = Math.max(peak, b.adjClose);
    maxDd = Math.min(maxDd, (b.adjClose / peak - 1) * 100);
  }

  const sma20 = avg(bars.slice(-20).map((b) => b.adjClose));
  const sma50 = avg(bars.slice(-50).map((b) => b.adjClose));

  console.log(`${chart.id || hit.name} — ${chart.type || PERIOD} (${bars.length} bars)`);
  console.log(`Range:        ${first.ts.slice(0, 10)} -> ${latest.ts.slice(0, 10)}`);
  console.log(`Latest Close: $${latest.close.toFixed(2)} (Adj: $${latest.adjClose.toFixed(2)})`);
  console.log(`Period High:  $${periodHigh.toFixed(2)}  |  Period Low: $${periodLow.toFixed(2)}`);
  console.log(`Total Return: ${totalReturn >= 0 ? '+' : ''}${totalReturn.toFixed(2)}%  |  Max Drawdown: ${maxDd.toFixed(2)}%`);
  console.log(`SMA-20 (adj): $${sma20.toFixed(2)}  |  SMA-50 (adj): $${sma50.toFixed(2)}\n`);

  console.log('Last 5 bars:');
  console.log(`${'Date'.padEnd(12)} ${'Open'.padStart(9)} ${'High'.padStart(9)} ${'Low'.padStart(9)} ${'Close'.padStart(9)} ${'AdjClose'.padStart(9)} ${'Volume'.padStart(14)}`);
  for (const b of bars.slice(-5)) {
    console.log(
      `${b.ts.slice(0, 10).padEnd(12)} ${b.open.toFixed(2).padStart(9)} ${b.high.toFixed(2).padStart(9)} ` +
        `${b.low.toFixed(2).padStart(9)} ${b.close.toFixed(2).padStart(9)} ${b.adjClose.toFixed(2).padStart(9)} ` +
        `${Math.round(b.volume).toLocaleString('en-US').padStart(14)}`,
    );
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
