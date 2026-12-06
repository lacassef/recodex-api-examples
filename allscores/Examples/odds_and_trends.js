/**
 * Odds and trends: fetch game bet lines (decimal/fractional/American + opening
 * movement), best-odds comparisons, statistical betting trends, and competition
 * outright winner markets.
 *
 * Usage (Node 18+):
 *     export RAPIDAPI_KEY="your_key_here"
 *     node odds_and_trends.js
 *     GAME_ID=4741962 COMPETITION_ID=7 node odds_and_trends.js
 */

const HOST = process.env.RAPIDAPI_HOST || 'allscores.p.rapidapi.com';
const BASE_URL = `https://${HOST}`;
const API_KEY = process.env.RAPIDAPI_KEY;
const GAME_ID = process.env.GAME_ID || '4741962';
const COMPETITION_ID = process.env.COMPETITION_ID || '7';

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
  const betLines = (await get('/api/allscores/game-bet-line', { games: GAME_ID })) || {};
  const bookmakers = new Map((betLines.bookmakers || []).map((b) => [b.id, b.name || '?']));
  const lines = betLines.lines || [];
  console.log(`Game bet lines for game=${GAME_ID} (${lines.length} lines):`);
  for (const line of lines.slice(0, 4)) {
    const lt = line.lineType?.name || `Type ${line.lineTypeId}`;
    const bm = bookmakers.get(line.bookmakerId) || `Book ${line.bookmakerId}`;
    const opts = (line.options || []).map((o) => {
      const rate = o.rate || {};
      const orig = o.originalRate || {};
      return `${o.name}: ${rate.decimal} (${rate.american}, open ${orig.decimal})`;
    });
    console.log(`  ${String(lt).padEnd(22)} [${bm}] -> ${opts.join(' | ')}`);
  }

  const best = (await get('/api/allscores/best-odds', { games: GAME_ID })) || {};
  console.log(`\nBest odds markets returned: ${(best.lines || []).length}`);

  const trendsRes = (await get('/api/allscores/trends', { games: GAME_ID })) || {};
  const trends = trendsRes.trends || [];
  console.log(`\nStatistical trends (${trends.length}):`);
  for (const t of trends.slice(0, 5)) {
    const dec = t.odds?.rate?.decimal;
    const pctStr = t.percentage != null ? ` (${(t.percentage * 100).toFixed(0)}%)` : '';
    console.log(`  - ${t.text}${pctStr} -> ${t.betCTA} @ ${dec}`);
  }

  const outrights = (await get('/api/allscores/bets-outrights', { competitions: COMPETITION_ID })) || {};
  const block = (outrights.data || [])[0];
  const table = block?.tables?.[0];
  if (table) {
    console.log(`\nOutrights (${table.name || block.title || ''}):`);
    for (const row of (table.rows || []).slice(0, 6)) {
      const vals = new Map((row.columnValues || []).map((cv) => [cv.id, cv.value || {}]));
      const rate = vals.get(2)?.odds?.rate || {};
      const lineId = row.detailsRequest?.lineId;
      console.log(
        `  ${String(row.name || '?').padEnd(20)} dec=${String(rate.decimal ?? '—').padEnd(5)} ` +
          `amer=${String(rate.american ?? '—').padEnd(6)} lineId=${lineId}`,
      );
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
