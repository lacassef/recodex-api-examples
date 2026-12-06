/**
 * Match center: fetch timeline summary (/tv/long), team stats (/stats), tactical
 * lineups (/lineups), chained match momentum (/momentum -> /momentum/stats),
 * head-to-head history (/h2h), and live commentary (/commentary).
 *
 * Usage (Node 18+):
 *     export RAPIDAPI_KEY="your_key_here"
 *     node match_center.js
 *     EVENT_ID=YwsJMXZR node match_center.js
 */

const HOST = process.env.RAPIDAPI_HOST || 'livescoresapi.p.rapidapi.com';
const BASE_URL = `https://${HOST}`;
const API_KEY = process.env.RAPIDAPI_KEY;
const EVENT_ID = process.env.EVENT_ID || 'YwsJMXZR';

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
  const summary = (await get(`/api/livescores/matches/${EVENT_ID}/tv/long`)) || {};
  console.log(`Match ${EVENT_ID} key timeline incidents:`);
  for (const rec of summary.records || []) {
    const f = rec.fields || {};
    if (!f.incident_time) continue;
    const side = f.incident_side === '1' ? 'HOME' : 'AWAY';
    const player = Array.isArray(f.incident_player_name)
      ? f.incident_player_name.join(' / ')
      : f.incident_player_name || '?';
    const sc = f.incident_home_score && f.incident_away_score
      ? ` [${f.incident_home_score}:${f.incident_away_score}]`
      : '';
    console.log(`  ${String(f.incident_time).padStart(5)}  ${side}  ${player}${sc}`);
  }

  const stats = (await get(`/api/livescores/matches/${EVENT_ID}/stats`)) || {};
  console.log('\nTop stats:');
  let count = 0;
  for (const rec of stats.records || []) {
    const f = rec.fields || {};
    if (f.statistic_name && count < 8) {
      console.log(
        `  ${String(f.home_value ?? '—').padStart(6)}  ${String(f.statistic_name).padEnd(28)}  ${f.away_value ?? '—'}`,
      );
      count++;
    }
  }

  const lineups = (await get(`/api/livescores/matches/${EVENT_ID}/lineups`)) || {};
  const participants = lineups.data?.findEventById?.eventParticipants || [];
  console.log('\nLineups & formations:');
  for (const ep of participants) {
    const lu = ep.lineup || {};
    const agg = lu.aggregatedStats || {};
    const form = lu.formation?.name || '?';
    const side = ep.type?.side || '?';
    console.log(
      `  ${String(side).padEnd(4)}  formation=${String(form).padEnd(8)} ` +
        `avgRating=${agg.avgRating ?? '-'} avgAge=${agg.avgAge ?? '-'}`,
    );
  }

  const momSnap = (await get(`/api/livescores/matches/${EVENT_ID}/momentum`)) || {};
  const providerId = momSnap.data?.findStaticMatchMomentumByMatchId?.updateFeedProviderId?.id;
  if (providerId != null) {
    const momStats = (await get(`/api/livescores/matches/${EVENT_ID}/momentum/stats`, { providerId })) || {};
    const entries = momStats.data?.findMatchMomentumStatsByMatchId?.momentum?.entries || [];
    if (entries.length) {
      let bestH = entries[0];
      let bestA = entries[0];
      for (const e of entries) {
        if ((e.momentumValue || 0) > (bestH.momentumValue || 0)) bestH = e;
        if ((e.momentumValue || 0) < (bestA.momentumValue || 0)) bestA = e;
      }
      console.log(
        `\nMomentum entries: ${entries.length} | ` +
          `Home peak ${bestH.timeFrame?.displayTime} (${bestH.momentumValue}) | ` +
          `Away peak ${bestA.timeFrame?.displayTime} (${bestA.momentumValue})`,
      );
    }
  }

  const h2h = (await get(`/api/livescores/matches/${EVENT_ID}/h2h`)) || {};
  const h2hRows = (h2h.records || []).map((r) => r.fields || {}).filter((f) => f.encoded_id);
  console.log(`\nH2H / recent form rows (${h2hRows.length}):`);
  for (const m of h2hRows.slice(0, 5)) {
    console.log(
      `  ${String(m.event_acronym || '').padEnd(4)}  ${m.home_first_name} ` +
        `${m.KL || '-:-'} ${m.away_first_name}`,
    );
  }

  const comm = (await get(`/api/livescores/matches/${EVENT_ID}/commentary`)) || {};
  const msgs = (comm.records || []).map((r) => r.fields || {}).filter((f) => f.MD);
  console.log(`\nLatest commentary (${msgs.length}):`);
  for (const c of msgs.slice(0, 3)) {
    console.log(`  ${String(c.matchball || '-').padStart(6)}  ${c.MD}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
