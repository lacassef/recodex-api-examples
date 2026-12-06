# AllScores

Multi-sport API under `/api/allscores` for live scores, fixtures, results, match stats, tactical lineups, xG shotmaps, standings, knockout brackets, player profiles, transfers, betting odds, trends, outrights, play-by-play commentary, and news across Football, Basketball, Tennis, Ice Hockey, American Football, Baseball, Rugby, and more.

Subscribe on [RapidAPI (allscores)](https://rapidapi.com/fluis.lacasse/api/allscores). Copy `X-RapidAPI-Host` from the **Endpoints** tab if your listing shows a different host; today's published host is `allscores.p.rapidapi.com`.

## Authentication

Every request is `GET` and needs two headers:

| Header | Value |
|--------|-------|
| `X-RapidAPI-Key` | Your RapidAPI key |
| `X-RapidAPI-Host` | `allscores.p.rapidapi.com` |

Keep `X-RapidAPI-Key` on your server — never embed it in browser or mobile code. See [Examples/server_proxy_flask.py](Examples/server_proxy_flask.py) and [server_proxy_express.js](Examples/server_proxy_express.js).

### cURL

```bash
curl --request GET \
  --url 'https://allscores.p.rapidapi.com/api/allscores/sports?withCount=true' \
  --header 'X-RapidAPI-Key: YOUR_API_KEY' \
  --header 'X-RapidAPI-Host: allscores.p.rapidapi.com'
```

### Python

```python
import os, requests

url = "https://allscores.p.rapidapi.com/api/allscores/games-scores"
headers = {
    "X-RapidAPI-Key": os.environ["RAPIDAPI_KEY"],
    "X-RapidAPI-Host": "allscores.p.rapidapi.com",
}

resp = requests.get(
    url,
    headers=headers,
    params={"sport": "1", "startDate": "05/12/2026", "endDate": "05/12/2026", "langId": "1"},
    timeout=25,
)
resp.raise_for_status()
for g in resp.json().get("games", []):
    home, away = g["homeCompetitor"], g["awayCompetitor"]
    hs = "-" if home["score"] < 0 else int(home["score"])
    as_ = "-" if away["score"] < 0 else int(away["score"])
    print(g["id"], home["name"], f"{hs}:{as_}", away["name"], f"[{g['statusText']}]")
```

### JavaScript

```js
const res = await fetch(
  "https://allscores.p.rapidapi.com/api/allscores/games-scores?sport=1&startDate=05/12/2026&endDate=05/12/2026&langId=1",
  {
    headers: {
      "X-RapidAPI-Key": process.env.RAPIDAPI_KEY,
      "X-RapidAPI-Host": "allscores.p.rapidapi.com",
    },
  },
);
const data = await res.json();
for (const g of data.games ?? []) {
  const hs = g.homeCompetitor.score < 0 ? "-" : g.homeCompetitor.score;
  const as = g.awayCompetitor.score < 0 ? "-" : g.awayCompetitor.score;
  console.log(g.id, g.homeCompetitor.name, `${hs}:${as}`, g.awayCompetitor.name);
}
```

## Parameters, dates, and cursors

- **Parameter names vary by route:** Send only the parameter names defined on that operation in [allscores_openapi.yaml](openapi/allscores_openapi.yaml). For example, the sport ID is `sportId` on `/countries`, `sportType` on `/trends` and `/top-athletes`, and `sport` elsewhere. See [guides/request-essentials.md](guides/request-essentials.md).
- **Comma-separated lists:** Pass multiple IDs in one parameter where supported: `competitions=7,572`, `competitorIds=104,106`, `games=4741962,4741968`.
- **Locale date patterns:** `startDate`, `endDate`, and `date` follow the locale short pattern for `langId` (`dd/MM/yyyy` for `langId=1`). See [reference/enums.md](reference/enums.md).
- **Polling with `lastUpdateId`:** Catalog, score, stats, standings, and odds routes return `lastUpdateId` and `ttl`. Send `lastUpdateId` on the next refresh; omit it on the first call for a full payload.
- **Paging cursor single-encoding rule:** `paging.nextPage` and `paging.previousPage` from `/fixtures` and `/results` come **already percent-encoded** (`langId%3D1%26...`). Decode once (`urllib.parse.unquote` / `decodeURIComponent`) before passing to `params` / `URLSearchParams`, or append raw `?paging=...` — double-encoding causes `/paging` to drop filters.
- **Pre-match `-1.0` and `isWinner`:** Scheduled games (`statusGroup: 2`) use `-1.0` for `score` and `gameTime` (treat `< 0` as unplayed). On ended matches (`statusGroup: 4`), read `homeCompetitor.isWinner` / `awayCompetitor.isWinner` rather than top-level `game.winner` (often `0`).

## What a response looks like

AllScores returns three `200` payload shapes (documented in [Models/README.md](Models/README.md)):

1. **Envelope JSON with lookup catalogs:** Most routes return primary arrays (`games`, `standings`, `brackets`, `lines`, `trends`, `transfers`) plus denormalized `sports`, `countries`, `competitions`, `competitors`, `athletes`, and `bookmakers` arrays and `lastUpdateId`/`ttl`.
2. **Play-by-play & news JSON:** `/playbyplay-comments` returns PascalCase keys (`Messages`, `UpdateURL`, `TTL`) and `/news` returns `news[]` + `newsSources[]`.
3. **Binary PNG (`image/png`):** `/api/allscores/img/...` returns raw image bytes and requires both RapidAPI auth headers (serve via a backend proxy in browsers).

Player headshots, team crests, competition logos, and news card editorial photos are **not** licensed for commercial apps (including apps with ads, in-app purchases, or betting). Factual sports data (scores, lineups, shot coordinates, stats, standings, odds) may be stored and displayed per [Commercial use of the data](../README.md#commercial-use-of-the-data).

## Status codes

| Code | Meaning | What to do |
|------|---------|------------|
| `200` | JSON payload or PNG image | Check whether an optional key is missing or `{}`/`[]` on empty markets before reading |
| `204` | Valid route, no data for those parameters | Empty body. Do not parse JSON or retry |
| `400` | Invalid parameter, bad date pattern, or unknown query name | Response has `error.title: "Bad Request"`; fix query against OpenAPI |
| `401`, `403` | RapidAPI key or host mismatch | Check `X-RapidAPI-Key` and `X-RapidAPI-Host: allscores.p.rapidapi.com` |
| `429` | Plan rate limit | Wait for `Retry-After` if present, then back off |
| `500`, `502`, `503`, `504` | Upstream error or timeout | Retry with exponential backoff and a `25s` timeout |

## Ids you will reuse

| Id / Token | Where you get it | Where you send it |
|------------|------------------|-------------------|
| Sport `id` (`1`, `2`, `3`) | `/sports` (`sports[].id`) | `sportId` (`/countries`), `sportType` (`/trends`, `/top-athletes`), `sport` (elsewhere) |
| Competition `id` (`7`, `572`) | `/top-competitions`, `/search`, `/games-scores` | `competition`, `competitionId`, `competitions`, plus `currentSeasonNum` -> `seasonNum` and `currentStageNum` -> `stageNum` |
| Competitor `id` (`104`, `106`) | `/search`, `/top-competitors`, `/games-scores` | `competitorId`, `competitor`, `competitorIds`, `competitors` |
| Game `id` (`4741968`, `4741962`) | `/games-scores`, `/fixtures`, `/results` (`games[].id`) | `gameId`, `game` (`/stats-pregame`), `games`, `sportifiergameid` (`/playbyplay-comments`) |
| `matchupId` | `homeId-awayId-competitionId` | `/game-details`, `/h2h`, `/games-top`, `/games-slider` |
| `fixtureid` | Query parameter inside `game.playByPlay.feedURL` on `/game-details` | `/playbyplay-comments?fixtureid=...&sportifiergameid=...&lang=1` |
| `athleteId` vs `playerId` | `athletes[].id` (`/search`, `/competitor-squads`) vs `members[].id` (roster entry on `/game-lineups`) | Send global `athleteId` to `/athlete-details`, `/athlete-career`, `/img/.../athlete/{athleteId}/...`; resolve `game.events[].playerId` and `chartEvents.events[].playerId` via `members[].id` |
| `lineId` & `trendId` | `/bets-outrights` (`detailsRequest.lineId`) & `/trends` (`trends[].id`) | `/bets-outright-details?lineId=...` & `/trend-details?trendId=...` |
| `imageVersion` | `sports[]`, `countries[]`, `competitions[]`, `competitors[]`, `athletes[]` | `/img/.../version/{imageVersion}` (flags & trophies omit `imageVersion`) |

## Common tasks

| Goal | Start here |
|------|------------|
| Active sports & daily scores | `GET /api/allscores/sports?withCount=true` -> `/games-scores` ([quickstart.py](Examples/quickstart.py)) |
| Full match center (events, stats, lineups, H2H, commentary) | `GET /api/allscores/game-details` -> `/game-stats`, `/game-lineups`, `/h2h`, `/playbyplay-comments` ([match_center.py](Examples/match_center.py), [match_center.html](Visualizers/match_center.html)) |
| Tactical pitch formation & xG shotmap | `GET /api/allscores/game-lineups` (`yardFormation`, `chartEvents.events[]`) ([lineups_and_shotmap.html](Visualizers/lineups_and_shotmap.html)) |
| League table, scorers & paginated results | `GET /api/allscores/competition-details` -> `/competition-standings`, `/stats`, `/results` -> `/paging` ([standings_and_leaders.py](Examples/standings_and_leaders.py), [standings_and_bracket.html](Visualizers/standings_and_bracket.html)) |
| Game odds, best prices, trends & outrights | `GET /api/allscores/game-bet-line`, `/best-odds`, `/trends`, `/bets-outrights` ([odds_and_trends.py](Examples/odds_and_trends.py)) |
| Search clubs/players, squads & transfers | `GET /api/allscores/search` -> `/competitor-details`, `/competitor-squads`, `/transfers`, `/athlete-details` ([search_and_profile.py](Examples/search_and_profile.py)) |

## Reading the rest of this folder

| Path | Use it for |
|------|------------|
| [Examples/](Examples/README.md) | Runnable Python & Node.js 18+ clients plus Flask/Express server proxies |
| [Visualizers/](Visualizers/README.md) | Interactive HTML visualizers (Match Center, Lineups & Shotmap, Standings & Bracket) |
| [Models/](Models/README.md) | Verified JSON schemas, pitch/shotmap coordinates, and [route catalog](Models/Routes.md) |
| [guides/workflows.md](guides/workflows.md) | Step-by-step endpoint call sequences |
| [guides/faq.md](guides/faq.md) | Common pitfalls (`-1.0` scores, `isWinner`, `/paging` double-encoding, `fixtureid`, `playerId`) |
| [guides/request-essentials.md](guides/request-essentials.md) | Parameter-name mapping across routes |
| [guides/examples.md](guides/examples.md) | Copy-paste `curl` commands |
| [guides/best-practices.md](guides/best-practices.md) | Polling, caching, and parameter hygiene |
| [scores/](scores/overview.md), [games/](games/overview.md), [competitions/](competitions/overview.md), [competitors/](competitors/overview.md), [athletes/](athletes/overview.md), [bets/](bets/overview.md), [news/](news/overview.md), [search/](search/overview.md), [images/](images/overview.md) | Route tables by functional area |
| [reference/schemas.md](reference/schemas.md), [sport-ids.md](reference/sport-ids.md), [enums.md](reference/enums.md) | Field summaries, sport numbers, languages, and status enums |
| [openapi/allscores_openapi.yaml](openapi/allscores_openapi.yaml) | OpenAPI 3.0 specification |

## Habits that save quota

Use `/games-scores` or `/custom-scores` with `lastUpdateId` and honor `ttl` instead of re-downloading full days. Cache `/sports`, `/countries`, `/competition-details` (`withSeasons`), `/competition-history`, and finished match details. Never retry a `204` or `400`.

## Support

Use the About tab of [AllScores on RapidAPI](https://rapidapi.com/fluis.lacasse/api/allscores), or open an issue on [GitHub](https://github.com/lacassef/recodex-api-examples/issues).
