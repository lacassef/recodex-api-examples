# Venue

**Venue** describes the stadium, arena, or court where an [Event](Event.md) is played or where a [Team](Team.md) plays its home matches.

**Where you'll see it:** `event.venue` on match details, `team.venue` on `GET /api/team/{id}`, and `GET /api/venue/{id}/events/{sport}/{span}/{page}`.

**Related models:** [Event](Event.md) · [Team](Team.md).

### Example

```json
{
  "id": 624,
  "name": "Emirates Stadium",
  "slug": "emirates-stadium",
  "capacity": 60704,
  "hidden": false,
  "city": {
    "id": 17960,
    "name": "London",
    "country": { "alpha2": "EN", "alpha3": "ENG", "name": "England", "slug": "england" }
  },
  "country": { "alpha2": "EN", "alpha3": "ENG", "name": "England", "slug": "england" },
  "stadium": { "name": "Emirates Stadium", "capacity": 60704 },
  "venueCoordinates": { "latitude": 51.55504, "longitude": -0.1084 }
}
```

## Properties

- **capacity** (`number`):
    - Seating capacity of the venue.

- **city** (`object`):
    - Host city object (`id`, `name`, `country`).

- **country** (`object`):
    - Country object (`alpha2`, `alpha3`, `name`, `slug`).

- **fieldTranslations** (`object`):
    - Localized `nameTranslation` and `shortNameTranslation` maps keyed by language code.

- **hidden** (`boolean`):
    - Whether the venue is hidden in public listings.

- **id** (`number`):
    - Unique identifier for the venue.

- **name** (`string`):
    - Official name of the venue.

- **slug** (`string`):
    - URL-friendly identifier for the venue.

- **stadium** (`object`):
    - Nested stadium summary (`name`, `capacity`).

- **venueCoordinates** (`object`):
    - Geographic coordinates (`latitude`, `longitude`).
