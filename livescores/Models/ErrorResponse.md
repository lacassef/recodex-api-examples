# ErrorResponse

Structured error envelope returned on HTTP `400`, `500`, `502`, `503`, and `504`.

- A `400` (`title: "Bad Request"`) does not name the offending query parameter — verify path IDs, `sportId`, and required `path`/`slug`/`_hash` parameters in [livescoresapi_openapi.yaml](../openapi/livescoresapi_openapi.yaml). Note that upstream persisted-query routes (`/odds` with an unsupported hash/region) can also surface an upstream `400` HTML page rather than JSON. Do not retry `400`.
- `204 No Content` returns an **empty body** (not JSON) when the route exists but has no data for those inputs (common on `/tournaments/archive`, player history tables, or matches without video/point-by-point feeds). Check `status_code == 204` before calling `.json()`.
- `429` and `5xx` should be retried with exponential backoff.

## Properties

| Field | Type | Description |
|-------|------|-------------|
| `error.status` | `number` | HTTP status code (`400`, `502`, etc.). |
| `error.title` | `string` | Short summary (`"Bad Request"`). |
| `error.request_id` | `string` | Trace identifier for debugging. |

### Example shape

```json
{
  "error": {
    "status": 400,
    "title": "Bad Request",
    "request_id": "req_example"
  }
}
```
