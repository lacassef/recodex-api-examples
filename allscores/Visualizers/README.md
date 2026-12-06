# Visualizers

Zero-dependency, browser-ready sports visualizers built on **AllScores**. Each HTML file bundles **real captured sample data** so it opens and renders immediately from disk, and includes a live loader supporting both direct local testing (`allscores.p.rapidapi.com` + `X-RapidAPI-Key`) and your server-side proxy (`http://localhost:3000` with no key).

| File | What it does |
|------|--------------|
| [`match_center.html`](match_center.html) | **Match Center** (`GET /api/allscores/game-details`, `/game-stats`, `/h2h`, `/playbyplay-comments`) with scoreboard, timeline events, Match/1st-Half/2nd-Half team stats, H2H history, and commentary. |
| [`lineups_and_shotmap.html`](lineups_and_shotmap.html) | **Lineups & Shotmap** (`GET /api/allscores/game-lineups` + `/game-details`) with a 2D pitch plotted from `yardFormation`, xG shotmap & goal-mouth projection from `chartEvents.events[]`, and substitute bench. |
| [`standings_and_bracket.html`](standings_and_bracket.html) | **Standings & Bracket** (`GET /api/allscores/competition-details`, `/competition-standings`, `/competition-brackets`) with qualification zone color bands, recent form badges, and knockout bracket rounds. |

---

## Try with live data

1. Open any `.html` file in a browser — it renders the bundled Premier League (`gameId=4741968`, `competition=7`) or Liga 1 (`competition=583`) sample immediately.
2. Start a local proxy ([`server_proxy_flask.py`](../Examples/server_proxy_flask.py) or [`server_proxy_express.js`](../Examples/server_proxy_express.js)) on `http://localhost:3000`, set **Host / Proxy URL** to `http://localhost:3000`, leave **RapidAPI Key** empty, and enter any `gameId` or `competition` ID.
3. For quick local testing without a proxy, keep **Host / Proxy URL** as `allscores.p.rapidapi.com` and paste your RapidAPI key. On any error, the visualizer falls back to the bundled sample and reports the error in the status bar.

---

## Data notes

- **Pre-match `-1.0` sentinel & `isWinner`:** Scheduled fixtures (`statusGroup === 2`) return `score: -1.0` and `gameTime: -1.0` (displayed as `—`). Winners on ended games (`statusGroup === 4`) come from `homeCompetitor.isWinner` / `awayCompetitor.isWinner`.
- **Lineup & shotmap IDs:** `events[].playerId` and `chartEvents.events[].playerId` resolve via `members[].id` (match roster ID), while `members[].athleteId` is the global player ID. Starters (`status === 1`) provide normalized `yardFormation` coordinates (`fieldLine`, `fieldSide` in `0–100`).
- **Commentary `fixtureid`:** `match_center.html` extracts `fixtureid` automatically from `game.playByPlay.feedURL` returned by `/game-details` before querying `/playbyplay-comments`.
- **Commercial apps:** These visualizers render typographic team badges rather than `/img/...` crests or player photos, aligned with [Commercial use of the data](../../README.md#commercial-use-of-the-data).
