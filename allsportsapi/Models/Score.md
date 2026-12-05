# Score

**Score** holds the running or final score for one side (`homeScore` or `awayScore`) on an [Event](Event.md). The same object structure adapts across sports: cumulative goals/points, period-by-period breakdowns, tennis tiebreaks and live points, or nested cricket innings.

**Where you'll see it:** `homeScore` and `awayScore` on every [Event](Event.md) (in live boards, schedules, match details, and H2H lists), or `{}` when a match has not started or ended in a walkover.

**Related models:** [Event](Event.md) · [Status](Status.md) · [Inning](Inning.md).

### Examples (trimmed)

Football:

```json
{
  "current": 1,
  "display": 1,
  "period1": 0,
  "period2": 1,
  "normaltime": 1
}
```

Tennis (with tiebreaks):

```json
{
  "current": 2,
  "display": 2,
  "period1": 2,
  "period2": 6,
  "period3": 7,
  "period3TieBreak": 7,
  "normaltime": 2
}
```

Cricket:

```json
{
  "current": 460,
  "display": 460,
  "innings": {
    "inning1": { "score": 405, "wickets": 10, "overs": 96.4, "runRate": 4.19 },
    "inning2": { "score": 55, "wickets": 3, "overs": 12, "runRate": 4.58 }
  }
}
```

## Properties

- **current** (`number`):
    - Total score used for match comparison (goals, points, sets won, or total runs in cricket).

- **display** (`number`):
    - Headline score to render in scoreboards. Equals `current` in most sports, or sets/frames won when period fields hold games or points.

- **extra1** (`number`):
    - Score in the first extra-time period.

- **extra2** (`number`):
    - Score in the second extra-time period.

- **innings** (`object`):
    - Cricket only. Map keyed by `inning1`, `inning2`, etc., where each value contains `score` (`number`), `wickets` (`number`), `overs` (`number`), and `runRate` (`number`).

- **normaltime** (`number`):
    - Score at the end of regulation time, excluding extra time and penalties.

- **overtime** (`number`):
    - Score in overtime (for sports such as basketball or ice hockey).

- **penalties** (`number`):
    - Score in a penalty shootout.

- **period1** – **period7** (`number`):
    - Score in each period (halves, quarters, sets, or innings). In set sports, these hold games won in that set while `current`/`display` hold sets won.

- **period1TieBreak** – **period5TieBreak** (`number`):
    - Tiebreak points scored in the corresponding set (tennis and similar set sports).

- **point** (`string`):
    - Current game point in live tennis or padel (e.g. `"0"`, `"15"`, `"30"`, `"40"`, `"A"`).
