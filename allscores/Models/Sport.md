# Sport

A **Sport** entry from `GET /api/allscores/sports` or the denormalized `sports[]` lookup catalog included across score, competition, and athlete responses.

Pass `id` to the next route using whichever parameter name that endpoint defines: `sportId` (`/countries`), `sportType` (`/trends`, `/top-athletes`), or `sport` (most other routes).

## Properties

| Field | Type | Description |
|-------|------|-------------|
| `id` | `number` | Numeric sport ID (`1` Football, `2` Basketball, `3` Tennis, `4` Hockey, `5` Handball, `6` A. Football, `7` Baseball, `9` Rugby). See [sport-ids.md](../reference/sport-ids.md). |
| `name` | `string` | Display name (`"Football"`, `"Basketball"`). |
| `nameForURL` | `string` | URL slug (`"football"`). |
| `imageVersion` | `number` | Asset version token. |
| `drawSupport` | `boolean` | `true` for sports that allow drawn outcomes (football, rugby, handball); omitted otherwise. |
| `totalGames` | `number` | Returned when `withCount=true` on `/sports`. |
| `liveGames` | `number` | Currently live count; returned when `withCount=true`. |

### Verified JSON example (`/sports?withCount=true`)

```json
{
  "lastUpdateId": 5851396610,
  "requestedUpdateId": -1,
  "ttl": 600,
  "sports": [
    {
      "id": 1,
      "name": "Football",
      "nameForURL": "football",
      "drawSupport": true,
      "totalGames": 436,
      "liveGames": 5,
      "imageVersion": 2
    },
    {
      "id": 2,
      "name": "Basketball",
      "nameForURL": "basketball",
      "totalGames": 226,
      "liveGames": 6,
      "imageVersion": 1
    }
  ]
}
```
