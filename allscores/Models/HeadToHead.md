# HeadToHead

Previous and upcoming meetings between two sides returned by `GET /api/allscores/h2h` under `game.h2hGames[]`. Accepts either `gameId` or `matchupId` (`homeId-awayId-competitionId`), plus `addMainOdds=true`.

## Properties

| Field | Type | Description |
|-------|------|-------------|
| `game` | [Game](ScoresList.md) | Fixture header (`id`, `homeCompetitor`, `awayCompetitor`, `competitionDisplayName`, etc.) plus `h2hGames[]`. |
| `game.h2hGames` | `array<Game>` | Chronological array of past (and upcoming scheduled) head-to-head fixtures in standard [Game](ScoresList.md) format (`statusGroup: 2` uses `-1.0` scores; ended games use `isWinner`). |
| `sports`, `countries`, `competitions` | `array` | Lookup catalogs labeling each match in `h2hGames`. |

### Verified JSON example (`/h2h?gameId=4741968`)

```json
{
  "game": {
    "id": 4741968,
    "homeCompetitor": { "id": 106, "name": "Chelsea", "score": 3.0, "isWinner": true },
    "awayCompetitor": { "id": 108, "name": "Liverpool", "score": 0.0, "isWinner": false },
    "h2hGames": [
      {
        "id": 4741764,
        "competitionId": 7,
        "competitionDisplayName": "Premier League",
        "startTime": "2027-05-01T14:00:00+00:00",
        "statusGroup": 2,
        "statusText": "Scheduled",
        "homeCompetitor": { "id": 108, "name": "Liverpool", "score": -1.0 },
        "awayCompetitor": { "id": 106, "name": "Chelsea", "score": -1.0 }
      }
    ]
  }
}
```
