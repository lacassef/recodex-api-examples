# Schemas

The body is JSON except `/img/...` routes, which return `image/png`. Full field tables and live JSON examples live in [Models/](../Models/README.md). A list route also returns the `sports`, `countries`, `competitions`, and `competitors` catalogs needed to label the rows.

## Polling

`lastUpdateId`, `requestedUpdateId`, and `ttl` come back on the catalog and score routes. The next call sends the `lastUpdateId` you just received. Omit it for a full response.

## Paging

Fixtures and results include `paging.nextPage` and `paging.previousPage` (already percent-encoded). Decode once (`unquote` / `decodeURIComponent`) before passing via `params` / `URLSearchParams` on `/paging` so `%3D` and `%26` are not double-encoded.

## Games

A scores list has `games` with `statusGroup`, `startTime`, and `homeCompetitor`/`awayCompetitor` scores (`-1.0` before kickoff). On ended games (`statusGroup: 4`), check `isWinner` on each competitor rather than `game.winner`. Read the game id from `games` and send it as `gameId`, `game`, `games`, or `sportifiergameid` depending on the target route.

`matchupId` is `homeId-awayId-competitionId` on the routes that list that parameter.

## Competitions and competitors

A competition has `id`, `name`, `countryId`, `sportId`, `currentSeasonNum`, `currentStageNum`, and flags such as `hasStandings`, `hasBrackets`, `hasStats`, `hasTransfers`, and `hasBets`. `withSeasons` adds `seasons`.

A competitor has `id`, `name`, `longName`, `symbolicName`, `countryId`, `sportId`, `imageVersion`, `color`, `awayColor`, and `mainCompetitionId`.

Standings tables under `standings[]` include `displayName`, `headers` (not `columns`), `rows`, `destinations`, `filterTypes`, and optional `groups`.

## Athletes

Without `fullDetails`, an athlete has `age`, `position`, `clubId`, and `nationalityName`. `fullDetails=true` adds `jerseyNum`, `contractUntil`, `shortBio`, `highlightStats`, `lastMatches`, `transfers`, `trophies`, and `careerStats`.

Career `stats` has `categories`, `tables`, and `legend`. Trophy `stats` is a table with `columns` and `rows`.

## News and search

A news card has `id`, `title`, `publishDate`, `image`, `url`, `sourceId`, and `isMagazine`. The body also has `newsSources`.

Search returns `competitions`, `competitors`, and `athletes`, plus the `sports` and `countries` catalogs that label them.

## Bets

A trend has `id`, `text`, `cause`, `betCTA`, `lineTypeId`, `percentage`, `odds`, and `gameId`. Send `trend.id` as `trendId`.

Outrights return `data[].tables[]` (`columns`, `rows[].columnValues`, and `detailsRequest.lineId`). Send `lineId` to `/bets-outright-details`. `entityType` `4` is Competitor.

Best odds returns `lines`, `lineTypes`, `bookmakers`, and `games`, with pre-formatted `decimal`, `fractional`, and `american` prices.

## Commentary

Play-by-play returns PascalCase keys `Messages`, `UpdateURL`, and `TTL`. Extract `fixtureid` from `game.playByPlay.feedURL` returned by `/game-details`.
