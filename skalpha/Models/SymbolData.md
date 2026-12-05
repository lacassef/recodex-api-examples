# SymbolData

**SymbolData** covers the `/symbol-data` aggregate endpoints: dynamic key-value metrics (`/symbol-data`), ETF/fund metadata (`/symbol-data/profile`), and next earnings release dates (`/symbol-data/estimated-earning-announces`).

**Where you'll see it:** `GET /api/skalpha/symbol-data`, `GET /api/skalpha/symbol-data/profile`, and `GET /api/skalpha/symbol-data/estimated-earning-announces`. Estimates live in [EstimatesAndRatings](EstimatesAndRatings.md).

**Related models:** [Ticker](Ticker.md) · [EstimatesAndRatings](EstimatesAndRatings.md).

> **Profile routes distinction:** `/symbol-data/profile` returns **ETF/fund profile** attributes (`issuer`, `etfType`, `inceptionDate`, which are `null` for common stocks). For corporate HQ, employee count, and business description of a stock, call `/symbols/{slug}` and read `companyInfo` in `included[]`.

### Examples

1) `/symbol-data?slugs=AAPL,TGT&fields_list=peRatioFwd,lastClosePriceEarningsRatio`:

```json
{
  "data": [
    {
      "id": "AAPL",
      "tickerId": 146,
      "attributes": {
        "peRatioFwd": 36.71886,
        "lastClosePriceEarningsRatio": 38.51559
      }
    },
    {
      "id": "TGT",
      "tickerId": 62,
      "attributes": {
        "peRatioFwd": 15.963905,
        "lastClosePriceEarningsRatio": 16.432726
      }
    }
  ]
}
```

2) `/symbol-data/profile?slugs=aapl`:

```json
{
  "data": [
    {
      "id": "AAPL",
      "type": "profile",
      "attributes": {
        "tickerId": 146,
        "issuer": null,
        "etfType": null,
        "inceptionDate": null
      }
    }
  ]
}
```

3) `/symbol-data/estimated-earning-announces?slug=aapl`:

```json
{
  "AAPL": {
    "release_date": "2027-01-28T05:00:00.000Z",
    "release_time": "Post-Market"
  }
}
```

## Properties

- **id** (`string`): Uppercase symbol slug (`"AAPL"`, `"TGT"`).
- **tickerId** (`integer`): Numeric ticker identifier (`146`, `62`).
- **attributes** (`object`):
  - On `/symbol-data`: keys match the camelCase names requested in `fields_list` (for example `peRatioFwd`, `lastClosePriceEarningsRatio`). Note that `/metrics` uses snake_case names such as `pe_nongaap` and `pe_ratio`.
  - On `/symbol-data/profile`: `tickerId` (`integer`), `issuer` (`string` or `null`), `etfType` (`string` or `null`), `inceptionDate` (`string` or `null`).
- **Estimated earnings (`/{SLUG}`)**:
  - **release_date** (`string`): ISO-8601 UTC timestamp of the expected earnings date.
  - **release_time** (`string` or `null`): Session timing label such as `"Post-Market"` or `"Pre-Market"`.
