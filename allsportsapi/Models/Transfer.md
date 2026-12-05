# Transfer

A **Transfer** records the movement of a [Player](Player.md) (or manager) between [Team](Team.md)s, including the fee, direction (`transferFrom` / `transferTo`), date, and transfer `type`:

| `type` | Meaning |
|--------|---------|
| `1` | Loan — the player moves temporarily to another team. |
| `2` | End of loan — the player returns to their parent team. |
| `3` | Permanent transfer — the player moves outright (fee or free). |

For draft-based sports, `round` and `pick` describe the selection slot.

**Where you'll see it:**
- `GET /api/transfer?page=1&sort=-transferFee` returns `{ "transfers": [ ... ] }` (paginated across football).
- `GET /api/team/{id}/transfers` returns `{ "transfersIn": [ ... ], "transfersOut": [ ... ] }` for one club.
- `GET /api/player/{id}/transfer-history` returns `{ "transferHistory": [ ... ] }` for one player.

**Related models:** [Player](Player.md) · [Team](Team.md).

### Example (trimmed)

```json
{
  "id": 3665958,
  "type": 3,
  "fromTeamName": "Aston Villa",
  "toTeamName": "Arsenal",
  "transferFee": 59600000,
  "transferFeeDescription": "59.6M €",
  "transferFeeRaw": { "value": 59600000, "currency": "EUR" },
  "transferDateTimestamp": 1787270400,
  "player": { "id": 827679, "name": "Ezri Konsa", "position": "D" },
  "transferFrom": { "id": 40, "name": "Aston Villa" },
  "transferTo": { "id": 42, "name": "Arsenal" }
}
```

## Properties

- **fromTeamName** (`string`):
    - Name of the team the player or manager is leaving.

- **id** (`number`):
    - Unique identifier for the transfer.

- **isManager** (`boolean`):
    - `true` when the move involves a manager rather than a player.

- **pick** (`number`):
    - Draft pick number in draft-based sports.

- **player** (`Player`):
    - The [Player](Player.md) involved in the transfer.

- **round** (`number`):
    - Draft round number in draft-based sports.

- **toTeamName** (`string`):
    - Name of the destination team.

- **transferDateTimestamp** (`number`):
    - Effective date of the transfer as a Unix timestamp in seconds.

- **transferFee** (`number`):
    - Numeric fee in the base currency unit (e.g. `59600000`). Absent or `0` for free transfers and undisclosed fees.

- **transferFeeDescription** (`string`):
    - Formatted fee string (`"59.6M €"`, `"Free"`, or `"-"` when undisclosed/loan).

- **transferFeeRaw** (`object`):
    - Monetary amount object `{ "value": number, "currency": string }` (e.g. `{ "value": 59600000, "currency": "EUR" }`).

- **transferFrom** (`Team`):
    - Origin [Team](Team.md) object.

- **transferTo** (`Team`):
    - Destination [Team](Team.md) object.

- **type** (`number`):
    - Transfer kind: `1` (loan), `2` (end of loan), `3` (permanent).
