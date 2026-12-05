# EsportsGameStatisticsResponse (Esports)

**EsportsGameStatisticsResponse** pairs the home and away
[EsportsGameStatistics](EsportsGameStatistics.md) for a single esports game/map, plus a
`shouldReverseTeams` hint for display. This is the object returned by the esports
game‑statistics endpoint.

**Where you'll see it:** `GET /api/esport/game/{gameId}/statistics`.

**Related models:** [EsportsGameStatistics](EsportsGameStatistics.md) · [Event](Event.md).

### Example (trimmed)

```json
{
  "homeStatistics": { "color": 1, "kills": 13, "goldEarned": 72611, "towerKills": 3 },
  "awayStatistics": { "color": 0, "kills": 13, "goldEarned": 76267, "towerKills": 9 }
}
```

## Properties

- **awayStatistics** (`EsportsGameStatistics`):
    - Contains the esports game statistics for the away team.

- **homeStatistics** (`EsportsGameStatistics`):
    - Contains the esports game statistics for the home team.

- **shouldReverseTeams** (`boolean`):
    - A flag indicating whether the home and away teams' roles should be reversed when interpreting or displaying the statistics. This could be used in cases where the teams are logically or strategically reversed in the context of the game or broadcast.