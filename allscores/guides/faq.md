# FAQ

Parameter names and required flags are in the [OpenAPI](../openapi/allscores_openapi.yaml). Sequences of calls are in [Workflows](workflows.md).

## Where do the parameters come from?

From the operation you are calling. Send only names that operation lists. `sport`, `sportId`, and `sportType` are three names for the sport number. `competitorId`, `competitor`, `competitors`, and `competitorIds` are four names. The map is in [Parameters](request-essentials.md).

## Are there POST routes?

No. Every route is `GET /api/allscores/...`.

## What does 204 mean?

The spec lists `204` when the route exists and there is no data for those parameters. The body is empty.

Some routes still return `200` with an empty object or an empty list. Outrights with no market return an empty object. Team of the week with no selection returns an empty object. A teaser or a raffle can return `bookmakers` empty. A suggestions call that only sends `sport` can return an empty list. A trends call for a quiet date can return only `lastUpdateId` and `ttl`.

## The 400 does not name the bad field

A `400` has `title: Bad Request` and a `request_id`. It does not name the parameter. Check the name and the value in the OpenAPI. The error body is `{"error":{"status","title","request_id"}}`.

## Which type do I send?

On featured competitions and competition details, `type` is empty, `stats`, or `standings`. On competition standings, `type` is the table layout. Example values are `1` and `6`.

## Do I send showOdds=false?

Omit `showOdds` when you do not want odds. Send it when you want odds on a route that lists `showOdds`. `/games-scores` does not take `showOdds`.

## What is matchupId?

`homeId-awayId-competitionId`. Use it on game details and head to head when you do not have `gameId`. Games-top, the slider, suggestions, and contextual predictions also accept `matchupId`.

## Does paging take langId?

No. Send `paging` from `paging.nextPage` or `paging.previousPage`. The cursor already carries the filters (`langId`, `competitions`, `aftergame`, etc.). Decode once (`unquote` / `decodeURIComponent`) before passing it to `params` / `URLSearchParams` so `%3D` and `%26` are not double-encoded into `%253D`. You can still send `publisherId`, `campaign`, and `userCountryId`.

## Why are pre-match scores and gameTime -1.0?

Scheduled games (`statusGroup: 2`) use `-1.0` as the sentinel for unplayed `homeCompetitor.score`, `awayCompetitor.score`, and `gameTime` instead of `null`. Display any negative value as `"-"` or `"vs"`.

## Why is game.winner 0 on a finished match?

On ended matches (`statusGroup: 4`), `game.winner` is often `0` even when one team won outright. Check `homeCompetitor.isWinner` / `awayCompetitor.isWinner` to identify the winner reliably.

## Where does fixtureid come from for play-by-play?

Call `/game-details` first and read `game.playByPlay.feedURL`. Its query string contains `fixtureid=...`, which you pass alongside `sportifiergameid` and `lang` to `/playbyplay-comments`.

## Why does playerId not match athleteId in game events or shotmaps?

Inside `game.events[]` (`/game-details`) and `chartEvents.events[]` (`/game-lineups`), `playerId` references the match roster entry `members[].id`. Read `members[].athleteId` for the global ID accepted by `/athlete-details` and `/img/.../athlete/{athleteId}/...`.

## Why do /img/ URLs fail directly in browser img tags?

All `/api/allscores/img/...` routes require both `X-RapidAPI-Key` and `X-RapidAPI-Host`. Fetch PNG bytes on your server via a proxy ([Examples/server_proxy_flask.py](../Examples/server_proxy_flask.py)), and keep third-party crests/photos out of commercial apps.

## Why are there two competition parameters on athlete details?

The operation lists `competitionId` and `competition`. Send the one you are using. `competitionId` is the one to use for a player profile.
