# Transfer

Player move, loan, or contract extension record returned under `transfers[]` by `GET /api/allscores/transfers`, paired with lookup arrays `sports`, `countries`, `competitions`, `competitors`, and `athletes`.

Use `transfers[-1].id` as `lastTransferId` when paging older moves. Notice that `ImageVersion` on each transfer item uses a capital `I`.

## Properties (`transfers[]` item)

| Field | Type | Description |
|-------|------|-------------|
| `id` | `number` | Transfer record ID (`lastTransferId` cursor). |
| `athleteId` | `number` | Athlete ID matching top-level `athletes[]`. |
| `origin` / `target` | `number` | Origin and destination club IDs matching `competitors[]`. Identical IDs indicate a contract extension. |
| `type` | `number` | Transfer type code (`8` contract extension, etc.). |
| `time` | `string` | Timestamp string (`"2026-11-26T19:09:38.747"`). |
| `price` | `string` | Fee or description string (`"Contract Extension"`, `"€45M"`, `"Free"`). |
| `statusId` / `statusName` | `number` / `string` | Deal state (`2` `"Confirmed"`). |
| `positionId` | `number` | Position code (`1`–`4`). |
| `isArrival` / `isDeparture` | `boolean` | Directional flags relative to the queried entity. |
| `contractUntil` | `string` | ISO-8601 contract expiry date when known. |
| `ImageVersion` | `number` | Athlete photo version (uppercase `I`). |

### Verified JSON example (`/transfers?competitions=7&onlyConfirmed=true`)

```json
{
  "id": 378226,
  "type": 8,
  "origin": 36,
  "target": 36,
  "time": "2026-11-26T19:09:38.747",
  "price": "Contract Extension",
  "athleteId": 45890,
  "statusId": 2,
  "statusName": "Confirmed",
  "positionId": 4,
  "ImageVersion": 78,
  "isArrival": false,
  "isDeparture": true,
  "contractUntil": "2029-06-30T09:00:00+00:00"
}
```
