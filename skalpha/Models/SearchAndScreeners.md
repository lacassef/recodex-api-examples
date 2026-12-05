# SearchAndScreeners

**SearchAndScreeners** covers autocomplete (`/search`), scoped content/symbol search (`/searches` and `/searches/{scope}`), saved screeners (`/screeners` and `/screeners/{id}`), screener filter definitions (`/screener-filters`), and ETF performance categories (`/etf-performance-categories`).

**Where you'll see it:** `GET /api/skalpha/search`, `GET /api/skalpha/searches`, `GET /api/skalpha/searches/{scope}`, `GET /api/skalpha/screeners`, `GET /api/skalpha/screeners/{id}`, `GET /api/skalpha/screener-filters`, and `GET /api/skalpha/etf-performance-categories*`.

**Related models:** [Ticker](Ticker.md) · [Tag](Tag.md).

### Examples (trimmed)

1) `/search?term=aapl&limit=5&symbols=1&indices=1&crypto=1&actively_traded=1&currency=USD`:

```json
{
  "symbols": [
    {
      "name": "AAPL",
      "currency": "USD",
      "tag_kind_id": 52,
      "slug": "aapl",
      "exchange": "NASDAQ",
      "is_crypto": 0,
      "is_indices": 0,
      "is_quant_rated": 1,
      "tier_id": 0,
      "index_group": "",
      "fund_type_id": 0,
      "has_author_research": 0,
      "rta_count": 505680,
      "followers_count": 0,
      "id": 146,
      "content": "Apple Inc."
    }
  ],
  "query": ["aapl"]
}
```

2) `/screeners/96793299` (one definition):

```json
{
  "data": {
    "id": "96793299",
    "type": "screener",
    "attributes": {
      "filters": {
        "quant_rating": { "in": ["strong_buy", "buy"] },
        "value_category": { "in": ["A+", "A", "A-", "B+", "B", "B-"] }
      },
      "columnOrder": ["quant_rating", "authors_rating", "sell_side_rating", "value_category"],
      "category": "public",
      "screenerType": "stock",
      "name": "Top Rated Stocks",
      "description": "Stocks rated as Strong Buy or Buy across Quant, SA Author and Wall St. Analysts' ratings"
    },
    "meta": { "results_count": 49, "tickers": [] }
  }
}
```

3) `/screener-filters?type=stock&variation=show`:

```json
[
  {
    "id": "company_details",
    "label": "Company Details",
    "filters": [
      {
        "id": "country_id",
        "label": "Country",
        "type": "dropdown",
        "options": ["include_exclude"],
        "values": [{ "id": 10, "name": "Argentina" }, { "id": 13, "name": "Australia" }]
      }
    ]
  }
]
```

4) `/etf-performance-categories` -> `/etf-performance-categories/key_markets`:

```json
{
  "data": [
    { "id": "15", "type": "etf_performance_category", "attributes": { "name": "Key Market Data", "slug": "key_markets" } },
    { "id": "1", "type": "etf_performance_category", "attributes": { "name": "Bonds", "slug": "bonds" } }
  ]
}
```

## Properties

- **Autocomplete (`/search`) `symbols[]`**:
  - **id** (`integer`): Numeric `ticker_id` (`146`).
  - **slug** (`string`): Lowercase URL slug (`"aapl"`).
  - **name** (`string`): Display symbol (`"AAPL"`).
  - **content** (`string`): Company or fund name (`"Apple Inc."`).
  - **exchange** (`string`), **currency** (`string`), **is_crypto** (`0`/`1`), **is_indices** (`0`/`1`), **is_quant_rated** (`0`/`1`), **fund_type_id** (`integer`).
- **Screeners (`/screeners` & `/screeners/{id}`)**:
  - `data` (`type: "screener"`): `id` (hex string), `attributes.name`, `attributes.description`, `attributes.screenerType` (`"stock"`, `"etf"`, `"analysis"`), `attributes.filters` (rule map), `attributes.columnOrder`, `meta.results_count`. Note that SKAlpha exposes screener filter metadata and saved definitions (no `POST` execution route).
- **Screener filters (`/screener-filters`)**:
  - Top-level array of `{ id, label, filters: [ { id, label, type, options, values } ] }`.
- **ETF performance categories (`/etf-performance-categories/{category}`)**:
  - `data` (`type: "etf_performance_category"`) links `relationships.sections.data` to `included[]` (`type: "etf_performance_section"` and `type: "tag"`).
