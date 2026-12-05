# Chart

A **Chart** is the OHLCV price history returned by `/charts/lua` (not a standard `{ data, included }` JSON:API envelope).

**Where you'll see it:** `GET /api/skalpha/charts/lua?ticker_id={id}&period={period}`. `ticker_id` must be the numeric ID (not the slug). Allowed `period` values: `1D`, `5D`, `1M`, `6M`, `1Y`, `3Y`, `5Y`, `10Y`, `YTD`, `MAX` (or `from`/`to` in `YYYY-MM-DD`).

**Related models:** [Quote](Quote.md) · [Ticker](Ticker.md).

### Example (trimmed)

```json
{
  "id": "AAPL",
  "type": "chart_1y_price",
  "attributes": {
    "2025-12-04 00:00:00": {
      "open": 284.095,
      "high": 284.73,
      "low": 278.59,
      "close": 280.7,
      "volume": 43989056.0,
      "adj": 0.9965282472390453,
      "session": "market"
    },
    "2026-12-04 00:00:00": {
      "open": 349.76,
      "high": 350.9199,
      "low": 344.27,
      "close": 345.87,
      "volume": 34402411.095723,
      "adj": 1.0,
      "session": "market"
    }
  }
}
```

### Split & dividend adjustment

Each bar carries a cumulative adjustment factor `adj` (`1.0` on the newest bars, `< 1.0` prior to ex-dividend or split dates). Compute total-return adjusted prices via:

```text
adjustedClose = bar.close * bar.adj
```

Sort `Object.keys(chart.attributes)` lexicographically (`YYYY-MM-DD HH:MM:SS` is chronologically ordered) before computing returns, moving averages, or drawdowns.

## Properties

- **id** (`string`): Uppercase ticker symbol (`"AAPL"`).
- **type** (`string`): Chart series identifier incorporating the requested period (e.g. `"chart_1y_price"`, `"chart_1d_price"`).
- **attributes** (`object`): Map of `"YYYY-MM-DD HH:MM:SS"` timestamp strings to OHLCV bar objects:
  - **open**, **high**, **low**, **close** (`number`): Unadjusted session prices.
  - **volume** (`number`): Shares traded in the bar.
  - **adj** (`number`): Cumulative split/dividend adjustment multiplier (`adjustedClose = close * adj`).
  - **session** (`string`): Trading session marker (e.g. `"market"`, `"pre"`, `"post"`).
