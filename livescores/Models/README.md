# Models

Shapes of the JSON payloads returned by LivescoresAPI (`GET /api/livescores/...`) and how identifiers chain across requests. Full paths are in [Routes](Routes.md) and parameters are in [livescoresapi_openapi.yaml](../openapi/livescoresapi_openapi.yaml).

## Response families

LivescoresAPI returns three response patterns on HTTP `200`, plus `204 No Content` (empty body — do not call `.json()`):

1. **`FeedResponse` / `ReqResponse` (`version`, `feed` or `req`, `header`, `records[]`):** Normalized key-value records used by scoreboards, odds lists, match stats, H2H, commentary, `/tv/long` & `/tv/short`, standings overview (`/overview/{stageId}`), top scorers, rankings, transfers, and navigation trees. See [FeedResponse](FeedResponse.md).
2. **Structured GraphQL / Proxy JSON (`JSONResult`):** Nested JSON objects `{ data: { ... } }` or arrays used by `/matches/{eventId}/lineups`, `/missing-players`, `/momentum`, `/momentum/stats`, `/player-statistics`, `/stage`, `/search` (array), `/top-search` (array), `/news`, and `/news/articles/{articleId}`. See [JSONResult](JSONResult.md).
3. **Structured Proxy Endpoints:** Dedicated envelopes returned by `/sports/{sportId}/categories` ([CategoriesResponse](CategoriesResponse.md)), `/tournaments/resolve` ([TournamentResolveResponse](TournamentResolveResponse.md)), `/tournaments/archive` ([TournamentArchiveResponse](TournamentArchiveResponse.md)), `/participants/{participantId}/squad` ([ParticipantSquadResponse](ParticipantSquadResponse.md)), `/rankings/resolve` ([RankingIDResponse](RankingIDResponse.md)), and player summary tables ([PlayerMatchRecordResponse](PlayerMatchRecordResponse.md), [PlayerTournamentsWonResponse](PlayerTournamentsWonResponse.md), [PlayerInjuriesResponse](PlayerInjuriesResponse.md)).

Non-JSON routes: `/images/static/*` (`image/png`), `/images/ott/*` (`image/avif`), and `/matches/{eventId}/report/html` (`text/html`).

**Commercial media notice:** Team badges, player photos, bookmaker logos, and editorial news images returned inside JSON fields or `/images/*` routes are not licensed for commercial apps. Factual sports data (scores, fixtures, stats, lineups, standings, odds, rankings) is covered under [Commercial use of the data](../../README.md#commercial-use-of-the-data).

## Critical parsing rules

- **Stateful scoreboard grouping:** On `/sports/{sportId}/scoreboard`, Tournament Header records (`sharedindexes_tournament_name`) precede their Match Event records (`sharedindexes_event_id`). Event rows omit tournament metadata — track the current header while iterating `records[]`, and read home name from `home_name` or fallback `CX`.
- **Where league tables live:** `/tournaments/{tournamentId}/tables/{stageId}` returns hash pointers in `header`. Call `/tournaments/{tournamentId}/overview/{stageId}?tab=1` for actual standings rows (`TR`, wins/draws/losses, points in `tourn_played`, goal diff in `goals_for_against_diff`, matches played in `cricket_wins_with_abandoned`, GF:GA in `cricket_net_run_rate`, zone legends in `legend_color`).
- **Parallel arrays on rankings & transfers:** `/rankings/{rankingId}` and `/participants/{participantId}/transfers` encode rows inside matching `property_type[]` and `property_value[]` lists. Pair them sequentially to reconstruct structured records.
- **Snapshot `providerId`:** Read `updateFeedProviderId.id` (e.g. `7`) from `/lineups`, `/missing-players`, `/momentum`, or `/player-statistics` before querying their `/updates`, `/stats`, or `/detail` routes.

## Entity hierarchy

```
Sport (sportId: 1 = Soccer, 2 = Tennis, 3 = Basketball, ...)
└── Category (categories[].id -> categoryId)
    └── Tournament (resolve -> tournamentId, stageId, templateId)
        ├── Overview Standings / Top Scorers / Draw
        └── Event (records[].fields.sharedindexes_event_id -> eventId)
            ├── Stats / Summary / Commentary / H2H
            ├── Lineups / Momentum / Player Statistics
            └── Participant (participantId) & Player (playerId)
```

## Entity pages

| Model | What it represents |
|-------|--------------------|
| [FeedResponse](FeedResponse.md) | Stateful scoreboards, stats, incidents, standings overview, top scorers, day odds, and parallel-array rankings/transfers |
| [JSONResult](JSONResult.md) | GraphQL match endpoints (`/lineups`, `/momentum`, `/player-statistics`, `/stage`), `/search`, and `/news` |
| [ReqResponse](ReqResponse.md) | Navigation records keyed by `req` (such as `m_1_198`) |
| [CategoriesResponse](CategoriesResponse.md) | Sport sections and `categoryId` directory |
| [TournamentResolveResponse](TournamentResolveResponse.md) | Resolved `tournamentId`, `stageId`, `templateId`, and seasons |
| [TournamentArchiveResponse](TournamentArchiveResponse.md) | Past seasons and winners when available |
| [ParticipantSquadResponse](ParticipantSquadResponse.md) | Team roster grouped by position with stats `cells` |
| [RankingIDResponse](RankingIDResponse.md) | Resolved `rankingId` and feed keys (`ran`, `ral`) |
| [PlayerMatchRecordResponse](PlayerMatchRecordResponse.md) | Career season rows per surface/type |
| [PlayerTournamentsWonResponse](PlayerTournamentsWonResponse.md) | Player titles grouped by year |
| [PlayerInjuriesResponse](PlayerInjuriesResponse.md) | Player injury history |
| [ErrorResponse](ErrorResponse.md) | Error envelope (`error.status`, `error.title`, `error.request_id`) |
