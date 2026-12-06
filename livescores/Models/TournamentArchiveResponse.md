# TournamentArchiveResponse

Past season archive and winners returned by `GET /api/livescores/tournaments/archive` (returns `204 No Content` with an empty body when an archive table is not published for that competition).

Accepts the same `path` (or `sport`, `country`, and `slug`) parameters as [TournamentResolveResponse](TournamentResolveResponse.md).

## Properties

| Field | Type | Description |
|-------|------|-------------|
| `path` | `string` | Tournament path (`"football/england/premier-league"`). |
| `tournamentId` | `string` | Resolved tournament ID, when present. |
| `stageId` | `string` | Resolved stage ID, when present. |
| `seasons` | `array<object>` | Past seasons (`season`, `seasonUrl`, `winner: { name, url, id, logo }`). |

### Example shape (`200 OK`)

```json
{
  "path": "football/england/premier-league",
  "tournamentId": "SY30SsKF",
  "stageId": "CfoA8Dmm",
  "seasons": [
    {
      "season": "2025/2026",
      "seasonUrl": "football/england/premier-league-2025-2026",
      "winner": { "name": "Arsenal", "url": "team/arsenal/hA1Zm19f", "id": "hA1Zm19f", "logo": "logo.png" }
    }
  ]
}
```
