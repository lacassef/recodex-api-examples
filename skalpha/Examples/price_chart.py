"""
Price chart: resolve a ticker's numeric id, fetch /charts/lua, compute
split/dividend-adjusted closes (close * adj), total return, 52W range, max
drawdown, and SMA-20 / SMA-50.

Usage:
    export RAPIDAPI_KEY="your_key_here"
    pip install requests
    python price_chart.py
    SYMBOL=nvda PERIOD=1Y python price_chart.py
"""

import os
import sys
import time

import requests

HOST = os.environ.get("RAPIDAPI_HOST", "skalpha1.p.rapidapi.com")
BASE_URL = f"https://{HOST}"
API_KEY = os.environ.get("RAPIDAPI_KEY")
SYMBOL = os.environ.get("SYMBOL", "aapl")
PERIOD = os.environ.get("PERIOD", "1Y")


def get(path, *, params=None, max_retries=4, timeout=25):
    if not API_KEY:
        sys.exit("Set RAPIDAPI_KEY in your environment first.")

    headers = {"X-RapidAPI-Key": API_KEY, "X-RapidAPI-Host": HOST}
    backoff = 1.5
    for attempt in range(1, max_retries + 1):
        try:
            resp = requests.get(
                f"{BASE_URL}{path}", headers=headers, params=params, timeout=timeout
            )
        except requests.RequestException:
            if attempt == max_retries:
                raise
            time.sleep(backoff)
            backoff *= 2
            continue

        if resp.status_code == 200:
            return resp.json()
        if resp.status_code == 204:
            return None
        if resp.status_code == 429 or resp.status_code >= 500:
            if attempt == max_retries:
                resp.raise_for_status()
            time.sleep(float(resp.headers.get("Retry-After", backoff)))
            backoff *= 2
            continue
        resp.raise_for_status()
    return None


def main():
    search = get("/api/skalpha/search", params={"term": SYMBOL, "limit": 1, "symbols": 1})
    hit = ((search or {}).get("symbols") or [None])[0]
    if not hit:
        sys.exit(f"Ticker '{SYMBOL}' not found.")

    ticker_id = hit["id"]
    chart = get("/api/skalpha/charts/lua", params={"ticker_id": ticker_id, "period": PERIOD})
    attrs = (chart or {}).get("attributes") or {}
    if not attrs:
        sys.exit(f"No chart data returned for {hit['name']} ({PERIOD}).")

    bars = []
    for ts in sorted(attrs.keys()):
        b = attrs[ts]
        adj_close = b["close"] * b.get("adj", 1.0)
        bars.append({"ts": ts, **b, "adj_close": adj_close})

    first = bars[0]
    latest = bars[-1]
    period_high = max(b["high"] for b in bars)
    period_low = min(b["low"] for b in bars)
    total_return = (latest["adj_close"] / first["adj_close"] - 1.0) * 100.0

    peak = bars[0]["adj_close"]
    max_dd = 0.0
    for b in bars:
        peak = max(peak, b["adj_close"])
        dd = (b["adj_close"] / peak - 1.0) * 100.0
        max_dd = min(max_dd, dd)

    sma20 = sum(b["adj_close"] for b in bars[-20:]) / min(20, len(bars))
    sma50 = sum(b["adj_close"] for b in bars[-50:]) / min(50, len(bars))

    print(f"{chart.get('id', hit['name'])} — {chart.get('type', PERIOD)} ({len(bars)} bars)")
    print(f"Range:        {first['ts'][:10]} -> {latest['ts'][:10]}")
    print(f"Latest Close: ${latest['close']:.2f} (Adj: ${latest['adj_close']:.2f})")
    print(f"Period High:  ${period_high:.2f}  |  Period Low: ${period_low:.2f}")
    print(f"Total Return: {total_return:+.2f}%  |  Max Drawdown: {max_dd:.2f}%")
    print(f"SMA-20 (adj): ${sma20:.2f}  |  SMA-50 (adj): ${sma50:.2f}\n")

    print("Last 5 bars:")
    print(f"{'Date':<12} {'Open':>9} {'High':>9} {'Low':>9} {'Close':>9} {'AdjClose':>9} {'Volume':>14}")
    for b in bars[-5:]:
        print(
            f"{b['ts'][:10]:<12} {b['open']:>9.2f} {b['high']:>9.2f} "
            f"{b['low']:>9.2f} {b['close']:>9.2f} {b['adj_close']:>9.2f} {b['volume']:>14,.0f}"
        )


if __name__ == "__main__":
    main()
