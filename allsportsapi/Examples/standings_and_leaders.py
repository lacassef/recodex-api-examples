"""
Standings and season player leaders for a competition.

Uses `uniqueTournament.id` (default 17 = Premier League):
  1. Fetch seasons and pick the latest (or pass SEASON_ID).
  2. Print the standings table (/standings/total).
  3. Print the top 10 rated players using `group=summary` and 1-based `page`.

Run:
    export RAPIDAPI_KEY="your_key_here"
    pip install requests
    python standings_and_leaders.py
    TOURNAMENT_ID=8 python standings_and_leaders.py
"""

import os
import sys
import time

import requests

HOST = os.environ.get("RAPIDAPI_HOST", "footapi7.p.rapidapi.com")
BASE_URL = f"https://{HOST}"
API_KEY = os.environ.get("RAPIDAPI_KEY")
SPORT_PREFIX = os.environ.get("SPORT_PREFIX", "")
TOURNAMENT_ID = os.environ.get("TOURNAMENT_ID", "17")


def get(path, *, params=None, max_retries=4, timeout=15):
    if not API_KEY:
        sys.exit("Set RAPIDAPI_KEY in your environment first.")

    headers = {"X-RapidAPI-Key": API_KEY, "X-RapidAPI-Host": HOST}
    backoff = 1.0
    for attempt in range(1, max_retries + 1):
        resp = requests.get(f"{BASE_URL}{path}", headers=headers, params=params, timeout=timeout)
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
    season_id = os.environ.get("SEASON_ID")
    season_name = f"Season {season_id}"
    if not season_id:
        seasons = (get(f"/api{SPORT_PREFIX}/tournament/{TOURNAMENT_ID}/seasons") or {}).get("seasons") or []
        if not seasons:
            sys.exit(f"No seasons found for uniqueTournament {TOURNAMENT_ID}.")
        season_id = seasons[0]["id"]
        season_name = seasons[0].get("name", season_name)

    standings_data = get(
        f"/api{SPORT_PREFIX}/tournament/{TOURNAMENT_ID}/season/{season_id}/standings/total"
    )
    tables = (standings_data or {}).get("standings") or []
    print(f"{season_name} (uniqueTournament={TOURNAMENT_ID}, season={season_id})\n")
    for table in tables:
        print(f"=== {table.get('name', 'Standings')} ===")
        print(f"{'#':>2} {'Team':24s} {'P':>3} {'W':>3} {'D':>3} {'L':>3} {'GF:GA':>7} {'Pts':>4}  Zone")
        for row in table.get("rows") or []:
            team = (row.get("team") or {}).get("name", "?")
            gf_ga = f"{row.get('scoresFor', 0)}:{row.get('scoresAgainst', 0)}"
            promo = (row.get("promotion") or {}).get("text", "")
            print(
                f"{row.get('position', 0):>2} {team[:24]:24s} "
                f"{row.get('matches', 0):>3} {row.get('wins', 0):>3} "
                f"{row.get('draws', 0):>3} {row.get('losses', 0):>3} "
                f"{gf_ga:>7} {row.get('points', 0):>4}  {promo}"
            )
        print()

    # Season player statistics: page starts at 1; pass group or fields for stat columns.
    leaders = get(
        f"/api{SPORT_PREFIX}/tournament/{TOURNAMENT_ID}/season/{season_id}/statistics",
        params={"page": 1, "limit": 10, "order": "-rating", "group": "summary"},
    )
    if leaders and leaders.get("results"):
        print(f"Top rated players (page {leaders.get('page', 1)}/{leaders.get('pages', '?')}):")
        for idx, row in enumerate(leaders["results"], 1):
            player = (row.get("player") or {}).get("name", "?")
            team = (row.get("team") or {}).get("name", "?")
            rating = row.get("rating", "—")
            goals = row.get("goals", 0)
            assists = row.get("assists", 0)
            print(f"  {idx:>2}. {player:24s} ({team:20s})  rating={rating}  G={goals} A={assists}")


if __name__ == "__main__":
    main()
