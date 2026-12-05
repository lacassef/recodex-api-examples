# ErrorResponse

SKAlpha can return four distinct error shapes on `400` and `5xx` responses, plus empty `204` responses when a valid route has no data for the requested parameters.

**Where you'll see it:** Any route that rejects invalid parameters (`400`), rejects credentials (`401`/`403`), hits rate limits (`429`), or experiences an upstream failure/timeout (`500`, `502`, `503`, `504`).

> **Empty 204:** A `204 No Content` response has an empty body. Check status before calling `response.json()` / `resp.json()`, and treat `204` as an empty result rather than an error.

### 1. Gateway error

Returned by the API gateway when a query fails validation or an upstream call cannot complete:

```json
{
  "error": {
    "status": 400,
    "title": "Bad Request",
    "request_id": "localhost/7x9nQkVZat-744417"
  }
}
```

### 2. JSON:API error

Returned by JSON:API endpoints when an unsupported `include` relationship or filter field is passed (for example passing `include=author` on `/api/skalpha/news`):

```json
{
  "errors": [
    {
      "code": "400",
      "detail": "author is not specified as a relationship on MobileApi::V3::List::NewsSerializer",
      "status": "400",
      "title": "Bad Request"
    }
  ]
}
```

### 3. Plain-text 400

Returned as plain text (`invalid parameters`) when `0` is passed for `filter_since`, `filter_until`, or `page_number` (omit those optional parameters instead of sending `0`). Note that `filter_periods=0` on rating routes is valid (`0` = current period).

### 4. Gateway timeout (504)

Returned when an upstream endpoint exceeds the gateway deadline (more common when firing concurrent requests):

```json
{
  "messages": "The request to the API has timed out. Please try again later, or if the issue persists, please contact the API provider",
  "info": "Your Client (working) ---> Gateway (working) ---> API (took too long to respond)"
}
```

Use a `25s` client timeout, avoid firing large concurrent bursts, and retry `429` and `5xx` responses with exponential backoff.

## Properties

- **error.status** (`number`): HTTP status code (`400`, `500`, `502`, `503`, `504`).
- **error.title** (`string`): Short error title (e.g. `"Bad Request"`).
- **error.request_id** (`string`): Correlation ID to include if you report an issue.
- **errors[]** (`array of object`): JSON:API error list with `code`, `status`, `title`, and `detail`.
- **messages** / **info** (`string`): RapidAPI gateway timeout explanation on `504`.
