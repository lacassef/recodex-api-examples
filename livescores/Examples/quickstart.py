"""
Quickstart: authenticate, fetch a daily scoreboard feed, and parse stateful
tournament header + event records cleanly.

Usage:
    export RAPIDAPI_KEY="your_key_here"
    pip install requests
    python quickstart.py
    SPORT_ID=1 DAY_OFFSET=-1 python quickstart.py
"""

import os
import sys
import time

import requests

HOST = os.environ.get("RAPIDAPI_HOST", "livescoresapi.p.rapidapi.com")
BASE_URL = f"https://{HOST}"
API_KEY = os.environ.get("RAPIDAPI_KEY")
SPORT_ID = os.environ.get("SPORT_ID", "1")
DAY_OFFSET = os.environ.get("DAY_OFFSET", "0")

STATUS_LABEL = {"1": "Sched", "2": "Live", "3": "FT"}


def get(path, *, params=None, max_retries=4, timeout=25):
    """GET a LivescoresAPI path, returning parsed JSON or None for 204."""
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
    payload = get(
        f"/api/livescores/sports/{SPORT_ID}/scoreboard",
        params={"dayOffset": DAY_OFFSET, "lang": "en"},
    )
    if not payload or not payload.get("records"):
        print(f"No matches returned for sportId={SPORT_ID}, dayOffset={DAY_OFFSET}.")
        return

    grouped = []
    current = None
    for rec in payload["records"]:
        f = rec.get("fields") or {}
        if "sharedindexes_tournament_name" in f and "sharedindexes_event_id" not in f:
            current = {
                "name": f["sharedindexes_tournament_name"],
                "tournamentId": f.get("tournament_id"),
                "stageId": f.get("sharedindexes_tournament_stage_id"),
                "matches": [],
            }
            grouped.append(current)
        elif "sharedindexes_event_id" in f and current is not None:
            current["matches"].append(f)

    total = sum(len(t["matches"]) for t in grouped)
    print(f"Loaded {total} matches across {len(grouped)} competitions (feed={payload.get('feed')}):\n")
    for tour in grouped[:5]:
        print(f"{tour['name']}  (tournamentId={tour['tournamentId']}, stageId={tour['stageId']})")
        for m in tour["matches"][:6]:
            home = m.get("home_name") or m.get("CX") or "?"
            away = m.get("away_name") or "?"
            hs = m.get("sharedindexes_home_current_result")
            as_ = m.get("sharedindexes_away_current_result")
            score = f"{hs}:{as_}" if isinstance(hs, str) and isinstance(as_, str) else "-:-"
            st = STATUS_LABEL.get(str(m.get("CR")), m.get("CR") or "?")
            print(f"  [{st:<5}] {m['sharedindexes_event_id']}  {home:<20} {score:>5}  {away}")


if __name__ == "__main__":
    main()
