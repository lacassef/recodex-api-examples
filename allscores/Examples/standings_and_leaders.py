"""
Standings and season leaders: load a competition's active season & stage,
print the league table with qualification/relegation zones, list top scorers
from `/stats`, and page backwards through `/results` -> `/paging` without
double-encoding the cursor.

Usage:
    export RAPIDAPI_KEY="your_key_here"
    pip install requests
    python standings_and_leaders.py
    COMPETITION_ID=7 python standings_and_leaders.py
"""

import os
import sys
import time
from urllib.parse import unquote

import requests

HOST = os.environ.get("RAPIDAPI_HOST", "allscores.p.rapidapi.com")
BASE_URL = f"https://{HOST}"
API_KEY = os.environ.get("RAPIDAPI_KEY")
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
    comp_res = get(
        "/api/allscores/competition-details", params={"competition": COMPETITION_ID}
    ) or {}
    comp = (comp_res.get("competitions") or [None])[0]
    if not comp:
        print(f"Competition {COMPETITION_ID} not found.")
        return

    season_num = comp.get("currentSeasonNum")
    stage_num = comp.get("currentStageNum")
    print(f"{comp.get('name')}  (season={season_num}, stage={stage_num})\n")

    standings_res = get(
        "/api/allscores/competition-standings",
        params={"competition": COMPETITION_ID, "seasonNum": season_num, "stageNum": stage_num},
    ) or {}
    tables = standings_res.get("standings") or []
    if tables:
        table = tables[0]
        dest_map = {d["num"]: d["name"] for d in table.get("destinations") or []}
        print(f"{'#':>2} {'Team':<22} {'P':>3} {'W':>3} {'D':>3} {'L':>3} {'GD':>4} {'PTS':>4}  Zone")
        print("-" * 74)
        for row in table.get("rows") or []:
            team = (row.get("competitor") or {}).get("name") or "?"
            gd = row.get("ratio", 0)
            pts = row.get("points", 0)
            zone = dest_map.get(row.get("destinationNum"), "")
            print(
                f"{row.get('position', 0):>2} {team:<22} "
                f"{row.get('gamePlayed', 0):>3} {row.get('gamesWon', 0):>3} "
                f"{row.get('gamesEven', 0):>3} {row.get('gamesLost', 0):>3} "
                f"{int(gd):>+4} {int(pts):>4}  {zone}"
            )

    stats_res = get("/api/allscores/stats", params={"competition": COMPETITION_ID}) or {}
    leaders = (stats_res.get("stats") or {}).get("athletesStats") or []
    if leaders:
        first = leaders[0]
        print(f"\nTop {first.get('name', 'Leaders')}:")
        for idx, row in enumerate((first.get("rows") or [])[:5], 1):
            ent = row.get("entity") or {}
            val = ((row.get("stats") or [{}])[0]).get("value", "-")
            print(f"  {idx}. {ent.get('name', '?'):<22} {val}")

    page1 = get("/api/allscores/results", params={"competitions": COMPETITION_ID}) or {}
    next_cursor = (page1.get("paging") or {}).get("nextPage")
    print(f"\nResults page 1 games: {len(page1.get('games') or [])}")
    if next_cursor:
        # Decode once before passing via params={} so %3D/%26 are not double-encoded.
        page2 = get("/api/allscores/paging", params={"paging": unquote(next_cursor)}) or {}
        print(f"Results page 2 games: {len(page2.get('games') or [])}")


if __name__ == "__main__":
    main()
