# Examples

Self-contained Python and Node.js 18+ examples for **SKAlpha**. Every script reads `RAPIDAPI_KEY` from your environment, sends `X-RapidAPI-Key` and `X-RapidAPI-Host: skalpha1.p.rapidapi.com` (override with `RAPIDAPI_HOST`), uses a `25s` timeout, and handles `200`, `204` (`None`/`null`), and `429`/`5xx`/timeout retries with exponential backoff.

## Setup

```bash
export RAPIDAPI_KEY="your_key_here"      # never hard-code this
pip install requests flask               # for the Python examples & Flask proxy
npm install express                      # only for the Express proxy (Node 18+ has fetch)
```

## Runnable examples

| Example | Python | Node | What it shows |
|---------|--------|------|---------------|
| **Quickstart** | [`quickstart.py`](quickstart.py) | [`quickstart.js`](quickstart.js) | Check US market session (`/market-open`) and fetch live + extended-hours quotes (`/quotes/realtime`). |
| **Server proxy** | [`server_proxy_flask.py`](server_proxy_flask.py) | [`server_proxy_express.js`](server_proxy_express.js) | Keep your key secret: proxy `/api/skalpha/...` JSON **and** binary SEC filing PDFs (`/filings/pdf/{id}`). |
| **Symbol overview** | [`symbol_overview.py`](symbol_overview.py) | [`symbol_overview.js`](symbol_overview.js) | Autocomplete (`/search`) -> profile + `companyInfo` (`/symbols/{slug}`) -> quote -> `/metrics` -> `/ticker-metric-grades` (`1–13` -> `A+`..`F`) -> next earnings date. |
| **Price chart** | [`price_chart.py`](price_chart.py) | [`price_chart.js`](price_chart.js) | Resolve `ticker_id` -> `/charts/lua?period=1Y` -> compute `close * adj` adjusted prices, 52W range, total return, max drawdown, and SMA-20/50. |
| **Financials & estimates** | [`financials_and_estimates.py`](financials_and_estimates.py) | [`financials_and_estimates.js`](financials_and_estimates.js) | Annual Income Statement (`/fundamentals_metrics`), skip `archive-lock` columns, print YoY% + forward consensus EPS (`/symbol-data/estimates`). |
| **Options chain** | [`options_chain.py`](options_chain.py) | [`options_chain.js`](options_chain.js) | Fetch `/option-expirations` (`M/D/YYYY`), convert to `YYYY-MM-DD`, call `/options/chain`, and display an ATM Calls \| Strike \| Puts table. |
| **Earnings & movers** | [`earnings_and_movers.py`](earnings_and_movers.py) | [`earnings_and_movers.js`](earnings_and_movers.js) | Market movers (`/day-watch`) enriched with `/quotes/realtime`, plus a 7-day `/earnings-calendar/days` -> `/earnings-calendar/tickers` lookup. |
| **News & filings** | [`news_and_filings.py`](news_and_filings.py) | [`news_and_filings.js`](news_and_filings.js) | Symbol analysis + news (`included[]` resolution), two-step `comment-maps` -> `comments`, and SEC `10-K`/`10-Q` filings. |

> Need browser dashboards instead of CLI scripts? Open the zero-dependency HTML visualizers in [Visualizers/](../Visualizers/README.md).

---

## Filing PDFs

`GET /api/skalpha/filings/pdf/{id}` returns raw `application/pdf` bytes and requires `X-RapidAPI-Key` and `X-RapidAPI-Host`, so a plain `<a href="https://skalpha1.p.rapidapi.com/...">` or `<iframe>` in the browser will fail.

### Python (download to disk)

```python
import os, requests

host = os.environ.get("RAPIDAPI_HOST", "skalpha1.p.rapidapi.com")
filing_id = "310244000"
url = f"https://{host}/api/skalpha/filings/pdf/{filing_id}"
headers = {"X-RapidAPI-Key": os.environ["RAPIDAPI_KEY"], "X-RapidAPI-Host": host}

resp = requests.get(url, headers=headers, timeout=25)
resp.raise_for_status()
if resp.status_code != 204:
    with open(f"filing_{filing_id}.pdf", "wb") as f:
        f.write(resp.content)
```

### Browser (via your proxy or Fetch -> Blob)

With [server_proxy_flask.py](server_proxy_flask.py) or [server_proxy_express.js](server_proxy_express.js) running on `http://localhost:3000`:

```js
// Recommended for production: proxy passes PDF bytes and Content-Type through without exposing the key
window.open("http://localhost:3000/api/skalpha/filings/pdf/310244000", "_blank", "noopener");
```

---

## Notes & best practices

- **Never expose `X-RapidAPI-Key` in browser or mobile code.** Always call SKAlpha through your own server proxy in production.
- **Commercial apps:** Company logos, author avatars, and Getty/editorial images returned in JSON fields are not licensed for commercial apps; factual market data (quotes, OHLCV, statements, grades, filings facts) is covered under [Commercial use of the data](../../README.md#commercial-use-of-the-data).
- **Avoid `504` gateway timeouts:** Some heavy endpoints (statements, options chains, long histories) can take several seconds; use a `25s` timeout, avoid large concurrent bursts, and cache immutable historical data.
