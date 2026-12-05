# Lineups

**Lineups** contains the match-day squads, tactical formations, missing players, and per-player match statistics for both sides of a team-sport [Event](Event.md).

**Where you'll see it:** `GET /api/match/{id}/lineups` (football) or `GET /api/{sport}/match/{id}/lineups` (team sports). Returns `204` before lineups are published.

**Related models:** [Event](Event.md) · [Player](Player.md) · [Team](Team.md).

### Example (trimmed)

```json
{
  "confirmed": true,
  "statisticalVersion": 2,
  "home": {
    "formation": "4-2-3-1",
    "playerColor": { "primary": "ff0000", "number": "000000", "outline": "ff0000", "fancyNumber": "ffffff" },
    "goalkeeperColor": { "primary": "c597c6", "number": "080808", "outline": "c597c6", "fancyNumber": "ffffff" },
    "players": [
      {
        "player": { "id": 123, "name": "Example Player", "shortName": "E. Player", "position": "G" },
        "teamId": 50,
        "shirtNumber": 1,
        "jerseyNumber": "1",
        "position": "G",
        "substitute": false,
        "statistics": { "rating": 7.4, "minutesPlayed": 90, "saves": 4 }
      }
    ],
    "missingPlayers": [
      {
        "player": { "id": 1016907, "name": "Igor Thiago", "position": "F" },
        "type": "missing",
        "reason": 13,
        "description": "red_card_suspension",
        "expectedEndDate": "2026-12-02T23:15:00+00:00"
      }
    ],
    "supportStaff": []
  },
  "away": { "players": [] }
}
```

## Top-level properties

- **away** (`LineupSide`):
    - Away team's lineup object.

- **confirmed** (`boolean`):
    - `true` for official confirmed lineups; `false` while the sheet is predicted or provisional.

- **home** (`LineupSide`):
    - Home team's lineup object.

- **statisticalVersion** (`number`):
    - Schema version for per-player `statistics`.

## LineupSide properties

- **formation** (`string`):
    - Tactical formation string (e.g. `"4-2-3-1"`, `"4-3-3"`).

- **goalkeeperColor** (`object`):
    - Goalkeeper kit colors (`primary`, `number`, `outline`, `fancyNumber`, hex without `#`).

- **missingPlayers** (`array of object`):
    - Unavailable players. Each entry holds `player` ([Player](Player.md)), `type` (`"missing"` or `"doubtful"`), `reason` (`number`), `description` (`string`, e.g. `"red_card_suspension"`), `externalType` (`number`), and `expectedEndDate` (ISO-8601 string).

- **playerColor** (`object`):
    - Outfield kit colors (`primary`, `number`, `outline`, `fancyNumber`, hex without `#`).

- **players** (`array of LineupPlayer`):
    - Starters (`substitute: false`) and bench players (`substitute: true`).

- **supportStaff** (`array of object`):
    - Listed coaching or support staff entries.

## LineupPlayer properties

- **captain** (`boolean`):
    - `true` when the player is the team captain for this match.

- **jerseyNumber** (`string`):
    - Shirt number as a string.

- **player** (`Player`):
    - Trimmed [Player](Player.md) object.

- **position** (`string`):
    - Match-day role code (`"G"` goalkeeper, `"D"` defender, `"M"` midfielder, `"F"` forward in football).

- **shirtNumber** (`number`):
    - Numeric shirt number.

- **statistics** (`object`):
    - Per-player match statistics (such as `rating`, `minutesPlayed`, `goals`, `assists`, `totalPass`, `accuratePass`). Empty `{}` until the match has tracked stats.

- **substitute** (`boolean`):
    - `false` for starting lineup, `true` for substitutes.

- **teamId** (`number`):
    - [Team](Team.md) `id` this player represents.

## Tactical layout & sport statistics

- **Football starter ordering:** When `formation` is present (for example `"4-2-3-1"` or `"4-4-2"`), `players` lists all 11 starters (`substitute: false`) first in exact row-by-row order matching `[1, ...formation.split('-').map(Number)]` — goalkeeper at index `0`, then defenders, midfielders, and forwards — ordered **right flank to left flank** from that team's own tactical perspective within each line. If `formation` is omitted, group starters by `position` (`"G"`, `"D"`, `"M"`, `"F"`).
- **Kit color contrast:** `playerColor` and `goalkeeperColor` return 6-character hex strings without `#` (`primary`, `number`, `outline`, `fancyNumber`). Always verify contrast between `primary` and `number` before drawing text, because pale or very dark kits (such as `primary: "faefc7"` / `number: "c3c4c2"`) may require `fancyNumber` or a high-contrast fallback (`#0f172a` / `#ffffff`).
- **Common `statistics` keys by sport:**
    - **Football:** `rating`, `minutesPlayed`, `goals`, `goalAssist`, `totalShots`, `onTargetScoringAttempt`, `expectedGoals`, `expectedAssists`, `totalPass`, `accuratePass`, `keyPass`, `touches`, `totalTackle`, `interceptionWon`, `saves` (goalkeepers), `fouls`, `wasFouled`.
    - **Basketball:** `secondsPlayed` (play time in seconds — format as `MM:SS`, or `"DNP"` when absent/`0`), `points`, `rebounds`, `offensiveRebounds`, `defensiveRebounds`, `assists`, `steals`, `blocks`, `turnovers`, `personalFouls`, `fieldGoalsMade`, `fieldGoalAttempts`, `fieldGoalPct`, `twoPointsMade`, `twoPointAttempts`, `threePointsMade`, `threePointAttempts`, `freeThrowsMade`, `freeThrowAttempts`, `plusMinus`, `rating`.
- **Browser visualizers:** See [`football_lineups.html`](../Footapi/football_lineups.html) (tactical pitch, bench, missing players) and [`basketball_lineups.html`](../Basketapi/basketball_lineups.html) (starting-five court + full box score).
