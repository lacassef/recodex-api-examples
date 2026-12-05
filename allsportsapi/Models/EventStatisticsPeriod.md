# EventStatisticsPeriod

An **EventStatisticsPeriod** holds the statistics for one slice of a match — `"ALL"` for the full match plus uppercase period codes (`"1ST"`, `"2ND"`, and `"3RD"` / `"4TH"` in four-period sports). It is one element of [EventStatistics](EventStatistics.md)`.statistics`.

**Related models:** [EventStatistics](EventStatistics.md) · [EventStatisticsGroup](EventStatisticsGroup.md) · [EventStatisticsItem](EventStatisticsItem.md).

### Example (trimmed)

```json
{
  "period": "ALL",
  "groups": [
    {
      "groupName": "Shots",
      "statisticsItems": [
        { "name": "Total shots", "home": "17", "away": "18", "homeValue": 17, "awayValue": 18 }
      ]
    }
  ]
}
```

## Properties

- **groups** (`array of EventStatisticsGroup`):
    - Ordered list of [EventStatisticsGroup](EventStatisticsGroup.md) sections for this period.

- **period** (`string`):
    - Period code: `"ALL"`, `"1ST"`, `"2ND"`, `"3RD"`, or `"4TH"`.
