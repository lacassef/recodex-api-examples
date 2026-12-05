# Player

A **Player** is an individual athlete. The same model is reused across player‑profile,
squad, lineup, transfer and statistics responses, so a player object may be fully
populated (profile endpoint) or trimmed down to the essentials (`id`, `name`,
`slug`, `shortName`, `position`) when it appears inside a lineup or shotmap.

**Where you'll see it:** player endpoints, team squads, match lineups, transfer lists,
and embedded inside incidents/shotmaps.

**Related models:** [Team](Team.md) · [Transfer](Transfer.md) ·
[PlayerCharacteristics](PlayerCharacteristics.md). Photos come from the player‑image
endpoint (`image/png`) — see [Examples](../Examples/).

### Example (trimmed)

```json
{
  "id": 824200,
  "name": "Ademola Lookman",
  "slug": "ademola-lookman",
  "shortName": "A. Lookman",
  "position": "F",
  "jerseyNumber": "11",
  "height": 174,
  "preferredFoot": "Both",
  "country": { "alpha2": "NG", "name": "Nigeria" },
  "team": { "id": 2685, "name": "Atalanta" }
}
```

> ℹ️ Monetary fields (`marketValueRaw`, `proposedMarketValueRaw`) use `{ "value": number, "currency": string }` (for example `{ "value": 7800000, "currency": "EUR" }`). Dates (`dateOfBirthTimestamp`, `contractUntilTimestamp`) are Unix seconds.
> Common `position` codes: `"G"` (goalkeeper), `"D"` (defender), `"M"` (midfielder), `"F"` (forward) in football; `"BM"` (batsman), `"B"` (bowler), `"AR"` (all-rounder), `"WK"` (wicketkeeper) in cricket. `gender` is `"M"` or `"F"`.

## Properties

- **contractUntilTimestamp** (`number`):
    - A timestamp indicating the date until which the player's current contract is valid.

- **country** (`object`):
    - Player's country (`alpha2`, `alpha3`, `name`, `slug`).

- **cricketPlayerInfo** (`CricketPlayerInfo`):
    - Specialized information pertinent to players in cricket, detailing aspects like batting style, bowling style, and cricket-specific statistics.

- **dateOfBirthTimestamp** (`number`):
    - The player's date of birth, represented as a timestamp.

- **dateOfDeathTimestamp** (`number`):
    - The date of the player's death, if applicable, represented as a timestamp.

- **deceased** (`boolean`):
    - Indicates whether the player is deceased.

- **fieldTranslations** (`FieldTranslations`):
    - Contains translations for various player-related fields, supporting internationalization and localization.

- **firstName** (`string`):
    - The player's first name.

- **height** (`number`):
    - The player's height in centimeters.

- **id** (`number`):
    - A unique identifier for the player.

- **injury** (`Injury`):
    - Details about any current injury the player might have, including the type of injury and expected recovery time.

- **isRecent** (`boolean`):
    - A flag indicating whether there have been recent updates or activities related to the player.

- **jerseyNumber** (`string`):
    - The number on the player's jersey, representing their official team number during competitions.

- **lastName** (`string`):
    - The player's last name.

- **managerId** (`number`):
    - An identifier linking the player to a manager or agent.

- **marketValueRaw** (`object`):
    - Current market value as `{ "value": number, "currency": string }`.

- **name** (`string`):
    - The player's full name.

- **position** (`string`):
    - The player's playing position on the team (e.g., forward, midfielder, goalkeeper).

- **preferredFoot** (`string`):
    - Indicates the player's preferred foot for playing (e.g., right, left, both).

- **proposedMarketValueRaw** (`object`):
    - Proposed market value as `{ "value": number, "currency": string }`.

- **retired** (`boolean`):
    - Indicates whether the player has retired from professional play.

- **shortName** (`string`):
    - A shorter or abbreviated version of the player's name, often used in media or during broadcasts.

- **slug** (`string`):
    - A URL-friendly identifier for the player, often used for linking to player profiles or related content online.

- **team** (`Team`):
    - The team to which the player is currently signed.

- **userCount** (`number`):
    - The number of users or fans following the player, indicative of the player's popularity or fan base.