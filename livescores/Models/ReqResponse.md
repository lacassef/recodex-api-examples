# ReqResponse

Navigation payload returned by `GET /api/livescores/req/{req}` and `GET /api/livescores/navigation/{sportId}/{countryId}`. Uses the same `header` and `records[]` structure as [FeedResponse](FeedResponse.md), keyed by `req`.

## Properties

| Field | Type | Description |
|-------|------|-------------|
| `req` | `string` | Request key (e.g. `"m_1_198"` for Soccer / England). |
| `header` | `object` | Header metadata (often `{}`). |
| `records` | `array<object>` | Menu items (`MN` display label, `MU` URL slug, `league_key`, `template_encoded_id`). |

### Verified JSON example (`/navigation/1/198`)

```json
{
  "req": "m_1_198",
  "header": {},
  "records": [
    {
      "fields": {
        "MN": "Premier League",
        "MU": "premier-league",
        "league_key": "1_198_dYlOSQOD",
        "template_encoded_id": "dYlOSQOD"
      }
    }
  ]
}
```
