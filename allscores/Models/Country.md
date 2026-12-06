# Country

A **Country** (or international region such as Europe or Africa) returned by `GET /api/allscores/countries` and included in `countries[]` lookup catalogs.

Use `id` with `/api/allscores/img/flag/country/{countryId}` (no `imageVersion` required) or as the fallback flag on competition image URLs.

## Properties

| Field | Type | Description |
|-------|------|-------------|
| `id` | `number` | Country ID (`1` England, `2` Spain, `19` Europe, `54` International). |
| `name` | `string` | Display name (`"England"`). |
| `nameForURL` | `string` | URL slug (`"england"`). |
| `imageVersion` | `number` | Image cache version. |
| `isNotReal` | `boolean` | `true` for confederation/continental groupings (`Africa`, `Europe`). |
| `isInternational` | `boolean` | Present (`true`/`false`) on countries returned with international metadata. |
| `sportTypes` | `array<number>` | Supported sport IDs when included. |
| `code` | `string` | Short ISO or confederation code (`"gb"`, `"af"`, `"Eur"`). |
| `totalGames` | `number` | Total games for this country in the requested window. |
| `liveGames` | `number` | Live games count. |

### Verified JSON example (`/countries?sportId=1`)

```json
{
  "lastUpdateId": 5851396621,
  "requestedUpdateId": -1,
  "ttl": 60,
  "countries": [
    {
      "id": 1,
      "name": "England",
      "totalGames": 8,
      "liveGames": 0,
      "nameForURL": "england",
      "imageVersion": 1,
      "isNotReal": false
    },
    {
      "id": 19,
      "name": "Europe",
      "nameForURL": "europe",
      "sportTypes": [1, 2, 4, 5, 6],
      "imageVersion": 1,
      "isInternational": true,
      "isNotReal": true,
      "code": "Eur"
    }
  ]
}
```
