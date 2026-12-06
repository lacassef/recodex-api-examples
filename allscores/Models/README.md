# Models

Shapes of the JSON payloads returned by AllScores (`GET /api/allscores/...`) and how entities link across routes. Endpoint paths and query parameters are listed in [Routes](Routes.md) and defined in [allscores_openapi.yaml](../openapi/allscores_openapi.yaml).

## Response envelope pattern

Most `200` JSON endpoints return one or more primary fields alongside **denormalized lookup arrays** (`sports`, `countries`, `competitions`, `competitors`, `athletes`, `bookmakers`) and polling metadata (`lastUpdateId`, `requestedUpdateId`, `ttl`). Look up referenced IDs (such as `sportId`, `competitionId`, or `competitorId`) inside those companion arrays rather than making extra requests.

Exceptions to this envelope pattern:
- `/playbyplay-comments` returns PascalCase keys (`Messages`, `UpdateURL`, `TTL`).
- `/news` returns `news[]` and `newsSources[]`.
- `/img/...` returns raw `image/png` bytes (no JSON).
- `204 No Content` returns an empty body when there is no data — check the status code before parsing JSON.
- Certain routes return `200` with an empty object (`{}`) or empty lists (for example `/bets-outrights` with no market, `/competition-team-of-the-week` with no selection, `/games-suggestions` with only `sport`, or `/trends` on a quiet date returning only `lastUpdateId` and `ttl`).

## Core status & sentinel rules

- **`statusGroup` values on games:** `2` = Scheduled, `3` = Live / In Progress, `4` = Ended / Finished.
- **Pre-match `-1.0` sentinel:** Scheduled games (`statusGroup: 2`) return `homeCompetitor.score: -1.0`, `awayCompetitor.score: -1.0`, and `gameTime: -1.0` (rather than `null`). Treat any negative score or `gameTime < 0` as unplayed (`"—"`).
- **`isWinner` vs `game.winner`:** On finished games (`statusGroup: 4`), top-level `game.winner` is often `0` even on a decisive result; read `homeCompetitor.isWinner` / `awayCompetitor.isWinner` instead.
- **`playerId` vs `athleteId`:** Inside `game.events[]` (`/game-details`) and `chartEvents.events[]` (`/game-lineups`), `playerId` references the match roster entry `members[].id`, whereas `members[].athleteId` is the global athlete ID used on `/athlete-details` and `/img/.../athlete/{athleteId}/...`.

## Entity hierarchy

```
Sport (id -> sport / sportId / sportType)
└── Country (id -> countries / countryId)
    └── Competition (id -> competition / competitionId / competitions)
        ├── Standings / Bracket / History / SeasonStats
        └── Game (id -> gameId / game / games / sportifiergameid)
            ├── Competitor (id -> competitorId / competitor / competitorIds / competitors)
            │   ├── Transfers
            │   └── Athlete (id -> athleteId / athletes) -> Career / ChartEvents
            ├── GameStats / Lineup / HeadToHead / PlayByPlay
            ├── BestOdds / Outright / Trend
            └── NewsCard
```

## Model catalog

| Model | Primary key(s) | Used on |
|-------|----------------|---------|
| [ScoresList](ScoresList.md) | `games`, `game`, `summary` | `/games-scores`, `/featured-games`, `/games-top`, `/fixtures`, `/results`, `/game-details` |
| [Paging](Paging.md) | `paging.nextPage`, `paging.previousPage` | `/fixtures`, `/results`, `/paging` |
| [Sport](Sport.md) | `sports[]` | `/sports`, plus lookup catalog on score/profile routes |
| [Country](Country.md) | `countries[]` | `/countries`, plus lookup catalog |
| [Competition](Competition.md) | `competitions[]` | `/competition-details`, `/featured-competitions`, `/top-competitions` |
| [Competitor](Competitor.md) | `competitors[]`, `squads[]` | `/competitor-details`, `/competitor-squads`, `/competitor-recent-form`, `/top-competitors` |
| [Athlete](Athlete.md) | `athletes[]`, `chartEvents[]` | `/athlete-details`, `/athlete-games`, `/athlete-next-game`, `/athlete-chart-events`, `/top-athletes` |
| [Standings](Standings.md) | `standings[]` | `/competition-standings`, `/competition-details?type=standings` |
| [Bracket](Bracket.md) | `brackets[]` | `/competition-brackets` |
| [History](History.md) | `table` | `/competition-history` |
| [SeasonStats](SeasonStats.md) | `stats.athletesStats[]`, `stats.competitorsStats[]` | `/stats`, `/competition-details?type=stats` |
| [Career](Career.md) | `stats.categories[]`, `stats.tables[]`, `stats.legend[]` | `/athlete-career`, `/athlete-trophy-stats` |
| [GameStats](GameStats.md) | `statistics[]`, `statisticsFilters[]`, `actualGameStatistics` | `/game-stats`, `/stats-pregame` |
| [Lineup](Lineup.md) | `members[]`, `statsCategories[]`, `chartEvents` | `/game-lineups` |
| [HeadToHead](HeadToHead.md) | `game.h2hGames[]` | `/h2h` |
| [PlayByPlay](PlayByPlay.md) | `Messages[]`, `UpdateURL`, `TTL` | `/playbyplay-comments` |
| [BestOdds](BestOdds.md) | `lines[]`, `lineTypes[]`, `bookmakers[]` | `/best-odds`, `/game-bet-line`, `/bets-proposition`, `/bets-teaser` |
| [Outright](Outright.md) | `data[].tables[]` | `/bets-outrights`, `/bets-outright-details` |
| [Trend](Trend.md) | `trends[]`, `bookmakers[]` | `/trends`, `/trend-details` |
| [NewsCard](NewsCard.md) | `news[]`, `newsSources[]` | `/news` |
| [Transfer](Transfer.md) | `transfers[]` | `/transfers` |
| [Related](Related.md) | `sports`, `countries`, `competitions`, `competitors`, `athletes` | `/related-entities` |
| [Search](Search.md) | `competitions`, `competitors`, `athletes` | `/search` |
| [Image](Image.md) | Raw `image/png` bytes | `/img/...` |
| [ErrorResponse](ErrorResponse.md) | `error` | `400`, `5xx` |
