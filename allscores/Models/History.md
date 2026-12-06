# History

Past season champions and summary statistics returned under `table` by `GET /api/allscores/competition-history`.

Resolve each row's `entityId` against top-level `competitors[]` to get the winning club name. Match `values[].columnNum` against `columns[].num`.

## Properties (`table`)

| Field | Type | Description |
|-------|------|-------------|
| `title` | `string` | Table heading. |
| `isChampionByKnockout` | `boolean` | Whether champions are decided by knockout tie rather than points. |
| `showColumnIcons` | `boolean` | Whether column icons are enabled. |
| `rowEntityType` | `number` | Entity type represented by `entityId` (`4` = Competitor). |
| `columns` | `array<object>` | Column definitions keyed by `num` (`name`, `num`). |
| `rows` | `array<object>` | One row per past season (`title` e.g. `"2025/2026"`, `seasonNum`, `entityId`, `hasTable`, `hasGroup`, `values[]` `{ columnNum, value }`). |

### Verified JSON example (`/competition-history?competitions=7`)

```json
{
  "table": {
    "isChampionByKnockout": false,
    "rowEntityType": 4,
    "rows": [
      {
        "seasonNum": 131,
        "entityId": 104,
        "title": "2025/2026",
        "hasTable": true,
        "values": [
          { "columnNum": 1, "value": "26" },
          { "columnNum": 2, "value": "7" },
          { "columnNum": 3, "value": "5" },
          { "columnNum": 4, "value": "85" }
        ]
      }
    ]
  }
}
```
