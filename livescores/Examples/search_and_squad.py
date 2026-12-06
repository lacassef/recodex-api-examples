"""
Search and squad: search for a club, load squad sections & player stats,
decode parallel-array transfer records, and inspect a player profile feed.

Usage:
    export RAPIDAPI_KEY="your_key_here"
    pip install requests
    python search_and_squad.py
    QUERY=arsenal PLAYER_ID=dGbUhw9m python search_and_squad.py
"""

import os
import sys
import time
from datetime import datetime, timezone

import requests

HOST = os.environ.get("RAPIDAPI_HOST", "livescoresapi.p.rapidapi.com")
BASE_URL = f"https://{HOST}"
API_KEY = os.environ.get("RAPIDAPI_KEY")
QUERY = os.environ.get("QUERY", "arsenal")
PLAYER_ID = os.environ.get("PLAYER_ID", "dGbUhw9m")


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


def decode_parallel_transfers(records):
    """Decode `property_type[]` + `property_value[]` on `/participants/{id}/transfers`."""
    moves = []
    for rec in records or []:
        f = rec.get("fields") or {}
        ptypes = f.get("property_type") or []
        pvals = f.get("property_value") or []
        cur = {}
        for k, v in zip(ptypes, pvals):
            if k == "PID":
                if cur.get("PID"):
                    moves.append(cur)
                cur = {"PID": v}
            elif k == "VA" and "PID" in cur and "player" not in cur:
                cur["player"] = v
            elif k == "DATE":
                cur["date"] = v
            elif k in ("TD", "TT", "TJ", "CRNA"):
                cur[k] = v
            elif k == "TURL" and "target_url" not in cur and "PID" not in cur:
                cur["target_url"] = v
            elif k == "TURL" and "PID" in cur:
                cur["origin_url"] = v
        if cur.get("PID"):
            moves.append(cur)
    return moves


def main():
    results = get("/api/livescores/search", params={"q": QUERY}) or []
    print(f"Search '{QUERY}' returned {len(results)} entities:")
    for item in results[:5]:
        typ = (item.get("type") or {}).get("name") or "?"
        country = (item.get("defaultCountry") or {}).get("name") or ""
        print(f"  {item['id']:<10} [{typ}] {item['name']} ({country})")

    teams = [x for x in results if (x.get("type") or {}).get("id") == 2]
    if teams:
        team = teams[0]
        tid, slug = team["id"], team["url"]
        squad = get(
            f"/api/livescores/participants/{tid}/squad",
            params={"path": f"team/{slug}/{tid}"},
        ) or {}
        print(f"\nSquad for {team['name']} ({tid}):")
        for sec in squad.get("sections") or []:
            rows = sec.get("rows") or []
            print(f"  {sec.get('name')} ({len(rows)}):")
            for r in rows[:3]:
                cells = r.get("cells") or {}
                print(
                    f"    #{cells.get('jersey', '-'):<3} {cells.get('player', '?'):<24} "
                    f"apps={cells.get('matchesPlayed', '0')} G={cells.get('goal', '0')}"
                )

        tr_res = get(
            f"/api/livescores/participants/{tid}/transfers",
            params={"tab": "1", "page": "1"},
        ) or {}
        moves = decode_parallel_transfers(tr_res.get("records"))
        print(f"\nRecent transfers ({len(moves)} decoded):")
        for m in moves[:5]:
            dt = (
                datetime.fromtimestamp(int(m["date"]), tz=timezone.utc).strftime("%Y-%m-%d")
                if str(m.get("date", "")).isdigit()
                else "—"
            )
            print(
                f"  {dt}  {m.get('TD', ''):<4} {m.get('player', '?'):<24} "
                f"{m.get('TT', '')} {m.get('TJ', '')}"
            )

    profile = get(f"/api/livescores/players/{PLAYER_ID}/profile") or {}
    info = (profile.get("header") or {}).get("dcapiparticipantindexes_team_info") or []
    if info:
        print(
            f"\nPlayer profile ({PLAYER_ID}): "
            f"{info[8] if len(info) > 8 else info[1]} | "
            f"{info[2] if len(info) > 2 else ''} | {info[9] if len(info) > 9 else ''}"
        )


if __name__ == "__main__":
    main()
