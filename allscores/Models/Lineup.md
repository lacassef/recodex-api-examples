# Lineup & Shotmap

Starting XIs, substitutes, pitch formation coordinates, per-player stats, and match shotmap returned by `GET /api/allscores/game-lineups?gameId=...`.

## Critical mapping & coordinate notes

- **`playerId` vs `athleteId`:** Inside `chartEvents.events[]` (and `game.events[]` on `/game-details`), `playerId` references the roster entry `members[].id`, whereas `members[].athleteId` is the global ID used by `/athlete-details` and `/img/.../athlete/{athleteId}/...`.
- **`yardFormation` on starters vs subs:** Starting players (`status: 1`, `statusText: "Starting"`) include `{ line, fieldPosition, fieldLine, fieldSide }` where `fieldLine` (`0` = own goal line/GK -> `100` = attacking half) and `fieldSide` (`0`–`100` across pitch width) plot normalized 2D positions. Substitutes (`status: 2`) omit `fieldLine` and `fieldSide`.
- **Formation strings:** String labels like `"4-2-3-1"` live on `/game-details` under `game.homeCompetitor.lineups.formation` and `game.awayCompetitor.lineups.formation`.
- **`chartEvents.events[]` pitch & goal-mouth axes:**
  - `side` (`0–100`): Pitch length toward the opponent's goal (`100` = goal line, penalty spot around `88.5`).
  - `line` (`0–100`): Pitch width (`50` = center of goal).
  - `outcome.id`: `0` `"Goal"`, `1` `"Missed"`, `2` `"Saved"`, `4` `"Blocked"`.
  - `outcome.y` (`0–100` across goal mouth) & `outcome.z` (vertical height).
  - `subType` and `goalDescription` are optional and can be `null` or omitted on blocked/off-target shots.

## Member properties (`members[]`)

| Field | Type | Description |
|-------|------|-------------|
| `id` | `number` | Roster member ID referenced by `playerId` in `events[]` and `chartEvents.events[]`. |
| `athleteId` | `number` | Global [Athlete](Athlete.md) ID (`6787`). |
| `name` / `shortName` | `string` | Player name (`"Cole Palmer"`). |
| `competitorNum` | `number` | `1` = home team, `2` = away team. |
| `status` / `statusText` | `number` / `string` | `1` (`"Starting"`) or `2` (`"Substitute"`). |
| `jerseyNumber` | `number` | Shirt number. |
| `ranking` | `number` | Match rating (e.g. `7.1`). |
| `position` / `formation` | `object` | `{ id, name }` position and `{ id, name, shortName }` tactical role. |
| `yardFormation` | `object` | `{ line, fieldPosition, fieldLine?, fieldSide? }` normalized tactical coordinates (`0–100`). |
| `stats` | `array<object>` | Per-player stats (`type`, `name`, `shortName`, `value`, `isTop`, `categoryId`). |
| `heatMap` | `string` | Optional third-party CDN heatmap URL (see media notice before rendering in commercial apps). |
| `imageVersion` | `number` | Athlete photo version. |

### Verified JSON example (`/game-lineups?gameId=4741968`)

```json
{
  "members": [
    {
      "id": 49733543,
      "athleteId": 78535,
      "name": "Cole Palmer",
      "competitorNum": 1,
      "status": 1,
      "statusText": "Starting",
      "jerseyNumber": 10,
      "ranking": 7.6,
      "yardFormation": { "line": 4, "fieldPosition": 7, "fieldLine": 66, "fieldSide": 50 }
    }
  ],
  "chartEvents": {
    "events": [
      {
        "key": "14741968",
        "competitorNum": 2,
        "time": "1'",
        "playerId": 49449655,
        "xg": "0.11",
        "xgot": "0.08",
        "bodyPart": "Left foot",
        "goalDescription": "Low Centre",
        "line": 55.5,
        "side": 89.4,
        "outcome": { "id": 2, "name": "Saved", "y": 50.7, "z": 14.6 }
      }
    ]
  }
}
```
