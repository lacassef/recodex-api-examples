# CategoriesResponse

Category tree for a sport returned by `GET /api/livescores/sports/{sportId}/categories`. Read `sections[].categories[].id` for `categoryId` on `/sports/{sportId}/categories/{categoryId}/tournaments` and `/participants/{participantId}/matches`.

## Properties

| Field | Type | Description |
|-------|------|-------------|
| `sportId` | `number` | Requested sport ID (`1` Soccer, `2` Tennis). |
| `path` | `string` | Sport slug (`"football"`). |
| `sections` | `array<object>` | Category sections (`name` e.g. `"Countries"`, `url`, `categories[]`). |
| `sections[].categories[]` | `array<object>` | Category items: `{ id, name, url, sportId }`. |

### Verified JSON example (`/sports/1/categories`)

```json
{
  "sportId": 1,
  "path": "football",
  "sections": [
    {
      "name": "Countries",
      "url": "",
      "categories": [
        { "id": 198, "name": "England", "url": "/football/england/", "sportId": 1 },
        { "id": 17, "name": "Albania", "url": "/football/albania/", "sportId": 1 }
      ]
    }
  ]
}
```
