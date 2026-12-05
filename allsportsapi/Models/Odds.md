# Odds

**Odds** returns pre-match and live betting markets for an [Event](Event.md) from a sportsbook provider (`providerId=1` is the default board).

**Where you'll see it:** `GET /api/match/{id}/odds/{providerId}/all`, `GET /api/match/{id}/odds`, and `GET /api/match/{id}/odds/{providerId}/featured` (or `.../event/{id}/...` for event sports, `.../stage/{id}/odds/provider/{providerId}/all` for cycling/motorsport). Returns `204` when no board is published.

**Related models:** [Event](Event.md) · [Workflows](../Workflows.md#odds).

### Examples (trimmed)

Full board (`/all`):

```json
{
  "eventId": 16363679,
  "markets": [
    {
      "id": 204331183,
      "marketId": 1,
      "marketName": "Full time",
      "marketGroup": "1X2",
      "marketPeriod": "Full-time",
      "isLive": false,
      "suspended": false,
      "structureType": 1,
      "choices": [
        {
          "name": "1",
          "fractionalValue": "12/5",
          "initialFractionalValue": "10/3",
          "change": -1,
          "winning": false,
          "sourceId": 420815347
        }
      ]
    },
    {
      "id": 204450112,
      "marketId": 9,
      "marketName": "Match goals",
      "marketGroup": "Match goals",
      "marketPeriod": "Full-time",
      "choiceGroup": "0.5",
      "isLive": false,
      "suspended": false,
      "structureType": 2,
      "choices": [
        {
          "name": "Over",
          "fractionalValue": "1/25",
          "initialFractionalValue": "1/20",
          "change": -1,
          "winning": true,
          "sourceId": 421777828
        }
      ]
    }
  ]
}
```

Featured board (`/featured`):

```json
{
  "featured": { "default": { "marketName": "Full time", "choices": [] } },
  "hasMoreOdds": true
}
```

## Top-level properties

- **eventId** (`number`):
    - Numeric [Event](Event.md) `id` (on `/all`).

- **featured** (`object`):
    - Featured market map (on `/featured`).

- **hasMoreOdds** (`boolean`):
    - Whether additional markets exist on `/all` (on `/featured`).

- **liveStreamUrl** (`string`):
    - Provider stream link when present.

- **markets** (`array of Market`):
    - List of available betting markets (on `/all`).

## Market properties

- **choiceGroup** (`string`):
    - Line/threshold for totals and handicaps when `structureType` is `2` (e.g. `"0.5"`, `"2.5"`, `"-1.5"`).

- **choices** (`array of Choice`):
    - Selections in this market.

- **fid** (`number`):
    - Provider feed market identifier.

- **id** (`number`):
    - Market instance identifier.

- **isLive** (`boolean`):
    - `true` for in-play markets, `false` for pre-match.

- **marketGroup** (`string`):
    - Category label (e.g. `"1X2"`, `"Double chance"`, `"Match goals"`, `"Asian handicap"`).

- **marketId** (`number`):
    - Numeric market type identifier.

- **marketName** (`string`):
    - Display title (e.g. `"Full time"`, `"Both teams to score"`).

- **marketPeriod** (`string`):
    - Scope of the market (e.g. `"Full-time"`, `"1st half"`).

- **sourceId** (`number`):
    - Upstream provider identifier.

- **structureType** (`number`):
    - Layout indicator: `1` for flat selection markets (`1X2`, `Double chance`), `2` for line-grouped markets (`Over/Under`, handicaps) carrying `choiceGroup`.

- **suspended** (`boolean`):
    - `true` when betting is currently suspended on this market. Skip or disable suspended markets in your UI.

## Choice properties

Convert `fractionalValue` (`"num/den"`) to decimal odds with `1 + num / den` (e.g. `"12/5"` -> `3.40`, implied probability `den / (num + den)` -> `29.4%`).

- **change** (`number`):
    - Price movement from `initialFractionalValue` to `fractionalValue`: `-1` price shortened (odds dropped), `0` unchanged, `1` price drifted (odds rose).

- **fractionalValue** (`string`):
    - Current price in fractional format (e.g. `"12/5"`).

- **initialFractionalValue** (`string`):
    - Opening price in fractional format.

- **name** (`string`):
    - Selection label (e.g. `"1"`, `"X"`, `"2"`, `"Over"`, `"Under"`).

- **slipContent** (`string`):
    - Deep-link slip suffix from the provider.

- **sourceId** (`number`):
    - Provider selection identifier.

- **winning** (`boolean`):
    - Present after settlement: `true` if the selection won, `false` if it lost.
