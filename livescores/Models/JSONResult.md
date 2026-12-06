# JSONResult

Structured JSON responses returned directly (without a `FeedResponse` wrapper) on match GraphQL snapshots, `/search`, `/top-search`, `/news`, `/participants/{participantId}/last-matches`, `/banners`, and `/content/media`.

## 1. Match Lineups & Missing Players (`/matches/{eventId}/lineups`, `/missing-players`, `/stage`)

Envelope: `{ "data": { "findEventById": { ... } } }`.

| Field path | Type | Description |
|------------|------|-------------|
| `updateFeedProviderId.id` | `number` | Snapshot provider ID (`7`) to send as `providerId` on `/lineups/updates` or `/missing-players/updates`. |
| `eventStage` | `object` | `{ eventStage, eventStageType, alterEventStageType }`. |
| `eventParticipants[]` | `array<object>` | Home and Away blocks (`id`, `name`, `type.side`: `"HOME"` / `"AWAY"`, `averageRating`, `lineup`). |
| `lineup.aggregatedStats` | `object` | `{ avgRating, avgHeight, sumMarketValue, avgAge }`. |
| `lineup.formation` | `object` | `{ name: "4-2-3-1", lines: [{ sortKey, name, rows: [{ sortKey, playerIds[] }] }] }`. |
| `lineup.players[]` | `array<object>` | Player records (`id`, `participantId`, `fieldName`, `listName`, `number`, rating, images). Match `formation.lines[].rows[].playerIds[]` against `players[].id`. |
| `lineup.groups[]` | `array<object>` | Squad sections (`Starting lineups`, `Substitutes`, `Missing players`) listing `playerIds[]`. |

### Verified snippet (`/matches/YwsJMXZR/lineups`)

```json
{
  "data": {
    "findEventById": {
      "updateFeedProviderId": { "id": 7 },
      "eventParticipants": [
        {
          "id": "YgXYuHk5",
          "type": { "side": "HOME" },
          "lineup": {
            "aggregatedStats": { "avgRating": 6.8, "avgHeight": 183.8, "avgAge": 25.7 },
            "formation": {
              "name": "4-2-3-1",
              "lines": [
                { "sortKey": 1, "rows": [{ "sortKey": 0, "playerIds": ["ziCcc5jM"] }] }
              ]
            }
          }
        }
      ]
    }
  }
}
```

---

## 2. Match Momentum & Player Statistics (`/momentum`, `/momentum/stats`, `/player-statistics`)

- `/matches/{eventId}/momentum` -> `data.findStaticMatchMomentumByMatchId`: read `updateFeedProviderId.id` (`7`), plus `matchEvents[]`, `teams[]`, `players[]`.
- `/matches/{eventId}/momentum/stats?providerId=7` -> `data.findMatchMomentumStatsByMatchId.momentum.entries[]`:

| Field | Type | Description |
|-------|------|-------------|
| `timeFrame.elapsedMinute` | `number` | Match minute (`0` = minute 1). |
| `timeFrame.displayTime` | `string` | Formatted clock (`"1'"`, `"45+2'"`). |
| `timeFrame.addedTime` | `number` | Stoppage minute if applicable. |
| `momentumValue` | `number` | Positive values favor Home, negative values favor Away (e.g. `-1.0`, `42.5`). |

- `/matches/{eventId}/player-statistics` -> `data.findEventPMSById`: read `updateFeedProviderId.id` (`7`) and `teams[]`; pass `providerId` to `/player-statistics/detail` to retrieve `stats.entries[]` (`{ typeId, value, rawValue, playerId, rank }`).

---

## 3. Search & Top Search (`/search?q=...`, `/top-search`)

Both endpoints return a **top-level JSON array** of entity objects (not wrapped in `{ records }` or `{ data }`):

| Field | Type | Description |
|-------|------|-------------|
| `id` | `string` | Entity ID (`"hA1Zm19f"` for Arsenal). Pass to `/participants/{participantId}/...`, `/players/{playerId}/...`, or `/tournaments/...`. |
| `name` | `string` | Display name (`"Arsenal"`). |
| `url` | `string` | Entity slug (`"arsenal"`). |
| `type` | `object` | `{ id, name }` (e.g. `{ id: 2, name: "Team" }`). |
| `sport` | `object` | `{ id, name }` (`{ id: 1, name: "Soccer" }`). |
| `defaultCountry` | `object` | `{ id, name }` (`{ id: 198, name: "England" }`). Note: `198` is the `categoryId` on `/participants/{id}/matches`. |

---

## 4. News List & Articles (`/news`, `/news/articles/{articleId}`)

- **`/news?sportId=1&sectionId=59`** returns `{ "data": { "sections": [{ "name": "Football", "articles": [...] }] } }`. Each article has `id` (`"8GvAt6r2"`), `title`, `published` (Unix timestamp), `url`, and `images[]`.
- **`/news/articles/{articleId}`** returns `{ "data": { "findCatArticleById": { id, type, publishedAt, title, slug, images } } }`.

## 5. Participant Last Matches (`/participants/{participantId}/last-matches`)

Returns `{ "lastMatches": [...], "hasMoreLastMatches": boolean, "rowsLimitNext": 25, "usTimeFormat": string }`.
