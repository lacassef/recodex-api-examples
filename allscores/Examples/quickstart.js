/**
 * Quickstart: authenticate, list active sports with live/total counts, and fetch
 * matches for a date, formatting scheduled (-1.0) vs live/finished scores.
 *
 * Usage (Node 18+):
 *     export RAPIDAPI_KEY="your_key_here"
 *     node quickstart.js
 *     SPORT=1 SCORE_DATE=05/12/2026 node quickstart.js
 */

const HOST = process.env.RAPIDAPI_HOST || 'allscores.p.rapidapi.com';
const BASE_URL = `https://${HOST}`;
const API_KEY = process.env.RAPIDAPI_KEY;
const SPORT = process.env.SPORT || '1';

function todayDdMmYyyyUtc() {
  const now = new Date();
  const dd = String(now.getUTCDate()).padStart(2, '0');
  const mm = String(now.getUTCMonth() + 1).padStart(2, '0');
  const yyyy = now.getUTCFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

const SCORE_DATE = process.env.SCORE_DATE || todayDdMmYyyyUtc();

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
      console.error(`  HTTP ${res.status} — retrying in ${(waitMs / 1000).toFixed(1)}s`);
      await new Promise((r) => setTimeout(r, waitMs));
      backoffMs *= 2;
      continue;
    }

    throw new Error(`HTTP ${res.status} ${res.statusText} on ${path}`);
  }
  return null;
}

function formatScore(side) {
  const score = side?.score;
  if (score === undefined || score === null || score < 0) return '-';
  return Number.isInteger(score) ? String(score) : String(score);
}

async function main() {
  const sportsPayload = (await get('/api/allscores/sports', { withCount: 'true' })) || {};
  const sports = (sportsPayload.sports || []).filter((s) => (s.totalGames || 0) > 0);
  console.log('Active sports:');
  for (const s of sports.slice(0, 8)) {
    console.log(
      `  [${s.id}] ${String(s.name).padEnd(14)} total=${String(s.totalGames || 0).padEnd(4)} live=${s.liveGames || 0}`,
    );
  }

  const scoresPayload = await get('/api/allscores/games-scores', {
    sport: SPORT,
    startDate: SCORE_DATE,
    endDate: SCORE_DATE,
    langId: '1',
  });

  const games = scoresPayload?.games || [];
  if (!games.length) {
    console.log(`\nNo games returned for sport=${SPORT} on ${SCORE_DATE}.`);
    return;
  }

  console.log(`\nMatches for sport=${SPORT} on ${SCORE_DATE} (${games.length} total):`);
  for (const g of games.slice(0, 15)) {
    const home = g.homeCompetitor || {};
    const away = g.awayCompetitor || {};
    const homeMark = home.isWinner ? '*' : ' ';
    const awayMark = away.isWinner ? '*' : ' ';
    const comp = (g.competitionDisplayName || `Comp ${g.competitionId}`).slice(0, 22).padEnd(22);
    const status = g.statusText || '';
    console.log(
      `  ${g.id}  ${comp}  ` +
        `${homeMark}${String(home.name || '?').padEnd(20)} ` +
        `${formatScore(home)}:${formatScore(away)} ` +
        `${String(away.name || '?').padEnd(20)}${awayMark}  [${status}]`,
    );
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
