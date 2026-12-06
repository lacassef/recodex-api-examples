# PlayerTournamentsWonResponse

Career titles grouped by table type and year returned by `GET /api/livescores/players/{playerId}/tournaments-won` (returns `204 No Content` with an empty body when no title history is published).

Supply `path=player/{slug}/{playerId}` or `slug`.

## Properties

| Field | Type | Description |
|-------|------|-------------|
| `playerId` / `slug` / `path` | `string` | Player identity echoes. |
| `tables` | `array<object>` | Grouped tables (`type`, `years[]`). |
| `years[]` | `array<object>` | `{ year, wins[] }` where each win has `tournament`, `url`, `country`, `surface`, and optional `prizeMoney`. |

### Example shape (`200 OK`)

```json
{
  "playerId": "dGbUhw9m",
  "slug": "zverev-alexander",
  "path": "player/zverev-alexander/dGbUhw9m",
  "tables": [
    {
      "type": "singles",
      "years": [
        {
          "year": "2026",
          "wins": [
            { "tournament": "ATP Rome", "url": "tennis/atp-singles/rome", "country": "Italy", "surface": "Clay", "prizeMoney": "" }
          ]
        }
      ]
    }
  ]
}
```
