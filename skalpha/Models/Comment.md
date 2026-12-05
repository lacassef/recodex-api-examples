# Comment

A **Comment** (`type: "comment"`) is retrieved in two steps: first fetch comment IDs from `.../comment-maps`, then fetch the comment bodies and commenter profiles (`type: "commentAuthor"`) from `.../comments?comment_ids=...`.

**Where you'll see it:** `/articles/{id}/comment-maps` -> `/articles/{id}/comments`, `/news/{id}/comment-maps` -> `/news/{id}/comments`, `/press-releases/{id}/comment-maps`, `/filings/{id}/comment-maps`, and `/comments/{id}/sub-comments`.

**Related models:** [Article](Article.md) · [NewsItem](NewsItem.md) · [Filing](Filing.md).

### Examples

1) Comment map (`/news/4679772/comment-maps?include=user&sort=-top_parent_id`):

```json
{
  "data": [
    {
      "id": "103971855",
      "type": "comment",
      "attributes": {
        "topParentId": 103971855,
        "parentId": null,
        "createdOn": "2026-12-05T13:08:52.000-05:00",
        "pinned": false
      }
    }
  ]
}
```

2) Comment bodies (`/news/4679772/comments?comment_ids=103971855&include=user&sort=-top_parent_id`):

```json
{
  "data": [
    {
      "id": "103971855",
      "type": "comment",
      "attributes": {
        "parentId": null,
        "topParentId": 103971855,
        "likesCount": 0,
        "rating": 0,
        "activeSubject": true,
        "createdOn": "2026-12-05T13:08:52.000-05:00",
        "pinned": false,
        "originalLanguage": "en",
        "content": "That won’t stop quantum compute breaking them sorry",
        "originalContent": "That won’t stop quantum compute breaking them sorry",
        "edited": false
      },
      "relationships": {
        "user": { "data": { "id": "59388807", "type": "commentAuthor" } }
      }
    }
  ],
  "included": [
    {
      "id": "59388807",
      "type": "commentAuthor",
      "attributes": {
        "userId": 59388807,
        "nick": "FirstToThird",
        "commentsCount": "4598",
        "authorBadges": ["premium"]
      },
      "links": { "self": "/user/59388807", "profileUrl": "/user/59388807" }
    }
  ],
  "meta": { "page": { "size": 1, "total": 1, "totalPages": 1 } }
}
```

## Properties

- **id** (`string`): Comment ID (pass comma-separated values to `comment_ids`, or pass a single ID in the path of `/comments/{id}/sub-comments`).
- **attributes** (map vs body):
  - **parentId** (`integer` or `null`): `null` for top-level comments; parent comment ID for replies.
  - **topParentId** (`integer`): Root thread comment ID (used with `sort=-top_parent_id`).
  - **createdOn** (`string`): ISO-8601 timestamp.
  - **pinned** (`boolean`): Whether the comment is pinned.
  - **content** & **originalContent** (`string`): Comment text (on `.../comments` and `.../sub-comments`).
  - **likesCount** (`integer`), **rating** (`number`), **edited** (`boolean`), **originalLanguage** (`string`), **activeSubject** (`boolean`).
- **commentAuthor** (`included` `type: "commentAuthor"`): `userId`, `nick`, `commentsCount`, `bio`, `image`, `authorBadges`.
