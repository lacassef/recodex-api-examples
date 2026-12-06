# Search

Matching competitions, competitors, and athletes returned by `GET /api/allscores/search?query=...`, accompanied by the `sports` and `countries` catalogs needed to label each hit.

Each list may be empty (`[]`) when no entity of that category matched the query (or when `filter` restricts the search).

## Properties

| Field | Type | Description |
|-------|------|-------------|
| `competitions` | `array<Competition>` | Matching leagues or tournaments. Read `id` for `/competition-details` or `/competition-standings`. |
| `competitors` | `array<Competitor>` | Matching clubs or national teams. Read `id` for `/competitor-details` or `/competitor-squads`. |
| `athletes` | `array<Athlete>` | Matching players. Read `id` for `/athlete-details`. |
| `sports` | `array<Sport>` | Sports referenced by the hits. |
| `countries` | `array<Country>` | Countries referenced by the hits. |

### Verified JSON example (`/search?query=arsenal&filter=all&sport=1`)

```json
{
  "sports": [{ "id": 1, "name": "Football", "nameForURL": "football", "imageVersion": 2 }],
  "countries": [{ "id": 1, "name": "England", "nameForURL": "england", "imageVersion": 1 }],
  "competitions": [],
  "competitors": [
    {
      "id": 104,
      "countryId": 1,
      "sportId": 1,
      "name": "Arsenal",
      "longName": "Arsenal FC",
      "symbolicName": "ARS",
      "mainCompetitionId": 7,
      "imageVersion": 8,
      "color": "#E10000"
    }
  ],
  "athletes": []
}
```
