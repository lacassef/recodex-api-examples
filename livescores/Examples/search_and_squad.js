/**
 * Search and squad: search for a club, load squad sections & player stats,
 * decode parallel-array transfer records, and inspect a player profile feed.
 *
 * Usage (Node 18+):
 *     export RAPIDAPI_KEY="your_key_here"
 *     node search_and_squad.js
 *     QUERY=arsenal PLAYER_ID=dGbUhw9m node search_and_squad.js
 */

const HOST = process.env.RAPIDAPI_HOST || 'livescoresapi.p.rapidapi.com';
const BASE_URL = `https://${HOST}`;
const API_KEY = process.env.RAPIDAPI_KEY;
const QUERY = process.env.QUERY || 'arsenal';
const PLAYER_ID = process.env.PLAYER_ID || 'dGbUhw9m';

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

function decodeParallelTransfers(records) {
  const moves = [];
  for (const rec of records || []) {
    const f = rec.fields || {};
    const ptypes = f.property_type || [];
    const pvals = f.property_value || [];
    let cur = {};
    for (let i = 0; i < Math.min(ptypes.length, pvals.length); i++) {
      const k = ptypes[i];
      const v = pvals[i];
      if (k === 'PID') {
        if (cur.PID) moves.push(cur);
        cur = { PID: v };
      } else if (k === 'VA' && cur.PID && !cur.player) {
        cur.player = v;
      } else if (k === 'DATE') {
        cur.date = v;
      } else if (['TD', 'TT', 'TJ', 'CRNA'].includes(k)) {
        cur[k] = v;
      }
    }
    if (cur.PID) moves.push(cur);
  }
  return moves;
}

async function main() {
  const results = (await get('/api/livescores/search', { q: QUERY })) || [];
  console.log(`Search '${QUERY}' returned ${results.length} entities:`);
  for (const item of results.slice(0, 5)) {
    const typ = item.type?.name || '?';
    const country = item.defaultCountry?.name || '';
    console.log(`  ${String(item.id).padEnd(10)} [${typ}] ${item.name} (${country})`);
  }

  const team = results.find((x) => x.type?.id === 2);
  if (team) {
    const squad = (await get(`/api/livescores/participants/${team.id}/squad`, {
      path: `team/${team.url}/${team.id}`,
    })) || {};
    console.log(`\nSquad for ${team.name} (${team.id}):`);
    for (const sec of squad.sections || []) {
      const rows = sec.rows || [];
      console.log(`  ${sec.name} (${rows.length}):`);
      for (const r of rows.slice(0, 3)) {
        const c = r.cells || {};
        console.log(
          `    #${String(c.jersey ?? '-').padEnd(3)} ${String(c.player || '?').padEnd(24)} ` +
            `apps=${c.matchesPlayed || '0'} G=${c.goal || '0'}`,
        );
      }
    }

    const trRes = (await get(`/api/livescores/participants/${team.id}/transfers`, {
      tab: '1',
      page: '1',
    })) || {};
    const moves = decodeParallelTransfers(trRes.records);
    console.log(`\nRecent transfers (${moves.length} decoded):`);
    for (const m of moves.slice(0, 5)) {
      const dt = /^\d+$/.test(String(m.date || ''))
        ? new Date(Number(m.date) * 1000).toISOString().slice(0, 10)
        : '—';
      console.log(
        `  ${dt}  ${String(m.TD || '').padEnd(4)} ${String(m.player || '?').padEnd(24)} ` +
          `${m.TT || ''} ${m.TJ || ''}`,
      );
    }
  }

  const profile = (await get(`/api/livescores/players/${PLAYER_ID}/profile`)) || {};
  const info = profile.header?.dcapiparticipantindexes_team_info || [];
  if (info.length) {
    console.log(`\nPlayer profile (${PLAYER_ID}): ${info[8] || info[1]} | ${info[2] || ''} | ${info[9] || ''}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
