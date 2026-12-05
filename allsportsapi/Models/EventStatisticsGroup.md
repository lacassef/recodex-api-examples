# EventStatisticsGroup

An **EventStatisticsGroup** is a named section of related stat rows within an [EventStatisticsPeriod](EventStatisticsPeriod.md) — for example `"Match overview"`, `"Shots"`, `"Attack"`, `"Passes"`, `"Duels"`, or `"Goalkeeping"`.

**Related models:** [EventStatistics](EventStatistics.md) · [EventStatisticsPeriod](EventStatisticsPeriod.md) · [EventStatisticsItem](EventStatisticsItem.md).

### Example (trimmed)

```json
{
  "groupName": "Passes",
  "statisticsItems": [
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
  ]
}
```

## Properties

- **groupName** (`string`):
    - Section heading for this group of metrics (e.g. `"Match overview"`, `"Shots"`, `"Passes"`).

- **statisticsItems** (`array of EventStatisticsItem`):
    - Ordered list of [EventStatisticsItem](EventStatisticsItem.md) rows in this group.
