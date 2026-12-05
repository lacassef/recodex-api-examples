# Status

**Status** describes the lifecycle state of an [Event](Event.md) (or an esports game): a coarse machine-readable `type`, a numeric `code`, and a human-readable `description`.

**Where you'll see it:** `status` on every [Event](Event.md) and inside esports game rows.

**Related models:** [Event](Event.md) · [Time](Time.md) · [Score](Score.md). For match-clock logic, see the [FAQ](../FAQ.md#how-do-i-determine-the-match-time).

### Example

```json
{
  "code": 100,
  "description": "Ended",
  "type": "finished"
}
```

## Properties

- **code** (`number`):
    - Numeric status code identifying the exact period or terminal state (see table below).

- **description** (`string`):
    - Display label for the current state (e.g. `"1st half"`, `"3rd quarter"`, `"1st set"`, `"Ended"`, `"Walkover"`).

- **type** (`string`):
    - Coarse state category. Observed values: `notstarted`, `inprogress`, `finished`, `postponed`, `canceled`, `interrupted`, `suspended`, `delayed`, `willcontinue`, `preliminary`. Prefer `type` for branching logic and `description` for UI labels.

## Verified `code` values

| `code` | Typical `description` | Typical `type` | Context |
|-------:|-----------------------|----------------|---------|
| `0` | `Not started` | `notstarted` | All sports |
| `6` | `1st half` | `inprogress` | Football, rugby, handball, etc. |
| `7` | `2nd half` | `inprogress` | Football, rugby, handball, etc. |
| `8`–`12` | `1st set` – `5th set` | `inprogress` | Tennis, volleyball, table tennis, padel |
| `13`–`16` | `1st quarter` – `4th quarter` | `inprogress` | Basketball, American football |
| `20` | `Started` | `inprogress` | Esports |
| `21`–`24` | `1st Inning` – `4th Inning` | `inprogress` | Cricket |
| `30` | `Pause` | `inprogress` | Esports, stop-clock breaks |
| `31` | `Halftime` | `inprogress` | Halftime / intermission |
| `32` | `Awaiting extra time` | `inprogress` | Before extra time |
| `33` | `Extra-time halftime` | `inprogress` | Between extra-time halves |
| `34` | `Awaiting penalties` | `inprogress` | Before penalty shootout |
| `40` | `Overtime` | `inprogress` | Overtime period |
| `41` | `1st extra time` | `inprogress` | Football extra time, 1st half |
| `42` | `2nd extra time` | `inprogress` | Football extra time, 2nd half |
| `50` | `Penalties` | `inprogress` | Penalty shootout |
| `60` | `Postponed` | `postponed` | All sports |
| `70` | `Canceled` | `canceled` | All sports |
| `80` | `Interrupted` | `interrupted` | All sports |
| `90` | `Abandoned` / `Suspended` | `suspended` / `canceled` | Abandoned or suspended play |
| `91` | `Walkover` | `finished` | Tennis / individual sports |
| `92` | `Retired` | `finished` | Tennis / individual sports |
| `100` | `Ended` | `finished` | All sports |
| `110` | `After extra time` (`AET`) | `finished` | Finished after extra time |
| `120` | `After penalties` (`AP`) | `finished` | Finished after penalties |
