/**
 * Server-side proxy (Node / Express) that keeps your RapidAPI key SECRET.
 *
 * Your front-end or visualizers call THIS server (with no key), and the server adds
 * X-RapidAPI-Key / X-RapidAPI-Host and forwards requests to AllScores.
 * Works for JSON endpoints, raw PNG image routes (/api/allscores/img/...), and
 * single-encoded /paging cursors.
 *
 * Run (Node 18+):
 *     export RAPIDAPI_KEY="your_key_here"
 *     npm install express
 *     node server_proxy_express.js
 *
 * Then point a visualizer Host / Proxy URL at:
 *     http://localhost:3000
 */

const express = require('express');

const HOST = process.env.RAPIDAPI_HOST || 'allscores.p.rapidapi.com';
const API_KEY = process.env.RAPIDAPI_KEY;
const PORT = Number(process.env.PORT || 3000);

if (!API_KEY) {
  console.error('Set RAPIDAPI_KEY in your environment first.');
  process.exit(1);
}

const app = express();

// CORS for local front-end development — restrict the origin in production!
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  next();
});

app.use('/api/allscores', async (req, res) => {
  try {
    const target = `https://${HOST}${req.originalUrl}`;
    const apiRes = await fetch(target, {
      headers: {
        'X-RapidAPI-Key': API_KEY,
        'X-RapidAPI-Host': HOST,
      },
      signal: AbortSignal.timeout(25000),
    });

    res.status(apiRes.status);
    const contentType = apiRes.headers.get('content-type');
    if (contentType) res.setHeader('Content-Type', contentType);

    if (apiRes.status === 204) return res.end();

    const body = Buffer.from(await apiRes.arrayBuffer());
    return res.send(body);
  } catch (err) {
    return res.status(502).json({ error: { status: 502, title: err.message } });
  }
});

app.listen(PORT, () => {
  console.log(`AllScores proxy listening on http://localhost:${PORT}`);
});
