# Athlete

A player or athlete returned in `athletes[]` on `/athlete-details`, `/top-athletes`, `/search`, `/competitor-squads`, and lookup arrays. Charted shot events come from `/athlete-chart-events`.

- Basic `/athlete-details` returns core identity, club, nationality, and position fields.
- Adding `fullDetails=true` appends `shortBio`, `contractUntil`, `highlightStats[]`, `lastMatches`, `transfers[]`, `trophies`, and `careerStats`.

## Properties (`athletes[]`)

| Field | Type | Description |
|-------|------|-------------|
| `id` | `number` | Global athlete ID (`65760` Erling Haaland). |
| `name` / `shortName` | `string` | Full and short names (`"Erling Haaland"`, `"Haaland"`). |
| `nameForURL` | `string` | URL slug (`"erling-haaland"`). |
| `sportId` | `number` | [Sport](Sport.md) ID. |
| `clubId` | `number` | Current club [Competitor](Competitor.md) ID. |
| `nationalityId` | `number` | Country ID of nationality. |
| `nationalityName` | `string` | Country name. |
| `nationalTeamId` | `number` | National team competitor ID. |
| `jerseyNum` | `number` | Shirt number (`9`). |
| `age` | `number` | Age in years. |
| `height` | `number` | Height in centimeters. |
| `position` | `object` | Primary position `{ id, name }`. |
| `formationPosition` | `object` | Role on pitch `{ id, name, order }`. |
| `contractUntil` | `string` | ISO-8601 contract expiry date (when `fullDetails=true`). |
| `shortBio` | `string` | Biography text (when `fullDetails=true`). |
| `highlightStats` | `array<object>` | Season stat groups per competition (`competitionId`, `seasonNum`, `competitionName`, `stats[]` with `name`, `value`, `isTop`). |
| `lastMatches` | `object` | Recent match log object (`fullDetails=true`). |
| `transfers` | `array<object>` | Player transfer history (`fullDetails=true`). |
| `trophies` | `object` | Trophy summary (`fullDetails=true`). |
| `careerStats` | `object` | Embedded career stats (`fullDetails=true`; standalone route is [Career](Career.md)). |
| `imageVersion` | `number` | Asset version token for `/img/.../athlete/{id}/version/{imageVersion}`. |

## Athlete chart events (`/athlete-chart-events`)

Unlike `/game-lineups` (where `chartEvents` is an object `{ events[] }`), `/athlete-chart-events` returns `chartEvents` as an **array**, one item per requested athlete:

| Field | Type | Description |
|-------|------|-------------|
| `athleteId` | `number` | Athlete ID (`65760`). |
| `mostCommonGoalZone` | `array<string>` | Top goal zones (e.g. `["Low Right"]`). |
| `penaltyGoals` | `string` | Converted vs attempted (`"10/11"`). |
| `penaltyConversions` | `string` | Percentage (`"91 %"`). |
| `events[]` | `array<object>` | Shot events (`gameId`, `time`, `xg`, `xgot`, `bodyPart`, `goalDescription`, `side`, `line`, `outcome: { id, name, y, z }`). See [Lineup](Lineup.md) for coordinate axes. |

### Verified JSON example (`/athlete-details?athleteId=65760&fullDetails=true`)

```json
{
  "id": 65760,
  "name": "Erling Haaland",
  "shortName": "Haaland",
  "age": 26,
  "jerseyNum": 9,
  "clubId": 110,
  "nationalityName": "Norway",
  "position": { "id": 4, "name": "Forward" },
  "formationPosition": { "id": 15, "name": "Centre Forward", "order": 15 },
  "imageVersion": 90,
  "highlightStats": [
    {
      "competitionId": 7,
      "seasonNum": 132,
      "competitionName": "Premier League",
      "stats": [
        { "type": 5, "value": "14/14", "name": "Appearances", "isTop": true },
        { "type": 1, "value": "12(1Pk)", "name": "Goals", "isTop": true }
      ]
    }
  ]
}
```
