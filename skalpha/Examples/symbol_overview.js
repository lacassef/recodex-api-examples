/**
 * Symbol overview: search a ticker, load its company profile and GICS sector,
 * fetch the live quote, valuation metrics, Quant factor grades (1-13 -> A+..F),
 * and next estimated earnings announcement.
 *
 * Usage (Node 18+):
 *     export RAPIDAPI_KEY="your_key_here"
 *     node symbol_overview.js
 *     SYMBOL=msft node symbol_overview.js
 */

const HOST = process.env.RAPIDAPI_HOST || 'skalpha1.p.rapidapi.com';
const BASE_URL = `https://${HOST}`;
const API_KEY = process.env.RAPIDAPI_KEY;
const TERM = process.env.SYMBOL || 'aapl';

const GRADE_LETTERS = {
  1: 'A+', 2: 'A', 3: 'A-',
  4: 'B+', 5: 'B', 6: 'B-',
  7: 'C+', 8: 'C', 9: 'C-',
  10: 'D+', 11: 'D', 12: 'D-',
  13: 'F',
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function get(path, { params = null, maxRetries = 4, timeoutMs = 25000 } = {}) {
  if (!API_KEY) {
    console.error('Set RAPIDAPI_KEY in your environment first.');
    process.exit(1);
  }
  const url = new URL(`${BASE_URL}${path}`);
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== null) url.searchParams.set(k, String(v));
    }
  }
  const headers = { 'X-RapidAPI-Key': API_KEY, 'X-RapidAPI-Host': HOST };
  let backoffMs = 1500;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    let res;
    try {
      res = await fetch(url, { headers, signal: AbortSignal.timeout(timeoutMs) });
    } catch (err) {
      if (attempt === maxRetries) throw err;
      await sleep(backoffMs);
      backoffMs *= 2;
      continue;
    }
    if (res.status === 200) return res.json();
    if (res.status === 204) return null;
    if (res.status === 429 || res.status >= 500) {
      if (attempt === maxRetries) throw new Error(`HTTP ${res.status} after ${maxRetries} attempts`);
      const retryAfter = Number(res.headers.get('retry-after')) * 1000;
      await sleep(Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter : backoffMs);
      backoffMs *= 2;
      continue;
    }
    throw new Error(`HTTP ${res.status}`);
  }
  return null;
}

function indexIncluded(payload) {
  const map = new Map();
  for (const item of payload?.included ?? []) {
    map.set(`${item.type}:${item.id}`, item);
  }
  return map;
}

function fmtMoney(val) {
  if (val == null) return '—';
  if (Math.abs(val) >= 1e12) return `$${(val / 1e12).toFixed(2)}T`;
  if (Math.abs(val) >= 1e9) return `$${(val / 1e9).toFixed(2)}B`;
  if (Math.abs(val) >= 1e6) return `$${(val / 1e6).toFixed(2)}M`;
  return `$${val.toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
}

async function main() {
  const search = await get('/api/skalpha/search', {
    params: { term: TERM, limit: 5, symbols: 1, indices: 1, crypto: 1, actively_traded: 1, currency: 'USD' },
  });
  const hit = search?.symbols?.[0];
  if (!hit) {
    console.error(`No matches found for '${TERM}'.`);
    process.exit(1);
  }

  const slug = hit.slug;
  const profile = (await get(`/api/skalpha/symbols/${encodeURIComponent(slug)}`)) ?? {};
  const data = profile.data ?? {};
  const attrs = data.attributes ?? {};
  const inc = indexIncluded(profile);
  const compRef = data.relationships?.companyInfo?.data;
  const comp = compRef ? inc.get(`companyInfo:${compRef.id}`)?.attributes ?? {} : {};

  console.log(`${attrs.companyName || hit.content} (${attrs.name || hit.name})`);
  console.log(
    `Slug: ${slug} | ID: ${data.id || hit.id} | Exchange: ${attrs.exchange || '—'} | ` +
      `Sector: ${attrs.sectorDisplay || '—'} / ${attrs.industryDisplay || '—'}`,
  );
  if (comp.city) {
    const emp = comp.numberOfEmployees != null ? comp.numberOfEmployees.toLocaleString('en-US') : '—';
    console.log(`HQ: ${comp.city}, ${comp.state || ''} ${comp.country || ''} | Founded: ${comp.yearfounded || '—'} | Employees: ${emp}`);
  }

  const quoteRes = (await get('/api/skalpha/quotes/realtime', { params: { sa_slugs: slug } })) ?? {};
  const q = quoteRes.real_time_quotes?.[0];
  if (q) {
    const pct = q.last != null && q.prev_close ? ` (${(((q.last - q.prev_close) / q.prev_close) * 100).toFixed(2)}%)` : '';
    const ext = q.ext_price != null ? ` | ${q.ext_market}: $${q.ext_price.toFixed(2)}` : '';
    console.log(`Quote: $${q.last?.toFixed(2)}${pct}${ext}  [info: ${q.info || '—'}]`);
  }

  const metricsPayload = await get('/api/skalpha/metrics', {
    params: { filter_slugs: slug, filter_fields: 'marketcap,tev,total_cash,total_debt,pe_nongaap,pe_ratio', minified: 'false' },
  });
  const gradesPayload = await get('/api/skalpha/ticker-metric-grades', {
    params: { filter_slugs: slug, filter_fields: 'pe_nongaap,pe_ratio', filter_algos: 'main_quant', minified: 'false' },
  });

  const mInc = indexIncluded(metricsPayload);
  const metrics = {};
  for (const row of metricsPayload?.data ?? []) {
    const mId = row.relationships?.metric_type?.data?.id;
    const field = mInc.get(`metric_type:${mId}`)?.attributes?.field;
    if (field) metrics[field] = row.attributes?.value;
  }

  const gInc = indexIncluded(gradesPayload);
  const grades = {};
  for (const row of gradesPayload?.data ?? []) {
    const mId = row.relationships?.metric_type?.data?.id;
    const field = gInc.get(`metric_type:${mId}`)?.attributes?.field;
    if (field) {
      const gnum = row.attributes?.grade;
      grades[field] = GRADE_LETTERS[gnum] || String(gnum);
    }
  }

  console.log('\nKey Valuation & Balance Sheet Metrics:');
  console.log(`  Market Cap:   ${fmtMoney(metrics.marketcap)}`);
  console.log(`  Enterprise V: ${fmtMoney(metrics.tev)}`);
  console.log(`  Total Cash:   ${fmtMoney(metrics.total_cash)}`);
  console.log(`  Total Debt:   ${fmtMoney(metrics.total_debt)}`);
  if (metrics.pe_nongaap != null) {
    console.log(`  P/E Non-GAAP: ${metrics.pe_nongaap.toFixed(2)}${grades.pe_nongaap ? ` (Grade: ${grades.pe_nongaap})` : ''}`);
  }
  if (metrics.pe_ratio != null) {
    console.log(`  P/E GAAP:     ${metrics.pe_ratio.toFixed(2)}${grades.pe_ratio ? ` (Grade: ${grades.pe_ratio})` : ''}`);
  }

  const estEarn = await get('/api/skalpha/symbol-data/estimated-earning-announces', { params: { slug } });
  if (estEarn) {
    const info = Object.values(estEarn)[0];
    console.log(`\nNext Estimated Earnings: ${(info?.release_date || '—').slice(0, 10)} (${info?.release_time || '—'})`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
