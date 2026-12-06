# Examples

Self-contained Python and Node.js 18+ examples for **AllScores**. Every script reads `RAPIDAPI_KEY` from your environment, sends `X-RapidAPI-Key` and `X-RapidAPI-Host: allscores.p.rapidapi.com` (override with `RAPIDAPI_HOST`), uses a `25s` timeout, and handles `200`, `204` (`None`/`null`), and `429`/`5xx`/timeout retries with exponential backoff.

## Setup

```bash
export RAPIDAPI_KEY="your_key_here"      # never hard-code this
pip install requests flask               # for the Python examples & Flask proxy
npm install express                      # only for the Express proxy (Node 18+ has fetch)
```

## Runnable examples

| Example | Python | Node | What it shows |
|---------|--------|------|---------------|
| **Quickstart** | [`quickstart.py`](quickstart.py) | [`quickstart.js`](quickstart.js) | Sport counts (`/sports?withCount=true`) and today's scoreboard (`/games-scores`), handling `-1.0` pre-match scores and `isWinner`. |
| **Server proxy** | [`server_proxy_flask.py`](server_proxy_flask.py) | [`server_proxy_express.js`](server_proxy_express.js) | Keep your key secret: proxy `/api/allscores/...` JSON **and** `image/png` (`/img/...`) routes while preserving query cursors. |
| **Match center** | [`match_center.py`](match_center.py) | [`match_center.js`](match_center.js) | Game details, key `events[]`, team stats (`/game-stats`), starting lineups & xG shots (`/game-lineups`), H2H (`/h2h`), and commentary (`/playbyplay-comments` via `fixtureid` in `playByPlay.feedURL`). |
| **Standings & leaders** | [`standings_and_leaders.py`](standings_and_leaders.py) | [`standings_and_leaders.js`](standings_and_leaders.js) | Current season/stage (`/competition-details`), table + qualification zones (`/competition-standings`), goalscorers (`/stats`), and paginated `/results` -> `/paging` cursor handling. |
| **Odds & trends** | [`odds_and_trends.py`](odds_and_trends.py) | [`odds_and_trends.js`](odds_and_trends.js) | Best prices (`/best-odds`), 1X2/totals odds & opening line movement (`/game-bet-line`), statistical betting trends (`/trends`), and outright winner table (`/bets-outrights`). |
| **Search & profile** | [`search_and_profile.py`](search_and_profile.py) | [`search_and_profile.js`](search_and_profile.js) | Search entities (`/search`), competitor details & squad (`/competitor-details`, `/competitor-squads`), confirmed `/transfers`, and full athlete stats (`/athlete-details?fullDetails=true`). |

> Need browser views instead of CLI scripts? Open the zero-dependency HTML visualizers in [Visualizers/](../Visualizers/README.md).

---

## Images

`GET /api/allscores/img/...` returns raw `image/png` bytes and requires both `X-RapidAPI-Key` and `X-RapidAPI-Host`, so `<img src="https://allscores.p.rapidapi.com/...">` in a browser will fail without a proxy.

### Python (save a PNG to disk)

```python
import os, requests

host = os.environ.get("RAPIDAPI_HOST", "allscores.p.rapidapi.com")
url = f"https://{host}/api/allscores/img/flag/country/1"
headers = {"X-RapidAPI-Key": os.environ["RAPIDAPI_KEY"], "X-RapidAPI-Host": host}

resp = requests.get(url, headers=headers, timeout=25)
resp.raise_for_status()
if resp.status_code != 204:
    with open("country_1.png", "wb") as f:
        f.write(resp.content)
```

### Browser (via your proxy)

With [server_proxy_flask.py](server_proxy_flask.py) or [server_proxy_express.js](server_proxy_express.js) running on `http://localhost:3000`:

```html
<img src="http://localhost:3000/api/allscores/img/flag/country/1" width="20" height="20" alt="Flag">
```

---

## Notes & best practices

- **Never expose `X-RapidAPI-Key` in browser or mobile code.** Route front-end calls through a backend proxy in production.
- **Pre-match `-1.0` sentinel & `isWinner`:** Scheduled matches (`statusGroup === 2`) return `score: -1.0` and `gameTime: -1.0`. Treat negative numbers as unplayed, and read `homeCompetitor.isWinner` / `awayCompetitor.isWinner` instead of top-level `game.winner` on ended matches.
- **Do not double-encode `/paging` cursors:** `paging.nextPage` comes already percent-encoded; decode once (`unquote` / `decodeURIComponent`) before passing to `params` or `URLSearchParams`.
- **Commercial apps:** Player photos, team crests, and editorial news images are not licensed for commercial applications; factual sports data is covered under [Commercial use of the data](../../README.md#commercial-use-of-the-data).
