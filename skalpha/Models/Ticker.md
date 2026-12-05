# Ticker

A **Ticker** (`type: "ticker"`) is the full security profile and classification record returned by `/symbols/{slug}` and `/tickers`.

**Where you'll see it:** `GET /api/skalpha/symbols/{slug}`, `GET /api/skalpha/tickers?filter_slugs=...&include_gics=true`, and sideloaded in `included[]` on `/metrics` and `/ticker-metric-grades`.

**Related models:** [Quote](Quote.md) · [SymbolData](SymbolData.md) · [Tag](Tag.md) · [EstimatesAndRatings](EstimatesAndRatings.md).

> **Case & ID note:** `/symbols/{slug}` accepts `aapl` or `AAPL` and returns `data.id` (e.g. `"146"`) as the numeric `ticker_id` needed by `/charts/lua`, `/options/chain`, and `/symbol-data/estimates`.

### Example (trimmed)

```json
{
  "data": {
    "id": "146",
    "type": "ticker",
    "attributes": {
      "slug": "aapl",
      "name": "AAPL",
      "companyName": "Apple Inc.",
      "equityType": "stocks",
      "currency": "USD",
      "exchange": "NASDAQ",
      "tradingViewSlug": "NASDAQ:AAPL",
      "followersCount": 2921479,
      "fundType": "Stock",
      "fundTypeId": 0,
      "sectorDisplay": "Information Technology",
      "industryDisplay": "Technology Hardware, Storage and Peripherals",
      "isReit": false,
      "isBdc": false,
      "divYieldType": "forward",
      "primaryEpsConsensusMeanType": "normalized"
    },
    "relationships": {
      "sector": { "data": { "id": "45", "type": "sector" } },
      "subIndustry": { "data": { "id": "45202030", "type": "subIndustry" } },
      "companyInfo": { "data": { "id": "24937", "type": "companyInfo" } }
    },
    "meta": {
      "companyLogoUrlLight": "https://static.seekingalpha.com/cdn/s3/company_logos/mark_vector_light/AAPL.svg",
      "companyLogoUrlDark": "https://static.seekingalpha.com/cdn/s3/company_logos/mark_vector_dark/AAPL.svg"
    }
  },
  "included": [
    {
      "id": "45",
      "type": "sector",
      "attributes": { "name": "Information Technology", "quant_tickers_count": 542 }
    },
    {
      "id": "24937",
      "type": "companyInfo",
      "attributes": {
        "companyname": "Apple Inc.",
        "city": "Cupertino",
        "state": "CA",
        "country": "United States",
        "yearfounded": 1976,
        "webpage": "www.apple.com",
        "numberOfEmployees": 167000,
        "businessDescription": "Apple Inc. designs, manufactures, and markets smartphones..."
      }
    }
  ],
  "meta": {
    "marketData": { "open": false, "openTime": "2026-12-07T09:30:00.000-05:00", "refreshRate": 60000 },
    "showRatings": { "quant_rating": true, "authors_rating": true, "sell_side_rating": true, "dividend_rating": true },
    "availableData": { "growth": true, "valuation": true, "dividend_yield": true, "earnings": { "gaap": true, "non_gaap": true } },
    "contentCounters": { "analysis": 10688, "news": 8984, "transcripts": 92, "pressReleases": 393, "sec_filings": 80 }
  }
}
```

## Attributes

- **slug** (`string`): Lowercase canonical URL slug (`"aapl"`, `"tgt"`, `"btc-usd"`).
- **name** (`string`): Ticker symbol (`"AAPL"`).
- **companyName** / **company** (`string`): Legal display name (`"Apple Inc."`).
- **equityType** (`string`): Asset class token (e.g. `"stocks"`).
- **fundType** (`string`) & **fundTypeId** (`integer`): `"Stock"` (`0`), ETF (`1`), etc.
- **exchange** (`string`) & **exchangeTitle** (`string`): Listing exchange (`"NASDAQ"`, `"NYSE"`).
- **currency** / **companyPrimaryCurrency** (`string`): Three-letter ISO currency (`"USD"`).
- **tradingViewSlug** (`string`): Exchange-qualified symbol (`"NASDAQ:AAPL"`).
- **sectorDisplay** (`string`) & **industryDisplay** (`string`): GICS sector and sub-industry names (present on `/symbols/{slug}` and `/tickers`).
- **followersCount** (`integer`): Follower count.
- **articleRtaCount** / **newsRtaCount** (`integer`): Recent analysis/news activity counts.
- **isReit** (`boolean`), **isBdc** (`boolean`), **isEtn** (`boolean` or `null`), **isDefunct** (`boolean`): Security flags.
- **divYieldType** (`string`): Yield convention (e.g. `"forward"`).
- **primaryEpsConsensusMeanType** (`string`): Consensus basis (`"normalized"` or `"gaap"`).

## Included and meta

- **companyInfo** (`included` `type: "companyInfo"`): Corporate HQ (`streetaddress`, `city`, `state`, `zipcode`, `country`), `officephonevalue`, `webpage`, `yearfounded`, `numberOfEmployees`, and `businessDescription`. Present on `/symbols/{slug}`.
- **sector** / **sub_industry** (`included`): GICS `name`, `quant_tickers_count`, and `meta.screener_links.self` (e.g. `"/screeners/9679329f-Top-Technology-Stocks"`).
- **data.meta.companyLogoUrlLight** / **companyLogoUrlDark** (`string`): SVG logo URLs (non-commercial reference only; see [Commercial use of the data](../../README.md#commercial-use-of-the-data)).
- **meta.showRatings** & **meta.availableData**: Feature flags indicating which symbol tabs and statements are populated for this security.
- **meta.contentCounters**: Counts of `analysis`, `related_analysis`, `news`, `pressReleases`, `transcripts`, `sec_filings`, `bulls_say`, `bears_say`.
- **meta.chartTimes**: Pre-computed range boundary timestamps (`END_TIME`, `1D`, `5D`, `1M`, `3M`, `6M`, `1Y`, `5Y`, `10Y`, `20Y`, `MAX`).
