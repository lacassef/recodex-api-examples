# Examples

Self-contained Python and Node.js 18+ examples for **LivescoresAPI**. Every script reads `RAPIDAPI_KEY` from your environment, sends `X-RapidAPI-Key` and `X-RapidAPI-Host: livescoresapi.p.rapidapi.com` (override with `RAPIDAPI_HOST`), uses a `25s` timeout, and handles `200`, `204` (`None`/`null`), and `429`/`5xx`/timeout retries with exponential backoff.

## Setup

```bash
export RAPIDAPI_KEY="your_key_here"      # never hard-code this
pip install requests flask               # for the Python examples & Flask proxy
npm install express                      # only for the Express proxy (Node 18+ has fetch)
```

## Runnable examples

| Example | Python | Node | What it shows |
|---------|--------|------|---------------|
| **Quickstart** | [`quickstart.py`](quickstart.py) | [`quickstart.js`](quickstart.js) | Scoreboard (`/sports/{sportId}/scoreboard`) parsed statefully across tournament headers + match rows (`CR`, `home_name`/`CX`). |
| **Server proxy** | [`server_proxy_flask.py`](server_proxy_flask.py) | [`server_proxy_express.js`](server_proxy_express.js) | Keep your key secret: proxy `/api/livescores/...` JSON, HTML reports, and PNG/AVIF image assets with CORS. |
| **Match center** | [`match_center.py`](match_center.py) | [`match_center.js`](match_center.js) | Summary incidents (`/tv/long`), stats (`/stats`), formations & `providerId` (`/lineups`), momentum (`/momentum` -> `/momentum/stats`), H2H, and commentary. |
| **Standings & rankings** | [`standings_and_rankings.py`](standings_and_rankings.py) | [`standings_and_rankings.js`](standings_and_rankings.js) | Resolve tournament path -> league standings (`/overview/{stageId}?tab=1`) + zone legends + top scorers + decode parallel-array ATP `/rankings/{rankingId}`. |
| **Search & squad** | [`search_and_squad.py`](search_and_squad.py) | [`search_and_squad.js`](search_and_squad.js) | Search entities (`/search`), fetch team squad cells (`/participants/{id}/squad`), decode parallel-array `/transfers`, and inspect `/players/{id}/profile`. |
| **Odds & news** | [`odds_and_news.py`](odds_and_news.py) | [`odds_and_news.js`](odds_and_news.js) | Daily 1X2 odds + movement (`/sports/{sportId}/odds`), match bookmaker & TV streams (`/matches/{eventId}/odds-detail`), and news list -> `/news/articles/{articleId}`. |

> Need browser views instead of CLI scripts? Open the zero-dependency HTML visualizers in [Visualizers/](../Visualizers/README.md).

---

## Notes & best practices

- **Never expose `X-RapidAPI-Key` in browser or mobile code.** Route front-end calls through a backend proxy in production.
- **Stateful scoreboard records:** Event rows on `/sports/{sportId}/scoreboard` inherit `sharedindexes_tournament_name` from the preceding tournament-header record. Read home team name via `home_name` or fallback `CX`.
- **League standings route:** Call `/tournaments/{tournamentId}/overview/{stageId}?tab=1` for full standings rows (`TR`, `tourn_played` = Points, `cricket_wins_with_abandoned` = MP, `cricket_net_run_rate` = GF:GA); `/tables/{stageId}` only returns table hash pointers.
- **Commercial apps:** Club logos, player photos, bookmaker marks, and editorial news images are not licensed for commercial applications; factual sports data is covered under [Commercial use of the data](../../README.md#commercial-use-of-the-data).
