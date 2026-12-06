# Outright

Futures/outright betting tables returned under `data[].tables[]` by `GET /api/allscores/bets-outrights` and expanded on `GET /api/allscores/bets-outright-details?lineId=...`.

When an entity has no active outright market, `/bets-outrights` returns `200` with an empty object (`{}`).

## Properties (`data[].tables[]`)

| Field | Type | Description |
|-------|------|-------------|
| `title` | `string` | Season or tournament header (`"Outrights - 2026/2027"`). |
| `topBookmakerId` | `number` | Featured bookmaker ID on that block. |
| `tables` | `array<object>` | Market tables (`id`, `name` e.g. `"Competition Winner"`, `betLineType`, `entityType` `4` = Competitor, `columns[]`, `rows[]`). |
| `rows[]` | `array<object>` | Ranked contenders: `name`, `entityId`, `imageVersion`, `columnValues[]`, and `detailsRequest: { lineId, publisherId, campaign }`. |
| `columnValues[]` | `array<object>` | Cell entries keyed by `id` matching `columns[].id`: text cells have `value.type: 0, value.value` (`"1"`); odds cells have `value.type: 1, value.odds.rate` (`{ decimal, fractional, american }`), `oldRate`, `trend`. |

Send `detailsRequest.lineId` to `/bets-outright-details` for multi-bookmaker comparison on that contender/line.

### Verified JSON example (`/bets-outrights?competitions=7`)

```json
{
  "data": [
    {
      "title": "Outrights - 2026/2027",
      "tables": [
        {
          "id": 1,
          "name": "Competition Winner",
          "betLineType": 64,
          "entityType": 4,
          "rows": [
            {
              "name": "Arsenal",
              "entityId": 104,
              "columnValues": [
                { "id": 1, "value": { "value": "1", "type": 0 } },
                {
                  "id": 2,
                  "value": {
                    "type": 1,
                    "odds": {
                      "rate": { "decimal": 1.25, "fractional": "1/4", "american": "-400" },
                      "oldRate": { "decimal": 1.67, "fractional": "2/3", "american": "-149" },
                      "trend": 1
                    }
                  }
                }
              ],
              "detailsRequest": { "lineId": 1656848 }
            }
          ]
        }
      ]
    }
  ]
}
```
