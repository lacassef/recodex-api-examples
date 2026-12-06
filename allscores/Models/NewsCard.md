# NewsCard

News headlines and publisher metadata returned under `news[]` and `newsSources[]` by `GET /api/allscores/news`. There is no separate full-article endpoint; `url` links out to the source article.

**Commercial media notice:** `image` URLs point to third-party editorial photographs and are not licensed for commercial applications. See [Commercial use of the data](../../README.md#commercial-use-of-the-data).

## Properties

| Field | Type | Description |
|-------|------|-------------|
| `news[].id` | `number` | News item ID. |
| `news[].publishDate` | `string` | ISO-8601 publication timestamp. |
| `news[].sourceId` | `number` | Publisher ID matching `newsSources[].id`. |
| `news[].title` | `string` | Article headline. |
| `news[].image` | `string` | Editorial thumbnail URL (third-party CDN). |
| `news[].url` | `string` | External publisher article URL. |
| `news[].isMagazine` | `boolean` | Magazine/feature flag. |
| `newsSources[]` | `array<object>` | Publisher catalog (`id`, `name`, `imageVersion`). |

### Verified JSON example (`/news?games=4741968&isPreview=true`)

```json
{
  "news": [
    {
      "id": 189231348,
      "publishDate": "2026-12-06T07:00:56+00:00",
      "sourceId": 846,
      "title": "Chelsea 3-0 Liverpool media player ratings review",
      "image": "https://media.thisisanfield.com/2026-12-05-Chelsea_Liverpool-096.jpg",
      "url": "https://www.thisisanfield.com/...",
      "isMagazine": false
    }
  ],
  "newsSources": [
    { "id": 846, "name": "Anfield", "imageVersion": 1 }
  ]
}
```
