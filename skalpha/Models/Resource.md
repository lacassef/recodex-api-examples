# Resource

A **Resource** is one JSON:API item returned inside `data` (an array on lists, or a single object on detail routes) for articles, news, press releases, filings, authors, dividends, ratings, screeners, and tickers.

**Where you'll see it:** `/symbols/{slug}`, `/tickers`, `/articles*`, `/news*`, `/press-releases*`, `/filings*`, `/authors*`, `/symbols/{slug}/*`, `/earnings-calendar/*`, `/screeners*`, `/etf-performance-categories*`, and `/feed`.

**Related models:** [Article](Article.md) · [NewsItem](NewsItem.md) · [Author](Author.md) · [Ticker](Ticker.md) · [Tag](Tag.md) · [Filing](Filing.md) · [Comment](Comment.md).

### Example (trimmed JSON:API envelope)

```json
{
  "data": [
    {
      "id": "4973889",
      "type": "article",
      "attributes": {
        "publishOn": "2026-12-02T08:30:30-05:00",
        "title": "Apple: The Most Expensive Safe Haven In Big Tech",
        "commentCount": 13,
        "isPaywalled": false
      },
      "relationships": {
        "author": { "data": { "id": "102875", "type": "author" } },
        "primaryTickers": { "data": [{ "id": "146", "type": "tag" }] }
      },
      "links": {
        "self": "/article/4973889-apple-the-most-expensive-safe-haven-in-big-tech"
      }
    }
  ],
  "included": [
    {
      "id": "102875",
      "type": "author",
      "attributes": { "slug": "bears-of-wall-street", "nick": "Bears of Wall Street" },
      "links": { "self": "/author/bears-of-wall-street" }
    }
  ],
  "meta": {
    "page": {
      "size": 2,
      "totalPages": 5344,
      "total": 10688,
      "minmaxPublishOn": { "min": 1796146842, "max": 1796218230 }
    }
  }
}
```

### Resolving `included[]`

Related objects referenced in `relationships` are sideloaded in the top-level `included` array rather than nested inline:

```python
index = {(obj["type"], str(obj["id"])): obj for obj in payload.get("included", [])}
author_ref = item["relationships"]["author"]["data"]
author = index.get((author_ref["type"], str(author_ref["id"]))) if author_ref else None
```

### Query parameters and attribute casing

- Sparse fieldsets use **snake_case** in the query (`fields_news=title,publish_on,comment_count` or `fields_article=title,links,author`), while returned JSON `attributes` use **camelCase** (`publishOn`, `commentCount`, `gettyImageUrl`, `isPaywalled`).
- On detail calls that accept `sa_page_url`, pass the relative `links.self` path with **no host** (for example `/article/4973889-apple-the-most-expensive-safe-haven-in-big-tech`).

## Top-level properties

- **data** (`object` or `array of Resource`):
  - Single resource object on detail endpoints, or array of resources on list endpoints.

- **included** (`array of Resource`):
  - Sideloaded related objects requested via `include` (or returned by default on `/symbols/{slug}` and `/tickers`).

- **meta** (`object`):
  - Envelope metadata such as `meta.page` (`{ size, totalPages, total, minmaxPublishOn }`) or `meta.count`.

- **links** (`object`):
  - Pagination links (`self`, `next`) on paginated routes such as `.../comments`.

## Resource properties

- **id** (`string`):
  - JSON:API resource identifier (typically numeric string such as `"4973889"`, or composite/slug string on metrics and screeners).

- **type** (`string`):
  - Resource type discriminator (`article`, `news`, `ticker`, `tag`, `author`, `newsAuthorUser`, `comment`, `commentAuthor`, `filing`, `filing_form_type`, `rating`, `metric`, `ticker_metric_grade`, `dividend_history`, `screener`, etc.).

- **attributes** (`object`):
  - Resource fields. Keys depend on `type` and any `fields_*` parameter.

- **relationships** (`object`):
  - Maps relationship names (`author`, `primaryTickers`, `secondaryTickers`, `sector`, `subIndustry`, `form_type`, `user`) to `{ "data": ... }` references matching `included[]`.

- **links.self** (`string`):
  - Relative path on the site with no host. Pass directly to `sa_page_url` when calling detail endpoints.
