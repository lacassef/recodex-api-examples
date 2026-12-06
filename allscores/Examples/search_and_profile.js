/**
 * Search and profile: search entities by name, load club details + squad roster +
 * confirmed transfers, and fetch a full player profile (`/athlete-details`).
 *
 * Usage (Node 18+):
 *     export RAPIDAPI_KEY="your_key_here"
 *     node search_and_profile.js
 *     QUERY=arsenal ATHLETE_ID=65760 node search_and_profile.js
 */

const HOST = process.env.RAPIDAPI_HOST || 'allscores.p.rapidapi.com';
const BASE_URL = `https://${HOST}`;
const API_KEY = process.env.RAPIDAPI_KEY;
const QUERY = process.env.QUERY || 'arsenal';
const ATHLETE_ID = process.env.ATHLETE_ID || '65760';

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
  const searchRes = (await get('/api/allscores/search', {
    query: QUERY,
    filter: 'all',
    sport: '1',
  })) || {};
  const competitors = searchRes.competitors || [];
  console.log(`Search '${QUERY}' -> ${competitors.length} competitors`);

  if (competitors.length) {
    const top = competitors[0];
    const compId = top.id;
    const details = (await get('/api/allscores/competitor-details', {
      competitorId: compId,
      withSeasons: 'true',
    })) || {};
    const compObj = (details.competitors || [top])[0];
    console.log(
      `Club: ${compObj.longName || compObj.name} (id=${compId}, mainComp=${compObj.mainCompetitionId})`,
    );

    const squadRes = (await get('/api/allscores/competitor-squads', { competitorId: compId })) || {};
    const roster = squadRes.squads?.[0]?.athletes || [];
    console.log(`Squad members (${roster.length} total):`);
    for (const p of roster.slice(0, 6)) {
      const pos = p.formationPosition?.name || p.position?.name || '?';
      console.log(`  #${String(p.jerseyNum ?? '-').padEnd(3)} ${String(p.name || '?').padEnd(22)} ${pos}`);
    }

    const transfersRes = (await get('/api/allscores/transfers', {
      competitors: compId,
      onlyConfirmed: 'true',
      limit: '5',
    })) || {};
    const athNames = new Map((transfersRes.athletes || []).map((a) => [a.id, a.name || '?']));
    const transfers = transfersRes.transfers || [];
    console.log(`Confirmed transfers (${transfers.length}):`);
    for (const tr of transfers.slice(0, 5)) {
      const name = String(athNames.get(tr.athleteId) || tr.athleteId).padEnd(22);
      console.log(`  ${name}  ${tr.price || '—'}  (${tr.statusName || ''})`);
    }
  }

  const athRes = (await get('/api/allscores/athlete-details', {
    athleteId: ATHLETE_ID,
    fullDetails: 'true',
  })) || {};
  const athlete = (athRes.athletes || [])[0];
  if (athlete) {
    const pos = athlete.formationPosition?.name || '?';
    console.log(
      `\nAthlete: ${athlete.name} (#${athlete.jerseyNum ?? '-'}, ${pos}, ${athlete.nationalityName || ''})`,
    );
    for (const group of (athlete.highlightStats || []).slice(0, 2)) {
      const tops = (group.stats || []).filter((s) => s.isTop).map((s) => `${s.name}=${s.value}`);
      console.log(`  ${group.competitionName}: ${tops.join(', ')}`);
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
