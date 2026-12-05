# Category

A **Category** groups competitions by country, region or tour (e.g. *England*,
*Italy*, *ATP*). It is the top of the navigable tree: list the categories of a sport,
then list the tournaments inside each category to enumerate **every league**. The
`uniqueTournamentIds` field gives you the competitions that belong to the category
directly.

**Where you'll see it:** the `tournament/categories` endpoints, and embedded inside
[Tournament](Tournament.md)/[UniqueTournament](UniqueTournament.md) as `category`.

**Related models:** [UniqueTournament](UniqueTournament.md) · [Tournament](Tournament.md).
See the [FAQ](../FAQ.md) for the full "list all leagues" recipe.

### Example (trimmed)

```json
{
  "id": 1,
  "name": "England",
  "slug": "england",
  "alpha2": "EN",
  "flag": "england",
  "priority": 10,
  "sport": { "id": 1, "name": "Football", "slug": "football" },
  "country": { "alpha2": "EN", "alpha3": "ENG", "name": "England", "slug": "england" }
}
```

## Properties

- **alpha2** (`string`):
    - Two-letter country/region code (e.g. `"EN"`, `"ES"`).

- **events** (`array of object`):
    - A list of events associated with this category.

- **expanded** (`boolean`):
    - A flag indicating whether the category is currently expanded in a UI context, revealing its contents.

- **fieldTranslations** (`FieldTranslations`):
    - Contains translations for various fields related to the category, supporting internationalization and localization.

- **flag** (`string`):
    - Flag slug used for country or tour icon lookup (e.g. `"england"`, `"challenger"`).

- **hasEventPlayerStatistics** (`boolean`):
    - A flag indicating whether player statistics are available for events within this category.

- **hasVideos** (`boolean`):
    - A flag indicating whether the category includes video content.

- **id** (`number`):
    - A unique identifier for the category.

- **isDownloading** (`boolean`):
    - A flag indicating whether content or data related to the category is currently being downloaded.

- **isPinnedSection** (`boolean`):
    - Whether this category is pinned in navigation menus.

- **isPopular** (`boolean`):
    - Whether this category is flagged as popular.

- **isPopularSection** (`boolean`):
    - Whether this category belongs to a popular section.

- **isSection** (`boolean`):
    - Whether this entry represents a section header.

- **liveEvents** (`number`):
    - Number of live events currently in progress in this category.

- **mccList** (`array of number`):
    - Mobile Country Code (MCC) list associated with this category.

- **name** (`string`):
    - Display name of the category.

- **priority** (`number`):
    - Display sort priority.

- **remainingLeagues** (`number`):
    - Number of remaining leagues in this category.

- **slug** (`string`):
    - URL-friendly identifier for the category.

- **sport** (`object`):
    - Sport object (`id`, `name`, `slug`).

- **totalEvents** (`number`):
    - Total number of events in this category (present on calendar/live category summaries).

- **type** (`string`):
    - Category type identifier.

- **uniqueTournamentIds** (`array of number`):
    - List of [UniqueTournament](UniqueTournament.md) IDs in this category.