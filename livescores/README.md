# LivescoresAPI

Multi-sport livescores API under `/api/livescores` covering scoreboards, fixtures, results, match statistics, commentary, lineups, minute-by-minute momentum, player statistics, league standings, knockout draws, rankings, team squads, transfers, betting odds, and news across 35+ sports.

The listing is [LivescoresAPI on RapidAPI](https://rapidapi.com/fluis.lacasse/api/livescoresapi). Copy `X-RapidAPI-Host` from the **Endpoints** tab if your listing shows a different host; today's published host is `livescoresapi.p.rapidapi.com`.

## Authentication

Every request is `GET` and needs two headers:

| Header | Value |
|--------|-------|
| `X-RapidAPI-Key` | Your RapidAPI key |
| `X-RapidAPI-Host` | `livescoresapi.p.rapidapi.com` |

Keep `X-RapidAPI-Key` on your server — never embed it in browser or mobile code. See [Examples/server_proxy_flask.py](Examples/server_proxy_flask.py) and [server_proxy_express.js](Examples/server_proxy_express.js).

### cURL

```bash
curl --request GET \
  --url 'https://livescoresapi.p.rapidapi.com/api/livescores/sports/1/scoreboard?dayOffset=0&lang=en' \
  --header 'X-RapidAPI-Key: YOUR_API_KEY' \
  --header 'X-RapidAPI-Host: livescoresapi.p.rapidapi.com'
```

### Python

```python
import os, requests

url = "https://livescoresapi.p.rapidapi.com/api/livescores/sports/1/scoreboard"
headers = {
    "X-RapidAPI-Key": os.environ["RAPIDAPI_KEY"],
    "X-RapidAPI-Host": "livescoresapi.p.rapidapi.com",
}

resp = requests.get(url, headers=headers, params={"dayOffset": "0", "lang": "en"}, timeout=25)
resp.raise_for_status()
current_tour = None
for rec in resp.json().get("records", []):
    f = rec.get("fields", {})
    if "sharedindexes_tournament_name" in f and "sharedindexes_event_id" not in f:
        current_tour = f["sharedindexes_tournament_name"]
    elif "sharedindexes_event_id" in f:
        home = f.get("home_name") or f.get("CX") or "?"
        away = f.get("away_name") or "?"
        hs = f.get("sharedindexes_home_current_result", "-")
        as_ = f.get("sharedindexes_away_current_result", "-")
        print(current_tour, "|", f["sharedindexes_event_id"], home, f"{hs}:{as_}", away)
```

### JavaScript

```js
const res = await fetch(
  "https://livescoresapi.p.rapidapi.com/api/livescores/sports/1/scoreboard?dayOffset=0&lang=en",
  {
    headers: {
      "X-RapidAPI-Key": process.env.RAPIDAPI_KEY,
      "X-RapidAPI-Host": "livescoresapi.p.rapidapi.com",
    },
  },
);
const data = await res.json();
let currentTour = "";
for (const rec of data.records ?? []) {
  const f = rec.fields ?? {};
  if (f.sharedindexes_tournament_name && !f.sharedindexes_event_id) {
    currentTour = f.sharedindexes_tournament_name;
  } else if (f.sharedindexes_event_id) {
    const home = f.home_name || f.CX || "?";
    const score = `${f.sharedindexes_home_current_result ?? "-"}:${f.sharedindexes_away_current_result ?? "-"}`;
    console.log(currentTour, "|", f.sharedindexes_event_id, home, score, f.away_name);
  }
}
```

## Parameters, defaults, and page paths

- **Defaults you can omit:** `version` (`2`), `lang` (`en`), `projectId` (`2`), `projectTypeId` (`1`), `layoutTypeId` (`2`), `dayOffset` (`0` = today), `page` (`1`), `perPage` (`10`), `tab` (`1`), `flag` (`y`), `variant` (`ran`).
- **Page `path` format:** Never include a host or leading slash (`football/england/premier-league`, `tennis/rankings/atp`, `team/{slug}/{participantId}`, `player/{slug}/{playerId}`). On squad and player table routes, the ID at the end of `path` must match the path parameter (`participantId` or `playerId`).
- **`providerId` chaining:** Call `/matches/{eventId}/lineups`, `/missing-players`, `/momentum`, or `/player-statistics` first and read `updateFeedProviderId.id` (e.g. `7`) before calling `/updates`, `/momentum/stats`, or `/player-statistics/detail`.
- **Standings route (`overview` vs `tables`):** Call `/tournaments/{tournamentId}/overview/{stageId}?tab=1` for full league table rows and qualification zone colors; `/tournaments/{tournamentId}/tables/{stageId}` returns hash pointers only.

## What a response looks like

LivescoresAPI returns three `200` JSON shapes (documented in [Models/README.md](Models/README.md)) plus HTML and image assets:

1. **`FeedResponse` / `ReqResponse` (`version`, `feed` or `req`, `header`, `records[]`):** Normalized key-value feeds for scoreboards, stats, commentary, H2H, `/tv/long` & `/tv/short`, `/overview/{stageId}`, top scorers, day odds, and parallel-array rankings & transfers (`property_type[]` + `property_value[]`).
2. **Structured JSON (`JSONResult`):** GraphQL `{ data: { ... } }` snapshots on `/lineups`, `/momentum`, `/momentum/stats`, `/player-statistics`, `/missing-players`, `/stage`, `/news`, and top-level arrays on `/search` & `/top-search`.
3. **Structured Proxy Models:** `/sports/{sportId}/categories`, `/tournaments/resolve`, `/participants/{id}/squad`, and `/rankings/resolve`.
4. **Non-JSON:** `/matches/{eventId}/report/html` (`text/html`), `/images/static/*` (`image/png`), and `/images/ott/*` (`image/avif`).

Club badges, player photos, bookmaker logos, and editorial news images returned inside JSON fields or `/images/*` routes are **not** licensed for commercial apps. Factual sports data (scores, lineups, momentum, standings, rankings, odds) may be stored and displayed per [Commercial use of the data](../README.md#commercial-use-of-the-data).

## Status codes

| Code | Meaning | What to do |
|------|---------|------------|
| `200` | JSON, HTML report, or PNG/AVIF bytes | Check shape and read body |
| `204` | Valid route, no data for those parameters | Empty body. Do not parse JSON or retry |
| `400` | Invalid parameter or missing required field | Usually `error.title: "Bad Request"` (or upstream HTML on invalid odds hashes). Fix params against OpenAPI |
| `401`, `403` | RapidAPI key or host mismatch | Check `X-RapidAPI-Key` and `X-RapidAPI-Host: livescoresapi.p.rapidapi.com` |
| `429` | Plan rate limit | Wait for `Retry-After` if present, then back off |
| `500`, `502`, `503`, `504` | Upstream error or timeout | Retry with exponential backoff and a `25s` timeout |

## Ids you will reuse

| Id / Token | Where you get it | Where you send it |
|------------|------------------|-------------------|
| `sportId` (`1` Soccer, `2` Tennis, `3` Basketball) | [reference/sport-ids.md](reference/sport-ids.md) | `/sports/{sportId}/scoreboard`, `/categories`, `/odds`, `/news`, `/updates` |
| `categoryId` (`198` England) | `/sports/{sportId}/categories` (`sections[].categories[].id`) or `/search` (`defaultCountry.id`) | `/sports/{sportId}/categories/{categoryId}/tournaments`, `/tournaments/{sportId}/{categoryId}/{templateId}/matches`, `/participants/{id}/matches` |
| `tournamentId`, `stageId`, `templateId` | `/tournaments/resolve` (`SY30SsKF`, `CfoA8Dmm`, `dYlOSQOD`) or scoreboard header (`tournament_id`, `sharedindexes_tournament_stage_id`, `tournament_template_id`) | `/tournaments/{tournamentId}/overview/{stageId}`, `/top-scorers/{stageId}`, `/draw/{stageId}`; `templateId` on `/matches`, `/fixtures`, `/results` |
| `eventId` (`YwsJMXZR`, `GK1VG236`) | Scoreboard/match list (`records[].fields.sharedindexes_event_id`) | `/matches/{eventId}/stats`, `/tv/long`, `/lineups`, `/momentum`, `/commentary`, `/h2h`, `/odds-detail` |
| `providerId` (`7`) | Snapshot route `updateFeedProviderId.id` (`/lineups`, `/momentum`, `/missing-players`, `/player-statistics`) | `/lineups/updates`, `/momentum/stats`, `/player-statistics/detail` |
| `participantId` & `playerId` | `/search`, `/lineups`, or scoreboard (`home_participant_ids` / `away_participant_ids`) | `/participants/{participantId}/squad`, `/transfers`, `/matches`; `/players/{playerId}/profile` |
| `rankingId` (`dSJr14Y8`) | `/rankings/resolve?path=tennis/rankings/atp` | `/rankings/{rankingId}?variant=ran&tab=1` |
| `articleId` (`8GvAt6r2`) | `/news` (`data.sections[].articles[].id`) | `/news/articles/{articleId}` |

## Common tasks

| Goal | Start here |
|------|------------|
| Daily scoreboard & live match grouping | `GET /api/livescores/sports/1/scoreboard` ([quickstart.py](Examples/quickstart.py)) |
| Full match center (incidents, stats, lineups, momentum, H2H, commentary) | `GET /api/livescores/matches/{eventId}/tv/long`, `/stats`, `/lineups`, `/momentum` -> `/momentum/stats` ([match_center.py](Examples/match_center.py), [match_center.html](Visualizers/match_center.html), [lineups_and_momentum.html](Visualizers/lineups_and_momentum.html)) |
| League table, qualification zones, scorers & ATP rankings | `GET /api/livescores/tournaments/resolve` -> `/overview/{stageId}?tab=1` & `/rankings/resolve` -> `/rankings/{rankingId}` ([standings_and_rankings.py](Examples/standings_and_rankings.py), [standings_and_rankings.html](Visualizers/standings_and_rankings.html)) |
| Search clubs, squad roster, transfers & player profile | `GET /api/livescores/search` -> `/participants/{id}/squad`, `/transfers`, `/players/{id}/profile` ([search_and_squad.py](Examples/search_and_squad.py)) |
| Daily 1X2 odds, TV listings & news articles | `GET /api/livescores/sports/1/odds`, `/matches/{eventId}/odds-detail`, `/news` -> `/news/articles/{id}` ([odds_and_news.py](Examples/odds_and_news.py)) |

## Reading the rest of this folder

| Path | Use it for |
|------|------------|
| [Examples/](Examples/README.md) | Runnable Python & Node.js 18+ clients plus Flask/Express server proxies |
| [Visualizers/](Visualizers/README.md) | Interactive HTML visualizers (Match Center, Lineups & Momentum, Standings & Rankings) |
| [Models/](Models/README.md) | Verified `FeedResponse`, GraphQL `JSONResult`, proxy schemas, and [route catalog](Models/Routes.md) |
| [guides/workflows.md](guides/workflows.md) | Step-by-step call sequences |
| [guides/faq.md](guides/faq.md) | Common pitfalls (stateful scoreboards, `/overview` vs `/tables`, parallel arrays, `providerId`) |
| [guides/request-essentials.md](guides/request-essentials.md) | Defaults, path formats, and response content types |
| [guides/examples.md](guides/examples.md) | Copy-paste `curl` commands |
| [guides/best-practices.md](guides/best-practices.md) | Parameter hygiene and caching |
| [feeds/](feeds/overview.md), [navigation/](navigation/overview.md), [tournaments/](tournaments/overview.md), [matches/](matches/overview.md), [participants/](participants/overview.md), [players/](players/overview.md), [rankings/](rankings/overview.md), [news/](news/overview.md), [search/](search/overview.md), [updates/](updates/overview.md), [graphql/](graphql/overview.md), [media/](media/overview.md) | Area route references and [feed naming patterns](feeds/feed-patterns.md) |
| [reference/schemas.md](reference/schemas.md), [sport-ids.md](reference/sport-ids.md) | Schema summary and `sportId` table |
| [openapi/livescoresapi_openapi.yaml](openapi/livescoresapi_openapi.yaml) | OpenAPI 3.0 specification |

## Habits that save quota

Poll `/sports/{sportId}/refresh` or `/updates` instead of repeating full `/sports/{sportId}/scoreboard` calls, respect `Cache-Control`, check `/matches/{eventId}/hashes` before re-fetching match feeds, and never retry a `204` or `400`.

## Support

Use the About tab of [LivescoresAPI on RapidAPI](https://rapidapi.com/fluis.lacasse/api/livescoresapi), or open an issue on [GitHub](https://github.com/lacassef/recodex-api-examples/issues).
