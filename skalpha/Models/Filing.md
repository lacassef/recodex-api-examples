# Filing

A **Filing** (`type: "filing"`) represents an SEC filing (`10-K`, `10-Q`, `8-K`, `Form 4`, etc.) from `/symbols/{slug}/sec-filings` or `/filings/{id}`. Calling `/filings/pdf/{id}` returns raw `application/pdf` bytes instead of JSON.

**Where you'll see it:** `/symbols/{slug}/sec-filings`, `/filings/{id}`, `/filings/{id}/comment-maps`, and `/filings/pdf/{id}`.

**Related models:** [Resource](Resource.md) · [Ticker](Ticker.md) · [Comment](Comment.md).

### Example (from `/symbols/aapl/sec-filings?filter_filing_category=financials&include=formType&page_size=3`)

```json
{
  "data": [
    {
      "id": "310244000",
      "type": "filing",
      "attributes": {
        "dcn": "0000320193-26-000026",
        "is_locked_pro": false,
        "filed_at": "2026-11-03T08:05:15-05:00",
        "date_added": "2026-11-03T13:07:02-05:00",
        "comment_count": 0
      },
      "relationships": {
        "form_type": { "data": { "id": "7", "type": "filing_form_type" } },
        "ticker": { "data": { "id": "146", "type": "ticker" } }
      },
      "links": { "self": "/filing/310244000" }
    }
  ],
  "included": [
    {
      "id": "7",
      "type": "filing_form_type",
      "attributes": { "sec_code": "10-K", "description": "Annual Report", "category": "financials" }
    }
  ],
  "meta": {
    "page": { "title": "Sec Filings", "size": 3, "totalPages": 22, "total": 64 }
  }
}
```

## Properties

- **id** (`string`): Numeric filing ID (`"310244000"`). Pass to `/filings/{id}` or `/filings/pdf/{id}`.
- **attributes**:
  - **dcn** (`string`): SEC Document Control / Accession Number (`"0000320193-26-000026"`).
  - **filed_at** (`string`): ISO-8601 SEC filing timestamp.
  - **date_added** (`string`): ISO-8601 ingestion timestamp.
  - **comment_count** (`integer`): Comment count.
  - **is_locked_pro** (`boolean`): Whether gated.
- **relationships**:
  - **form_type** (`included` `type: "filing_form_type"`): `sec_code` (`"10-K"`, `"10-Q"`, etc.), `description` (`"Annual Report"`, `"Quarterly Report"`), `category` (`"financials"`, `"news"`, `"proxies"`, `"tenders"`, `"ownership"`, `"other"`).
  - **ticker**: Associated ticker ID (sideloaded when `include=ticker` on `/filings/{id}`).
- **links.self** (`string`): Relative path (`/filing/{id}`) to pass as `sa_page_url` on `/filings/{id}`.

## PDF files

`GET /api/skalpha/filings/pdf/{id}` returns raw PDF bytes (`Content-Type: application/pdf`) and requires the `X-RapidAPI-Key` and `X-RapidAPI-Host` headers. In browsers, fetch as a `Blob` or proxy through your backend rather than linking directly in `<a href>` or `<iframe>`.
