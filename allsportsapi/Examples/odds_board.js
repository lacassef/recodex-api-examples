/**
 * Betting odds board: fetch all markets for a match, skip suspended markets,
 * convert fractional odds ("12/5") into decimal, American, and implied probability,
 * and display price movement (`change`) and line groups (`choiceGroup`).
 *
 * Run (Node 18+):
 *     export RAPIDAPI_KEY="your_key_here"
 *     node odds_board.js
 *     MATCH_ID=16363679 PROVIDER_ID=1 node odds_board.js
 */

const HOST = process.env.RAPIDAPI_HOST || 'footapi7.p.rapidapi.com';
const BASE_URL = `https://${HOST}`;
const API_KEY = process.env.RAPIDAPI_KEY;
const SPORT_PREFIX = process.env.SPORT_PREFIX || '';
const PROVIDER_ID = process.env.PROVIDER_ID || '1';
const EVENT_SEGMENT = ['/tennis', '/table-tennis', '/badminton', '/darts', '/snooker', '/padel', '/mma'].includes(
  SPORT_PREFIX,
)
  ? 'event'
  : 'match';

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

function parseFractional(frac) {
  if (!frac || !String(frac).includes('/')) return null;
  const [numS, denS] = String(frac).split('/', 2);
  const num = Number(numS);
  const den = Number(denS);
  if (!Number.isFinite(num) || !Number.isFinite(den) || num <= 0 || den <= 0) return null;
  const dec = 1 + num / den;
  const prob = (den / (num + den)) * 100;
  const american = num >= den ? `+${Math.round((num / den) * 100)}` : `-${Math.round((den / num) * 100)}`;
  return { dec, american, prob };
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

async function main() {
  const matchId = await resolveMatchId();
  const data = await get(`/api${SPORT_PREFIX}/${EVENT_SEGMENT}/${matchId}/odds/${PROVIDER_ID}/all`);
  if (!data) {
    console.log(`No odds published for event ${matchId} (HTTP 204).`);
    return;
  }

  const markets = (data.markets ?? []).filter((m) => !m.suspended);
  console.log(`Event ${data.eventId ?? matchId} — ${markets.length} active markets (provider ${PROVIDER_ID})\n`);

  const arrows = { '-1': '↓', 0: '=', 1: '↑' };
  for (const market of markets.slice(0, 12)) {
    const line = market.choiceGroup != null ? ` (${market.choiceGroup})` : '';
    const liveTag = market.isLive ? ' [LIVE]' : '';
    console.log(`${market.marketName}${line} · ${market.marketPeriod ?? ''}${liveTag}`);
    for (const choice of market.choices ?? []) {
      const frac = choice.fractionalValue ?? '—';
      const conv = parseFractional(frac);
      const convStr = conv
        ? `dec ${conv.dec.toFixed(2)} | ${conv.american.padStart(5)} | ${conv.prob.toFixed(1).padStart(5)}%`
        : '';
      const arrow = arrows[String(choice.change ?? 0)] ?? ' ';
      const won = choice.winning === true ? ' ✓' : '';
      console.log(`  ${String(choice.name ?? '?').padEnd(14)} ${String(frac).padStart(7)} ${arrow}  ${convStr}${won}`);
    }
    console.log();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
