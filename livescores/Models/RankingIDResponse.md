# RankingIDResponse

Resolved ranking identifier returned by `GET /api/livescores/rankings/resolve` (`path=tennis/rankings/atp` or `sport` + `slug`) and `GET /api/livescores/rankings/{sport}/{slug}/id`.

Pass `rankingId` to `GET /api/livescores/rankings/{rankingId}` (returning a parallel-array [FeedResponse](FeedResponse.md)).

## Properties

| Field | Type | Description |
|-------|------|-------------|
| `path` | `string` | Resolved path (`"tennis/rankings/atp"`). |
| `rankingId` | `string` | Ranking ID (`"dSJr14Y8"`). |
| `feeds` | `object` | Map of variant keys (`"ran"`, `"ral"`) to raw feed names (`"ran_dSJr14Y8_1"`). |
| `sport` / `slug` | `string` | Optional echoes when queried by separate params. |

### Verified JSON example (`/rankings/resolve?path=tennis/rankings/atp`)

```json
{
  "path": "tennis/rankings/atp",
  "rankingId": "dSJr14Y8",
  "feeds": {
    "ral": "ral_dSJr14Y8_1",
    "ran": "ran_dSJr14Y8_1"
  }
}
```
