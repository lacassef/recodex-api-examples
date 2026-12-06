# PlayerMatchRecordResponse

Season win-loss breakdowns returned by `GET /api/livescores/players/{playerId}/match-record` (primarily for individual/racquet sports such as tennis; returns `204 No Content` with an empty body when unavailable for a player).

Supply `path=player/{slug}/{playerId}` (matching `{playerId}`) or `slug`.

## Properties

| Field | Type | Description |
|-------|------|-------------|
| `playerId` / `slug` / `path` | `string` | Player identity echoes. |
| `tables` | `array<object>` | Grouped tables (`type` e.g. `"singles"`, `records[]`). |
| `records[]` | `array<object>` | Season records (`season`, `rank`, `titles`, `allMatches`, `hard`, `clay`, `grass` — all strings). |

### Example shape (`200 OK`)

```json
{
  "playerId": "dGbUhw9m",
  "slug": "zverev-alexander",
  "path": "player/zverev-alexander/dGbUhw9m",
  "tables": [
    {
      "type": "singles",
      "records": [
        { "season": "2026", "rank": "1", "titles": "2", "allMatches": "48-12", "hard": "28-7", "clay": "14-3", "grass": "6-2" }
      ]
    }
  ]
}
```
