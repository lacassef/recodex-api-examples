/**
 * Quickstart: authenticate, fetch a daily scoreboard feed, and parse stateful
 * tournament header + event records cleanly.
 *
 * Usage (Node 18+):
 *     export RAPIDAPI_KEY="your_key_here"
 *     node quickstart.js
 *     SPORT_ID=1 DAY_OFFSET=-1 node quickstart.js
 */

const HOST = process.env.RAPIDAPI_HOST || 'livescoresapi.p.rapidapi.com';
const BASE_URL = `https://${HOST}`;
const API_KEY = process.env.RAPIDAPI_KEY;
const SPORT_ID = process.env.SPORT_ID || '1';
const DAY_OFFSET = process.env.DAY_OFFSET || '0';

const STATUS_LABEL = { '1': 'Sched', '2': 'Live', '3': 'FT' };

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
  const payload = await get(`/api/livescores/sports/${SPORT_ID}/scoreboard`, {
    dayOffset: DAY_OFFSET,
    lang: 'en',
  });
  const records = payload?.records || [];
  if (!records.length) {
    console.log(`No matches returned for sportId=${SPORT_ID}, dayOffset=${DAY_OFFSET}.`);
    return;
  }

  const grouped = [];
  let current = null;
  for (const rec of records) {
    const f = rec.fields || {};
    if (f.sharedindexes_tournament_name && !f.sharedindexes_event_id) {
      current = {
        name: f.sharedindexes_tournament_name,
        tournamentId: f.tournament_id,
        stageId: f.sharedindexes_tournament_stage_id,
        matches: [],
      };
      grouped.push(current);
    } else if (f.sharedindexes_event_id && current) {
      current.matches.push(f);
    }
  }

  const total = grouped.reduce((acc, t) => acc + t.matches.length, 0);
  console.log(`Loaded ${total} matches across ${grouped.length} competitions (feed=${payload.feed}):\n`);
  for (const tour of grouped.slice(0, 5)) {
    console.log(`${tour.name}  (tournamentId=${tour.tournamentId}, stageId=${tour.stageId})`);
    for (const m of tour.matches.slice(0, 6)) {
      const home = m.home_name || m.CX || '?';
      const away = m.away_name || '?';
      const hs = m.sharedindexes_home_current_result;
      const as = m.sharedindexes_away_current_result;
      const score = typeof hs === 'string' && typeof as === 'string' ? `${hs}:${as}` : '-:-';
      const st = STATUS_LABEL[String(m.CR)] || m.CR || '?';
      console.log(
        `  [${st.padEnd(5)}] ${m.sharedindexes_event_id}  ${home.padEnd(20)} ${score.padStart(5)}  ${away}`,
      );
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
