# Referee

**Referee** describes a match official along with career disciplinary and match counts.

**Where you'll see it:** `event.referee` on `GET /api/match/{id}` and `GET /api/referee/{id}` (`{ "referee": { ... } }`).

**Related models:** [Event](Event.md).

### Example (trimmed)

```json
{
  "id": 787605,
  "name": "Samuel Barrott",
  "slug": "barrott-samuel",
  "games": 183,
  "yellowCards": 686,
  "redCards": 6,
  "yellowRedCards": 4,
  "sport": { "id": 1, "name": "Football", "slug": "football" },
  "country": { "alpha2": "EN", "name": "England" }
}
```

## Properties

- **country** (`object`):
    - Official's country or association (`alpha2`, `alpha3`, `name`, `slug`).

- **fieldTranslations** (`object`):
    - Localized `nameTranslation` and `shortNameTranslation` maps.

- **games** (`number`):
    - Career matches officiated.

- **id** (`number`):
    - Unique identifier for the referee.

- **name** (`string`):
    - Full name of the referee.

- **redCards** (`number`):
    - Career straight red cards issued.

- **slug** (`string`):
    - URL-friendly identifier.

- **sport** (`object`):
    - Sport object (`id`, `name`, `slug`).

- **yellowCards** (`number`):
    - Career yellow cards issued.

- **yellowRedCards** (`number`):
    - Career second-yellow red cards issued.
