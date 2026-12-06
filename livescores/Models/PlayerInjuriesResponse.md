# PlayerInjuriesResponse

Recorded absence and injury spells returned by `GET /api/livescores/players/{playerId}/injuries` (returns `204 No Content` with an empty body when no injury table exists for that player).

Supply `path=player/{slug}/{playerId}` or `slug`.

## Properties

| Field | Type | Description |
|-------|------|-------------|
| `playerId` / `slug` / `path` | `string` | Player identity echoes. |
| `injuries` | `array<object>` | Injury entries (`from`, `until`, `name`, `hidden`). |

### Example shape (`200 OK`)

```json
{
  "playerId": "UkhgIFEq",
  "slug": "alcaraz-garfia-carlos",
  "path": "player/alcaraz-garfia-carlos/UkhgIFEq",
  "injuries": [
    { "from": "01.01.", "until": "15.01.", "name": "Knee", "hidden": false }
  ]
}
```
