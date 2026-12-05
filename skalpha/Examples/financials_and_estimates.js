/**
 * Financials & consensus estimates: fetch the annual Income Statement
 * (/fundamentals_metrics), filter out locked archive columns (`value === false` /
 * `class === 'archive-lock'`), print key line items, and display forward
 * consensus EPS estimates (/symbol-data/estimates).
 *
 * Usage (Node 18+):
 *     export RAPIDAPI_KEY="your_key_here"
 *     node financials_and_estimates.js
 *     SYMBOL=tgt STATEMENT=income-statement node financials_and_estimates.js
 */

const HOST = process.env.RAPIDAPI_HOST || 'skalpha1.p.rapidapi.com';
const BASE_URL = `https://${HOST}`;
const API_KEY = process.env.RAPIDAPI_KEY;
const SYMBOL = process.env.SYMBOL || 'aapl';
const STATEMENT = process.env.STATEMENT || 'income-statement';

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

async function main() {
  const search = await get('/api/skalpha/search', { params: { term: SYMBOL, limit: 1, symbols: 1 } });
  const hit = search?.symbols?.[0];
  if (!hit) {
    console.error(`Ticker '${SYMBOL}' not found.`);
    process.exit(1);
  }

  const { slug, id: tickerId } = hit;
  const sections = await get(`/api/skalpha/symbols/${encodeURIComponent(slug)}/fundamentals_metrics`, {
    params: { period_type: 'annual', statement_type: STATEMENT, target_currency: 'USD' },
  });
  if (!sections?.length) {
    console.log(`No statement data for ${slug} (204).`);
    return;
  }

  const sampleRow = sections.flatMap((s) => s.rows ?? []).find((r) => r.cells?.length);
  const unlockedCols = (sampleRow?.cells ?? [])
    .filter((c) => c.class !== 'archive-lock' && c.value !== false)
    .map((c) => c.name);
  const recentCols = unlockedCols.slice(-4);

  console.log(`${hit.content} (${hit.name}) — Annual ${STATEMENT} ($M except per-share):\n`);
  console.log('Line Item'.padEnd(36) + ' ' + recentCols.map((c) => c.padStart(14)).join(' '));
  console.log('-'.repeat(37 + 15 * recentCols.length));

  const targetRows = new Set([
    'total_revenue', 'gross_profit', 'operating_income', 'net_income', 'diluted_eps', 'ebitda',
    'cash_from_operations', 'free_cash_flow', 'total_assets', 'total_debt',
  ]);

  for (const section of sections) {
    for (const row of section.rows ?? []) {
      if (!targetRows.has(row.name)) continue;
      const byCol = new Map((row.cells ?? []).map((c) => [c.name, c]));
      const vals = recentCols.map((col) => {
        const v = byCol.get(col)?.value;
        return v !== false && v != null ? String(v) : '—';
      });
      console.log(
        String(row.term || row.name).slice(0, 36).padEnd(36) +
          ' ' +
          vals.map((v) => v.padStart(14)).join(' '),
      );
    }
  }

  const est = await get('/api/skalpha/symbol-data/estimates', {
    params: {
      ticker_ids: tickerId,
      period_type: 'annual',
      estimates_data_items: 'eps_primary',
      relative_periods: '0,1,2',
      group_by_month: 'false',
    },
  });
  const tEst = est?.estimates?.[String(tickerId)] ?? {};
  const meanMap = tEst.eps_normalized_consensus_mean ?? {};
  const lowMap = tEst.eps_normalized_consensus_low ?? {};
  const highMap = tEst.eps_normalized_consensus_high ?? {};
  const cntMap = tEst.eps_normalized_num_of_estimates ?? {};

  const rels = Object.keys(meanMap).sort((a, b) => Number(a) - Number(b));
  if (rels.length) {
    console.log('\nConsensus Normalized EPS Estimates:');
    for (const rel of rels) {
      const row = meanMap[rel][0];
      const fy = row.period?.fiscalyear ?? rel;
      const meanVal = Number(row.dataitemvalue);
      const lo = lowMap[rel]?.[0]?.dataitemvalue != null ? Number(lowMap[rel][0].dataitemvalue) : null;
      const hi = highMap[rel]?.[0]?.dataitemvalue != null ? Number(highMap[rel][0].dataitemvalue) : null;
      const cnt = cntMap[rel]?.[0]?.dataitemvalue != null ? Math.round(Number(cntMap[rel][0].dataitemvalue)) : 0;
      const rng = lo != null && hi != null ? ` (range $${lo.toFixed(2)}–$${hi.toFixed(2)}, ${cnt} analysts)` : '';
      console.log(`  FY${fy}: $${meanVal.toFixed(2)}${rng}`);
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
