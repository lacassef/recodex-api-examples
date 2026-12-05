# FinancialStatement

**FinancialStatement** covers full financial statements (`/symbols/{slug}/fundamentals_metrics`), single-metric chart series (`/symbols/{slug}/fundamentals`), and dividend history (`/symbols/{slug}/dividends`).

**Where you'll see it:** `GET /api/skalpha/symbols/{slug}/fundamentals_metrics?period_type=...&statement_type=...&target_currency=USD`, `GET /api/skalpha/symbols/{slug}/fundamentals`, and `GET /api/skalpha/symbols/{slug}/dividends`.

**Related models:** [Ticker](Ticker.md) · [EstimatesAndRatings](EstimatesAndRatings.md).

> **Archive lock rule:** On `/fundamentals_metrics`, historical columns older than the most recent 5 periods return `"value": false`, `"class": "archive-lock"`, and no `raw_value`. Check `isinstance(cell["value"], bool)` or `cell.get("class") == "archive-lock"` and skip locked columns when rendering tables or charts.

### Examples (trimmed)

1) `/symbols/aapl/fundamentals_metrics?period_type=annual&statement_type=income-statement&target_currency=USD`:

```json
[
  {
    "title": "Revenues",
    "section_group": "revenue",
    "type": "section",
    "rows": [
      {
        "name": "total_revenue",
        "term": "Total Revenues",
        "value": "Total Revenues",
        "bold": true,
        "item_id": 28,
        "type": "row",
        "force_display": false,
        "cells": [
          { "name": "Sep 2021", "value": false, "class": "archive-lock", "revenue_percent": "" },
          {
            "name": "Sep 2025",
            "value": "416,161.0",
            "raw_value": 416161000000.0,
            "format": {},
            "yoy_value": "6.43%",
            "revenue_percent": "100%"
          },
          {
            "name": "Sep 2026",
            "value": "478,834.0",
            "raw_value": 478834000000.0,
            "format": {},
            "yoy_value": "15.06%",
            "revenue_percent": "100%"
          },
          {
            "name": "TTM",
            "value": "478,834.0",
            "raw_value": 478834000000.0,
            "format": {},
            "yoy_value": "15.06%",
            "revenue_percent": "100%"
          }
        ]
      }
    ]
  }
]
```

2) `/symbols/aapl/fundamentals?period_type=quarterly&filter_field=total_revenue&filter_limit=5`:

```json
{
  "data": [
    {
      "id": "5",
      "type": "fundamentals",
      "attributes": {
        "year": 2026,
        "quarter": 4,
        "field": "total_revenue",
        "value": 114477000000.0,
        "period_end_date": "2026-09-26T00:00:00.000-04:00"
      },
      "meta": { "is_fiscal": true }
    }
  ]
}
```

3) `/symbols/aapl/dividends?years=5&group_by=year&sort=-date`:

```json
{
  "data": [
    {
      "id": "2026",
      "type": "dividend_history",
      "attributes": {
        "year": 2026,
        "amount": null,
        "ex_date": null,
        "freq": null,
        "declare_date": null,
        "pay_date": null,
        "record_date": null,
        "date": "2026-01-01",
        "adjusted_amount": 1.07,
        "split_adj_factor": null,
        "type": null
      }
    }
  ],
  "meta": { "current_year": 2026 }
}
```

## Statement sections

- **title** (`string`): Statement section header (e.g. `"Revenues"`, `"Operating Expenses & Income"`, `"Net Income"`, `"Supplemental Items"`).
- **section_group** (`string`): Grouping hint (`"revenue"`, `""`).
- **rows[]** (`array of object`):
  - **name** (`string`): Machine key (`"total_revenue"`, `"gross_profit"`, `"operating_income"`, `"net_income"`, `"diluted_eps"`, `"ebitda"`).
  - **term** / **value** (`string`): Display label (`"Total Revenues"`).
  - **bold** (`boolean`): Whether the line item is a subtotal/total row.
  - **item_id** (`integer`): Internal line item identifier.
  - **cells[]** (`array of object`): One entry per fiscal period plus `"TTM"`:
    - **name** (`string`): Column header (`"Sep 2026"`, `"TTM"`).
    - **value** (`string` or `false`): Formatted display string (dollars in millions by default, or formatted per-share/percent such as `"$8.98"` or `"17.0%"`), or `false` when `class === "archive-lock"`.
    - **raw_value** (`number`): Exact unscaled numeric value (`478834000000.0`). Absent on locked or `"-"` cells.
    - **yoy_value** (`string`): Year-over-year percentage change (`"15.06%"`, `"(2.80%)"`, `"-"`).
    - **revenue_percent** (`string`): Line item as a percentage of total revenue (`"48.79%"`).
    - **format** (`object`): Optional formatting metadata (`{ prefix, suffix, noK, decimals }`).

## Series and dividends

- **fundamentals**: `attributes` contains `year` (`integer`), `quarter` (`integer`), `field` (`string`), `value` (`number`), `period_end_date` (ISO-8601), and `meta.is_fiscal` (`boolean`).
- **dividend_history**: When `group_by=year` or `fiscal_year`, `adjusted_amount` holds the annual split-adjusted payout and `amount`/`ex_date`/`pay_date` are `null`; ungrouped or `group_by=month` rows populate per-payment dates (`ex_date`, `declare_date`, `record_date`, `pay_date`), `amount`, `freq`, and `type`.
