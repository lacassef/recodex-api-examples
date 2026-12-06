# TournamentResolveResponse

Resolved tournament metadata returned by `GET /api/livescores/tournaments/resolve` from either `path=football/england/premier-league` or `sport`, `country`, and `slug` together.

Pass `tournamentId` and `stageId` to `/tournaments/{tournamentId}/overview/{stageId}?tab=1`, `/draw/{stageId}`, and `/top-scorers/{stageId}`, and pass `templateId` (with `sportId` and `categoryId`) to `/matches`, `/fixtures`, and `/results`.

## Properties

| Field | Type | Description |
|-------|------|-------------|
| `path` | `string` | Normalized path (`"football/england/premier-league"`). |
| `tournamentId` | `string` | Active season tournament ID (`"SY30SsKF"`). |
| `stageId` | `string` | Stage ID (`"CfoA8Dmm"`). |
| `templateId` | `string` | Competition template ID (`"dYlOSQOD"`). |
| `sportId` | `number` | Sport ID (`1`). |
| `selectedSeasonId` | `string` | Active season index (`"0"`). |
| `seasons` | `array<object>` | Historical seasons (`id`, `name`, `path` encoding previous `/standings/{tournamentId}/{stageId}/`). |

### Verified JSON example (`/tournaments/resolve?path=football/england/premier-league`)

```json
{
  "path": "football/england/premier-league",
  "tournamentId": "SY30SsKF",
  "stageId": "CfoA8Dmm",
  "templateId": "dYlOSQOD",
  "sportId": 1,
  "selectedSeasonId": "0",
  "seasons": [
    { "id": "0", "name": "2026/2027", "path": "/standings/SY30SsKF/CfoA8Dmm/" },
    { "id": "1", "name": "2025/2026", "path": "/standings/KKay4EE8/OEEq9Yvp/" }
  ]
}
```
