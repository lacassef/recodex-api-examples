# SeasonStats

Season player and competitor leaderboards returned under `stats` by `GET /api/allscores/stats` and `/competition-details?type=stats`.

## Properties (`stats`)

| Field | Type | Description |
|-------|------|-------------|
| `athletesStats` | `array<object>` | Leader categories for players (`id`, `name` e.g. `"Goals"`, `competitionId`, `rows[]`). |
| `competitorsStats` | `array<object>` | Leader categories for teams (`id`, `name`, `competitionId`, `rows[]`). |
| `athletesInfoText` | `string` | Footnote explaining minimum appearance thresholds when present. |

## Leaderboard row shape (`rows[]`)

| Field | Type | Description |
|-------|------|-------------|
| `position` | `number` | Leaderboard rank (can start at `0` or share tied rank). |
| `secondaryStatName` | `string` | Context subtitle (`"Penalties Scored: 1"`). |
| `entity` | `object` | For `athletesStats`: `{ id, name, shortName, countryId, competitorId, positionName, imageVersion }`. For `competitorsStats`: [Competitor](Competitor.md). |
| `stats` | `array<object>` | Metric values for that row (`{ typeId, value }`). |

### Verified JSON example (`/stats?competition=7`)

```json
{
  "stats": {
    "athletesStats": [
      {
        "id": 1,
        "name": "Goals",
        "competitionId": 7,
        "rows": [
          {
            "position": 0,
            "secondaryStatName": "Penalties Scored: 1",
            "entity": {
              "id": 65760,
              "name": "Erling Haaland",
              "competitorId": 110,
              "positionName": "Centre Forward"
            },
            "stats": [
              { "typeId": 1, "value": "12" }
            ]
          }
        ]
      }
    ]
  }
}
```
