# Models

Shapes of the JSON you parse, and how those objects link. Paths are in [Routes](Routes.md). Parameters and operation ids are in [openapi/](../openapi/skalpha_openapi.yaml).

A `200` body is JSON except `/filings/pdf/{id}`, which returns raw `application/pdf` bytes. A `204` body is empty: the route exists and there is no data for those parameters. Do not parse a `204` as JSON. Error bodies are in [ErrorResponse](ErrorResponse.md).

## Response shapes

SKAlpha wraps routes in four distinct payload shapes:

1. **JSON:API (`{ data, included, meta, links }`):** `/symbols/{slug}`, `/tickers`, `/market-open`, `/day-watch`, `/global-indices`, `/metrics`, `/ticker-metric-grades`, `/symbols/{slug}/rating/periods`, `/symbols/rating/periods`, `/symbols/{slug}/dividends`, `/symbols/{slug}/option-expirations`, `/symbols/{slug}/sec-filings`, `/symbols/{slug}/analysis`, `/news*`, `/articles*`, `.../comment-maps`, `.../comments`, `/earnings-calendar/*`, `/screeners*`, and `/etf-performance-categories*`. Relationships reference items in `included[]` by `(type, id)`.
2. **Custom market JSON envelopes:** `/quotes/realtime` (`real_time_quotes[]`), `/search` (`symbols[]`), `/options/chain` (`options[]`), `/charts/lua` (`id`, `type`, `attributes`), `/symbol-data/estimates` (`estimates`, `revisions`), `/symbol-data/estimated-earning-announces` (`{ "<SLUG>": ... }`), and `/screener-filters` (top-level array of filter groups).
3. **Financial statement section array:** `/symbols/{slug}/fundamentals_metrics` returns a top-level JSON array of statement sections (`title`, `section_group`, `rows[]` -> `cells[]`).
4. **Binary PDF:** `/filings/pdf/{id}` returns raw PDF bytes (`Content-Type: application/pdf`).

```text
/search (term)
  └── symbols[0] { slug, id }
        ├── slug ──► /symbols/{slug}, /quotes/realtime?sa_slugs=..., /metrics?filter_slugs=...
        │            /symbols/{slug}/fundamentals_metrics, /symbols/{slug}/option-expirations
        │            /symbols/{slug}/news, /symbols/{slug}/analysis, /symbols/{slug}/sec-filings
        │              └── links.self ──► /articles/{id}?sa_page_url=... /news/{id}?sa_page_url=...
        │                                   └── .../comment-maps ──► .../comments?comment_ids=...
        └── id (ticker_id / sa_id)
              └──► /quotes/realtime?sa_ids=..., /charts/lua?ticker_id=...,
                   /options/chain?ticker_id=..., /symbol-data/estimates?ticker_ids=...
```

### Resolving JSON:API `included[]`

When `include` is passed (for example `include=author,primaryTickers,secondaryTickers` or `include=formType`), related objects are not nested inside `data[]`. Build a lookup dictionary keyed by `(item["type"], str(item["id"]))` from `included[]` and resolve `item["relationships"][rel]["data"]` against it.

## Keys at the top of a 200 body

| What you asked for | Top-level keys |
| --- | --- |
| Symbol profile, tickers, news, articles, filings, screeners, calendar, ETF categories | `data`, `included`, `meta`, `links` |
| Real-time quotes (`/quotes/realtime`) | `real_time_quotes` (array) |
| Autocomplete (`/search`) | `symbols` (array), `query` |
| Options chain (`/options/chain`) | `options` (array) |
| LUA price chart (`/charts/lua`) | `id`, `type`, `attributes` (keyed by `"YYYY-MM-DD HH:MM:SS"`) |
| Estimates (`/symbol-data/estimates`) | `estimates` (keyed by `ticker_id`), `revisions` |
| Next earnings date (`/symbol-data/estimated-earning-announces`) | Keyed by ticker slug (e.g. `AAPL`) |
| Financial statement (`/symbols/{slug}/fundamentals_metrics`) | Top-level array of section objects |
| Screener filter metadata (`/screener-filters`) | Top-level array of filter groups |
| US market session (`/market-open`) | `data.attributes.marketOpen`, `nextMarketOpen`, `nextMarketClose` |
| Filing PDF (`/filings/pdf/{id}`) | Raw PDF bytes (`application/pdf`), not JSON |

