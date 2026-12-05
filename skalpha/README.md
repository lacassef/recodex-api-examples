# SKAlpha

Stock market data API under `/api/skalpha` for real-time quotes, historical prices, OHLCV charts, options chains, financial statements, earnings estimates, dividends, SEC filings, quant factor grades, market news, and screeners across US stocks, ETFs, indices, and crypto symbols.

Subscribe on [RapidAPI (skalpha1)](https://rapidapi.com/fluis.lacasse/api/skalpha1). Copy `X-RapidAPI-Host` from the **Endpoints** tab if your listing shows a different host; today's published host is `skalpha1.p.rapidapi.com`.

## Authentication

Every request is `GET` and needs two headers:

| Header | Value |
|--------|-------|
| `X-RapidAPI-Key` | Your RapidAPI key |
| `X-RapidAPI-Host` | `skalpha1.p.rapidapi.com` |

Keep `X-RapidAPI-Key` on your server — never embed it in browser or mobile code. See [Examples/server_proxy_flask.py](Examples/server_proxy_flask.py) and [server_proxy_express.js](Examples/server_proxy_express.js).

### cURL

```bash
curl --request GET \
  --url 'https://skalpha1.p.rapidapi.com/api/skalpha/quotes/realtime?sa_slugs=aapl,msft,nvda' \
  --header 'X-RapidAPI-Key: YOUR_API_KEY' \
  --header 'X-RapidAPI-Host: skalpha1.p.rapidapi.com'
```

### Python

```python
import os, requests

url = "https://skalpha1.p.rapidapi.com/api/skalpha/quotes/realtime"
headers = {
    "X-RapidAPI-Key": os.environ["RAPIDAPI_KEY"],
    "X-RapidAPI-Host": "skalpha1.p.rapidapi.com",
}

resp = requests.get(url, headers=headers, params={"sa_slugs": "aapl,msft,nvda"}, timeout=25)
resp.raise_for_status()
for q in resp.json().get("real_time_quotes", []):
    print(q["symbol"], q["last"], q.get("ext_market"), q.get("ext_price"))
```

### JavaScript

```js
const res = await fetch(
  "https://skalpha1.p.rapidapi.com/api/skalpha/quotes/realtime?sa_slugs=aapl,msft,nvda",
  {
    headers: {
      "X-RapidAPI-Key": process.env.RAPIDAPI_KEY,
      "X-RapidAPI-Host": "skalpha1.p.rapidapi.com",
    },
  },
);
const data = await res.json();
for (const q of data.real_time_quotes ?? []) {
  console.log(q.symbol, q.last, q.ext_market, q.ext_price);
}
```

## Parameters and dates

- **Send only listed parameters:** Copy exact query names and enums from [skalpha_openapi.yaml](openapi/skalpha_openapi.yaml). Unknown parameters or wrong enums return `400`.
- **Comma-separated lists:** Pass multiple slugs, IDs, or fields in one parameter: `sa_slugs=aapl,msft`, `ticker_ids=146,62`, `filter_fields=marketcap,tev`.
- **1-based pagination:** `page_number` starts at `1` (omit it for page 1). `page_size` is `1`–`50` (`per_page` on `/tickers` goes up to `100`).
- **Never send `0` for omitted bounds:** Sending `filter_since=0`, `filter_until=0`, or `page_number=0` returns `400 invalid parameters`. Omit unused optional parameters. (`filter_periods=0` on rating routes is valid: `0` = current period.)
- **Date formats & options trap:** Use `YYYY-MM-DD` for `from`, `to`, `filter_for_date`, `filter_start_date`, `filter_end_date`, `filter_selected_date`, and `expiration_date`. Note that `/symbols/{slug}/option-expirations` returns unpadded `M/D/YYYY` strings (`"12/18/2026"`), which **must** be converted to `YYYY-MM-DD` (`"2026-12-18"`) before calling `/options/chain`.

## What a response looks like

SKAlpha returns four `200` payload shapes (detailed in [Models/README.md](Models/README.md)):

1. **JSON:API (`{ data, included, meta, links }`):** Used by `/symbols/{slug}`, `/tickers`, `/market-open`, `/day-watch`, `/global-indices`, `/metrics`, `/ticker-metric-grades`, `/symbols/{slug}/rating/periods`, `/symbols/{slug}/dividends`, `/symbols/{slug}/option-expirations`, `/symbols/{slug}/sec-filings`, `/news*`, `/articles*`, `/earnings-calendar/*`, `/screeners*`, and `/etf-performance-categories*`. Resolve `relationships` against `included[]` by `(type, id)`.
2. **Custom market JSON:** `/quotes/realtime` (`real_time_quotes[]`), `/search` (`symbols[]`), `/options/chain` (`options[]`), `/charts/lua` (`id`, `type`, `attributes`), `/symbol-data/estimates` (`estimates`, `revisions`), `/symbol-data/estimated-earning-announces`, and `/screener-filters`.
3. **Financial statement section array:** `/symbols/{slug}/fundamentals_metrics` returns an array of sections -> `rows[]` -> `cells[]`. Columns older than ~5 years return `"value": false` and `"class": "archive-lock"`.
4. **Binary PDF:** `/filings/pdf/{id}` returns raw `application/pdf` bytes and requires both auth headers (fetch via a backend proxy or `Blob`, not a plain `<a href>`).

Company logos (`companyLogoUrlLight`/`Dark`), author avatars, and Getty/editorial image URLs returned inside JSON responses are **not** licensed for commercial apps (including apps with ads, in-app purchases, or betting). Factual market data (quotes, OHLCV, statements, grades, filings metadata) may be stored and displayed per [Commercial use of the data](../README.md#commercial-use-of-the-data).

## Status codes

| Code | Meaning | What to do |
|------|---------|------------|
| `200` | JSON payload or PDF bytes | Check shape and read body |
| `204` | Valid route, no data for those parameters | Empty body. Do not parse JSON or retry |
| `400` | Invalid parameter or unsupported `include` | Fix query name, date format, or enum (see [ErrorResponse](Models/ErrorResponse.md)) |
| `401`, `403` | RapidAPI key or host mismatch | Check `X-RapidAPI-Key` and `X-RapidAPI-Host: skalpha1.p.rapidapi.com` |
| `429` | Plan rate limit | Wait for `Retry-After` if present, then back off |
| `500`, `502`, `503`, `504` | Upstream error or timeout | Retry with exponential backoff; use a `25s` timeout and avoid large concurrent bursts |

## Ids you will reuse

| Id / Token | Where you get it | Where you send it |
|------------|------------------|-------------------|
| `slug` (`aapl`, `tgt`, `BTC-USD`) | `/search` (`symbols[].slug`) or `/day-watch` | `/symbols/{slug}`, `/quotes/realtime?sa_slugs=...`, `/metrics?filter_slugs=...`, `/historical-prices?slug=...` |
| Numeric `ticker_id` (`146`, `62`) | `/search` (`symbols[].id`), `/symbols/{slug}` (`data.id`), or `/quotes/realtime` (`ticker_id`) | `/charts/lua?ticker_id=...`, `/options/chain?ticker_id=...`, `/symbol-data/estimates?ticker_ids=...`, `/quotes/realtime?sa_ids=...` |
| Content `id` & `links.self` | `/articles`, `/news`, `/symbols/{slug}/sec-filings` | `/articles/{id}`, `/news/{id}`, `/filings/{id}`, `/filings/pdf/{id}`; pass `links.self` to `sa_page_url` |
| `comment_ids` | `.../comment-maps` (`data[].id`) | `.../comments?comment_ids=...`, and `/comments/{id}/sub-comments` |
| `sector_id` | `/symbols/{slug}` (`relationships.sector.data.id`) or `/earnings-calendar/tickers` | `/sector-metrics?filter_sector_ids=...` |
| Screener `id` | `/screeners?type=stock` or `etf` | `/screeners/{id}` |
| ETF `category` | `/etf-performance-categories` (`attributes.slug`) | `/etf-performance-categories/{category}` |

## Common tasks

| Goal | Start here |
|------|------------|
| Live & extended-hours quotes | `GET /api/skalpha/quotes/realtime?sa_slugs=aapl,msft` ([quickstart.py](Examples/quickstart.py)) |
| Search a ticker & load profile + grades | `GET /api/skalpha/search?term=aapl` -> `/symbols/{slug}` -> `/metrics` -> `/ticker-metric-grades` ([symbol_overview.py](Examples/symbol_overview.py)) |
| Historical OHLCV chart | `GET /api/skalpha/charts/lua?ticker_id=146&period=1Y` ([price_chart.py](Examples/price_chart.py)) |
| Financial statements & EPS estimates | `GET /api/skalpha/symbols/{slug}/fundamentals_metrics` & `/symbol-data/estimates` ([financials_and_estimates.py](Examples/financials_and_estimates.py)) |
| Options expirations & chain | `GET /api/skalpha/symbols/{slug}/option-expirations` -> convert `M/D/YYYY` to `YYYY-MM-DD` -> `/options/chain` ([options_chain.py](Examples/options_chain.py)) |
| Market movers & earnings calendar | `GET /api/skalpha/day-watch` & `/earnings-calendar/days` -> `/earnings-calendar/tickers` ([earnings_and_movers.py](Examples/earnings_and_movers.py)) |
| News, analysis, comments & SEC filings | `GET /api/skalpha/symbols/{slug}/analysis`, `/news`, `.../comment-maps` -> `.../comments`, `/sec-filings` ([news_and_filings.py](Examples/news_and_filings.py)) |

## Reading the rest of this folder

| Path | Use it for |
|------|------------|
| [Examples/](Examples/README.md) | Runnable Python & Node.js 18+ clients plus Flask/Express server proxies |
| [Visualizers/](Visualizers/README.md) | Interactive HTML visualizers (price chart, symbol fundamentals, options chain) |
| [Models/](Models/README.md) | Verified JSON schemas, grade/rating scales, and [route catalog](Models/Routes.md) |
| [docs/guides/workflows.md](docs/guides/workflows.md) | Step-by-step call sequences |
| [docs/guides/faq.md](docs/guides/faq.md) | Common pitfalls (`M/D/YYYY` options dates, grade `1–13`, `archive-lock`, errors) |
| [docs/guides/request-essentials.md](docs/guides/request-essentials.md) | Query parameters, enums, and category tokens |
| [docs/guides/building-requests.md](docs/guides/building-requests.md) | Query assembly rules |
| [docs/guides/examples.md](docs/guides/examples.md) | Copy-paste `curl` commands |
| [docs/guides/best-practices.md](docs/guides/best-practices.md) | Quota, caching, and parameter hygiene |
| [docs/articles/symbol-page.md](docs/articles/symbol-page.md) | Assembling a full symbol screen |
| [docs/articles/news-and-articles.md](docs/articles/news-and-articles.md) | News, articles, filings, authors, and comments |
| [docs/content/](docs/content/overview.md), [market-data/](docs/market-data/overview.md), [symbols/](docs/symbols/overview.md), [reference/](docs/reference/overview.md) | Route tables by area |
| [openapi/skalpha_openapi.yaml](openapi/skalpha_openapi.yaml) | OpenAPI 3.0 specification (90 paths) |

## Habits that save quota

Cache `/search`, `/symbols/{slug}` company profiles, `/screener-filters`, `/etf-performance-categories`, and finished fiscal statements. Batch multiple tickers into one call on `/quotes/realtime?sa_slugs=...`, `/tickers?filter_slugs=...`, `/metrics?filter_slugs=...`, and `/symbol-data/estimates?ticker_ids=...`. Check `marketOpen` before polling `/quotes/realtime`, and never retry a `204` or `400`.

## Support

Use the About tab of [SKAlpha on RapidAPI](https://rapidapi.com/fluis.lacasse/api/skalpha1), or open an issue on [GitHub](https://github.com/lacassef/recodex-api-examples/issues).
