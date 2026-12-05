# Subteam

A **Subteam** is a side affiliated with a parent [Team](Team.md). It models things
like the two players of a tennis/badminton doubles pair, the members of a relay team,
or a reserve/junior squad. On a doubles `Team` (`type: 2`), partners appear in
`subTeams` (or `subTeam1` / `subTeam2` where used).

**Where you'll see it:** doubles and team-of-individuals events, and affiliated-squad
relationships.

**Related models:** [Team](Team.md) · [Player](Player.md).

### Example (trimmed)

```json
{
  "id": 223528,
  "name": "Boris Arias",
  "shortName": "B. Arias",
  "slug": "arias-boris",
  "nameCode": "ARI",
  "type": 1,
  "national": false,
  "userCount": 139,
  "country": { "alpha2": "BO", "alpha3": "BOL", "name": "Bolivia", "slug": "bolivia" }
}
```

## Properties

- **country** (`object`):
    - Country object (`alpha2`, `alpha3`, `name`, `slug`).

- **disabled** (`boolean`):
    - A flag indicating whether the sub-team is currently disabled or inactive.

- **fieldTranslations** (`FieldTranslations`):
    - Contains translations for various fields related to the sub-team, supporting internationalization and localization.

- **id** (`number`):
    - A unique identifier for the sub-team.

- **name** (`string`):
    - The official name of the sub-team.

- **national** (`boolean`):
    - Indicates whether the sub-team is a national team, representing a country rather than a club or regional entity.

- **shortName** (`string`):
    - A shortened version of the sub-team's name, typically used for display in UI elements or in contexts where brevity is needed.

- **slug** (`string`):
    - A URL-friendly identifier for the sub-team.

- **type** (`number`):
    - Competitor kind (`1` individual athlete).

- **userCount** (`number`):
    - The number of users or fans associated with or following the sub-team.