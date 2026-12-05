# Standings

**Standings** represents a league or group table for one [UniqueTournament](UniqueTournament.md) and [Season](Season.md). Multi-group competitions return multiple entries inside the top-level `standings` array.

**Where you'll see it:** `GET /api/tournament/{uniqueTournamentId}/season/{seasonId}/standings/total` (plus `/home` and `/away`) and `GET /api/group/tournament/{tournamentId}/season/{seasonId}/standings/total`.

**Related models:** [UniqueTournament](UniqueTournament.md) · [Tournament](Tournament.md) · [Season](Season.md) · [Team](Team.md).

### Example (trimmed)

```json
{
  "standings": [
    {
      "id": 159994,
      "name": "Premier League",
      "type": "total",
      "tieBreakingRule": {
        "id": 1242,
        "text": "If teams finish on equal points, goal difference is used first..."
      },
      "updatedAtTimestamp": 1796249000,
      "rows": [
        {
          "id": 2356398,
          "position": 1,
          "team": { "id": 42, "name": "Arsenal", "shortName": "Arsenal", "nameCode": "ARS" },
          "matches": 13,
          "wins": 9,
          "draws": 3,
          "losses": 1,
          "scoresFor": 20,
          "scoresAgainst": 10,
          "scoreDiffFormatted": "+10",
          "points": 30,
          "promotion": { "id": 804, "text": "Champions League" }
        }
      ]
    }
  ]
}
```

## Standings object properties

- **descriptions** (`array`):
    - Footnotes or table notes.

- **id** (`number`):
    - Identifier of this table.

- **name** (`string`):
    - Display title of the table or group (e.g. `"Premier League"`, `"Group A"`).

- **rows** (`array of StandingRow`):
    - Ordered rows in the table.

- **tieBreakingRule** (`object`):
    - Tie-breaker explanation (`id`, `text`).

- **tournament** (`Tournament`):
    - Associated [Tournament](Tournament.md).

- **type** (`string`):
    - Table scope: `"total"`, `"home"`, or `"away"`.

- **updatedAtTimestamp** (`number`):
    - Unix timestamp in seconds when the table was last updated.

## StandingRow properties

- **avgRating** (`number`):
    - Average team rating across matches in the competition, when published.

- **descriptions** (`array`):
    - Row-level notes (for example point deductions).

- **draws** (`number`):
    - Drawn matches (present in sports with draws).

- **id** (`number`):
    - Identifier for this row entry.

- **losses** (`number`):
    - Lost matches.

- **matches** (`number`):
    - Matches played.

- **percentage** (`number`):
    - Win percentage (used in sports such as basketball and baseball).

- **points** (`number`):
    - League points (present in point-based leagues).

- **position** (`number`):
    - Rank in the table (`1`-based).

- **promotion** (`object`):
    - Qualification or relegation zone (`id`, `text`, e.g. `"Champions League"`, `"Relegation"`). Absent for mid-table rows.

- **scoreDiffFormatted** (`string`):
    - Formatted score/goal difference (e.g. `"+10"`, `"-4"`).

- **scoresAgainst** (`number`):
    - Goals or points conceded.

- **scoresFor** (`number`):
    - Goals or points scored.

- **streak** (`number`):
    - Current win/loss streak, when published by the sport.

- **team** (`Team`):
    - The [Team](Team.md) (or player-team entry) for this row.

- **wins** (`number`):
    - Won matches.
