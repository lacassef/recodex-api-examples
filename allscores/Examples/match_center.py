"""
Match center: assemble details, key events, team stats, starting lineups, top
xG shots, head-to-head meetings, and play-by-play commentary for one game.

Demonstrates:
- Mapping `events[].playerId` / `chartEvents.events[].playerId` to `members[].id`
- Extracting `fixtureid` from `game.playByPlay.feedURL` before calling
  `/api/allscores/playbyplay-comments`

Usage:
    export RAPIDAPI_KEY="your_key_here"
    pip install requests
    python match_center.py
    GAME_ID=4741968 python match_center.py
"""

import os
import sys
import time
from urllib.parse import parse_qs, urlparse

import requests

HOST = os.environ.get("RAPIDAPI_HOST", "allscores.p.rapidapi.com")
BASE_URL = f"https://{HOST}"
API_KEY = os.environ.get("RAPIDAPI_KEY")
GAME_ID = os.environ.get("GAME_ID", "4741968")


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


def fmt_score(val):
    """Render negative pre-match sentinel scores as '-'."""
    if val is None or val < 0:
        return "-"
    return f"{int(val)}" if float(val).is_integer() else f"{val}"


def main():
    details = get("/api/allscores/game-details", params={"gameId": GAME_ID, "langId": "1"}) or {}
    game = details.get("game")
    if not game:
        print(f"No game details found for gameId={GAME_ID}.")
        return

    home = game.get("homeCompetitor") or {}
    away = game.get("awayCompetitor") or {}
    venue = (game.get("venue") or {}).get("name") or "—"
    print(
        f"{home.get('name')} {fmt_score(home.get('score'))} - "
        f"{fmt_score(away.get('score'))} {away.get('name')}  "
        f"({game.get('competitionDisplayName')} | {game.get('statusText')} | {venue})"
    )

    member_by_id = {m["id"]: m.get("name", "?") for m in game.get("members") or []}
    print("\nMajor timeline events:")
    for ev in game.get("events") or []:
        if not ev.get("isMajor"):
            continue
        ev_name = (ev.get("eventType") or {}).get("name") or "Event"
        player = member_by_id.get(ev.get("playerId"), f"#{ev.get('playerId')}")
        print(f"  {ev.get('gameTimeDisplay', ''):>6}  {ev_name:<18}  {player}")

    stats_payload = get(
        "/api/allscores/game-stats", params={"games": GAME_ID, "onlyIsMajor": "true"}
    ) or {}
    paired = {}
    for row in stats_payload.get("statistics") or []:
        paired.setdefault(row["id"], {"name": row["name"]})[row["competitorId"]] = row["value"]

    print("\nMajor team stats:")
    for stat in list(paired.values())[:8]:
        print(
            f"  {stat.get(home.get('id'), '—'):>6}  {stat['name']:<26}  "
            f"{stat.get(away.get('id'), '—'):<6}"
        )

    lineups = get("/api/allscores/game-lineups", params={"gameId": GAME_ID}) or {}
    lu_members = {m["id"]: m for m in lineups.get("members") or []}
    shots = (lineups.get("chartEvents") or {}).get("events") or []
    print(f"\nLineups loaded: {len(lu_members)} players | Shot events: {len(shots)}")
    top_shots = sorted(shots, key=lambda s: float(s.get("xg") or 0), reverse=True)[:5]
    for sh in top_shots:
        shooter = (lu_members.get(sh.get("playerId")) or {}).get("name") or "?"
        outcome = (sh.get("outcome") or {}).get("name") or "?"
        print(
            f"  {sh.get('time', ''):>7}  xG {sh.get('xg', '0'):<4}  "
            f"{outcome:<8}  {shooter} ({sh.get('bodyPart', '')})"
        )

    h2h = get("/api/allscores/h2h", params={"gameId": GAME_ID}) or {}
    h2h_games = (h2h.get("game") or {}).get("h2hGames") or []
    print(f"\nHead-to-head meetings ({len(h2h_games)}):")
    for m in h2h_games[:5]:
        mh, ma = m.get("homeCompetitor") or {}, m.get("awayCompetitor") or {}
        print(
            f"  {m.get('startTime', '')[:10]}  {mh.get('name')} "
            f"{fmt_score(mh.get('score'))}:{fmt_score(ma.get('score'))} {ma.get('name')}"
        )

    feed_url = (game.get("playByPlay") or {}).get("feedURL")
    if feed_url:
        fixture_id = (parse_qs(urlparse(feed_url).query).get("fixtureid") or [None])[0]
        if fixture_id:
            pbp = get(
                "/api/allscores/playbyplay-comments",
                params={"fixtureid": fixture_id, "sportifiergameid": GAME_ID, "lang": "1"},
            ) or {}
            msgs = pbp.get("Messages") or []
            print(f"\nLatest commentary ({len(msgs)} messages):")
            for msg in msgs[:4]:
                minute = msg.get("Timeline") or "-"
                print(f"  {minute:>4}'  {msg.get('Comment')}")


if __name__ == "__main__":
    main()
