# MarketSession

**MarketSession** covers market-wide trading status, intraday movers, and global benchmark indices.

**Where you'll see it:** `GET /api/skalpha/market-open`, `GET /api/skalpha/day-watch?sort=percent_change`, and `GET /api/skalpha/global-indices?include=tickers`.

**Related models:** [Quote](Quote.md) · [Tag](Tag.md).

### Examples (trimmed)

1) `/market-open`:

```json
{
  "data": {
    "id": "0",
    "type": "marketOpen",
    "attributes": {
      "marketOpen": false,
      "nextMarketOpen": 1796653800,
      "nextMarketClose": 1796677200
    }
  }
}
```

2) `/day-watch?sort=percent_change`:

```json
{
  "data": {
    "id": "0",
    "type": "day_watch",
    "attributes": {
      "top_gainers": [{ "id": 609588, "slug": "PSNY", "name": "Polestar Automotive Holding UK PLC" }],
      "top_losers": [{ "id": 575971, "slug": "CURV", "name": "Torrid Holdings Inc." }],
      "most_active": [{ "id": 1150, "slug": "NVDA", "name": "NVIDIA Corporation" }],
      "cryptocurrencies": [{ "id": 581328, "slug": "BTC-USD", "name": "Bitcoin USD" }],
      "in_the_news": [{ "id": 146, "slug": "aapl", "name": "Apple Inc." }],
      "faang_stocks": [{ "id": 36222, "slug": "META", "name": "Meta Platforms, Inc." }],
      "sp500_gainers": [{ "id": 15013, "slug": "FTNT", "name": "Fortinet, Inc." }],
      "sp500_losers": [{ "id": 4860, "slug": "COHR", "name": "Coherent Corp." }]
    }
  }
}
```

3) `/global-indices?include=tickers`:

```json
{
  "data": [
    {
      "id": "1",
      "type": "category",
      "attributes": { "name": "US", "slug": "us" },
      "relationships": {
        "tickers": { "data": [{ "id": "598187", "type": "tag" }, { "id": "587766", "type": "tag" }] }
      }
    }
  ],
  "included": [
    {
      "id": "587766",
      "type": "tag",
      "attributes": { "slug": "sp500", "name": "SP500", "company": "S&P 500 Index", "alias_name": "S&P 500" },
      "links": { "self": "/symbol/SP500" }
    }
  ]
}
```

## Market open

- **marketOpen** (`boolean`): `true` during regular US equity market hours.
- **nextMarketOpen** (`integer`): Unix timestamp (seconds) of the next regular market open.
- **nextMarketClose** (`integer`): Unix timestamp (seconds) of the next regular market close.

## Day watch

Each key holds an array of `{ id, slug, name }` ticker stubs (fetch live prices for them via `/quotes/realtime?sa_ids=...`):

- **top_gainers**, **top_losers**, **most_active**
- **cryptocurrencies**, **in_the_news**, **faang_stocks**
- **sp500_gainers**, **sp500_losers**
- **cap400_gainers**, **cap400_losers**
- **cap600_gainers**, **cap600_losers**

## Global indices

- **data[]**: Six index categories (`US`, `World`, `Commodities`, `Futures`, `Crypto`, `Treasuries`) with `attributes.name`, `attributes.slug`, and `relationships.tickers.data`.
- **included[]**: `type: "tag"` entries (`dji`, `sp500`, `comp:ind`, `cl1:com`, `xauusd:cur`, `btc-usd`, `us10y`, etc.). See [Tag](Tag.md).
- **meta.marketData** & **meta.chartTimes**: Session status and chart window boundaries.
