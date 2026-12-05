# OptionsChain

**OptionsChain** covers the two-step derivatives workflow: discovering expiration dates on `/symbols/{slug}/option-expirations` and fetching all call/put contracts on `/options/chain`.

**Where you'll see it:** `GET /api/skalpha/symbols/{slug}/option-expirations` -> `GET /api/skalpha/options/chain?ticker_id={id}&expiration_date={YYYY-MM-DD}`.

**Related models:** [Quote](Quote.md) · [Ticker](Ticker.md).

> **Date format trap:** `/symbols/{slug}/option-expirations` returns unpadded US `M/D/YYYY` strings (`"12/18/2026"`, `"1/8/2027"`), whereas `/options/chain` **rejects `M/D/YYYY` with `400 Bad Request`** and requires zero-padded `YYYY-MM-DD` (`"2026-12-18"`, `"2027-01-08"`).

```python
month, day, year = raw_date.split("/")
iso_date = f"{year}-{int(month):02d}-{int(day):02d}"
```

### Examples (trimmed)

1) Expirations (`/symbols/AAPL/option-expirations`):

```json
{
  "data": {
    "id": "2538630",
    "type": "option_expiration",
    "attributes": {
      "ticker_id": 146,
      "dates": ["11/30/2026", "12/2/2026", "12/4/2026", "12/18/2026", "1/8/2027"]
    }
  }
}
```

2) Chain (`/options/chain?ticker_id=146&expiration_date=2026-12-18`):

```json
{
  "options": [
    {
      "symbol": "AAPL261218C00345000",
      "symbology_type": "listing_symbol",
      "base_symbol": "AAPL",
      "option_type": "call",
      "expiration_date": "2026-12-18",
      "strike_price": 345,
      "currency": "USD",
      "last": 7.15,
      "last_size": 1,
      "open": 7.6,
      "close": 7.15,
      "high": 8.05,
      "low": 6.45,
      "volume": 12450,
      "open_interest": 18320,
      "open_interest_date": "2026-12-04",
      "previous_close": 7.55,
      "previous_close_date": "2026-12-03",
      "change": -0.4,
      "percent_change": -5.3,
      "bid": 7.1,
      "bid_size": 45,
      "ask": 7.25,
      "ask_size": 60,
      "in_the_money": true,
      "exchange": "opra",
      "outcome": "Success",
      "message": "",
      "last_time": "2026-12-04T15:59:55.000-05:00",
      "bid_time": "2026-12-04T16:00:06.000-05:00",
      "ask_time": "2026-12-04T16:14:35.000-05:00"
    }
  ]
}
```

## Expirations

- **ticker_id** (`integer`): Numeric ticker ID to pass to `/options/chain`.
- **dates** (`array of string`): Available expiration dates formatted as `M/D/YYYY`. Convert each to `YYYY-MM-DD` before passing `expiration_date` to `/options/chain`.

## Contracts

- **symbol** (`string`): OCC option contract symbol (e.g. `"AAPL261218C00345000"`).
- **base_symbol** (`string`): Underlying ticker (`"AAPL"`).
- **option_type** (`string`): `"call"` or `"put"`.
- **expiration_date** (`string`): Contract expiration date (`YYYY-MM-DD`).
- **strike_price** (`number`): Strike price in `currency`.
- **currency** (`string`): Contract currency (`"USD"`).
- **bid**, **ask** (`number`), **bid_size**, **ask_size** (`integer`): Current best bid/ask and quote sizes.
- **last**, **open**, **high**, **low**, **close**, **previous_close** (`number`): Contract trade prices.
- **change**, **percent_change** (`number`): Price change vs `previous_close`.
- **volume**, **open_interest** (`integer`): Daily contract volume and open interest.
- **open_interest_date**, **previous_close_date** (`string`): `YYYY-MM-DD` dates.
- **in_the_money** (`boolean`): `true` when the contract has intrinsic value relative to the underlying.
- **exchange** (`string`): Options reporting exchange (e.g. `"opra"`).
- **last_time**, **bid_time**, **ask_time** (`string`): ISO-8601 quote/trade timestamps.
