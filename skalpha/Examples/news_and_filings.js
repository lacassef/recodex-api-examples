/**
 * News, analysis, two-step comments, and SEC filings for a symbol:
 *   1. Fetch /symbols/{slug}/analysis with author & ticker includes, resolving JSON:API included[].
 *   2. Fetch /news with primaryTickers,secondaryTickers (note: /news does NOT support include=author).
 *   3. Demonstrate two-step comments: comment-maps -> comments?comment_ids=...
 *   4. Fetch SEC 10-K / 10-Q filings (/symbols/{slug}/sec-filings?include=formType).
 *
 * Usage (Node 18+):
 *     export RAPIDAPI_KEY="your_key_here"
 *     node news_and_filings.js
 *     SYMBOL=msft node news_and_filings.js
 */

const HOST = process.env.RAPIDAPI_HOST || 'skalpha1.p.rapidapi.com';
const BASE_URL = `https://${HOST}`;
const API_KEY = process.env.RAPIDAPI_KEY;
const SYMBOL = process.env.SYMBOL || 'aapl';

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

async function main() {
  const analysis = await get(`/api/skalpha/symbols/${encodeURIComponent(SYMBOL)}/analysis`, {
    params: { include: 'author,primaryTickers', page_size: 3 },
  });
  const aInc = indexIncluded(analysis);
  console.log(`=== Recent Analysis for ${SYMBOL.toUpperCase()} ===`);
  for (const item of analysis?.data ?? []) {
    const attrs = item.attributes ?? {};
    const authRef = item.relationships?.author?.data;
    const nick = authRef ? aInc.get(`${authRef.type}:${authRef.id}`)?.attributes?.nick ?? '—' : '—';
    console.log(`  [${item.id}] ${attrs.title}  (by ${nick}, ${attrs.commentCount ?? 0} comments)`);
  }

  const news = await get('/api/skalpha/news', {
    params: { filter_category: 'market-news::all', include: 'primaryTickers,secondaryTickers', page_size: 5 },
  });
  const nInc = indexIncluded(news);
  console.log('\n=== Latest Market News ===');
  let commentedItem = null;
  for (const item of news?.data ?? []) {
    const attrs = item.attributes ?? {};
    const refs = item.relationships?.primaryTickers?.data ?? [];
    const tickers = refs.map((r) => nInc.get(`${r.type}:${r.id}`)?.attributes?.name ?? '?');
    const tStr = tickers.length ? ` [${tickers.join(', ')}]` : '';
    console.log(`  [${item.id}]${tStr} ${attrs.title} (${attrs.commentCount ?? 0} comments)`);
    if (!commentedItem && (attrs.commentCount ?? 0) > 0) commentedItem = item;
  }

  if (commentedItem) {
    const nid = commentedItem.id;
    const cmaps = await get(`/api/skalpha/news/${nid}/comment-maps`, {
      params: { include: 'user', sort: '-top_parent_id' },
    });
    const cids = (cmaps?.data ?? []).slice(0, 3).map((r) => r.id);
    if (cids.length) {
      const comments = await get(`/api/skalpha/news/${nid}/comments`, {
        params: { comment_ids: cids.join(','), include: 'user', sort: '-top_parent_id' },
      });
      const cInc = indexIncluded(comments);
      console.log(`\n=== Sample Comments on News ${nid} ===`);
      for (const c of comments?.data ?? []) {
        const uref = c.relationships?.user?.data;
        const user = uref ? cInc.get(`${uref.type}:${uref.id}`)?.attributes?.nick ?? '?' : '?';
        const body = (c.attributes?.content ?? '').replace(/\n/g, ' ').slice(0, 120);
        console.log(`  ${user}: ${body}`);
      }
    }
  }

  const filings = await get(`/api/skalpha/symbols/${encodeURIComponent(SYMBOL)}/sec-filings`, {
    params: { filter_filing_category: 'financials', include: 'formType', page_size: 5 },
  });
  const fInc = indexIncluded(filings);
  console.log(`\n=== Recent Financial SEC Filings for ${SYMBOL.toUpperCase()} ===`);
  for (const f of filings?.data ?? []) {
    const attrs = f.attributes ?? {};
    const ftRef = f.relationships?.form_type?.data;
    const ft = ftRef ? fInc.get(`${ftRef.type}:${ftRef.id}`)?.attributes ?? {} : {};
    console.log(
      `  [${f.id}] ${String(ft.sec_code || '?').padEnd(6)} ${(attrs.filed_at || '').slice(0, 10)}  ` +
        `(${ft.description || ''})  PDF: /api/skalpha/filings/pdf/${f.id}`,
    );
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
