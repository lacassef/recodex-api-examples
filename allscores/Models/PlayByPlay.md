# PlayByPlay

Live or full-time text commentary returned by `GET /api/allscores/playbyplay-comments`.

Notice the casing differences compared with the rest of AllScores:
- Top-level keys are PascalCase (`Messages`, `UpdateURL`, `TTL`).
- The language query parameter on this route is `lang` (not `langId`), and the game parameter is `sportifiergameid`.
- Extract the required `fixtureid` string from the query parameters of `game.playByPlay.feedURL` (or `previewFeedUrl`) in a prior `/game-details` response.

## Top-level properties

| Field | Type | Description |
|-------|------|-------------|
| `Messages` | `array<object>` | Reverse-chronological commentary feed items. |
| `UpdateURL` | `string` | Provider feed URL for reference (continue calling `/api/allscores/playbyplay-comments` on RapidAPI). |
| `TTL` | `number` | Suggested poll/cache lifetime in seconds. |

## Message item properties (`Messages[]`)

| Field | Type | Description |
|-------|------|-------------|
| `Id` | `number` | Sequential numeric message ID (`98` -> `1`). |
| `InnerId` | `string` | Provider message identifier string. |
| `Comment` | `string` | Commentary text (`"FULL-TIME: CHELSEA 3-0 LIVERPOOL"`). |
| `Timeline` | `string` | Match minute string when on-pitch (`"90"`). Omitted for pre-match/half-time cards. |
| `TimeLineSecondaryText` | `string` | Stoppage/added time indicator (`"+6'"`) when applicable. |
| `TimeLineSecondaryColor` | `string` | Accent hex color for stoppage badge (`"#FF5200"`). |
| `Type` / `TypeName` | `number` / `string` | Entry type (`4` / `"comment"`, or goal/card/sub types). |
| `Period` | `string` | Match period code (`"1"` 1st half, `"2"` 2nd half, `"16"` pre-match/summary). |
| `LastModified` | `string` | ISO-8601 UTC timestamp (`"2026-12-05T14:27:31Z"`). |

### Verified JSON example (`/playbyplay-comments?fixtureid=5624cul5b9zx5jb207e8ea51w&sportifiergameid=4741968&lang=1`)

```json
{
  "Messages": [
    {
      "Id": 98,
      "InnerId": "113uwdpsagfk41cfkk140kixy6",
      "Comment": "FULL-TIME: CHELSEA 3-0 LIVERPOOL",
      "Timeline": "90",
      "Type": 4,
      "TypeName": "comment",
      "Period": "2",
      "LastModified": "2026-12-05T14:27:31Z",
      "TimeLineSecondaryText": "+6'",
      "TimeLineSecondaryColor": "#FF5200"
    }
  ],
  "TTL": 60
}
```
