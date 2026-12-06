# Bracket

Knockout tournament tree returned under `brackets[]` by `GET /api/allscores/competition-brackets`.

Non-knockout stages inside the same season (such as league phases or group tables) appear inside `brackets[].stages[]` without `groups[]`, whereas knockout rounds (`Semi Finals`, `Final`) populate `stages[].groups[]` with `participants[]` and `games[]`.

## Properties (`brackets[]` item)

| Field | Type | Description |
|-------|------|-------------|
| `num` / `name` | `number` / `string` | Season number and label (`"2026"`). |
| `title` / `knockoutTitle` | `string` | Bracket title (`"Liga 1 2026 Bracket"`). |
| `competitionId` | `number` | [Competition](Competition.md) ID (`583`). |
| `hasStandings` / `hasBrackets` | `boolean` | Capability flags. |
| `isCurrentSeason` | `boolean` | Active season indicator. |
| `stages` | `array<object>` | Ordered stages from earliest phase to Final (`num`, `name`, `hasStandings`, `isFinal`, `stageType`, `isCurrentStage`, and `groups[]`). |

## Group / Tie properties (`stages[].groups[]`)

| Field | Type | Description |
|-------|------|-------------|
| `num` / `name` | `number` / `string` | Tie or group slot (`"Group 1"`, `"Final"`). |
| `participants` | `array<object>` | Sides in this tie: `competitorId`, `name`, `shortName`, `symbolicName`, `isQualified`. |
| `games` | `array<object>` | Legs in this tie: `num`, `startTime`, `gameId`, `venue`, and full `game` object ([ScoresList](ScoresList.md)). |

### Verified JSON example (`/competition-brackets?competition=583`)

```json
{
  "num": 102,
  "name": "2026",
  "title": "Liga 1 2026 Bracket",
  "competitionId": 583,
  "stages": [
    {
      "num": 4,
      "name": "Semi Finals",
      "isFinal": false,
      "stageType": 3,
      "groups": [
        {
          "num": 1,
          "name": "Group 1",
          "participants": [
            { "num": 1, "competitorId": 7640, "name": "Sport Huancayo", "symbolicName": "HUA", "isQualified": false },
            { "num": 2, "competitorId": 7169, "name": "Universitario", "symbolicName": "UNI", "isQualified": true }
          ],
          "games": [
            { "num": 1, "gameId": 4898905, "startTime": "2026-11-29T20:00:00+00:00" }
          ]
        }
      ]
    }
  ]
}
```
