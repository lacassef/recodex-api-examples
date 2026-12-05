# Article

An **Article** (`type: "article"`) is an analysis piece or transcript returned by `/articles`, `/articles/trending`, `/articles/{id}`, and `/symbols/{slug}/analysis`.

**Where you'll see it:** `/articles`, `/articles/trending`, `/articles/{id}`, `/symbols/{slug}/analysis`, `/symbols/{slug}/related-analysis`, `/symbols/{slug}/transcripts`, and `/feed`.

**Related models:** [Resource](Resource.md) · [Author](Author.md) · [Tag](Tag.md) · [Comment](Comment.md).

> **Sparse fieldsets:** Passing `fields_article=title,links,author` trims `attributes` to the requested keys (`snake_case` in the query maps to `camelCase` in JSON `attributes`).

### Example (trimmed from `/symbols/aapl/analysis`)

```json
{
  "data": [
    {
      "id": "4973889",
      "type": "article",
      "attributes": {
        "publishOn": "2026-12-02T08:30:30-05:00",
        "isLockedPro": false,
        "commentCount": 13,
        "gettyImageUrl": "https://static.seekingalpha.com/cdn/s3/uploads/getty_images/2303793560/image_2303793560.jpg",
        "videoPreviewUrl": null,
        "videoDuration": null,
        "themes": {},
        "title": "Apple: The Most Expensive Safe Haven In Big Tech",
        "isPaywalled": false,
        "structuredInsights": null
      },
      "relationships": {
        "author": { "data": { "id": "102875", "type": "author" } },
        "sentiments": { "data": [{ "id": "791078", "type": "sentiment" }] },
        "primaryTickers": { "data": [{ "id": "146", "type": "tag" }] },
        "secondaryTickers": { "data": [] },
        "otherTags": { "data": [] }
      },
      "links": {
        "self": "/article/4973889-apple-the-most-expensive-safe-haven-in-big-tech"
      }
    }
  ],
  "meta": {
    "page": {
      "title": "Apple Inc. (AAPL) Latest Stock Analysis",
      "size": 2,
      "totalPages": 5344,
      "total": 10688,
      "minmaxPublishOn": { "min": 1796146842, "max": 1796218230 }
    }
  }
}
```

## Properties

- **id** (`string`): Numeric article ID (e.g. `"4973889"`).
- **type** (`string`): `"article"`.
- **attributes**:
  - **title** (`string`): Article headline.
  - **publishOn** (`string`): ISO-8601 publication timestamp.
  - **commentCount** (`integer`): Number of comments on the article.
  - **isLockedPro** / **isPaywalled** (`boolean`): Whether full text is gated.
  - **content** (`string`): Full HTML body (returned on `/articles/{id}`).
  - **gettyImageUrl** (`string` or `null`): Header image URL (not licensed for commercial apps).
  - **videoPreviewUrl** (`string` or `null`) & **videoDuration** (`number` or `null`): Embedded media metadata when present.
  - **themes** (`object`): Topic map.
  - **structuredInsights** (`object` or `null`): Optional summary metadata.
- **relationships**: References to `author` (`type: "author"`), `primaryTickers` / `secondaryTickers` / `otherTags` (`type: "tag"`), `sentiments`, and on `/articles/{id}`, `presentations` / `presentations.slides`. Resolve against `included[]`.
- **links.self** (`string`): Relative path (`/article/{id}-{slug}`) to pass as `sa_page_url` on `/articles/{id}`.
