# Paging

Cursor wrapper returned by `/fixtures` and `/results` and consumed by `GET /api/allscores/paging`.

**Related models:** [ScoresList](ScoresList.md).

## Single-encoding rule

`paging.nextPage` and `paging.previousPage` are returned **already percent-encoded** (for example `langId%3D1%26...%26competitions%3D7%26aftergame%3D4741969%26direction%3D1`).

- If you pass that string verbatim into Python `requests.get(..., params={"paging": next_page})` or JavaScript `new URLSearchParams({ paging: next_page })`, the HTTP client encodes `%` a second time (`%253D`, `%2526`), causing `/paging` to ignore the competition filter and drop pagination cursors.
- **Fix:** Either decode once before passing to query builders (`urllib.parse.unquote(next_page)` / `decodeURIComponent(next_page)`) or append raw `paging=${nextPage}` directly onto the URL.

## Properties

| Field | Type | Description |
|-------|------|-------------|
| `paging.nextPage` | `string` | Encoded cursor for the next page of matches. Omitted when there is no next page. |
| `paging.previousPage` | `string` | Encoded cursor for the previous page of matches. |

### Verified JSON example (`/results?competitions=7`)

```json
{
  "paging": {
    "nextPage": "langId%3D1%26timezoneId%3D-1%26userCountryId%3D1%26apptype%3D5%26competitions%3D7%26games%3D1%26aftergame%3D4741969%26direction%3D1",
    "previousPage": "langId%3D1%26timezoneId%3D-1%26userCountryId%3D1%26apptype%3D5%26competitions%3D7%26games%3D1%26aftergame%3D4741972%26direction%3D-1"
  }
}
```
