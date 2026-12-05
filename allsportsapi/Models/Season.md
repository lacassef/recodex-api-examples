# Season

**Season** identifies one edition of a [UniqueTournament](UniqueTournament.md) (for example *"Premier League 26/27"*). Its `id` is passed as `{seasonId}` to standings, fixtures, rounds, teams, and season player statistics routes.

**Where you'll see it:** `GET /api/tournament/{uniqueTournamentId}/seasons`, `event.season` on an [Event](Event.md), and `tournament.season` on a [Tournament](Tournament.md).

**Related models:** [UniqueTournament](UniqueTournament.md) · [Tournament](Tournament.md) · [Event](Event.md) · [Standings](Standings.md).

### Example

```json
{
  "id": 96668,
  "name": "Premier League 26/27",
  "year": "26/27",
  "editor": false,
  "seasonCoverageInfo": {}
}
```

## Properties

- **editor** (`boolean`):
    - Whether the season uses community/editor data.

- **id** (`number`):
    - Unique identifier for the season (`seasonId`).

- **name** (`string`):
    - Display name of the season (e.g. `"Premier League 26/27"`).

- **seasonCoverageInfo** (`object`):
    - Coverage metadata for the season (for example `{ "editorCoverageLevel": 1 }`).

- **year** (`string`):
    - Short year label for the season (e.g. `"26/27"` or `"2026"`).
