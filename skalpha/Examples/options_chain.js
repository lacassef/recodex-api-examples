/**
 * Options chain: resolve a ticker's numeric id and spot price, fetch
 * option expirations (M/D/YYYY), convert to YYYY-MM-DD for /options/chain,
 * compute Put/Call volume & OI ratios, and print an ATM Calls | Strike | Puts table.
 *
 * Usage (Node 18+):
 *     export RAPIDAPI_KEY="your_key_here"
 *     node options_chain.js
 *     SYMBOL=AAPL EXPIRATION=2026-12-18 node options_chain.js
 */

const HOST = process.env.RAPIDAPI_HOST || 'skalpha1.p.rapidapi.com';
const BASE_URL = `https://${HOST}`;
const API_KEY = process.env.RAPIDAPI_KEY;
const SYMBOL = process.env.SYMBOL || 'AAPL';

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

function mdyToIso(mdy) {
  const [m, d, y] = mdy.split('/');
  return `${y.padStart(4, '0')}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
}

async function main() {
  const quoteRes = await get('/api/skalpha/quotes/realtime', {
    params: { sa_slugs: SYMBOL.toLowerCase() },
  });
  const q = quoteRes?.real_time_quotes?.[0];
  if (!q) {
    console.error(`Could not resolve quote for '${SYMBOL}'.`);
    process.exit(1);
  }

  const tickerId = q.ticker_id;
  const spot = q.last ?? q.close;

  const expPayload = await get(`/api/skalpha/symbols/${encodeURIComponent(SYMBOL)}/option-expirations`);
  const rawDates = expPayload?.data?.attributes?.dates ?? [];
  if (!rawDates.length) {
    console.error(`No option expirations found for ${SYMBOL}.`);
    process.exit(1);
  }

  const isoDates = rawDates.map(mdyToIso).sort();
  const todayIso = new Date().toISOString().slice(0, 10);
  const chosenExp = process.env.EXPIRATION || isoDates.find((d) => d >= todayIso) || isoDates[isoDates.length - 1];

  const chainPayload = await get('/api/skalpha/options/chain', {
    params: { ticker_id: tickerId, expiration_date: chosenExp },
  });
  const contracts = chainPayload?.options ?? [];
  if (!contracts.length) {
    console.log(`No contracts returned for ${SYMBOL} on ${chosenExp} (204).`);
    return;
  }

  const calls = new Map();
  const puts = new Map();
  for (const c of contracts) {
    if (c.option_type === 'call') calls.set(c.strike_price, c);
    else if (c.option_type === 'put') puts.set(c.strike_price, c);
  }
  const strikes = Array.from(new Set([...calls.keys(), ...puts.keys()])).sort((a, b) => a - b);

  const callVol = Array.from(calls.values()).reduce((s, c) => s + (c.volume || 0), 0);
  const putVol = Array.from(puts.values()).reduce((s, p) => s + (p.volume || 0), 0);
  const callOi = Array.from(calls.values()).reduce((s, c) => s + (c.open_interest || 0), 0);
  const putOi = Array.from(puts.values()).reduce((s, p) => s + (p.open_interest || 0), 0);

  console.log(`${SYMBOL.toUpperCase()} Options Chain — Expiration ${chosenExp} (Spot: $${spot.toFixed(2)})`);
  if (callOi) {
    console.log(
      `Calls Vol/OI: ${callVol.toLocaleString('en-US')} / ${callOi.toLocaleString('en-US')}  |  ` +
        `Puts Vol/OI: ${putVol.toLocaleString('en-US')} / ${putOi.toLocaleString('en-US')}  |  ` +
        `P/C OI Ratio: ${(putOi / callOi).toFixed(2)}\n`,
    );
  }

  let atmIdx = 0;
  let bestDiff = Infinity;
  strikes.forEach((k, idx) => {
    const diff = Math.abs(k - spot);
    if (diff < bestDiff) {
      bestDiff = diff;
      atmIdx = idx;
    }
  });
  const window = strikes.slice(Math.max(0, atmIdx - 5), Math.min(strikes.length, atmIdx + 6));

  console.log(`${'Call Bid/Ask'.padStart(15)} ${'Call OI'.padStart(8)} ${'ITM'.padStart(3)} | ${'Strike'.padStart(8)} | ${'ITM'.padEnd(3)} ${'Put Bid/Ask'.padEnd(15)} ${'Put OI'.padStart(8)}`);
  console.log('-'.repeat(74));
  for (const k of window) {
    const c = calls.get(k);
    const p = puts.get(k);
    const cBa = c ? `${(c.bid ?? 0).toFixed(2)}/${(c.ask ?? 0).toFixed(2)}` : '—';
    const pBa = p ? `${(p.bid ?? 0).toFixed(2)}/${(p.ask ?? 0).toFixed(2)}` : '—';
    const cItm = c?.in_the_money ? '*' : '';
    const pItm = p?.in_the_money ? '*' : '';
    console.log(
      `${cBa.padStart(15)} ${String(c?.open_interest ?? 0).padStart(8)} ${cItm.padStart(3)} | ` +
        `${k.toFixed(2).padStart(8)} | ` +
        `${pItm.padEnd(3)} ${pBa.padEnd(15)} ${String(p?.open_interest ?? 0).padStart(8)}`,
    );
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
