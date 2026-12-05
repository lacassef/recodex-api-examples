# UniqueTournament

A **UniqueTournament** is the competition that persists across seasons — the "league"
itself (e.g. *Premier League*, *NBA*, *ATP Tour*). It is the stable identity you
should store and reuse: each season produces its own [Tournament](Tournament.md), but
they all point back to the same `UniqueTournament`. It also carries presentation data
(colors, founding year) and capability flags (`hasEventPlayerStatistics`,
`hasBoxScore`, …) that tell you which features are available for that competition.

**Where you'll see it:** inside `Tournament.uniqueTournament`, in a
[Category](Category.md)'s `uniqueTournamentIds`, and as the entry point for
season/standings/top‑players endpoints.

**Related models:** [Category](Category.md) · [Tournament](Tournament.md) ·
[Season](Season.md) · [UniqueStage](UniqueStage.md).

### Example (trimmed)

```json
{
  "id": 17,
  "name": "Premier League",
  "slug": "premier-league",
  "primaryColorHex": "#3c1c5a",
  "secondaryColorHex": "#f80158",
  "userCount": 1179734,
  "hasEventPlayerStatistics": true,
  "hasPerformanceGraphFeature": true,
  "displayInverseHomeAwayTeams": false,
  "category": { "id": 1, "name": "England", "slug": "england", "alpha2": "EN" }
}
```

## Properties

- **category** (`Category`):
    - The category or division to which the tournament belongs, such as a league, conference, or competition level.

- **chairman** (`string`):
    - The name of the chairman or person in charge of the tournament.

- **country** (`object`):
    - Country object (`alpha2`, `alpha3`, `name`, `slug`) when the competition is national; `{}` for international tournaments.

- **crowdsourcingEnabled** (`boolean`):
    - A flag indicating whether crowdsourcing features are enabled for the tournament, allowing user-generated content or data contributions.

- **displayInverseHomeAwayTeams** (`boolean`):
    - A flag indicating whether the home and away teams should be displayed inversely, possibly for specific UI or strategic purposes.

- **fieldTranslations** (`FieldTranslations`):
    - Contains translations for various fields related to the tournament, supporting internationalization and localization.

- **groundType** (`string`):
    - The type of ground or playing surface used in the tournament, such as grass, clay, or synthetic.

- **hasBoxScore** (`boolean`):
    - Indicates whether the tournament includes box scores, which are detailed statistical summaries of individual games.

- **hasDownDistance** (`boolean`):
    - Indicates whether the tournament includes "down and distance" information, relevant for sports like American football.

- **hasEventPlayerStatistics** (`boolean`):
    - A flag indicating whether player statistics are tracked and displayed for events within the tournament.

- **hasPerformanceGraphFeature** (`boolean`):
    - Indicates whether the tournament supports performance graph features, which visually represent player or team performance over time.

- **id** (`number`):
    - A unique identifier for the tournament.

- **isActive** (`boolean`):
    - A flag indicating whether the tournament is currently active.

- **isPinned** (`boolean`):
    - Indicates whether the tournament is pinned, likely for quick access or prioritization in lists or displays.

- **isRecent** (`boolean`):
    - A flag indicating whether the tournament has been recently active or updated.

- **name** (`string`):
    - The official name of the tournament.

- **numberOfCompetitors** (`number`):
    - The total number of competitors or teams participating in the tournament.

- **numberOfDivisions** (`number`):
    - The number of divisions or groups within the tournament, if applicable.

- **owner** (`string`):
    - The owner or organization responsible for running the tournament.

- **primaryColorHex** (`string`):
    - The primary color of the tournament, represented as a hexadecimal color code, typically used for branding and design purposes.

- **secondaryColorHex** (`string`):
    - The secondary color of the tournament, also represented as a hexadecimal color code.

- **slug** (`string`):
    - A URL-friendly identifier for the tournament.

- **tennisPoints** (`number`):
    - The number of points awarded in tennis events within the tournament, relevant if the tournament includes tennis matches.

- **userCount** (`number`):
    - The number of users or fans associated with or following the tournament.

- **yearOfFoundation** (`number`):
    - The year in which the tournament was founded, indicating its historical origin.