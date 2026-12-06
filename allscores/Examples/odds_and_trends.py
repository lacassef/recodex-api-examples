"""
Odds and trends: fetch game bet lines (decimal/fractional/American + opening
movement), best-odds comparisons, statistical betting trends, and competition
outright winner markets.

Usage:
    export RAPIDAPI_KEY="your_key_here"
    pip install requests
    python odds_and_trends.py
    GAME_ID=4741962 COMPETITION_ID=7 python odds_and_trends.py
"""

import os
import sys
import time

import requests

HOST = os.environ.get("RAPIDAPI_HOST", "allscores.p.rapidapi.com")
BASE_URL = f"https://{HOST}"
API_KEY = os.environ.get("RAPIDAPI_KEY")
GAME_ID = os.environ.get("GAME_ID", "4741962")
COMPETITION_ID = os.environ.get("COMPETITION_ID", "7")


def get(path, *, params=None, max_retries=4, timeout=25):
    """GET an AllScores path, returning parsed JSON or None for 204 No Content."""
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
            time.sleep(wait)
            backoff *= 2
            continue

        resp.raise_for_status()
    return None


def main():
    bet_lines = get("/api/allscores/game-bet-line", params={"games": GAME_ID}) or {}
    bookmakers = {b["id"]: b.get("name", "?") for b in bet_lines.get("bookmakers") or []}
    print(f"Game bet lines for game={GAME_ID} ({len(bet_lines.get('lines') or [])} lines):")
    for line in (bet_lines.get("lines") or [])[:4]:
        lt = (line.get("lineType") or {}).get("name") or f"Type {line.get('lineTypeId')}"
        bm = bookmakers.get(line.get("bookmakerId"), f"Book {line.get('bookmakerId')}")
        opts = []
        for o in line.get("options") or []:
            rate = (o.get("rate") or {})
            orig = (o.get("originalRate") or {})
            opts.append(
                f"{o.get('name')}: {rate.get('decimal')} ({rate.get('american')}, open {orig.get('decimal')})"
            )
        print(f"  {lt:<22} [{bm}] -> {' | '.join(opts)}")

    best = get("/api/allscores/best-odds", params={"games": GAME_ID}) or {}
    print(f"\nBest odds markets returned: {len(best.get('lines') or [])}")

    trends_res = get("/api/allscores/trends", params={"games": GAME_ID}) or {}
    trends = trends_res.get("trends") or []
    print(f"\nStatistical trends ({len(trends)}):")
    for t in trends[:5]:
        dec = ((t.get("odds") or {}).get("rate") or {}).get("decimal")
        pct = t.get("percentage")
        pct_str = f" ({pct * 100:.0f}%)" if pct is not None else ""
        print(f"  - {t.get('text')}{pct_str} -> {t.get('betCTA')} @ {dec}")

    outrights = get("/api/allscores/bets-outrights", params={"competitions": COMPETITION_ID}) or {}
    blocks = outrights.get("data") or []
    if blocks:
        table = ((blocks[0].get("tables") or [None])[0]) or {}
        print(f"\nOutrights ({table.get('name', blocks[0].get('title', ''))}):")
        for row in (table.get("rows") or [])[:6]:
            vals = {cv["id"]: cv.get("value") or {} for cv in row.get("columnValues") or []}
            odds = ((vals.get(2) or {}).get("odds") or {}).get("rate") or {}
            line_id = (row.get("detailsRequest") or {}).get("lineId")
            print(
                f"  {row.get('name', '?'):<20} dec={odds.get('decimal', '—'):<5} "
                f"amer={odds.get('american', '—'):<6} lineId={line_id}"
            )


if __name__ == "__main__":
    main()
