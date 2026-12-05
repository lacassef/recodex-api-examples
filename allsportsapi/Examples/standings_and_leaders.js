/**
 * Standings and season player leaders for a competition.
 *
 * Uses `uniqueTournament.id` (default 17 = Premier League):
 *   1. Fetch seasons and pick the latest (or pass SEASON_ID).
 *   2. Print the standings table (/standings/total).
 *   3. Print the top 10 rated players using `group=summary` and 1-based `page`.
 *
 * Run (Node 18+):
 *     export RAPIDAPI_KEY="your_key_here"
 *     node standings_and_leaders.js
 *     TOURNAMENT_ID=8 node standings_and_leaders.js
 */

const HOST = process.env.RAPIDAPI_HOST || 'footapi7.p.rapidapi.com';
const BASE_URL = `https://${HOST}`;
const API_KEY = process.env.RAPIDAPI_KEY;
const SPORT_PREFIX = process.env.SPORT_PREFIX || '';
const TOURNAMENT_ID = process.env.TOURNAMENT_ID || '17';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function get(path, { maxRetries = 4 } = {}) {
  if (!API_KEY) {
    console.error('Set RAPIDAPI_KEY in your environment first.');
    process.exit(1);
  }
  const headers = { 'X-RapidAPI-Key': API_KEY, 'X-RapidAPI-Host': HOST };
  let backoffMs = 1000;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    const res = await fetch(`${BASE_URL}${path}`, { headers });
    if (res.status === 200) return res.json();
    if (res.status === 204) return null;
    if (res.status === 429 || res.status >= 500) {
      if (attempt === maxRetries) throw new Error(`HTTP ${res.status} for ${path}`);
      const retryAfter = Number(res.headers.get('retry-after')) * 1000;
      await sleep(Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter : backoffMs);
      backoffMs *= 2;
      continue;
    }
    throw new Error(`HTTP ${res.status} for ${path}`);
  }
  return null;
}

async function main() {
  let seasonId = process.env.SEASON_ID;
  let seasonName = `Season ${seasonId}`;
  if (!seasonId) {
    const seasons = (await get(`/api${SPORT_PREFIX}/tournament/${TOURNAMENT_ID}/seasons`))?.seasons ?? [];
    if (seasons.length === 0) throw new Error(`No seasons found for uniqueTournament ${TOURNAMENT_ID}.`);
    seasonId = seasons[0].id;
    seasonName = seasons[0].name ?? seasonName;
  }

  const standingsData = await get(
    `/api${SPORT_PREFIX}/tournament/${TOURNAMENT_ID}/season/${seasonId}/standings/total`,
  );
  const tables = standingsData?.standings ?? [];
  console.log(`${seasonName} (uniqueTournament=${TOURNAMENT_ID}, season=${seasonId})\n`);
  for (const table of tables) {
    console.log(`=== ${table.name ?? 'Standings'} ===`);
    console.log('#  Team                     P   W   D   L   GF:GA  Pts  Zone');
    for (const row of table.rows ?? []) {
      const pos = String(row.position ?? 0).padStart(2);
      const team = (row.team?.name ?? '?').slice(0, 24).padEnd(24);
      const p = String(row.matches ?? 0).padStart(3);
      const w = String(row.wins ?? 0).padStart(3);
      const d = String(row.draws ?? 0).padStart(3);
      const l = String(row.losses ?? 0).padStart(3);
      const gfGa = `${row.scoresFor ?? 0}:${row.scoresAgainst ?? 0}`.padStart(7);
      const pts = String(row.points ?? 0).padStart(4);
      const promo = row.promotion?.text ?? '';
      console.log(`${pos} ${team} ${p} ${w} ${d} ${l} ${gfGa} ${pts}  ${promo}`);
    }
    console.log();
  }

  // Season player statistics: page starts at 1; pass group or fields for stat columns.
  const leaders = await get(
    `/api${SPORT_PREFIX}/tournament/${TOURNAMENT_ID}/season/${seasonId}/statistics` +
      '?page=1&limit=10&order=-rating&group=summary',
  );
  if (leaders?.results?.length) {
    console.log(`Top rated players (page ${leaders.page ?? 1}/${leaders.pages ?? '?'}):`);
    leaders.results.forEach((row, idx) => {
      const player = (row.player?.name ?? '?').padEnd(24);
      const team = (row.team?.name ?? '?').padEnd(20);
      const rating = row.rating ?? '—';
      console.log(
        `  ${String(idx + 1).padStart(2)}. ${player} (${team})  rating=${rating}  G=${row.goals ?? 0} A=${row.assists ?? 0}`,
      );
    });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
