/**
 * Standings and season leaders: load a competition's active season & stage,
 * print the league table with qualification/relegation zones, list top scorers
 * from `/stats`, and page backwards through `/results` -> `/paging` without
 * double-encoding the cursor.
 *
 * Usage (Node 18+):
 *     export RAPIDAPI_KEY="your_key_here"
 *     node standings_and_leaders.js
 *     COMPETITION_ID=7 node standings_and_leaders.js
 */

const HOST = process.env.RAPIDAPI_HOST || 'allscores.p.rapidapi.com';
const BASE_URL = `https://${HOST}`;
const API_KEY = process.env.RAPIDAPI_KEY;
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
  const compRes = (await get('/api/allscores/competition-details', { competition: COMPETITION_ID })) || {};
  const comp = (compRes.competitions || [])[0];
  if (!comp) {
    console.log(`Competition ${COMPETITION_ID} not found.`);
    return;
  }

  const seasonNum = comp.currentSeasonNum;
  const stageNum = comp.currentStageNum;
  console.log(`${comp.name}  (season=${seasonNum}, stage=${stageNum})\n`);

  const standingsRes = (await get('/api/allscores/competition-standings', {
    competition: COMPETITION_ID,
    seasonNum,
    stageNum,
  })) || {};
  const table = (standingsRes.standings || [])[0];
  if (table) {
    const destMap = new Map((table.destinations || []).map((d) => [d.num, d.name]));
    console.log('#  Team                     P   W   D   L   GD  PTS  Zone');
    console.log('-'.repeat(74));
    for (const row of table.rows || []) {
      const team = String(row.competitor?.name || '?').slice(0, 22).padEnd(22);
      const gd = Math.trunc(row.ratio || 0);
      const gdStr = (gd >= 0 ? `+${gd}` : String(gd)).padStart(4);
      const pts = String(Math.trunc(row.points || 0)).padStart(4);
      const zone = destMap.get(row.destinationNum) || '';
      console.log(
        `${String(row.position || 0).padStart(2)} ${team} ` +
          `${String(row.gamePlayed || 0).padStart(3)} ${String(row.gamesWon || 0).padStart(3)} ` +
          `${String(row.gamesEven || 0).padStart(3)} ${String(row.gamesLost || 0).padStart(3)} ` +
          `${gdStr} ${pts}  ${zone}`,
      );
    }
  }

  const statsRes = (await get('/api/allscores/stats', { competition: COMPETITION_ID })) || {};
  const firstCat = statsRes.stats?.athletesStats?.[0];
  if (firstCat) {
    console.log(`\nTop ${firstCat.name || 'Leaders'}:`);
    (firstCat.rows || []).slice(0, 5).forEach((row, idx) => {
      const val = row.stats?.[0]?.value ?? '-';
      console.log(`  ${idx + 1}. ${String(row.entity?.name || '?').padEnd(22)} ${val}`);
    });
  }

  const page1 = (await get('/api/allscores/results', { competitions: COMPETITION_ID })) || {};
  const nextCursor = page1.paging?.nextPage;
  console.log(`\nResults page 1 games: ${(page1.games || []).length}`);
  if (nextCursor) {
    // Decode once before URLSearchParams encodes it, avoiding double-encoding %3D/%26.
    const page2 = (await get('/api/allscores/paging', { paging: decodeURIComponent(nextCursor) })) || {};
    console.log(`Results page 2 games: ${(page2.games || []).length}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
