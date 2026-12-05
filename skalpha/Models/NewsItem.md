# NewsItem

A **NewsItem** (`type: "news"`) represents a market or symbol news story returned by `/news`, `/news/{id}`, and `/symbols/{slug}/news`.

**Where you'll see it:** `/news`, `/news/trending`, `/full-news/trending`, `/news/{id}`, `/symbols/{slug}/news`, `/breaking-news`, `/leading-news-stories`, and `/feed`.

**Related models:** [Resource](Resource.md) · [Author](Author.md) · [Tag](Tag.md) · [Comment](Comment.md).

> **Important `include` difference:** On `GET /api/skalpha/news`, passing `include=author` returns `400 Bad Request` (`author is not specified as a relationship on MobileApi::V3::List::NewsSerializer`). Use `include=primaryTickers,secondaryTickers` on `/news`, and reserve `include=author,primaryTickers,secondaryTickers,otherTags` for `/news/{id}`, `/news/trending`, and `/symbols/{slug}/news`.

### Example (trimmed from `/news/4679772`)

```json
{
  "data": {
    "id": "4679772",
    "type": "news",
    "attributes": {
      "publishOn": "2026-12-05T12:52:57-05:00",
      "lastModified": "2026-12-05T13:08:18-05:00",
      "isLockedPro": false,
      "commentCount": 1,
      "gettyImageUrl": "https://static.seekingalpha.com/cdn/s3/uploads/getty_images/2270277028/image_2270277028.jpg",
      "title": "Anthropic, OpenAI to speed up migration to post-quantum cryptography",
      "originalTitle": "Anthropic, OpenAI to speed up migration to post-quantum cryptography",
      "isPaywalled": false,
      "metered": true,
      "status": "Active",
      "locale": "en",
      "audioDuration": 89.28,
      "availableTranslations": ["de", "es", "fr", "ja", "ko", "zh", "zh-CN"],
      "content": "<p>Anthropic and OpenAI on Saturday announced...</p>",
      "themes": {
        "information-technology": { "id": 17994, "path": "/", "slug": "information-technology", "non_theme": true }
      }
    },
    "relationships": {
      "author": { "data": { "id": "52867120", "type": "newsAuthorUser" } },
      "primaryTickers": { "data": [{ "id": "786162", "type": "tag" }] },
      "secondaryTickers": { "data": [] },
      "otherTags": { "data": [] }
    },
    "links": {
      "self": "/news/4679772-anthropic-openai-ready-post-quantum-cryptography",
      "canonical": "https://seekingalpha.com/news/4679772-anthropic-openai-ready-post-quantum-cryptography",
      "uriImage": "https://static.seekingalpha.com/cdn/s3/uploads/getty_images/2270277028/image_2270277028.jpg?io=getty-c-og"
    }
  }
}
```

## Properties

- **id** (`string`): Numeric news item ID (`"4679772"`).
- **type** (`string`): `"news"`.
- **attributes**:
  - **title** / **originalTitle** (`string`): Headline.
  - **publishOn** (`string`): ISO-8601 publication timestamp (note: query sparse fieldset uses `publish_on`).
  - **lastModified** (`string`): ISO-8601 update timestamp (on detail responses).
  - **commentCount** (`integer`): Comment count (query sparse fieldset uses `comment_count`).
  - **content** (`string`): HTML news body (on `/news/{id}`; list items may contain a placeholder div when full HTML is omitted).
  - **isPaywalled**, **isLockedPro**, **metered** (`boolean`): Access flags.
  - **status** (`string`), **locale** (`string`): Publication status (`"Active"`) and language code.
  - **audioDuration** (`number` or `null`): Audio briefing duration in seconds when available.
  - **availableTranslations** (`array of string`): Supported translation locale codes.
  - **gettyImageUrl** (`string` or `null`): Editorial image URL (not licensed for commercial apps).
  - **themes** (`object`): Map of theme/sector tag metadata.
- **relationships**: `primaryTickers`, `secondaryTickers`, `otherTags` (`type: "tag"`), and `author` (`type: "newsAuthorUser"` on `/news/{id}`).
- **links.self** (`string`): Relative path (`/news/{id}-{slug}`) to pass as `sa_page_url` on `/news/{id}`.
