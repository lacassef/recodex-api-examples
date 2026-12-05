"""
Search and resolve a team or player profile:
  1. GET /api/search/all?q={text}&page=0 (0-based paging).
  2. Pick the first team (or player) from `results` and load its detail,
     near fixtures, and transfers (or player characteristics).

Run:
    export RAPIDAPI_KEY="your_key_here"
    pip install requests
    python search_and_profile.py
    QUERY="arsenal" SPORT="football" python search_and_profile.py
"""

import os
import sys
import time

import requests

HOST = os.environ.get("RAPIDAPI_HOST", "footapi7.p.rapidapi.com")
BASE_URL = f"https://{HOST}"
API_KEY = os.environ.get("RAPIDAPI_KEY")
QUERY = os.environ.get("QUERY", "arsenal")
SPORT = os.environ.get("SPORT", "")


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
    params = {"q": QUERY, "page": 0}
    if SPORT:
        params["sport"] = SPORT

    results = (get("/api/search/all", params=params) or {}).get("results") or []
    print(f"Search '{QUERY}' -> {len(results)} results (showing top 8):")
    for item in results[:8]:
        ent = item.get("entity") or {}
        print(f"  [{item.get('type', '?'):16s}] id={ent.get('id')}  {ent.get('name', '?')}")

    team_hit = next((r["entity"] for r in results if r.get("type") == "team"), None)
    if team_hit:
        tid = team_hit["id"]
        detail = (get(f"/api/team/{tid}") or {}).get("team") or {}
        venue = (detail.get("venue") or {}).get("name", "—")
        manager = (detail.get("manager") or {}).get("name", "—")
        print(f"\nTeam profile: {detail.get('name')} (id={tid})")
        print(f"  Manager: {manager} | Venue: {venue}")

        near = get(f"/api/team/{tid}/matches/near") or {}
        for key in ("previousEvent", "nextEvent"):
            ev = near.get(key)
            if ev:
                h = (ev.get("homeTeam") or {}).get("name", "?")
                a = (ev.get("awayTeam") or {}).get("name", "?")
                print(f"  {key}: {h} vs {a} ({(ev.get('status') or {}).get('description', '')})")

        transfers = get(f"/api/team/{tid}/transfers") or {}
        tin = transfers.get("transfersIn") or []
        tout = transfers.get("transfersOut") or []
        print(f"  Transfers: {len(tin)} in, {len(tout)} out")
        for tr in tin[:3]:
            p = (tr.get("player") or {}).get("name", "?")
            print(f"    IN: {p} from {tr.get('fromTeamName', '?')} ({tr.get('transferFeeDescription', '-')})")
        return

    player_hit = next((r["entity"] for r in results if r.get("type") == "player"), None)
    if player_hit:
        pid = player_hit["id"]
        detail = (get(f"/api/player/{pid}") or {}).get("player") or {}
        team = (detail.get("team") or {}).get("name", "—")
        print(f"\nPlayer profile: {detail.get('name')} (id={pid}, team={team}, pos={detail.get('position')})")
        chars = get(f"/api/player/{pid}/characteristics") or {}
        print(f"  Positions: {chars.get('positions', [])} | Strengths: {len(chars.get('positive') or [])}")


if __name__ == "__main__":
    main()
