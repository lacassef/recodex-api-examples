# Career

Career competition tables and trophy breakdowns returned under `stats` by `GET /api/allscores/athlete-career` and `GET /api/allscores/athlete-trophy-stats`.

Pass `seasonKey=-1` on `/athlete-career` to aggregate across all seasons.

## Properties (`stats`)

| Field | Type | Description |
|-------|------|-------------|
| `categories` | `array<object>` | Scope tabs (`id`, `name` e.g. `"Club career"`, `competitorId`). |
| `tables` | `array<object>` | Stat tables (`rowEntityType`, `showColumnIcons`, `columns[]`, `rows[]`, `summary`). |
| `rows[]` | `array<object>` | Per-competition or per-season row (`entityId`, `title` e.g. `"Premier League"`, `num`, `values[]` `{ columnNum, value }`). Resolve `columnNum` via `legend[]` or `columns[]`. |
| `legend` | `array<object>` | Column legend mapping `entity.id` to metric title (`"Appearances"`, `"Lineups"`, `"Goals"`, etc.). |

### Verified JSON example (`/athlete-career?athleteId=65760&seasonKey=-1`)

```json
{
  "stats": {
    "categories": [
      { "id": 1, "name": "Club career", "competitorId": 110 }
    ],
    "tables": [
      {
        "showColumnIcons": true,
        "rowEntityType": 2,
        "rows": [
          {
            "entityId": 7,
            "title": "Premier League",
            "num": 1,
            "values": [
              { "columnNum": 5, "value": "146" },
              { "columnNum": 1, "value": "124" }
            ]
          }
        ]
      }
    ],
    "legend": [
      { "title": "Appearances", "icon": true, "entity": { "type": "AthleteStatisticType", "id": 5 } }
    ]
  }
}
```
