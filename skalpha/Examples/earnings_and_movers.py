"""
Market movers & earnings calendar: fetch /day-watch top gainers/losers,
batch-enrich them with live /quotes/realtime prices, then query a 7-day
/earnings-calendar/days window and inspect /earnings-calendar/tickers for the
busiest day.

Usage:
    export RAPIDAPI_KEY="your_key_here"
    pip install requests
    python earnings_and_movers.py
"""

import os
import sys
import time
from datetime import date, timedelta

import requests

HOST = os.environ.get("RAPIDAPI_HOST", "skalpha1.p.rapidapi.com")
BASE_URL = f"https://{HOST}"
API_KEY = os.environ.get("RAPIDAPI_KEY")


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
    dw = get("/api/skalpha/day-watch", params={"sort": "percent_change"}) or {}
    attrs = (dw.get("data") or {}).get("attributes") or {}
    gainers = (attrs.get("top_gainers") or [])[:5]
    losers = (attrs.get("top_losers") or [])[:5]

    ids = ",".join(str(x["id"]) for x in gainers + losers)
    quotes_by_id = {}
    if ids:
        q_res = get("/api/skalpha/quotes/realtime", params={"sa_ids": ids}) or {}
        for q in q_res.get("real_time_quotes") or []:
            quotes_by_id[str(q["sa_id"])] = q

    for label, group in (("Top Gainers", gainers), ("Top Losers", losers)):
        print(f"=== {label} ===")
        for item in group:
            q = quotes_by_id.get(str(item["id"])) or {}
            last, prev = q.get("last"), q.get("prev_close")
            pct = f"{(last - prev) / prev * 100:+.2f}%" if last is not None and prev else "—"
            price = f"${last:.2f}" if last is not None else "—"
            print(f"  {item['slug']:<8} {item['name'][:34]:<34} {price:>10}  {pct:>8}")
        print()

    start = date.today() - timedelta(days=3)
    end = date.today() + timedelta(days=4)
    days_res = get(
        "/api/skalpha/earnings-calendar/days",
        params={
            "filter_start_date": start.isoformat(),
            "filter_end_date": end.isoformat(),
            "filter_with_rating": "false",
            "filter_currency": "USD",
        },
    )
    days = (days_res or {}).get("data") or []
    if not days:
        print("No earnings calendar days in range (204).")
        return

    print("=== Earnings Calendar Window ===")
    for d in days:
        da = d.get("attributes") or {}
        top = ", ".join((da.get("top_companies") or [])[:5])
        print(f"  {da.get('date')}  ({da.get('ticker_count', 0):>3} companies)  top: {top}")

    busiest = max(days, key=lambda d: (d.get("attributes") or {}).get("ticker_count", 0))
    selected = busiest["attributes"]["date"]
    tickers_res = get(
        "/api/skalpha/earnings-calendar/tickers",
        params={
            "filter_selected_date": selected,
            "filter_with_rating": "false",
            "filter_currency": "USD",
        },
    )
    tickers = (tickers_res or {}).get("data") or []
    print(f"\nTop reporters on {selected}:")
    for t in tickers[:8]:
        ta = t.get("attributes") or {}
        mcap = ta.get("marketcap")
        mcap_str = f"${mcap / 1e9:.1f}B" if mcap else "—"
        print(
            f"  {ta.get('slug', '?'):<8} {ta.get('name', '?')[:30]:<30} "
            f"{mcap_str:>9}  {ta.get('release_time') or 'TBD'}"
        )


if __name__ == "__main__":
    main()
