# EstimatesAndRatings

**EstimatesAndRatings** covers forward consensus estimates (`/symbol-data/estimates`), quantitative financial metrics (`/metrics`), factor grades (`/ticker-metric-grades`), and historical ratings (`/symbols/{slug}/rating/periods`).

**Where you'll see it:** `GET /api/skalpha/symbol-data/estimates`, `GET /api/skalpha/metrics`, `GET /api/skalpha/ticker-metric-grades`, `GET /api/skalpha/symbols/{slug}/rating/periods`, and `GET /api/skalpha/symbols/rating/periods`.

**Related models:** [Ticker](Ticker.md) · [SymbolData](SymbolData.md) · [FinancialStatement](FinancialStatement.md).

### Examples (trimmed)

1) `/symbol-data/estimates?ticker_ids=62&period_type=annual&estimates_data_items=eps_primary&relative_periods=0,1&group_by_month=false`:

```json
{
  "revisions": {},
  "estimates": {
    "62": {
      "eps_normalized_consensus_mean": {
        "1": [
          {
            "effectivedate": "2026-12-02T07:28:52.000-05:00",
            "dataitemvalue": "11.07749",
            "period": {
              "periodtypeid": "annual",
              "fiscalquarter": 4,
              "fiscalyear": 2027,
              "calendarquarter": 4,
              "calendaryear": 2026,
              "periodenddate": "2027-01-31T00:00:00.000-05:00",
              "advancedate": null
            }
          }
        ],
        "0": [
          {
            "effectivedate": "2026-03-02T05:46:42.000-05:00",
            "dataitemvalue": "7.30967",
            "period": { "periodtypeid": "annual", "fiscalyear": 2026 }
          }
        ]
      },
      "eps_normalized_actual": {
        "0": [{ "dataitemvalue": "7.57", "period": { "fiscalyear": 2026 } }]
      }
    }
  }
}
```

2) `/metrics?filter_slugs=aapl&filter_fields=marketcap,pe_nongaap&minified=false`:

```json
{
  "data": [
    {
      "id": "[146, 22]",
      "type": "metric",
      "attributes": { "value": 38.55853, "meaningful": true },
      "relationships": {
        "metric_type": { "data": { "id": "22", "type": "metric_type" } },
        "ticker": { "data": { "id": "146", "type": "ticker" } }
      }
    }
  ],
  "included": [
    { "id": "22", "type": "metric_type", "attributes": { "field": "pe_nongaap" } },
    { "id": "146", "type": "ticker", "attributes": { "slug": "aapl", "name": "AAPL" } }
  ]
}
```

3) `/ticker-metric-grades?filter_slugs=aapl&filter_fields=pe_nongaap&filter_algos=main_quant&minified=false`:

```json
{
  "data": [
    {
      "id": "[146, 22, \"main_quant\"]",
      "type": "ticker_metric_grade",
      "attributes": { "grade": 11, "algo": "main_quant" },
      "relationships": {
        "metric_type": { "data": { "id": "22", "type": "metric_type" } },
        "ticker": { "data": { "id": "146", "type": "ticker" } }
      }
    }
  ]
}
```

4) `/symbols/aapl/rating/periods?filter_periods=0,3,6`:

```json
{
  "data": [
    {
      "id": "[146, Sat, 05 Dec 2026]",
      "type": "rating",
      "attributes": {
        "asDate": "2026-12-05",
        "tickerId": 146,
        "ratings": { "sellSideRating": 3.84091 }
      },
      "meta": { "period": 0, "is_locked": true }
    },
    {
      "id": "[146, Fri, 05 Jun 2026]",
      "type": "rating",
      "attributes": {
        "asDate": "2026-06-05",
        "tickerId": 146,
        "ratings": {
          "authorsRating": 3.35714,
          "sellSideRating": 4.02083,
          "quantRating": 3.484843144166373,
          "valueGrade": 13,
          "growthGrade": 12,
          "profitabilityGrade": 1,
          "momentumGrade": 7,
          "epsRevisionsGrade": 5
        }
      },
      "meta": { "period": 6, "is_locked": false }
    }
  ]
}
```

## Grade & score conversion

- **Grades (`1`–`13`):** `1 = A+`, `2 = A`, `3 = A-`, `4 = B+`, `5 = B`, `6 = B-`, `7 = C+`, `8 = C`, `9 = C-`, `10 = D+`, `11 = D`, `12 = D-`, `13 = F`.
- **Ratings (`1.0`–`5.0`):** `>= 4.5` Strong Buy, `>= 3.5` Buy, `>= 2.5` Hold, `>= 1.5` Sell, `< 1.5` Strong Sell.

## Properties

- **Estimates (`/symbol-data/estimates`)**:
  - `estimates.<ticker_id>.<item_key>.<rel_period>[]`: `effectivedate` (ISO-8601), `dataitemvalue` (**numeric string**, parse with `float()` / `Number()`), and `period` (`periodtypeid`, `fiscalquarter`, `fiscalyear`, `calendarquarter`, `calendaryear`, `periodenddate`, `advancedate`). Note `estimates_data_items=eps_primary` expands into `eps_normalized_consensus_mean`, `eps_normalized_consensus_low`, `eps_normalized_consensus_high`, `eps_normalized_num_of_estimates`, and `eps_normalized_actual`.
- **Metrics (`/metrics`)**:
  - `data[]`: `attributes.value` (`number`), `attributes.meaningful` (`boolean`). Join `relationships.metric_type.data.id` to `included[]` (`type: "metric_type"`) to get `attributes.field` (`"marketcap"`, `"pe_nongaap"`, etc.), and `relationships.ticker.data.id` to `included[]` (`type: "ticker"`) for `slug`.
- **Grades (`/ticker-metric-grades`)**:
  - `data[]`: `attributes.grade` (`integer` `1–13`), `attributes.algo` (`"main_quant"`, `"dividends"`, `"etf"`, `"reit"`, `"reit_dividend"`).
- **Ratings (`/symbols/{slug}/rating/periods` & `/symbols/rating/periods`)**:
  - `attributes`: `asDate` (`YYYY-MM-DD`), `tickerId` (`integer`), `ratings` (`quantRating`, `authorsRating`, `sellSideRating`, `authorsCount`, `authorsRating*Count*`, plus category grades `valueGrade`, `growthGrade`, `profitabilityGrade`, `momentumGrade`, `epsRevisionsGrade`, `divConsistencyCategoryGrade`, `divGrowthCategoryGrade`, `divSafetyCategoryGrade`, `dividendYieldGrade`, `dpsRevisionsGrade`, `yieldOnCostGrade`).
  - `meta`: `period` (`integer`: **month** offset `0, 3, 6` on `/symbols/{slug}/rating/periods`; **week** offset `0, 1, 2, 4` on `/symbols/rating/periods`), `is_locked` (`boolean` — when `true`, recent Quant/Author fields may be omitted while `sellSideRating` remains populated).
