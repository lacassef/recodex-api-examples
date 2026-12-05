# Author

An **Author** (`type: "author"` for analysts/contributors or `type: "newsAuthorUser"` for news editors) represents the writer attached to an article or news item, or returned directly by `/authors/{slug}`.

**Where you'll see it:** Sideloaded via `include=author` on `/articles*`, `/symbols/{slug}/analysis`, `/news/{id}`, and returned by `/articles/{id}/author` and `/authors/{slug}`.

**Related models:** [Article](Article.md) · [NewsItem](NewsItem.md) · [Resource](Resource.md).

### Examples (trimmed)

1) Analyst author (`type: "author"` from `/symbols/aapl/analysis?include=author`):

```json
{
  "id": "102875",
  "type": "author",
  "attributes": {
    "company": null,
    "slug": "bears-of-wall-street",
    "userId": 48206420,
    "tagId": 573193,
    "bio": "<p>Bears of Wall Street is a community of asset managers...</p>",
    "image": {
      "small": "https://seekingalpha.com/images/users_profile/048/206/420/small_pic.png",
      "medium": "https://seekingalpha.com/images/users_profile/048/206/420/medium_pic.png",
      "big": "https://seekingalpha.com/images/users_profile/048/206/420/big_pic.png",
      "extra_large": "https://seekingalpha.com/images/users_profile/048/206/420/extra_large_pic.png"
    },
    "nick": "Bears of Wall Street",
    "deactivated": null,
    "memberSince": 2017,
    "isRss": false,
    "contributorSince": 2017,
    "followersCount": 11286
  },
  "relationships": { "user": { "data": { "id": "48206420", "type": "user" } } },
  "links": {
    "self": "/author/bears-of-wall-street",
    "profileUrl": "/author/bears-of-wall-street"
  }
}
```

2) News editor (`type: "newsAuthorUser"` from `/news/{id}?include=author`):

```json
{
  "id": "52867120",
  "type": "newsAuthorUser",
  "attributes": {
    "userId": 52867120,
    "nick": "Dulan Lokuwithana, SA News Editor",
    "slug": "sa-news-team",
    "bio": "<p>Dulan is a senior news editor...</p>",
    "image": { "small": "...", "medium": "...", "big": "...", "extra_large": "..." }
  },
  "links": { "self": "/user/52867120", "profileUrl": "/user/52867120/bio" }
}
```

## Properties

- **id** (`string`): Author or user ID.
- **type** (`string`): `"author"` (analysis) or `"newsAuthorUser"` (news).
- **attributes**:
  - **slug** (`string`): Author slug to pass to `/authors/{slug}` (e.g. `"bears-of-wall-street"`).
  - **nick** (`string`): Display name.
  - **userId** (`integer`): Numeric user ID.
  - **tagId** (`integer`): Associated tag ID (on `author`).
  - **bio** (`string`): HTML biography.
  - **company** (`string` or `null`): Firm name if disclosed.
  - **image** (`object`): `{ small, medium, big, extra_large }` avatar URLs (not licensed for commercial apps).
  - **followersCount** (`integer`), **memberSince** (`integer`), **contributorSince** (`integer`), **isRss** (`boolean`), **deactivated** (`string` or `null`): Contributor metadata.
- **links.self** / **links.profileUrl** (`string`): Relative profile path (`/author/{slug}` for `sa_page_url` on `/authors/{slug}`).
