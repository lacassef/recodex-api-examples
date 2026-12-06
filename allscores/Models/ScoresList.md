# ScoresList & Game

Scoreboard lists (`/games-scores`, `/featured-games`, `/games-top`, `/games-slider`, `/fixtures`, `/results`, `/custom-scores`, `/paging`) and single-match payloads (`/game-details`) share the same **Game** object shape paired with denormalized lookup catalogs (`sports`, `countries`, `competitions`, `competitors`) and polling metadata (`lastUpdateId`, `requestedUpdateId`, `ttl`).

- List routes place rows in `games[]` (and `suggestedGames[]` on `/games-suggestions`).
- `/game-details` places a single rich object under `game` with added `events[]`, `venue`, `officials[]`, `members[]`, `lineups`, `playByPlay.feedURL`, `chartEvents`, `topPerformers`, and `actualPlayTime`.

## Critical score & winner rules

- **Scheduled sentinel (`-1.0`):** Pre-match games (`statusGroup: 2`) report `homeCompetitor.score: -1.0`, `awayCompetitor.score: -1.0`, and `gameTime: -1.0`. Always check `score >= 0` before displaying numeric scores.
- **Reliable winner check:** `game.winner` is often `0` on ended matches (for example Chelsea `3–0` Liverpool returns `"winner": 0`). Read `homeCompetitor.isWinner` / `awayCompetitor.isWinner` instead.
- **Lineup member ID vs athlete ID:** `events[].playerId` matches `members[].id` (roster entry ID), whereas `members[].athleteId` is the global ID used by `/athlete-details`.

## Top-level envelope properties

| Field | Type | Description |
|-------|------|-------------|
| `games` | `array<Game>` | List of games on scoreboard, fixture, and result routes. |
| `game` | `Game` | Single full match object on `/game-details`. |
| `sports` | `array<Sport>` | Referenced [Sport](Sport.md) definitions. |
| `countries` | `array<Country>` | Referenced [Country](Country.md) definitions. |
| `competitions` | `array<Competition>` | Referenced [Competition](Competition.md) definitions. |
| `competitors` | `array<Competitor>` | Referenced teams/players when returned at envelope level. |
| `bookmakers` | `array<object>` | Bookmakers referenced by `mainOdds` when `showOdds=true`. |
| `summary` | `object` | Route summary metadata (often `{}`). |
| `paging` | `Paging` | Forward/backward cursors on `/fixtures` and `/results`. See [Paging](Paging.md). |
| `lastUpdateId` | `number` | Polling cursor to pass back on incremental refreshes. |
| `requestedUpdateId` | `number` | Cursor echoed for the current request (`-1` on initial load). |
| `ttl` | `number` | Suggested cache lifetime in seconds. |

## Game row properties

| Field | Type | Description |
|-------|------|-------------|
| `id` | `number` | Game ID (`gameId`, `game`, `games`, or `sportifiergameid` on subsequent routes). |
| `sportId` | `number` | Sport ID (`1` Football, `2` Basketball, `3` Tennis, etc.). |
| `competitionId` | `number` | Competition ID. |
| `seasonNum` | `number` | Season number. |
| `stageNum` | `number` | Stage number. |
| `roundNum` | `number` | Matchday / round number. |
| `roundName` | `string` | Round label (`"Round"`). |
| `competitionDisplayName` | `string` | Short competition name (`"Premier League"`). |
| `startTime` | `string` | ISO-8601 kickoff timestamp (`"2026-12-05T12:30:00+00:00"`). |
| `statusGroup` | `number` | `2` Scheduled, `3` Live, `4` Ended. |
| `statusText` | `string` | Display status (`"Scheduled"`, `"Live"`, `"Ended"`, `"HT"`). |
| `shortStatusText` | `string` | Compact status label. |
| `gameTime` | `number` | Current/final minute (`90.0`), or `-1.0` before kickoff. |
| `gameTimeDisplay` | `string` | Formatted clock (`"67'"`, empty `""` after full time). |
| `homeCompetitor` / `awayCompetitor` | `object` | Team object including `id`, `name`, `symbolicName`, `score` (`-1.0` pre-match), `isWinner`, `color`, `awayColor`, `recentMatches[]`, and on `/game-details` nested `lineups`. |
| `stages` | `array<object>` | Period/half/set scores when present (`name`, `homeCompetitorScore`, `awayCompetitorScore`). |
| `events` | `array<object>` | (`/game-details`) Match timeline incidents (`gameTimeDisplay`, `competitorId`, `playerId`, `extraPlayers[]`, `eventType: { id, name, subTypeId }`). |
| `venue` | `object` | (`/game-details`) `{ id, name, shortName, capacity, attendance, country, countryCode }`. |
| `officials` | `array<object>` | (`/game-details`) Match referee `{ id, athleteId, name, nameForURL }`. |
| `playByPlay` | `object` | (`/game-details`) Contains `feedURL` with `fixtureid=...` needed by [PlayByPlay](PlayByPlay.md). |
| `mainOdds` | `object` | Attached when `showOdds=true` on routes that support odds. |

### Verified JSON example (`/games-scores` scheduled vs finished)

```json
{
  "id": 4741968,
  "sportId": 1,
  "competitionId": 7,
  "seasonNum": 132,
  "stageNum": 1,
  "roundNum": 14,
  "competitionDisplayName": "Premier League",
  "startTime": "2026-12-05T12:30:00+00:00",
  "statusGroup": 4,
  "statusText": "Ended",
  "gameTime": 90.0,
  "homeCompetitor": {
    "id": 106,
    "name": "Chelsea",
    "symbolicName": "CHE",
    "score": 3.0,
    "isWinner": true
  },
  "awayCompetitor": {
    "id": 108,
    "name": "Liverpool",
    "symbolicName": "LIV",
    "score": 0.0,
    "isWinner": false
  }
}
```
