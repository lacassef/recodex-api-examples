# Related

Linked competitions, competitors, athletes, sports, and countries returned by `GET /api/allscores/related-entities` for queried `competitions`, `competitors`, or `athletes`.

The payload reuses the standard AllScores catalog arrays (`sports`, `countries`, `competitions`, `competitors`, `athletes`) rather than wrapping items under a separate key.

## Properties

| Field | Type | Description |
|-------|------|-------------|
| `sports` | `array<Sport>` | Linked [Sport](Sport.md) records. |
| `countries` | `array<Country>` | Linked [Country](Country.md) records. |
| `competitions` | `array<Competition>` | Competitions the entity participates in or links to. |
| `competitors` | `array<Competitor>` | Related clubs or national teams. |
| `athletes` | `array<Athlete>` | Related players when returned. |

### Verified JSON example (`/related-entities?competitors=104`)

```json
{
  "sports": [{ "id": 1, "name": "Football", "nameForURL": "football", "drawSupport": true, "imageVersion": 2 }],
  "countries": [
    { "id": 19, "name": "Europe", "nameForURL": "europe", "isInternational": true, "isNotReal": true, "code": "Eur" },
    { "id": 1, "name": "England", "nameForURL": "england", "isInternational": false, "code": "gb" }
  ],
  "competitions": [],
  "competitors": [],
  "athletes": []
}
```
