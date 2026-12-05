# Incidents

An **Incident** is a single entry on a match timeline — a goal, card, substitution,
period boundary, penalty-shootout kick, VAR decision, injury-time announcement, and so
on. `GET /api/match/{id}/incidents` returns `{ "incidents": [ ... ] }` ordered
reverse-chronologically (most recent first).

The kind of incident is read from `incidentType` (and refined by `incidentClass` /
`text`). The most common football values:

| `incidentType` | Typical `incidentClass` / `text` values |
|----------------|-----------------------------------------|
| `goal` | `regular`, `penalty`, `ownGoal` |
| `card` | `yellow`, `red`, `yellowRed` |
| `substitution` | `regular`, `injury` (also boolean `injury`) |
| `penaltyShootout` | `scored`, `missed` |
| `varDecision` | `penaltyNotAwarded`, `goalAwarded`, `cardUpgrade` (+ `confirmed`) |
| `inGamePenalty` | `missed` |
| `period` | `text`: `HT`, `FT`, `ET`, `PEN`, or set/quarter labels |
| `injuryTime` | `length` (announced added minutes) |

See the [FAQ](../FAQ.md#how-do-i-interpret-incidents-and-status) for the full incident and match-status reference.

**Related models:** [Event](Event.md) · [Player](Player.md).

### Examples (trimmed)

Goal, card, substitution, and period boundary rows from a football match:

```json
{
  "incidents": [
    {
      "text": "FT",
      "homeScore": 1,
      "awayScore": 1,
      "isLive": false,
      "time": 90,
      "addedTime": 999,
      "timeSeconds": 5400,
      "periodTimeSeconds": 2700,
      "reversedPeriodTime": 1,
      "reversedPeriodTimeSeconds": 0,
      "incidentType": "period"
    },
    {
      "id": 126095302,
      "incidentType": "card",
      "incidentClass": "yellow",
      "time": 90,
      "addedTime": 1,
      "isHome": true,
      "player": { "id": 991604, "name": "Fabio Carvalho" },
      "playerName": "Fabio Carvalho",
      "reason": "Foul",
      "rescinded": false
    },
    {
      "id": 372273955,
      "incidentType": "goal",
      "incidentClass": "regular",
      "time": 88,
      "isHome": true,
      "homeScore": 1,
      "awayScore": 1,
      "player": { "id": 1002387, "name": "Dango Ouattara" },
      "assist1": { "id": 991604, "name": "Fabio Carvalho" }
    },
    {
      "id": 127491278,
      "incidentType": "substitution",
      "incidentClass": "regular",
      "injury": false,
      "time": 88,
      "isHome": true,
      "playerIn": { "id": 991604, "name": "Fabio Carvalho" },
      "playerOut": { "id": 1419130, "name": "Michael Kayode" }
    }
  ]
}
```

## Properties

- **addedTime** (`number`):
    - Minutes added to the regular period time (e.g. `1` for `90+1'`). Period boundary rows (`HT`, `FT`) set `addedTime: 999` so they sort after stoppage-time incidents in that period.

- **assist1** (`Player`):
    - Primary assisting [Player](Player.md) on a `goal` incident.

- **assist2** (`Player`):
    - Secondary assisting [Player](Player.md), when credited (e.g. ice hockey).

- **awayScore** (`number`):
    - Away team score at the time of the incident (on `goal` and `period` rows).

- **confirmed** (`boolean`):
    - Whether a `varDecision` incident was confirmed.

- **firstIncident** (`boolean`):
    - `true` when this is the first recorded incident of the match.

- **firstItem** (`boolean`):
    - `true` when this is the first item in the timeline sequence.

- **footballPassingNetworkAction** (`array of object`):
    - Pass/shot coordinate sequence leading up to a `goal` incident, when tracked.

- **from** (`string`):
    - Previous period/state label on transition rows.

- **homeScore** (`number`):
    - Home team score at the time of the incident (on `goal` and `period` rows).

- **id** (`number`):
    - Unique identifier for the incident.

- **incidentClass** (`string`):
    - Sub-classification of `incidentType` (e.g. `regular`, `penalty`, `ownGoal`, `yellow`, `red`, `yellowRed`, `injury`, `scored`, `missed`, `goalAwarded`, `penaltyNotAwarded`).

- **incidentType** (`string`):
    - Event category: `goal`, `card`, `substitution`, `period`, `injuryTime`, `varDecision`, `inGamePenalty`, `penaltyShootout`, or `ball` (cricket).

- **injury** (`boolean`):
    - `true` when a `substitution` was caused by an injury.

- **isHome** (`boolean`):
    - `true` if the incident belongs to the home side, `false` for the away side.

- **isLive** (`boolean`):
    - Whether the period or incident is currently live (on `period` rows).

- **lastItem** (`boolean`):
    - `true` when this is the last item in the timeline sequence.

- **length** (`number`):
    - Announced added time in minutes on `injuryTime` incidents.

- **periodTimeSeconds** (`number`):
    - Duration of the completed period in seconds (on `period` rows).

- **player** (`Player`):
    - Primary [Player](Player.md) involved in the incident (scorer, booked player, or penalty taker).

- **playerIn** (`Player`):
    - Incoming [Player](Player.md) on a `substitution` incident.

- **playerName** (`string`):
    - Display name of the player (present on `card` and some sport-specific incidents).

- **playerOut** (`Player`):
    - Outgoing [Player](Player.md) on a `substitution` incident.

- **reason** (`string`):
    - Explanation for a `card` (e.g. `"Foul"`, `"Argument"`) or `varDecision`.

- **rescinded** (`boolean`):
    - `true` if a `card` was later rescinded.

- **reversedPeriodTime** (`number`):
    - Minutes remaining or reversed within the period for descending display sorting.

- **reversedPeriodTimeSeconds** (`number`):
    - Seconds remaining or reversed within the period.

- **shouldReverseTeams** (`boolean`):
    - Indicates whether home/away orientation should be inverted on display.

- **showDivider** (`boolean`):
    - UI hint indicating a visual divider before or after this row.

- **sport** (`string`):
    - Sport slug associated with the incident when present.

- **text** (`string`):
    - Short marker label on `period` incidents (`"HT"`, `"FT"`, `"ET"`, `"PEN"`, `"1. set"`).

- **time** (`number`):
    - Match minute of the incident.

- **timeSeconds** (`number`):
    - Elapsed match time in seconds.
