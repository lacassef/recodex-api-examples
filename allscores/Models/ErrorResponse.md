# ErrorResponse

Structured error envelope returned on HTTP `400`, `500`, `502`, `503`, and `504`.

- A `400` returns `"title": "Bad Request"` without naming which query parameter failed validation — double-check parameter names, date formatting (`dd/MM/yyyy` vs `M/d/yyyy` matching `langId`), and single-encoded `paging` cursors in [request-essentials.md](../guides/request-essentials.md) and [allscores_openapi.yaml](../openapi/allscores_openapi.yaml). Do not retry `400`.
- `204 No Content` returns an **empty body** (not JSON) when the route is valid but no rows match. Do not call `.json()` on a `204`.
- `429` and `5xx` should be retried with exponential backoff.

## Properties

| Field | Type | Description |
|-------|------|-------------|
| `error` | `object` | Top-level error wrapper. |
| `error.status` | `number` | HTTP status code (`400`, `502`, etc.). |
| `error.title` | `string` | Short summary (`"Bad Request"`). |
| `error.request_id` | `string` | Trace identifier for support debugging. |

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
