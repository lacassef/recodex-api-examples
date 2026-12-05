# Tag

A **Tag** (`type: "tag"`) represents a ticker, index, commodity, crypto asset, or topic tag sideloaded in `included[]` via `primaryTickers`, `secondaryTickers`, `otherTags`, or `tickers`.

**Where you'll see it:** `included[]` on `/news*`, `/articles*`, `/symbols/{slug}/analysis`, `/global-indices?include=tickers`, and `/etf-performance-categories/{category}`.

**Related models:** [Article](Article.md) · [NewsItem](NewsItem.md) · [MarketSession](MarketSession.md) · [Ticker](Ticker.md).

### Examples

1) Stock tag (from `/symbols/aapl/analysis?include=primaryTickers`):

```json
{
  "id": "146",
  "type": "tag",
  "attributes": {
    "slug": "aapl",
    "name": "AAPL",
    "equityType": "stocks",
    "company": "Apple Inc.",
    "tagKind": "Tags::Ticker"
  },
  "links": { "self": "/symbol/AAPL" }
}
```

2) Index / ETF tag (from `/global-indices?include=tickers` & `/etf-performance-categories/key_markets`):

```json
{
  "id": "587766",
  "type": "tag",
  "attributes": {
    "slug": "sp500",
    "name": "SP500",
    "company": "S&P 500 Index",
    "tagKind": "Tags::Ticker",
    "alias_name": "S&P 500",
    "div_yield_fwd": null,
    "sector": null
  },
  "links": { "self": "/symbol/SP500" }
}
```

## Properties

- **id** (`string`): Numeric tag / ticker ID (matches `ticker_id` / `sa_id` for ticker tags).
- **type** (`string`): `"tag"`.
- **attributes**:
  - **slug** (`string`): Symbol or tag slug (`"aapl"`, `"sp500"`, `"btc-usd"`). Pass to `/symbols/{slug}`.
  - **name** (`string`): Display ticker or tag name (`"AAPL"`, `"SP500"`).
  - **company** (`string`): Full company, index, or fund name.
  - **tagKind** (`string`): Discriminator such as `"Tags::Ticker"`.
  - **alias_name** (`string`): Friendly label (`"S&P 500"`, `"Gold"`, `"US 10 Year"` on global indices/ETFs).
  - **equityType**, **exchange**, **currency**, **fundTypeId**, **isEtf**, **isReit**, **isBdc**, **isDefunct**: Included on news detail (`primaryTickers` / `secondaryTickers`).
- **links.self** (`string`): Relative symbol path (`/symbol/AAPL`).
