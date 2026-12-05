# EventStatistics

**EventStatistics** is the top-level payload returned by `GET /api/match/{id}/statistics` (or `GET /api/{sport}/match/{id}/statistics`). It holds one entry per period, and each period is broken into named groups of individual stat rows.

```text
EventStatistics
└── statistics: [ EventStatisticsPeriod ]          e.g. "ALL", "1ST", "2ND"
    └── groups: [ EventStatisticsGroup ]           e.g. "Match overview", "Shots", "Passes"
        └── statisticsItems: [ EventStatisticsItem ]  one row with home/away values
```

To render a stats table: iterate `statistics` (pick `"ALL"` for full-match totals or `"1ST"`/`"2ND"` by period), then `groups`, then each group's `statisticsItems`.

**Related models:** [EventStatisticsPeriod](EventStatisticsPeriod.md) · [EventStatisticsGroup](EventStatisticsGroup.md) · [EventStatisticsItem](EventStatisticsItem.md) · [Event](Event.md).

### Example (trimmed)

```json
{
  "statistics": [
    {
      "period": "ALL",
      "groups": [
        {
          "groupName": "Match overview",
          "statisticsItems": [
            {
              "name": "Ball possession",
              "home": "42%",
              "away": "58%",
              "compareCode": 2,
              "statisticsType": "positive",
              "valueType": "event",
              "homeValue": 42,
              "awayValue": 58,
              "renderType": 2,
              "key": "ballPossession"
            }
          ]
        }
      ]
    }
  ]
}
```

## Properties

- **statistics** (`array of EventStatisticsPeriod`):
    - List of [EventStatisticsPeriod](EventStatisticsPeriod.md) objects, one for `"ALL"` and one per played period.
