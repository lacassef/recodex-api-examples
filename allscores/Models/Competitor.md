# Competitor

A team or individual side returned in `competitors[]` on `/competitor-details`, `/competitor-recent-form`, `/top-competitors`, `/search`, inside `game.homeCompetitor`/`awayCompetitor` on [ScoresList](ScoresList.md), and inside `squads[]` on `/competitor-squads`.

Send `id` as `competitorId`, `competitor`, `competitors`, or `competitorIds` depending on the target endpoint.

## Properties

| Field | Type | Description |
|-------|------|-------------|
| `id` | `number` | Competitor ID (`104` Arsenal, `106` Chelsea, `108` Liverpool, `110` Man City). |
| `name` | `string` | Short team name (`"Arsenal"`). |
| `longName` | `string` | Full club name (`"Arsenal FC"`). |
| `symbolicName` | `string` | Three-letter code (`"ARS"`). |
| `nameForURL` | `string` | URL slug (`"arsenal"`). |
| `countryId` | `number` | [Country](Country.md) ID. |
| `sportId` | `number` | [Sport](Sport.md) ID. |
| `mainCompetitionId` | `number` | Primary domestic [Competition](Competition.md) ID. |
| `imageVersion` | `number` | Asset version token for `/img/.../competitor/{id}/version/{imageVersion}`. |
| `color` / `awayColor` | `string` | Primary and away kit hex colors (`"#E10000"`, `"#33436E"`). |
| `popularityRank` | `number` | Popularity weight used in search sorting. |
| `type` | `number` | Competitor type (`1` team). |
| `gender` | `number` | `1` men's, `2` women's. |
| `hasSquad` / `hasTransfers` | `boolean` | Capability flags. |
| `score` | `number` | (Inside a game) Match score, or `-1.0` when scheduled (`statusGroup: 2`). |
| `isWinner` | `boolean` | (Inside a game) `true` for the winning side on ended games. |
| `recentMatches` | `array<number>` | (Inside a game) Recent result codes (`1` win, `0` draw, `-1` loss). |

## Squad item shape (`squads[].athletes[]` on `/competitor-squads`)

Each object in `squads[]` contains `{ competitorId, athletes[] }`. Each squad athlete has `id`, `name`, `shortName`, `age`, `birthdate`, `height`, `jerseyNum`, `nationalityId`, `imageVersion`, `position: { id, name }`, and `formationPosition: { id, name, order }`. Coaches appear with `position.id: 0` and `formationPosition.name: "Coach"`.

### Verified JSON example (`/competitor-details?competitorId=104`)

```json
{
  "id": 104,
  "countryId": 1,
  "sportId": 1,
  "name": "Arsenal",
  "longName": "Arsenal FC",
  "symbolicName": "ARS",
  "nameForURL": "arsenal",
  "imageVersion": 8,
  "color": "#E10000",
  "awayColor": "#33436E",
  "mainCompetitionId": 7,
  "hasSquad": true,
  "hasTransfers": false,
  "gender": 1
}
```
