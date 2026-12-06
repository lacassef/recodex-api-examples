# Visualizers

Zero-dependency, browser-ready sports visualizers built on **LivescoresAPI**. Each HTML file bundles **real captured sample data** so it opens and renders immediately from disk, and includes a live loader supporting both direct local testing (`livescoresapi.p.rapidapi.com` + `X-RapidAPI-Key`) and your server-side proxy (`http://localhost:3000` with no key).

| File | What it does |
|------|--------------|
| [`match_center.html`](match_center.html) | **Match Center** (`GET /api/livescores/matches/{eventId}/tv/long`, `/stats`, `/h2h`, `/commentary`, `/stage`) with scoreboard, key events timeline, stats groups, H2H history, and commentary. |
| [`lineups_and_momentum.html`](lineups_and_momentum.html) | **Lineups & Momentum** (`GET /api/livescores/matches/{eventId}/lineups`, `/momentum` -> `/momentum/stats?providerId=...`) with a 2D pitch from `formation.lines[].rows[]`, diverging minute-by-minute momentum wave, and substitute benches. |
| [`standings_and_rankings.html`](standings_and_rankings.html) | **Standings & Rankings** (`GET /api/livescores/tournaments/resolve` -> `/overview/{stageId}` + `/top-scorers/{stageId}`, and `/rankings/resolve` -> `/rankings/{rankingId}`) with zone color bands, form pills, top scorers, and ATP rankings. |

---

## Try with live data

1. Open any `.html` file in a browser — it renders the bundled Premier League (`eventId=YwsJMXZR`, `football/england/premier-league`) or ATP Singles (`tennis/rankings/atp`) sample immediately.
2. Start a local proxy ([`server_proxy_flask.py`](../Examples/server_proxy_flask.py) or [`server_proxy_express.js`](../Examples/server_proxy_express.js)) on `http://localhost:3000`, set **Host / Proxy URL** to `http://localhost:3000`, leave **RapidAPI Key** empty, and enter any `eventId` or tournament/ranking `path`.
3. For quick local testing without a proxy, keep **Host / Proxy URL** as `livescoresapi.p.rapidapi.com` and paste your RapidAPI key. On any error, the visualizer falls back to the bundled sample and reports the error in the status bar.

---

## Data notes

- **Lineup grid vs pitch:** `lineup.formation.lines[].rows[]` provides exact tactical rows from goalkeeper (`Line 1` `sortKey: 0`) to forwards, allowing clean 2D formation layout for both sides without hardcoding coordinates.
- **Standings route & fields:** `standings_and_rankings.html` calls `/tournaments/{tournamentId}/overview/{stageId}?tab=1` and maps `TR`, `cricket_wins_with_abandoned` (MP), `cricket_net_run_rate` (GF:GA), `goals_for_against_diff` (GD), `tourn_played` (PTS), and `legend_color` zone triples.
- **Commercial apps:** These visualizers render typographic team/player badges rather than `/images/*` crests or photos, aligned with [Commercial use of the data](../../README.md#commercial-use-of-the-data).
