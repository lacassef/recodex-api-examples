# Manager

**Manager** represents a head coach or manager, including biographical data, current and past teams, preferred tactical formation, and career coaching totals.

**Where you'll see it:** `GET /api/manager/{id}` (`{ "manager": { ... } }`), `team.manager` on `GET /api/team/{id}`, and `GET /api/match/{id}/managers`.

**Related models:** [Team](Team.md) · [Player](Player.md) · [Transfer](Transfer.md).

### Example (trimmed)

```json
{
  "id": 794075,
  "name": "Mikel Arteta",
  "shortName": "M. Arteta",
  "slug": "mikel-arteta",
  "nationality": "ESP",
  "nationalityISO2": "ES",
  "country": { "alpha2": "ES", "alpha3": "ESP", "name": "Spain", "slug": "spain" },
  "dateOfBirthTimestamp": 385948800,
  "deceased": false,
  "formerPlayerId": 1152,
  "preferredFormation": "4-3-3",
  "sport": { "id": 1, "name": "Football", "slug": "football" },
  "performance": {
    "total": 373,
    "wins": 231,
    "draws": 65,
    "losses": 77,
    "goalsScored": 738,
    "goalsConceded": 379,
    "totalPoints": 758
  }
}
```

## Properties

- **country** (`object`):
    - Manager's country (`alpha2`, `alpha3`, `name`, `slug`).

- **dateOfBirthTimestamp** (`number`):
    - Date of birth as a Unix timestamp in seconds.

- **deceased** (`boolean`):
    - Whether the manager is deceased.

- **fieldTranslations** (`object`):
    - Localized `nameTranslation` and `shortNameTranslation` maps.

- **formerPlayerId** (`number`):
    - [Player](Player.md) `id` if the manager also has a playing career record in the API.

- **id** (`number`):
    - Unique identifier for the manager.

- **name** (`string`):
    - Full name of the manager.

- **nationality** (`string`):
    - Three-letter nationality code (e.g. `"ESP"`).

- **nationalityISO2** (`string`):
    - Two-letter ISO nationality code (e.g. `"ES"`).

- **performance** (`object`):
    - Career coaching summary (`total`, `wins`, `draws`, `losses`, `goalsScored`, `goalsConceded`, `totalPoints`).

- **preferredFormation** (`string`):
    - Most commonly used tactical formation (e.g. `"4-3-3"`).

- **shortName** (`string`):
    - Abbreviated display name (e.g. `"M. Arteta"`).

- **slug** (`string`):
    - URL-friendly identifier.

- **sport** (`object`):
    - Sport object (`id`, `name`, `slug`).

- **team** (`Team`):
    - Current [Team](Team.md).

- **teams** (`array of Team`):
    - List of [Team](Team.md)s managed.
