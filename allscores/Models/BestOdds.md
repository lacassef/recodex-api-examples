# BestOdds & Game Bet Lines

Betting markets, pre-formatted odds (`decimal`, `fractional`, `american`), opening line movements (`originalRate` vs `rate`), and bookmaker metadata returned by `/best-odds` and `/game-bet-line` (and in `mainOdds` on scores routes with `showOdds=true`).

Note: `/bets-teaser` and `/bets-raffle-bookmaker` can return `200` with `bookmakers: []` when no sponsored lines exist for the match or country.

## Top-level envelope

| Field | Type | Description |
|-------|------|-------------|
| `lines` | `array<object>` | Market lines grouped by `lineTypeId` and `bookmakerId`. |
| `lineTypes` | `array<object>` | Distinct market types referenced by `lines[]` (on `/best-odds`). |
| `bookmakers` | `array<object>` | Bookmakers referenced by `lines[]`: `id`, `name`, `nameForURL`, `link`, `actionButton: { link, label }`, `color`, `imageVersion`. |
| `games` | `array<Game>` | Games referenced by `lines[].gameId`. |
| `lastUpdateId` / `requestedUpdateId` / `ttl` | `number` | Polling cursor and cache lifetime. |

## Line & Option properties (`lines[]`)

| Field | Type | Description |
|-------|------|-------------|
| `lineId` | `number` | Unique market line ID. |
| `gameId` | `number` | Game ID. |
| `bookmakerId` | `number` | Bookmaker ID matching `bookmakers[].id`. |
| `lineTypeId` / `lineType` | `number` / `object` | Market definition `{ id, name, shortName, title, internalOptionType }` (e.g. `1` `"Full Time Result"` / `"1X2"`). |
| `options` | `array<object>` | Selectable outcomes: `num`, `name` (`"1"`, `"X"`, `"2"`), `rate`, `oldRate`, `originalRate`, `trend` (`1` shortening / down, `2` flat, `3` drifting / up). |
| `options[].rate` | `object` | `{ decimal, fractional, american }` — pre-formatted in all three standard odds notations. |

### Verified JSON example (`/game-bet-line?games=4741962`)

```json
{
  "lineId": 2495769830,
  "gameId": 4741962,
  "bookmakerId": 14,
  "lineTypeId": 1,
  "lineType": { "id": 1, "name": "Full Time Result", "shortName": "1X2" },
  "options": [
    {
      "num": 1,
      "name": "1",
      "rate": { "decimal": 4.33, "fractional": "7/2", "american": "+333" },
      "oldRate": { "decimal": 4.1, "fractional": "25/8", "american": "+310" },
      "originalRate": { "decimal": 4.1, "fractional": "25/8", "american": "+310" },
      "trend": 3
    }
  ]
}
```
