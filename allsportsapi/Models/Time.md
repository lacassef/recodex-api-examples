# Time

**Time** carries the live clock state on an [Event](Event.md). The API returns one of two shapes depending on the sport, or `{}` for untimed sports (such as tennis, cricket, and esports) and matches that have not started.

**Where you'll see it:** `time` on an [Event](Event.md).

**Related models:** [Event](Event.md) · [Status](Status.md). See [Examples/match_clock.py](../Examples/match_clock.py) for a runnable clock calculator.

### Examples

Continuous-clock sport (football, live 2nd half):

```json
{
  "injuryTime1": 1,
  "currentPeriodStartTimestamp": 1796450689,
  "lastPeriodEndTimestamp": 1796449763,
  "initial": 2700,
  "max": 5400,
  "extra": 540
}
```

Stop-clock sport (basketball, live 4th quarter):

```json
{
  "played": 2161,
  "periodLength": 600,
  "overtimeLength": 300,
  "totalPeriodCount": 4,
  "clockRunning": true,
  "playedLastUpdatedTimestamp": 1796453440,
  "clockRunningLastUpdatedTimestamp": 1796453500
}
```

## Continuous-clock properties (football, rugby, etc.)

In continuous-clock sports, `initial` and `max` are **cumulative match seconds** from kickoff (`0` and `2700` in 1st half; `2700` and `5400` in 2nd half):

```text
clockSeconds = time.initial + (nowSeconds - time.currentPeriodStartTimestamp)
addedSeconds = max(0, clockSeconds - time.max)
```

- **currentPeriodStartTimestamp** (`number`):
    - Unix timestamp in seconds when the current period started.

- **extra** (`number`):
    - Maximum extra/stoppage allowance allocated for the period, in seconds (e.g. `540`).

- **initial** (`number`):
    - Cumulative regular seconds already completed before the current period began (`0` for `period1`, `2700` for `period2`).

- **injuryTime1** – **injuryTime4** (`number`):
    - Announced stoppage time for each period, in minutes.

- **lastPeriodEndTimestamp** (`number`):
    - Unix timestamp in seconds when the previous period ended.

- **max** (`number`):
    - Cumulative regular-time ceiling at the end of the current period, in seconds (`2700` for `period1`, `5400` for `period2`).

## Stop-clock properties (basketball, American football, etc.)

- **clockRunning** (`boolean`):
    - Whether the game clock is currently ticking (`true`) or stopped (`false`).

- **clockRunningLastUpdatedTimestamp** (`number`):
    - Unix timestamp in seconds when `clockRunning` last changed.

- **overtimeLength** (`number`):
    - Duration of an overtime period, in seconds (e.g. `300` in basketball, `600` in NFL).

- **periodLength** (`number`):
    - Regulation duration of one period, in seconds (e.g. `600` FIBA, `720` NBA, `900` NFL).

- **played** (`number`):
    - Total cumulative game seconds elapsed so far. When `clockRunning` is `true`, estimate live `played` as `time.played + (nowSeconds - time.playedLastUpdatedTimestamp)`.

- **playedLastUpdatedTimestamp** (`number`):
    - Unix timestamp in seconds when `played` was last updated.

- **totalPeriodCount** (`number`):
    - Number of regulation periods (e.g. `4` quarters).
