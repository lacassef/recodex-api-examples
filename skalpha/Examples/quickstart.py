"""
Quickstart: authenticate, check US market session status, and fetch real-time
+ extended-hours quotes for a watchlist of tickers.

Usage:
    export RAPIDAPI_KEY="your_key_here"
    pip install requests
    python quickstart.py
    SLUGS=aapl,msft,nvda,tgt python quickstart.py
"""

import os
import sys
import time
from datetime import datetime, timezone

import requests

HOST = os.environ.get("RAPIDAPI_HOST", "skalpha1.p.rapidapi.com")
BASE_URL = f"https://{HOST}"
API_KEY = os.environ.get("RAPIDAPI_KEY")
SLUGS = os.environ.get("SLUGS", "aapl,msft,nvda,amzn,goog")


def get(path, *, params=None, max_retries=4, timeout=25):
    """GET an SKAlpha path, returning parsed JSON or None for 204 No Content."""
    if not API_KEY:
        sys.exit("Set RAPIDAPI_KEY in your environment first.")

    headers = {"X-RapidAPI-Key": API_KEY, "X-RapidAPI-Host": HOST}
    backoff = 1.5

    for attempt in range(1, max_retries + 1):
        try:
            resp = requests.get(
                f"{BASE_URL}{path}", headers=headers, params=params, timeout=timeout
            )
        except requests.RequestException as exc:
            if attempt == max_retries:
                raise SystemExit(f"Request failed after {max_retries} attempts: {exc}")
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
            wait = float(resp.headers.get("Retry-After", backoff))
            print(
                f"  HTTP {resp.status_code} — retrying in {wait:.1f}s "
                f"(attempt {attempt}/{max_retries})",
                file=sys.stderr,
            )
            time.sleep(wait)
            backoff *= 2
            continue

        resp.raise_for_status()
    return None


def main():
    session = get("/api/skalpha/market-open") or {}
    attrs = (session.get("data") or {}).get("attributes") or {}
    is_open = attrs.get("marketOpen")
    next_open = attrs.get("nextMarketOpen")
    next_open_str = (
        datetime.fromtimestamp(next_open, tz=timezone.utc).strftime("%Y-%m-%d %H:%M UTC")
        if next_open
        else "—"
    )
    print(f"US Market Open: {is_open}  |  Next Open: {next_open_str}\n")

    quotes_payload = get("/api/skalpha/quotes/realtime", params={"sa_slugs": SLUGS})
    quotes = (quotes_payload or {}).get("real_time_quotes") or []
    if not quotes:
        print("No quotes returned (204).")
        return

    print(f"{'Symbol':<8} {'Last':>10} {'Change':>10} {'Chg %':>8}  {'Extended':>18}  {'Volume':>14}")
    print("-" * 76)
    for q in quotes:
        last = q.get("last")
        prev = q.get("prev_close")
        chg_str = pct_str = "—"
        if last is not None and prev:
            chg = last - prev
            pct = chg / prev * 100.0
            chg_str = f"{chg:+.2f}"
            pct_str = f"{pct:+.2f}%"

        ext_price = q.get("ext_price")
        ext_mkt = q.get("ext_market")
        ext_str = f"{ext_mkt}: ${ext_price:.2f}" if ext_price is not None and ext_mkt else "—"
        vol = q.get("volume")
        vol_str = f"{vol:,.0f}" if vol is not None else "—"

        print(
            f"{q.get('symbol', '?'):<8} "
            f"{f'${last:.2f}' if last is not None else '—':>10} "
            f"{chg_str:>10} {pct_str:>8}  {ext_str:>18}  {vol_str:>14}"
        )


if __name__ == "__main__":
    main()
