/**
 * Search and resolve a team or player profile:
 *   1. GET /api/search/all?q={text}&page=0 (0-based paging).
 *   2. Pick the first team (or player) from `results` and load its detail,
 *      near fixtures, and transfers (or player characteristics).
 *
 * Run (Node 18+):
 *     export RAPIDAPI_KEY="your_key_here"
 *     node search_and_profile.js
 *     QUERY="arsenal" SPORT="football" node search_and_profile.js
 */

const HOST = process.env.RAPIDAPI_HOST || 'footapi7.p.rapidapi.com';
const BASE_URL = `https://${HOST}`;
const API_KEY = process.env.RAPIDAPI_KEY;
const QUERY = process.env.QUERY || 'arsenal';
const SPORT = process.env.SPORT || '';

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
  const qs = new URLSearchParams({ q: QUERY, page: '0' });
  if (SPORT) qs.set('sport', SPORT);

  const results = (await get(`/api/search/all?${qs.toString()}`))?.results ?? [];
  console.log(`Search '${QUERY}' -> ${results.length} results (showing top 8):`);
  for (const item of results.slice(0, 8)) {
    const ent = item.entity ?? {};
    console.log(`  [${String(item.type ?? '?').padEnd(16)}] id=${ent.id}  ${ent.name ?? '?'}`);
  }

  const teamHit = results.find((r) => r.type === 'team')?.entity;
  if (teamHit) {
    const tid = teamHit.id;
    const detail = (await get(`/api/team/${tid}`))?.team ?? {};
    const venue = detail.venue?.name ?? '—';
    const manager = detail.manager?.name ?? '—';
    console.log(`\nTeam profile: ${detail.name} (id=${tid})`);
    console.log(`  Manager: ${manager} | Venue: ${venue}`);

    const near = (await get(`/api/team/${tid}/matches/near`)) ?? {};
    for (const key of ['previousEvent', 'nextEvent']) {
      const ev = near[key];
      if (ev) {
        console.log(
          `  ${key}: ${ev.homeTeam?.name ?? '?'} vs ${ev.awayTeam?.name ?? '?'} (${ev.status?.description ?? ''})`,
        );
      }
    }

    const transfers = (await get(`/api/team/${tid}/transfers`)) ?? {};
    const tin = transfers.transfersIn ?? [];
    const tout = transfers.transfersOut ?? [];
    console.log(`  Transfers: ${tin.length} in, ${tout.length} out`);
    for (const tr of tin.slice(0, 3)) {
      console.log(
        `    IN: ${tr.player?.name ?? '?'} from ${tr.fromTeamName ?? '?'} (${tr.transferFeeDescription ?? '-'})`,
      );
    }
    return;
  }

  const playerHit = results.find((r) => r.type === 'player')?.entity;
  if (playerHit) {
    const pid = playerHit.id;
    const detail = (await get(`/api/player/${pid}`))?.player ?? {};
    console.log(
      `\nPlayer profile: ${detail.name} (id=${pid}, team=${detail.team?.name ?? '—'}, pos=${detail.position})`,
    );
    const chars = (await get(`/api/player/${pid}/characteristics`)) ?? {};
    console.log(`  Positions: ${JSON.stringify(chars.positions ?? [])} | Strengths: ${(chars.positive ?? []).length}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
