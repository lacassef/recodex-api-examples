/**
 * Match center: fetch one match's core event, timeline incidents, lineups,
 * team statistics, and head-to-head history using customId.
 *
 * Run (Node 18+):
 *     export RAPIDAPI_KEY="your_key_here"
 *     node match_center.js                    # auto-picks a live or recent Premier League match
 *     MATCH_ID=16363679 node match_center.js  # inspect a specific match id
 *
 * See ../Workflows.md#one-match and ../Models/README.md for response shapes.
 */

const HOST = process.env.RAPIDAPI_HOST || 'footapi7.p.rapidapi.com';
const BASE_URL = `https://${HOST}`;
const API_KEY = process.env.RAPIDAPI_KEY;
const SPORT_PREFIX = process.env.SPORT_PREFIX || '';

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

async function resolveMatchId() {
  if (process.env.MATCH_ID) return process.env.MATCH_ID;

  const live = (await get(`/api${SPORT_PREFIX}/matches/live`))?.events ?? [];
  if (live.length > 0) return live[0].id;

  const seasons = (await get(`/api${SPORT_PREFIX}/tournament/17/seasons`))?.seasons ?? [];
  if (seasons.length > 0) {
    const recent =
      (await get(`/api${SPORT_PREFIX}/tournament/17/season/${seasons[0].id}/matches/last/0`))
        ?.events ?? [];
    if (recent.length > 0) return recent[recent.length - 1].id;
  }
  throw new Error('Could not find a match id; pass MATCH_ID=<id>.');
}

function formatIncident(inc) {
  const itype = inc.incidentType;
  const minute = inc.time ?? '';
  const added = inc.addedTime;
  const clock = added && added !== 999 ? `${minute}+${added}'` : `${minute}'`;
  const side = inc.isHome ? 'H' : 'A';

  if (itype === 'period') {
    return `  [${inc.text ?? ''}] ${inc.homeScore ?? ''}-${inc.awayScore ?? ''}`;
  }
  if (itype === 'goal') {
    const scorer = inc.player?.name ?? '?';
    const assist = inc.assist1?.name ? ` (ast: ${inc.assist1.name})` : '';
    return `  ${clock.padStart(6)} [${side}] GOAL ${scorer}${assist} -> ${inc.homeScore}-${inc.awayScore}`;
  }
  if (itype === 'card') {
    const player = inc.player?.name ?? inc.playerName ?? '?';
    const reason = inc.reason ? ` (${inc.reason})` : '';
    return `  ${clock.padStart(6)} [${side}] ${(inc.incidentClass ?? 'card').toUpperCase()} ${player}${reason}`;
  }
  if (itype === 'substitution') {
    const pIn = inc.playerIn?.name ?? '?';
    const pOut = inc.playerOut?.name ?? '?';
    const inj = inc.injury ? ' [injury]' : '';
    return `  ${clock.padStart(6)} [${side}] SUB ${pIn} for ${pOut}${inj}`;
  }
  if (itype === 'injuryTime') {
    return `  ${clock.padStart(6)} +${inc.length ?? 0} min added time`;
  }
  return `  ${clock.padStart(6)} ${itype}: ${inc.incidentClass ?? inc.text ?? ''}`;
}

async function main() {
  const matchId = await resolveMatchId();
  const event = (await get(`/api${SPORT_PREFIX}/match/${matchId}`))?.event;
  if (!event) throw new Error(`Match ${matchId} returned no data (204).`);

  const home = event.homeTeam?.name ?? '?';
  const away = event.awayTeam?.name ?? '?';
  const hs = event.homeScore?.current ?? '-';
  const aws = event.awayScore?.current ?? '-';
  const status = event.status?.description ?? '';
  const venue = event.venue?.name ?? '—';
  const referee = event.referee?.name ?? '—';
  const customId = event.customId;

  console.log(`${home} ${hs} - ${aws} ${away}  (${status})`);
  console.log(`Match id: ${event.id} | customId: ${customId} | Venue: ${venue} | Referee: ${referee}\n`);

  const incidents = (await get(`/api${SPORT_PREFIX}/match/${matchId}/incidents`))?.incidents ?? [];
  console.log(`Timeline (${incidents.length} incidents):`);
  for (const inc of [...incidents].reverse()) {
    console.log(formatIncident(inc));
  }

  const lineups = await get(`/api${SPORT_PREFIX}/match/${matchId}/lineups`);
  if (lineups) {
    console.log(`\nLineups (confirmed=${lineups.confirmed}):`);
    for (const [sideKey, label] of [['home', home], ['away', away]]) {
      const side = lineups[sideKey] ?? {};
      const starters = (side.players ?? []).filter((p) => !p.substitute);
      const top = [...starters]
        .sort((a, b) => (b.statistics?.rating ?? 0) - (a.statistics?.rating ?? 0))
        .slice(0, 3)
        .map((p) => `${p.player.name} (${p.statistics?.rating ?? '—'})`)
        .join(', ');
      console.log(`  ${label} [${side.formation ?? '—'}]: ${starters.length} starters · top: ${top}`);
    }
  }

  const stats = (await get(`/api${SPORT_PREFIX}/match/${matchId}/statistics`))?.statistics ?? [];
  const allPeriod = stats.find((p) => p.period === 'ALL');
  if (allPeriod) {
    console.log('\nMatch statistics (ALL):');
    for (const group of (allPeriod.groups ?? []).slice(0, 2)) {
      for (const item of (group.statisticsItems ?? []).slice(0, 4)) {
        console.log(`  ${item.name.padEnd(24)} ${String(item.home).padStart(12)} | ${item.away}`);
      }
    }
  }

  if (customId) {
    const h2h = (await get(`/api${SPORT_PREFIX}/match/${customId}/h2h`))?.events ?? [];
    console.log(`\nHead-to-head (${h2h.length} recent meetings):`);
    for (const prev of h2h.slice(0, 5)) {
      const ph = prev.homeTeam?.name ?? '?';
      const pa = prev.awayTeam?.name ?? '?';
      console.log(`  ${ph} ${prev.homeScore?.current ?? '-'} - ${prev.awayScore?.current ?? '-'} ${pa}`);
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
