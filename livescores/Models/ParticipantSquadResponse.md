# ParticipantSquadResponse

Team roster grouped by position sections returned by `GET /api/livescores/participants/{participantId}/squad`. Supply `path=team/{slug}/{participantId}` (where the trailing ID matches `participantId`) or pass `slug` alone.

## Properties

| Field | Type | Description |
|-------|------|-------------|
| `participantId` | `string` | Club or side ID (`"hA1Zm19f"`). |
| `slug` | `string` | Team URL slug (`"arsenal"`). |
| `path` | `string` | Normalized path (`"team/arsenal/hA1Zm19f"`). |
| `sections` | `array<object>` | Position groups (`"Goalkeepers"`, `"Defenders"`, `"Midfielders"`, `"Forwards"`, `"Coach"`). |
| `sections[].rows[]` | `array<object>` | Players (`cells` map + `player` identity object). |
| `rows[].cells` | `object` | Verified football cell keys: `jersey`, `player`, `age`, `matchesPlayed`, `minutesPlayed`, `goal`, `assist`, `yellowCard`, `redCard` (all strings). |
| `rows[].player` | `object` | `{ id, name, url, country, flagId, absence? }`. |

### Verified JSON example (`/participants/hA1Zm19f/squad?path=team/arsenal/hA1Zm19f`)

```json
{
  "participantId": "hA1Zm19f",
  "slug": "arsenal",
  "path": "team/arsenal/hA1Zm19f",
  "sections": [
    {
      "name": "Goalkeepers",
      "rows": [
        {
          "cells": {
            "jersey": "13",
            "player": "Arrizabalaga Kepa",
            "age": "32",
            "matchesPlayed": "3",
            "minutesPlayed": "200",
            "goal": "0",
            "assist": "0",
            "yellowCard": "0",
            "redCard": "0"
          },
          "player": {
            "name": "Arrizabalaga Kepa",
            "id": "Yq2dyUwN",
            "url": "/player/arrizabalaga-kepa/Yq2dyUwN/",
            "country": "Spain",
            "flagId": "176"
          }
        }
      ]
    }
  ]
}
```
