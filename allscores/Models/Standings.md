# Standings

League or group table for one competition season and stage returned under `standings[]` on `/competition-standings` and `/competition-details?type=standings`.

Pass `currentSeasonNum` and `currentStageNum` from [Competition](Competition.md) as `seasonNum` and `stageNum`, and optionally `type` (`1` or `6`) for table layout. Note that each table uses `headers[]` (not `columns`) for column metadata.

## Properties (`standings[]` item)

| Field | Type | Description |
|-------|------|-------------|
| `competitionId` | `number` | [Competition](Competition.md) ID. |
| `seasonNum` | `number` | Season number (`132`). |
| `stageNum` | `number` | Stage number (`1`). |
| `isCurrentStage` | `boolean` | Whether this stage is active. |
| `displayName` | `string` | Table title (`"Standings"`). |
| `currentGroupCategory` | `number` | Active group category index. |
| `headers` | `array<object>` | Column headers (`{ key, name, isMajor }` — e.g. `gamePlayed` `"P"`, `goals` `"F:A"`, `ratio` `"+/-"`, `points` `"PTS"`). |
| `rows` | `array<object>` | Ranked table rows (see below). |
| `groups` | `array<object>` | Present on multi-group stages (cup groups); each group holds its own `rows`. |
| `destinations` | `array<object>` | Qualification/relegation zones (`num`, `name`, `guaranteedText`, `color`, `type`). Match `row.destinationNum` to `destination.num`. |
| `filterTypes` | `array<object>` | Table filters (`Overall`, `Home`, `Away`, etc.). |

## Row properties (`standings[].rows[]`)

| Field | Type | Description |
|-------|------|-------------|
| `position` | `number` | League rank (`1`, `2`, ...). |
| `competitor` | [Competitor](Competitor.md) | Embedded team object (`id`, `name`, `symbolicName`, `color`, `imageVersion`). |
| `gamePlayed` | `number` | Matches played. |
| `gamesWon` / `gamesEven` / `gamesLost` | `number` | Wins, draws, and losses. |
| `for` / `against` / `ratio` | `number` | Goals scored, conceded, and goal difference. |
| `points` | `number` | League points. |
| `pct` | `string` | Points/win percentage string (`".692"`). |
| `destinationNum` | `number` | Links to `destinations[].num` when the position sits in a qualification or relegation zone. |
| `detailedRecentForm` | `array<object>` | Last 5–6 `Game` objects played by that competitor. |

### Verified JSON example (`/competition-standings?competition=7&seasonNum=132&stageNum=1`)

```json
{
  "competitionId": 7,
  "seasonNum": 132,
  "stageNum": 1,
  "displayName": "Standings",
  "headers": [
    { "key": "gamePlayed", "name": "P", "isMajor": true },
    { "key": "goals", "name": "F:A", "isMajor": true },
    { "key": "ratio", "name": "+/-", "isMajor": true },
    { "key": "points", "name": "PTS", "isMajor": true }
  ],
  "destinations": [
    { "num": 1, "name": "UEFA Champions League", "color": "#F5CB25", "type": 8 },
    { "num": 2, "name": "UEFA Europa League", "color": "#23EBE4", "type": 9 },
    { "num": 3, "name": "Relegation", "color": "#E61034", "type": 3 }
  ],
  "rows": [
    {
      "position": 1,
      "competitor": { "id": 104, "name": "Arsenal", "symbolicName": "ARS" },
      "gamePlayed": 13,
      "gamesWon": 9,
      "gamesEven": 3,
      "gamesLost": 1,
      "for": 20,
      "against": 10,
      "ratio": 10.0,
      "points": 30.0,
      "destinationNum": 1
    }
  ]
}
```
