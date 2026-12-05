# EventStatisticsItem

An **EventStatisticsItem** is a single statistic row comparing both teams — e.g. `"Ball possession"` (`"42%"` / `"58%"`) or `"Long balls"` (`"25/66 (38%)"` / `"20/53 (38%)"`). It carries pre-formatted display strings (`home`, `away`), raw numeric values (`homeValue`, `awayValue`), optional denominators (`homeTotal`, `awayTotal`), and rendering/comparison metadata.

**Where you'll see it:** inside an [EventStatisticsGroup](EventStatisticsGroup.md)'s `statisticsItems`.

**Related models:** [EventStatistics](EventStatistics.md) · [EventStatisticsPeriod](EventStatisticsPeriod.md).

### Examples (trimmed)

Standard metric (`renderType: 1`) and ratio metric (`renderType: 3`):

```json
{
  "name": "Expected goals",
  "home": "1.41",
  "away": "2.90",
  "compareCode": 2,
  "statisticsType": "positive",
  "valueType": "event",
  "homeValue": 1.41,
  "awayValue": 2.9,
  "renderType": 1,
  "key": "expectedGoals"
}
```

```json
{
  "name": "Long balls",
  "home": "25/66 (38%)",
  "away": "20/53 (38%)",
  "compareCode": 1,
  "statisticsType": "positive",
  "valueType": "team",
  "homeValue": 25,
  "awayValue": 20,
  "homeTotal": 66,
  "awayTotal": 53,
  "renderType": 3,
  "key": "accurateLongBalls"
}
```

## Properties

- **addBottomPadding** (`boolean`):
    - UI spacing hint indicating extra bottom padding below this row.

- **avgRatingVersion** (`number`):
    - Rating formula version when present on rating-related stats.

- **away** (`string`):
    - Pre-formatted display string for the away team (e.g. `"58%"`, `"2.90"`, `"20/53 (38%)"`).

- **awayTotal** (`number`):
    - Denominator / total attempts for the away team when `valueType` is `"team"` (`renderType` `3` or `4`).

- **awayValue** (`number`):
    - Raw numeric value for the away team.

- **compareCode** (`number`):
    - Numeric comparison of `homeValue` vs `awayValue`: `1` (`homeValue > awayValue`), `2` (`awayValue > homeValue`), `3` (`homeValue == awayValue`). Note that `compareCode` compares raw numbers even when `statisticsType` is `"negative"` (e.g. `Fouls`: `8` vs `11` has `compareCode: 2`), so combine it with `statisticsType` to determine which side performed better.

- **hideDivider** (`boolean`):
    - UI hint indicating the divider line below this row should be hidden.

- **home** (`string`):
    - Pre-formatted display string for the home team.

- **homeTotal** (`number`):
    - Denominator / total attempts for the home team when `valueType` is `"team"` (`renderType` `3` or `4`).

- **homeValue** (`number`):
    - Raw numeric value for the home team.

- **isExpectedGoals** (`boolean`):
    - `true` when the item represents Expected Goals (`xG`).

- **isGoalsPrevented** (`boolean`):
    - `true` when the item represents Goals Prevented.

- **key** (`string`):
    - Stable camelCase identifier for the statistic (e.g. `"ballPossession"`, `"expectedGoals"`, `"accurateLongBalls"`).

- **name** (`string`):
    - Human-readable statistic label (e.g. `"Ball possession"`, `"Shots on target"`).

- **otherPlayerSelected** (`boolean`):
    - UI flag used when comparing a secondary selection.

- **renderType** (`number`):
    - Display format code:
      - `1`: plain number or distance (e.g. `"1.41"`, `"122.5 km"`).
      - `2`: two-way percentage share summing to 100% (e.g. `"42%"` / `"58%"`).
      - `3`: `completed/total (pct%)` ratio with `homeTotal` and `awayTotal` (e.g. `"25/66 (38%)"`).
      - `4`: standalone percentage backed by `homeTotal` and `awayTotal` (e.g. `"60%"` / `"57%"`).

- **shouldReverseTeams** (`boolean`):
    - Indicates whether home/away orientation should be inverted on display.

- **shouldRoundToInt** (`boolean`):
    - UI hint indicating numeric values should be rounded to whole integers.

- **statisticsType** (`string`):
    - Whether higher values are better (`"positive"`) or lower values are better (`"negative"`, e.g. fouls, yellow cards, offsides, errors).

- **valueType** (`string`):
    - `"event"` for single-value metrics or `"team"` for ratio metrics carrying `homeTotal` / `awayTotal`.