Read the key for that route. Extra keys can appear; ignore any you do not use. Timestamps in `publishOn`, `filed_at`, `last_time`, and `effectivedate` are ISO-8601 strings with timezone offsets; `nextMarketOpen`, `nextMarketClose`, and `minmaxPublishOn` are Unix seconds.

## Grades and ratings

SKAlpha encodes Seeking Alpha Quant / Factor grades as integers `1` through `13` on `/ticker-metric-grades` and `/symbols/{slug}/rating/periods`:

| Grade | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 |
|-------|---|---|---|---|---|---|---|---|---|----|----|----|----|
| Letter | `A+` | `A` | `A-` | `B+` | `B` | `B-` | `C+` | `C` | `C-` | `D+` | `D` | `D-` | `F` |

Overall `quantRating`, `authorsRating`, and `sellSideRating` scores run from `1.0` to `5.0`:

| Score range | Label |
|-------------|-------|
| `4.50 – 5.00` | Strong Buy |
| `3.50 – 4.49` | Buy |
| `2.50 – 3.49` | Hold |
| `1.50 – 2.49` | Sell |
| `1.00 – 1.49` | Strong Sell |

## Routes

[Routes.md](Routes.md) lists all 90 published SKAlpha paths, grouped by prefix, with required (`*`) and optional query parameters. Machine-readable parameter schemas live in [skalpha_openapi.yaml](../openapi/skalpha_openapi.yaml).

## Entity pages

### Market & quotes

| Model | What it represents |
| --- | --- |
| [Quote](Quote.md) | Real-time regular and extended-hours (`pre`/`post`) quotes from `/quotes/realtime`. |
| [Chart](Chart.md) | Daily/intraday OHLCV + split/dividend adjustment (`adj`) series from `/charts/lua`. |
| [OptionsChain](OptionsChain.md) | Expiration dates (`/option-expirations`) and call/put contracts (`/options/chain`). |
| [MarketSession](MarketSession.md) | `/market-open` session status, `/day-watch` movers, and `/global-indices`. |

### Fundamentals and ratings

| Model | What it represents |
| --- | --- |
| [Ticker](Ticker.md) | `/symbols/{slug}` & `/tickers` profile, `companyInfo`, GICS `sector`/`sub_industry`, `contentCounters`. |
| [SymbolData](SymbolData.md) | `/symbol-data` metrics, `/symbol-data/profile` (ETF/fund info), and next earnings dates. |
| [FinancialStatement](FinancialStatement.md) | `/fundamentals_metrics` statements (`archive-lock` rules), `/fundamentals` series, and `/dividends`. |
| [EstimatesAndRatings](EstimatesAndRatings.md) | `/symbol-data/estimates`, `/metrics`, `/ticker-metric-grades` (`1–13`), and `/rating/periods`. |
| [EarningsCalendar](EarningsCalendar.md) | `/earnings-calendar/days` and `/earnings-calendar/tickers`. |

### Content and filings

| Model | What it represents |
| --- | --- |
| [Resource](Resource.md) | Shared JSON:API envelope, `included[]` sideloading, `meta.page`, and `links.self`. |
| [Article](Article.md) | Analysis articles from `/articles*` and `/symbols/{slug}/analysis`. |
| [NewsItem](NewsItem.md) | Market and symbol news from `/news*` and `/symbols/{slug}/news`. |
| [Author](Author.md) | Article `author` and news `newsAuthorUser` objects. |
| [Comment](Comment.md) | Two-step `comment-maps` -> `comments` and `/comments/{id}/sub-comments` threads. |
| [Filing](Filing.md) | SEC filing metadata (`filing_form_type` `10-K`/`10-Q`) and binary PDF downloads. |
| [Tag](Tag.md) | `Tags::Ticker` objects in `primaryTickers`, `secondaryTickers`, and `/global-indices`. |

### Search and screeners

| Model | What it represents |
| --- | --- |
| [SearchAndScreeners](SearchAndScreeners.md) | `/search`, `/searches/{scope}`, `/screeners*`, `/screener-filters`, and `/etf-performance-categories*`. |
| [ErrorResponse](ErrorResponse.md) | All four error shapes (`400` gateway, `400` JSON:API, `invalid parameters`, `504` timeout). |
