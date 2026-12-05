# EarningsCalendar

**EarningsCalendar** tracks upcoming and recent earnings dates (`/earnings-calendar/days`) and the companies reporting on a selected day (`/earnings-calendar/tickers`).

**Where you'll see it:** `GET /api/skalpha/earnings-calendar/days` and `GET /api/skalpha/earnings-calendar/tickers?filter_selected_date=YYYY-MM-DD`.

**Related models:** [SymbolData](SymbolData.md) · [EstimatesAndRatings](EstimatesAndRatings.md) · [Ticker](Ticker.md).

### Examples (trimmed)

1) `/earnings-calendar/days?filter_start_date=2026-12-01&filter_end_date=2026-12-12&filter_with_rating=false&filter_currency=USD`:

```json
{
  "data": [
    {
      "id": "1796256000",
      "type": "earning_calendar_day",
      "attributes": {
        "date": "2026-12-03",
        "ticker_count": 39,
        "top_companies": ["VEEV", "KR", "DG", "ULTA", "IOT", "DOCU"]
      }
    }
  ]
}
```

2) `/earnings-calendar/tickers?filter_selected_date=2026-12-03&filter_with_rating=false&filter_currency=USD`:

```json
{
  "data": [
    {
      "id": "9110",
      "type": "earning_calendar_ticker",
      "attributes": {
        "slug": "ULTA",
        "name": "Ulta Beauty, Inc.",
        "exchange": "NASDAQ",
        "sector_id": 25,
        "release_time": "Post-Market",
        "release_date": "2027-03-11T00:00:00.000-05:00",
        "marketcap": 28294054000.0
      }
    }
  ]
}
```

## Calendar days

- **id** (`string`): Unix seconds for `00:00:00 UTC` of that date (`"1796256000"`).
- **attributes**:
  - **date** (`string`): Calendar date (`YYYY-MM-DD`). Pass to `filter_selected_date` on `/earnings-calendar/tickers`.
  - **ticker_count** (`integer`): Total reporting companies on that date.
  - **top_companies** (`array of string`): Top ticker symbols reporting on that date.

## Calendar tickers

- **id** (`string`): Numeric ticker ID (`"9110"`).
- **attributes**:
  - **slug** (`string`): Ticker symbol/slug (`"ULTA"`).
  - **name** (`string`): Company name.
  - **exchange** (`string`): Listing exchange (`"NYSE"`, `"NASDAQ"`).
  - **sector_id** (`integer`): Numeric GICS sector ID (usable on `/sector-metrics?filter_sector_ids=...`).
  - **release_time** (`string` or `null`): `"Pre-Market"`, `"Post-Market"`, or `null` when unconfirmed.
  - **release_date** (`string`): ISO-8601 release timestamp.
  - **marketcap** (`number`): Market capitalization in the requested `filter_currency`.
