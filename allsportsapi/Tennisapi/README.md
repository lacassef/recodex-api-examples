# Tennis Examples

Examples for the [Tennis API (tennisapi1)](https://rapidapi.com/fluis.lacasse/api/tennisapi1/).

| File | What it does |
|------|--------------|
| [`tennis-new-cuptrees.html`](tennis-new-cuptrees.html) | Zero-dependency horizontal **tournament draw / bracket** ("cup tree") supporting both `rounds[].blocks[]` and `views` binary-tree payloads, starting-round filtering, and a live API/proxy loader. |

---

## Cup trees (tournament draw / bracket)

A **cup tree** is the knockout structure of a tournament — the bracket that pairs
competitors round by round until a winner. The API returns it as a nested tree you can
walk or render directly.

### Endpoints

| Data | Endpoint |
|------|----------|
| Tournament draw / bracket (current seasons, `rounds[].blocks[]`) | `GET /api/tennis/tournament/{uniqueTournamentId}/season/{seasonId}/cup-trees/old` |
| Binary-tree draw format (`views`) | `GET /api/tennis/tournament/{uniqueTournamentId}/season/{seasonId}/cup-trees` |
| Team-sport draws (football, basketball, etc.) | `GET /api/tournament/{uniqueTournamentId}/season/{seasonId}/cuptrees` (prefix `{sport}` when not football) |

Host: `tennisapi1.p.rapidapi.com` (or `allsportsapi2.p.rapidapi.com` with the bundle path).

### Response shapes

The API returns `{ "cupTrees": [ ... ] }` in one of two formats:

1. **Rounds & blocks (`rounds[].blocks[]`, returned by `/cup-trees/old` and `/cuptrees`):** each `cupTree` contains ordered `rounds[]` (`description`, `blocks[]`), and each block contains `participants[]` (`team`, `teamSeed`, `winner`, `order`), `homeTeamScore`, `awayTeamScore`, `events[]`, `finished`, and `eventInProgress`.
2. **Views binary tree (`views[][]`, returned by `/cup-trees` where published):** each view holds match groups structured as binary trees (`left` / `right` children, `leftParticipant`, `rightParticipant`, `eventIds`, `status`, `round`).

Use `events` / `eventIds` to fetch the underlying [Event](../Models/Event.md) for any match (scores, players, status).

---

## How the demo works

`tennis-new-cuptrees.html` has zero external dependencies and includes bundled samples for both formats (`2026 Wimbledon` QF–Final and a legacy `views` qualifying group):

1. `normalizeCupTrees(body)` converts either `rounds[].blocks[]` or `views[][]` into left-to-right columns.
2. Selectors let you switch **Draw / Format** and **Starting round** (handy for 128-player Grand Slams), and scroll through an accessible bracket + match table.
3. The live loader fetches `/cup-trees/old` (falling back to `/cup-trees` on `204` for tennis, or `/cuptrees` for other sports) and auto-resolves the latest season when **Season ID** is left blank.

---

## Notes & best practices

- **Keep your API key server‑side** — never embed it in client code (see the
  [root README](../README.md) and [FAQ](../FAQ.md)).
- A draw is stable once published but node `finished`/`eventInProgress` flags change as
  matches play out — refresh while a tournament is live, then cache when it ends.
- To show live scores in the bracket, resolve each node's `eventIds` against the match
  endpoints and merge the results in.
