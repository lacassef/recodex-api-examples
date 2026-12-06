# Trend

Form-backed betting insights returned under `trends[]` by `GET /api/allscores/trends` (and expanded on `GET /api/allscores/trend-details?trendId=...`).

A quiet date with no qualifying trends can return `200` with only `lastUpdateId` and `ttl` (no `trends` key).

## Properties (`trends[]` item)

| Field | Type | Description |
|-------|------|-------------|
| `id` | `number` | Trend ID — send as `trendId` to `/trend-details`. |
| `gameId` | `number` | Related [Game](ScoresList.md) ID. |
| `lineTypeId` | `number` | Market type ID (`1` = 1X2). |
| `text` | `string` | Headline claim (`"Arsenal won - 5/6 Last Matches"`). |
| `cause` | `string` | Short statistical trigger (`"Arsenal won"`). |
| `betCTA` | `string` | Suggested outcome label (`"Arsenal to win"`). |
| `percentage` | `number` | Hit ratio `0.0`–`1.0` (`0.8333...` for 5/6). |
| `competitorIds` | `array<number>` | Teams in the fixture (`[114, 104]`). |
| `bookmakerId` | `number` | Bookmaker ID matching `bookmakers[].id`. |
| `odds` | `object` | `{ num, rate: { decimal, fractional, american }, oldRate, originalRate, trend, bookmakerId }`. |

### Verified JSON example (`/trends?games=4741962`)

```json
{
  "trends": [
    {
      "id": 12751700,
      "lineTypeId": 1,
      "text": "Arsenal won - 5/6 Last Matches",
      "cause": "Arsenal won",
      "betCTA": "Arsenal to win",
      "competitorIds": [114, 104],
      "gameId": 4741962,
      "bookmakerId": 14,
      "percentage": 0.8333333333333334,
      "odds": {
        "num": 3,
        "rate": { "decimal": 1.9, "fractional": "9/10", "american": "-111" },
        "originalRate": { "decimal": 1.75, "fractional": "3/4", "american": "-133" },
        "trend": 1
      }
    }
  ]
}
```
