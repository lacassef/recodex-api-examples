# Tournament

A **Tournament** is a competition pinned to a specific context — a season, group or
stage. It is the object you find on an [Event](Event.md) (`event.tournament`) telling
you *which competition this match belongs to*. For the competition that persists across
years (the "league" itself), see [UniqueTournament](UniqueTournament.md), referenced
here as `uniqueTournament`.

**Where you'll see it:** on every event, in schedule responses, and in the
category → tournament tree used to enumerate all leagues of a sport (see the
[FAQ](../FAQ.md)).

**Related models:** [Category](Category.md) · [UniqueTournament](UniqueTournament.md) ·
[Season](Season.md) · [UniqueStage](UniqueStage.md) · [Event](Event.md).

### Example (trimmed)

```json
{
  "id": 1,
  "name": "Premier League",
  "slug": "premier-league",
  "priority": 704,
  "isLive": false,
  "category": { "id": 1, "name": "England", "alpha2": "EN" },
  "uniqueTournament": { "id": 17, "name": "Premier League", "slug": "premier-league" }
}
```

## Properties

- **category** (`Category`):
    - The category or division to which the tournament belongs, such as a league, conference, or competition level.

- **fieldTranslations** (`FieldTranslations`):
    - Contains translations for various fields related to the tournament, allowing for internationalization and localization of tournament-related information.

- **groupName** (`string`):
    - The name of the group within the tournament, if applicable. This is typically used in tournaments that have multiple groups or stages.

- **id** (`number`):
    - A unique identifier for the tournament.

- **isGroup** (`boolean`):
    - Indicates whether the tournament is organized in groups or stages. If `true`, the tournament has a group stage format.

- **isLive** (`boolean`):
    - A flag indicating whether the tournament is currently live, meaning it is actively ongoing.

- **location** (`string`):
    - The location or venue where the tournament is being held, which could be a specific city, region, or stadium.

- **name** (`string`):
    - The official name of the tournament.

- **order** (`number`):
    - Display sort order within a list of tournaments.

- **roundPrefix** (`string`):
    - Prefix used when formatting round labels (e.g. `"Quarterfinal"`, `"Semifinal"`).

- **season** (`Season`):
    - [Season](Season.md) for this tournament edition.

- **slug** (`string`):
    - URL-friendly identifier for the tournament.

- **uniqueTournament** (`UniqueTournament`):
    - Parent [UniqueTournament](UniqueTournament.md) across seasons (`uniqueTournament.id` is the ID expected by standings and schedule routes).