# Competition

A league, cup, or tournament returned in `competitions[]` on `/competition-details`, `/featured-competitions`, `/top-competitions`, `/search`, and lookup envelopes on scores routes.

Read `currentSeasonNum` and `currentStageNum` from a `Competition` to query `/competition-standings`. Check boolean flags (`hasStandings`, `hasBrackets`, `hasStats`, `hasTransfers`, `hasHistory`) before rendering tabs.

## Properties

| Field | Type | Description |
|-------|------|-------------|
| `id` | `number` | Competition ID (`7` Premier League, `11` LaLiga, `572` UEFA Champions League). Send as `competition`, `competitionId`, or `competitions` depending on the route. |
| `countryId` | `number` | Owning [Country](Country.md) ID. |
| `sportId` | `number` | Owning [Sport](Sport.md) ID. |
| `name` | `string` | Full competition title (`"Premier League"`). |
| `shortName` | `string` | Abbreviated name (`"EPL"`). |
| `nameForURL` | `string` | URL slug (`"premier-league"`). |
| `currentSeasonNum` | `number` | Active season number (`132` -> send as `seasonNum` on standings). |
| `currentStageNum` | `number` | Active stage number (`1` -> send as `stageNum` on standings). |
| `hasStandings` | `boolean` | Whether league tables exist. |
| `hasLiveStandings` | `boolean` | Whether live standings updates are supported. |
| `hasBrackets` | `boolean` | Whether knockout bracket data exists on `/competition-brackets`. |
| `hasStats` | `boolean` | Whether season player/team leaders exist on `/stats`. |
| `hasTransfers` | `boolean` | Whether transfer feed data exists on `/transfers`. |
| `hasHistory` | `boolean` | Whether past winners exist on `/competition-history`. |
| `hasBets` | `boolean` | Whether betting markets are attached. |
| `tableName` | `string` | Default standings tab label (`"Standings"`). |
| `color` | `string` | Hex accent color (`"#075C9C"`). |
| `popularityRank` | `number` | Relative popularity score. |
| `competitorsType` | `number` | `1` for clubs/teams; `2` for national teams. |
| `imageVersion` | `number` | Asset version token for `/img/.../country/{countryId}/competition/{id}/version/{imageVersion}`. |
| `seasons` | `array<object>` | Included when `withSeasons=true`. Each season has `num`, `name` (`"2026/2027"`), `hasStandings`, and `stages[]` (`num`, `name`, `hasStandings`, `isFinal`, `stageType`). |

### Verified JSON example (`/competition-details?competition=7&withSeasons=true`)

```json
{
  "id": 7,
  "countryId": 1,
  "sportId": 1,
  "name": "Premier League",
  "shortName": "EPL",
  "hasStandings": true,
  "hasBrackets": false,
  "hasStats": true,
  "hasTransfers": true,
  "hasHistory": true,
  "tableName": "Standings",
  "currentSeasonNum": 132,
  "currentStageNum": 1,
  "color": "#075C9C",
  "imageVersion": 12,
  "seasons": [
    {
      "num": 132,
      "name": "2026/2027",
      "hasStandings": true,
      "stages": [
        { "num": 1, "name": "Regular Season", "hasStandings": true, "isFinal": false, "stageType": 1 }
      ]
    }
  ]
}
```
