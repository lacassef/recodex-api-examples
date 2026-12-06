# GameStats

Team-level match statistics and actual play-time metrics returned by `GET /api/allscores/game-stats` (and pre-game comparisons on `GET /api/allscores/stats-pregame`).

## Top-level properties (`/game-stats`)

| Field | Type | Description |
|-------|------|-------------|
| `statisticsFilters` | `array<object>` | Period tabs (`filterId`: `-1` Match, `6` 1st Half, `8` 2nd Half, with `name`). Send a `filterId` back on `/game-stats?filterId=...` to isolate that half. |
| `statistics` | `array<object>` | Two entries per metric (one per `competitorId`). Pair entries sharing the same `id` (`10` Possession, etc.) and compare values by `competitorId`. |
| `actualGameStatistics` | `object` | Effective ball-in-play and stoppage breakdown: `actualPlayTime`, `general[]` (`Game Stops`, `Longest In-Play`), `addedTime`, and `wastedTime` (breakdown by `Goal Kicks`, `Throw-ins`, etc.). |
| `lastUpdateId` / `requestedUpdateId` / `ttl` | `number` | Polling cursor and cache lifetime. |

## Statistic item properties (`statistics[]`)

| Field | Type | Description |
|-------|------|-------------|
| `id` | `number` | Metric ID (same across home and away rows for that stat). |
| `name` | `string` | Metric label (`"Possession"`, `"Total Shots"`, `"Expected Goals"`). |
| `competitorId` | `number` | [Competitor](Competitor.md) ID this row belongs to. |
| `value` | `string` | Formatted display value (`"54%"`, `"14"`, `"1.92"`). |
| `valuePercentage` | `number` | `0.0`–`1.0` bar fill ratio (`0.54`). |
| `isMajor` | `boolean` | `true` for headline stats (`onlyIsMajor=true` keeps these). |
| `isPrimary` / `isTop` | `boolean` | Display prominence flags. |
| `order` | `number` | Suggested sort order. |
| `markedTeam` | `number` | `1` or `2` when one side leads on that stat. |

### Verified JSON example (`/game-stats?games=4741968`)

```json
{
  "statisticsFilters": [
    { "filterId": -1, "name": "Match" },
    { "filterId": 6, "name": "1st Half" },
    { "filterId": 8, "name": "2nd Half" }
  ],
  "statistics": [
    {
      "id": 10,
      "name": "Possession",
      "competitorId": 106,
      "isMajor": true,
      "value": "54%",
      "valuePercentage": 0.54,
      "order": 0,
      "markedTeam": 1
    }
  ],
  "actualGameStatistics": {
    "filterId": -1,
    "actualPlayTime": {
      "title": "Actual Play Time",
      "actualTime": { "name": "Actual 55:40", "progress": 0.62 },
      "totalTime": { "name": "Total 99:17", "progress": 1.1 }
    }
  }
}
```
