# Quote

A **Quote** item in `real_time_quotes[]` holds the latest regular-session OHLCV bar, previous close, and extended-hours (`pre` / `post`) trading state for a ticker.

**Where you'll see it:** `GET /api/skalpha/quotes/realtime?sa_slugs=...` or `?sa_ids=...`.

**Related models:** [Ticker](Ticker.md) · [Chart](Chart.md) · [MarketSession](MarketSession.md).

### Example

```json
{
  "real_time_quotes": [
    {
      "ticker_id": 146,
      "sa_id": 146,
      "sa_slug": "aapl",
      "symbol": "AAPL",
      "high": 350.9199,
      "low": 344.27,
      "open": 349.76,
      "close": 345.87,
      "prev_close": 346.85,
      "last": 345.87,
      "volume": 34402411.095723,
      "last_time": "2026-12-04T16:00:00.000-05:00",
      "ext_time": "2026-12-04T19:59:56.000-05:00",
      "ext_price": 344.95,
      "ext_market": "post",
      "info": "Market Close",
      "src": "XigniteQuotePuller",
      "updated_at": "2026-12-04T21:27:18.289-05:00"
    }
  ]
}
```

### Derived metrics

- **Regular change:** `change = last - prev_close` (`-0.98`), `changePct = (last - prev_close) / prev_close * 100` (`-0.28%`).
- **Extended-hours change:** `extChange = ext_price - close`, `extChangePct = (ext_price - close) / close * 100`.

## Properties

- **ticker_id** / **sa_id** (`integer`): Numeric ticker identifier required by `/charts/lua`, `/options/chain`, and `/symbol-data/estimates`.
- **sa_slug** (`string`): Lowercase ticker slug (`"aapl"`).
- **symbol** (`string`): Display ticker symbol (`"AAPL"`).
- **open**, **high**, **low**, **close**, **last**, **prev_close** (`number`): Regular-session prices and prior close.
- **volume** (`number`): Regular-session traded volume (may include fractional shares).
- **last_time** (`string`): ISO-8601 timestamp of `last`.
- **ext_price** (`number` or `null`): Latest pre-market or after-hours trade price.
- **ext_market** (`string` or `null`): Extended session indicator (`"pre"`, `"post"`, or `null`).
- **ext_time** (`string` or `null`): ISO-8601 timestamp of `ext_price`.
- **info** (`string`): Session label (e.g. `"Market Close"`, `"Market Open"`).
- **src** (`string`): Upstream quote feed identifier.
- **updated_at** (`string`): ISO-8601 timestamp when the cached quote record was last updated.
