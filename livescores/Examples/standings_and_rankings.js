/**
 * Standings and rankings: resolve a tournament path to its season/stage IDs,
 * parse the football standings table from `/overview/{stageId}?tab=1`, list
 * top scorers, and decode parallel-array ATP tennis rankings from
 * `/rankings/resolve` -> `/rankings/{rankingId}`.
 *
 * Usage (Node 18+):
 *     export RAPIDAPI_KEY="your_key_here"
 *     node standings_and_rankings.js
 */

const HOST = process.env.RAPIDAPI_HOST || 'livescoresapi.p.rapidapi.com';
const BASE_URL = `https://${HOST}`;
const API_KEY = process.env.RAPIDAPI_KEY;
const TOURNAMENT_PATH = process.env.TOURNAMENT_PATH || 'football/england/premier-league';
const RANKING_PATH = process.env.RANKING_PATH || 'tennis/rankings/atp';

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

function decodeParallelRankings(records) {
  const players = [];
  let cur = null;
  for (const rec of records || []) {
    const f = rec.fields || {};
    const ptypes = f.property_type || [];
    const pvals = f.property_value || [];
    for (let i = 0; i < Math.min(ptypes.length, pvals.length); i++) {
      const k = ptypes[i];
      if (k === 'ID') {
        if (cur) players.push(cur);
        cur = {};
      }
      if (!cur) cur = {};
      cur[k] = pvals[i];
    }
  }
  if (cur) players.push(cur);
  return players;
}

async function main() {
  const resolved = (await get('/api/livescores/tournaments/resolve', { path: TOURNAMENT_PATH })) || {};
  const tId = resolved.tournamentId;
  const sId = resolved.stageId;
  if (tId && sId) {
    console.log(`Resolved ${TOURNAMENT_PATH}: tournamentId=${tId}, stageId=${sId}\n`);
    const overview = (await get(`/api/livescores/tournaments/${tId}/overview/${sId}`, { tab: '1' })) || {};

    const zones = {};
    const rows = [];
    for (const rec of overview.records || []) {
      const f = rec.fields || {};
      if (f.TR) {
        rows.push(f);
      } else if (Array.isArray(f.legend_color)) {
        for (let i = 0; i + 2 < f.legend_color.length; i += 3) {
          zones[f.legend_color[i]] = f.legend_color[i + 1];
        }
      }
    }

    console.log('#  Team                    MP   W   D   L    F:A   GD  PTS  Zone');
    console.log('-'.repeat(82));
    for (const r of rows.slice(0, 20)) {
      const zone = zones[r.rank_key] || '';
      console.log(
        `${String(r.TR || '?').padStart(2)} ${String(r.participant_team_name || '?').slice(0, 22).padEnd(22)} ` +
          `${String(r.cricket_wins_with_abandoned || '0').padStart(3)} ${String(r.wins || '0').padStart(3)} ` +
          `${String(r.draws || '0').padStart(3)} ${String(r.losses || '0').padStart(3)} ` +
          `${String(r.cricket_net_run_rate || '0:0').padStart(6)} ${String(r.goals_for_against_diff || '0').padStart(4)} ` +
          `${String(r.tourn_played || '0').padStart(4)}  ${zone}`,
      );
    }

    const scorers = (await get(`/api/livescores/tournaments/${tId}/top-scorers/${sId}`)) || {};
    const scorerRows = (scorers.records || []).map((r) => r.fields || {}).filter((f) => f.UA);
    console.log('\nTop scorers:');
    for (const s of scorerRows.slice(0, 5)) {
      console.log(
        `  ${String(s.UA || '?').padStart(2)}. ${String(s.final || '?').padEnd(20)} ` +
          `(${s.team_name || ''})  G=${s.goals || '0'} A=${s.assists || '0'}`,
      );
    }
  }

  const rkRes = (await get('/api/livescores/rankings/resolve', { path: RANKING_PATH })) || {};
  if (rkRes.rankingId) {
    const rk = (await get(`/api/livescores/rankings/${rkRes.rankingId}`, { variant: 'ran', tab: '1' })) || {};
    const players = decodeParallelRankings(rk.records);
    console.log(`\nRankings ${RANKING_PATH} (rankingId=${rkRes.rankingId}, ${players.length} entries):`);
    for (const p of players.slice(0, 8)) {
      console.log(
        `  #${String(p.RA || '?').padEnd(3)} ${String(p.PN || '?').padEnd(24)} ` +
          `${String(p.CN || '').padEnd(16)} pts=${p.PO || '—'}`,
      );
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
