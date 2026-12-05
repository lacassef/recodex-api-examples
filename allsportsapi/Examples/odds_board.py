"""
Betting odds board: fetch all markets for a match, skip suspended markets,
convert fractional odds ("12/5") into decimal, American, and implied probability,
and display price movement (`change`) and line groups (`choiceGroup`).

Run:
    export RAPIDAPI_KEY="your_key_here"
    pip install requests
    python odds_board.py
    MATCH_ID=16363679 PROVIDER_ID=1 python odds_board.py
"""

import os
import sys
import time

import requests

HOST = os.environ.get("RAPIDAPI_HOST", "footapi7.p.rapidapi.com")
BASE_URL = f"https://{HOST}"
API_KEY = os.environ.get("RAPIDAPI_KEY")
SPORT_PREFIX = os.environ.get("SPORT_PREFIX", "")
PROVIDER_ID = os.environ.get("PROVIDER_ID", "1")
EVENT_SEGMENT = "event" if SPORT_PREFIX in ("/tennis", "/table-tennis", "/badminton", "/darts", "/snooker", "/padel", "/mma") else "match"


def get(path, *, max_retries=4, timeout=15):
    if not API_KEY:
        sys.exit("Set RAPIDAPI_KEY in your environment first.")

    headers = {"X-RapidAPI-Key": API_KEY, "X-RapidAPI-Host": HOST}
    backoff = 1.0
    for attempt in range(1, max_retries + 1):
        resp = requests.get(f"{BASE_URL}{path}", headers=headers, timeout=timeout)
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


def parse_fractional(frac):
    """Return (decimal_odds, american_str, implied_pct) from 'num/den'."""
    if not frac or "/" not in str(frac):
        return None
    num_s, den_s = str(frac).split("/", 1)
    num, den = float(num_s), float(den_s)
    if num <= 0 or den <= 0:
        return None
    dec = 1.0 + num / den
    prob = den / (num + den) * 100.0
    american = f"+{round(num / den * 100)}" if num >= den else f"-{round(den / num * 100)}"
    return dec, american, prob


def resolve_match_id():
    if os.environ.get("MATCH_ID"):
        return os.environ["MATCH_ID"]

    live = (get(f"/api{SPORT_PREFIX}/matches/live") or {}).get("events") or []
    if live:
        return live[0]["id"]

    seasons = (get(f"/api{SPORT_PREFIX}/tournament/17/seasons") or {}).get("seasons") or []
    if seasons:
        recent = (
            get(f"/api{SPORT_PREFIX}/tournament/17/season/{seasons[0]['id']}/matches/last/0")
            or {}
        ).get("events") or []
        if recent:
            return recent[-1]["id"]
    sys.exit("Could not find a match id; pass MATCH_ID=<id>.")


def main():
    match_id = resolve_match_id()
    data = get(f"/api{SPORT_PREFIX}/{EVENT_SEGMENT}/{match_id}/odds/{PROVIDER_ID}/all")
    if not data:
        print(f"No odds published for event {match_id} (HTTP 204).")
        return

    markets = [m for m in data.get("markets") or [] if not m.get("suspended")]
    print(f"Event {data.get('eventId', match_id)} — {len(markets)} active markets (provider {PROVIDER_ID})\n")

    change_arrow = {-1: "↓", 0: "=", 1: "↑"}
    for market in markets[:12]:
        line = f" ({market['choiceGroup']})" if market.get("choiceGroup") is not None else ""
        live_tag = " [LIVE]" if market.get("isLive") else ""
        print(f"{market.get('marketName')}{line} · {market.get('marketPeriod', '')}{live_tag}")
        for choice in market.get("choices") or []:
            frac = choice.get("fractionalValue", "—")
            conv = parse_fractional(frac)
            conv_str = f"dec {conv[0]:.2f} | {conv[1]:>5s} | {conv[2]:5.1f}%" if conv else ""
            arrow = change_arrow.get(choice.get("change", 0), " ")
            won = " ✓" if choice.get("winning") is True else ""
            print(f"  {choice.get('name', '?'):14s} {frac:>7s} {arrow}  {conv_str}{won}")
        print()


if __name__ == "__main__":
    main()
