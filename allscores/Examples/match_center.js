/**
 * Match center: assemble details, key events, team stats, starting lineups, top
 * xG shots, head-to-head meetings, and play-by-play commentary for one game.
 *
 * Demonstrates:
 * - Mapping `events[].playerId` / `chartEvents.events[].playerId` to `members[].id`
 * - Extracting `fixtureid` from `game.playByPlay.feedURL` before calling
 *   `/api/allscores/playbyplay-comments`
 *
 * Usage (Node 18+):
 *     export RAPIDAPI_KEY="your_key_here"
 *     node match_center.js
 *     GAME_ID=4741968 node match_center.js
 */

const HOST = process.env.RAPIDAPI_HOST || 'allscores.p.rapidapi.com';
const BASE_URL = `https://${HOST}`;
const API_KEY = process.env.RAPIDAPI_KEY;
const GAME_ID = process.env.GAME_ID || '4741968';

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

function fmtScore(val) {
  if (val === undefined || val === null || val < 0) return '-';
  return String(val);
}

async function main() {
  const details = (await get('/api/allscores/game-details', { gameId: GAME_ID, langId: '1' })) || {};
  const game = details.game;
  if (!game) {
    console.log(`No game details found for gameId=${GAME_ID}.`);
    return;
  }

  const home = game.homeCompetitor || {};
  const away = game.awayCompetitor || {};
  const venue = game.venue?.name || '—';
  console.log(
    `${home.name} ${fmtScore(home.score)} - ${fmtScore(away.score)} ${away.name}  ` +
      `(${game.competitionDisplayName} | ${game.statusText} | ${venue})`,
  );

  const memberById = new Map((game.members || []).map((m) => [m.id, m.name || '?']));
  console.log('\nMajor timeline events:');
  for (const ev of game.events || []) {
    if (!ev.isMajor) continue;
    const evName = ev.eventType?.name || 'Event';
    const player = memberById.get(ev.playerId) || `#${ev.playerId}`;
    console.log(`  ${String(ev.gameTimeDisplay || '').padStart(6)}  ${evName.padEnd(18)}  ${player}`);
  }

  const statsPayload = (await get('/api/allscores/game-stats', { games: GAME_ID, onlyIsMajor: 'true' })) || {};
  const paired = new Map();
  for (const row of statsPayload.statistics || []) {
    if (!paired.has(row.id)) paired.set(row.id, { name: row.name });
    paired.get(row.id)[row.competitorId] = row.value;
  }

  console.log('\nMajor team stats:');
  for (const stat of Array.from(paired.values()).slice(0, 8)) {
    const hVal = String(stat[home.id] ?? '—').padStart(6);
    const aVal = String(stat[away.id] ?? '—');
    console.log(`  ${hVal}  ${stat.name.padEnd(26)}  ${aVal}`);
  }

  const lineups = (await get('/api/allscores/game-lineups', { gameId: GAME_ID })) || {};
  const luMembers = new Map((lineups.members || []).map((m) => [m.id, m]));
  const shots = lineups.chartEvents?.events || [];
  console.log(`\nLineups loaded: ${luMembers.size} players | Shot events: ${shots.length}`);

  const topShots = [...shots]
    .sort((a, b) => Number(b.xg || 0) - Number(a.xg || 0))
    .slice(0, 5);
  for (const sh of topShots) {
    const shooter = luMembers.get(sh.playerId)?.name || '?';
    const outcome = sh.outcome?.name || '?';
    console.log(
      `  ${String(sh.time || '').padStart(7)}  xG ${String(sh.xg || '0').padEnd(4)}  ` +
        `${outcome.padEnd(8)}  ${shooter} (${sh.bodyPart || ''})`,
    );
  }

  const h2h = (await get('/api/allscores/h2h', { gameId: GAME_ID })) || {};
  const h2hGames = h2h.game?.h2hGames || [];
  console.log(`\nHead-to-head meetings (${h2hGames.length}):`);
  for (const m of h2hGames.slice(0, 5)) {
    const mh = m.homeCompetitor || {};
    const ma = m.awayCompetitor || {};
    console.log(
      `  ${String(m.startTime || '').slice(0, 10)}  ${mh.name} ` +
        `${fmtScore(mh.score)}:${fmtScore(ma.score)} ${ma.name}`,
    );
  }

  const feedUrl = game.playByPlay?.feedURL;
  if (feedUrl) {
    const fixtureId = new URL(feedUrl).searchParams.get('fixtureid');
    if (fixtureId) {
      const pbp = (await get('/api/allscores/playbyplay-comments', {
        fixtureid: fixtureId,
        sportifiergameid: GAME_ID,
        lang: '1',
      })) || {};
      const msgs = pbp.Messages || [];
      console.log(`\nLatest commentary (${msgs.length} messages):`);
      for (const msg of msgs.slice(0, 4)) {
        const minute = msg.Timeline || '-';
        console.log(`  ${String(minute).padStart(4)}'  ${msg.Comment}`);
      }
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
