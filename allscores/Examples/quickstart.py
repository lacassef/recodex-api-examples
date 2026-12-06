"""
Quickstart: authenticate, list active sports with live/total counts, and fetch
matches for a date, formatting scheduled (-1.0) vs live/finished scores.

Usage:
    export RAPIDAPI_KEY="your_key_here"
    pip install requests
    python quickstart.py
    SPORT=1 SCORE_DATE=05/12/2026 python quickstart.py
"""

import os
import sys
import time
from datetime import datetime, timezone

import requests

HOST = os.environ.get("RAPIDAPI_HOST", "allscores.p.rapidapi.com")
BASE_URL = f"https://{HOST}"
API_KEY = os.environ.get("RAPIDAPI_KEY")
SPORT = os.environ.get("SPORT", "1")
SCORE_DATE = os.environ.get(
    "SCORE_DATE", datetime.now(timezone.utc).strftime("%d/%m/%Y")
)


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


def format_score(side):
    """Format a competitor score, mapping pre-match -1.0 sentinels to '-'."""
    score = side.get("score")
    if score is None or score < 0:
        return "-"
    return f"{int(score)}" if float(score).is_integer() else f"{score}"


def main():
    sports_payload = get("/api/allscores/sports", params={"withCount": "true"}) or {}
    sports = [s for s in sports_payload.get("sports") or [] if s.get("totalGames", 0) > 0]
    print("Active sports:")
    for s in sports[:8]:
        print(
            f"  [{s['id']}] {s['name']:<14} total={s.get('totalGames', 0):<4} "
            f"live={s.get('liveGames', 0)}"
        )

    scores_payload = get(
        "/api/allscores/games-scores",
        params={
            "sport": SPORT,
            "startDate": SCORE_DATE,
            "endDate": SCORE_DATE,
            "langId": "1",
        },
    )
    if not scores_payload or not scores_payload.get("games"):
        print(f"\nNo games returned for sport={SPORT} on {SCORE_DATE}.")
        return

    games = scores_payload["games"]
    print(f"\nMatches for sport={SPORT} on {SCORE_DATE} ({len(games)} total):")
    for g in games[:15]:
        home = g.get("homeCompetitor") or {}
        away = g.get("awayCompetitor") or {}
        home_mark = "*" if home.get("isWinner") else " "
        away_mark = "*" if away.get("isWinner") else " "
        comp = g.get("competitionDisplayName") or f"Comp {g.get('competitionId')}"
        status = g.get("statusText") or ""
        print(
            f"  {g['id']}  {comp:<22}  "
            f"{home_mark}{home.get('name', '?'):<20} "
            f"{format_score(home)}:{format_score(away)} "
            f"{away.get('name', '?'):<20}{away_mark}  [{status}]"
        )


if __name__ == "__main__":
    main()
