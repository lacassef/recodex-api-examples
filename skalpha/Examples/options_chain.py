"""
Options chain: resolve a ticker's numeric id and spot price, fetch
option expirations (M/D/YYYY), convert to YYYY-MM-DD for /options/chain,
compute Put/Call volume & OI ratios, and print an ATM Calls | Strike | Puts table.

Usage:
    export RAPIDAPI_KEY="your_key_here"
    pip install requests
    python options_chain.py
    SYMBOL=AAPL EXPIRATION=2026-12-18 python options_chain.py
"""

import os
import sys
import time
from datetime import date

import requests

HOST = os.environ.get("RAPIDAPI_HOST", "skalpha1.p.rapidapi.com")
BASE_URL = f"https://{HOST}"
API_KEY = os.environ.get("RAPIDAPI_KEY")
SYMBOL = os.environ.get("SYMBOL", "AAPL")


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


def mdy_to_iso(mdy_str):
    month, day, year = mdy_str.split("/")
    return f"{int(year):04d}-{int(month):02d}-{int(day):02d}"


def main():
    quote_res = get("/api/skalpha/quotes/realtime", params={"sa_slugs": SYMBOL.lower()}) or {}
    quotes = quote_res.get("real_time_quotes") or []
    if not quotes:
        sys.exit(f"Could not resolve quote for '{SYMBOL}'.")

    q = quotes[0]
    ticker_id = q["ticker_id"]
    spot = q.get("last") or q.get("close")

    exp_payload = get(f"/api/skalpha/symbols/{SYMBOL}/option-expirations")
    raw_dates = (((exp_payload or {}).get("data") or {}).get("attributes") or {}).get("dates") or []
    if not raw_dates:
        sys.exit(f"No option expirations found for {SYMBOL}.")

    iso_dates = sorted(mdy_to_iso(d) for d in raw_dates)
    today_iso = date.today().isoformat()
    chosen_exp = os.environ.get("EXPIRATION") or next(
        (d for d in iso_dates if d >= today_iso), iso_dates[-1]
    )

    chain_payload = get(
        "/api/skalpha/options/chain",
        params={"ticker_id": ticker_id, "expiration_date": chosen_exp},
    )
    contracts = (chain_payload or {}).get("options") or []
    if not contracts:
        print(f"No contracts returned for {SYMBOL} on {chosen_exp} (204).")
        return

    calls = {c["strike_price"]: c for c in contracts if c.get("option_type") == "call"}
    puts = {c["strike_price"]: c for c in contracts if c.get("option_type") == "put"}
    strikes = sorted(set(calls) | set(puts))

    call_vol = sum(c.get("volume") or 0 for c in calls.values())
    put_vol = sum(p.get("volume") or 0 for p in puts.values())
    call_oi = sum(c.get("open_interest") or 0 for c in calls.values())
    put_oi = sum(p.get("open_interest") or 0 for p in puts.values())

    print(f"{SYMBOL.upper()} Options Chain — Expiration {chosen_exp} (Spot: ${spot:.2f})")
    print(
        f"Calls Vol/OI: {call_vol:,} / {call_oi:,}  |  "
        f"Puts Vol/OI: {put_vol:,} / {put_oi:,}  |  "
        f"P/C OI Ratio: {(put_oi / call_oi):.2f}\n" if call_oi else ""
    )

    atm_idx = min(range(len(strikes)), key=lambda i: abs(strikes[i] - spot))
    window = strikes[max(0, atm_idx - 5) : min(len(strikes), atm_idx + 6)]

    print(f"{'Call Bid/Ask':>15} {'Call OI':>8} {'ITM':>3} | {'Strike':>8} | {'ITM':<3} {'Put Bid/Ask':<15} {'Put OI':>8}")
    print("-" * 74)
    for k in window:
        c = calls.get(k) or {}
        p = puts.get(k) or {}
        c_ba = f"{c.get('bid', 0):.2f}/{c.get('ask', 0):.2f}" if c else "—"
        p_ba = f"{p.get('bid', 0):.2f}/{p.get('ask', 0):.2f}" if p else "—"
        c_itm = "*" if c.get("in_the_money") else ""
        p_itm = "*" if p.get("in_the_money") else ""
        print(
            f"{c_ba:>15} {c.get('open_interest', 0):>8,} {c_itm:>3} | "
            f"{k:>8.2f} | "
            f"{p_itm:<3} {p_ba:<15} {p.get('open_interest', 0):>8,}"
        )


if __name__ == "__main__":
    main()
