# Visualizers

Zero-dependency, browser-ready financial visualizers built on **SKAlpha**. Each HTML file ships with **real captured sample data** (`AAPL` and `TGT`) so it opens and renders immediately from disk, and includes a live loader supporting both direct local testing (`skalpha1.p.rapidapi.com` + `X-RapidAPI-Key`) and your server-side proxy (`http://localhost:3000` with no key).

| File | What it does |
|------|--------------|
| [`price_chart.html`](price_chart.html) | Interactive **Price chart** (`GET /api/skalpha/charts/lua` + `/quotes/realtime`) with candlestick/area view, `close * adj` toggle, SMA-20/50 overlays, volume bars, and crosshair inspector. |
| [`symbol_fundamentals.html`](symbol_fundamentals.html) | **Symbol fundamentals** (`/symbols/{slug}`, `/metrics`, `/ticker-metric-grades`, `/rating/periods`, `/fundamentals_metrics`, `/symbol-data/estimates`) with ratings, grades (`A+`–`F`), revenue/net-income chart, and financial statements. |
| [`options_chain.html`](options_chain.html) | **Options chain** (`/symbols/{slug}/option-expirations` -> `/options/chain` + `/quotes/realtime`) with `M/D/YYYY` -> `YYYY-MM-DD` date conversion, Put/Call OI ratios, strike chart, and Calls \| Strike \| Puts table. |

---

## Try it with live data

1. Open any `.html` file in a browser — it renders the bundled `AAPL` (and `TGT` EPS estimate) sample immediately.
2. Start the local proxy ([`server_proxy_flask.py`](../Examples/server_proxy_flask.py) or [`server_proxy_express.js`](../Examples/server_proxy_express.js)) on `http://localhost:3000`, set **Host / Proxy URL** to `http://localhost:3000`, leave **RapidAPI Key** empty, and enter any ticker slug (`AAPL`, `MSFT`, `NVDA`, `TGT`).
3. Or for quick local testing without a proxy, leave **Host / Proxy URL** as `skalpha1.p.rapidapi.com` and paste your RapidAPI key. On any error, the visualizer falls back to the bundled sample and displays the reason in the status banner.

---

## Data notes

- **Split/dividend adjustment (`/charts/lua`):** Computes `adjustedClose = close * adj` and scales `open`/`high`/`low` proportionally when Adjusted mode is active.
- **Options expiration dates:** Converts unpadded `M/D/YYYY` dates from `/symbols/{slug}/option-expirations` into zero-padded `YYYY-MM-DD` before requesting `/options/chain`.
- **Quant factor grades & ratings:** Maps grade integers `1`–`13` to `A+` through `F`, and rating floats `1.0`–`5.0` to `Strong Buy` through `Strong Sell`.
- **Archived statement columns:** Skips cells in `/fundamentals_metrics` where `value === false` or `class === "archive-lock"`.

## Notes & best practices

- **Keep your API key server-side.** These HTML files prompt for a key only so you can experiment locally; in production, route calls through your backend proxy.
- **Commercial apps:** These visualizers intentionally render typographic ticker badges instead of company SVG logos or Getty editorial photos, keeping them aligned with [Commercial use of the data](../../README.md#commercial-use-of-the-data).
