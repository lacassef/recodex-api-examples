"""
Match center: fetch one match's core event, timeline incidents, lineups,
team statistics, and head-to-head history using customId.

Usage:
    export RAPIDAPI_KEY="your_key_here"
    pip install requests
    python match_center.py                    # auto-picks a live or recent Premier League match
    MATCH_ID=16363679 python match_center.py  # inspect a specific match id

See ../Workflows.md#one-match and ../Models/README.md for response shapes.
"""

import os
import sys
import time

import requests

HOST = os.environ.get("RAPIDAPI_HOST", "footapi7.p.rapidapi.com")
BASE_URL = f"https://{HOST}"
API_KEY = os.environ.get("RAPIDAPI_KEY")
SPORT_PREFIX = os.environ.get("SPORT_PREFIX", "")


def get(path, *, params=None, max_retries=4, timeout=15):
    """GET an API path, returning parsed JSON or None for 204 No Content."""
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
            wait = float(resp.headers.get("Retry-After", backoff))
            time.sleep(wait)
            backoff *= 2
            continue
        resp.raise_for_status()
    return None


def resolve_match_id():
    """Return MATCH_ID from env, or pick a live / recent Premier League match."""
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


def format_incident(inc):
    """Turn one Incident item into a concise timeline line."""
    itype = inc.get("incidentType")
    minute = inc.get("time", "")
    added = inc.get("addedTime")
    clock = f"{minute}+{added}'" if added and added != 999 else f"{minute}'"
    side = "H" if inc.get("isHome") else "A"

    if itype == "period":
        return f"  [{inc.get('text', '')}] {inc.get('homeScore', '')}-{inc.get('awayScore', '')}"
    if itype == "goal":
        scorer = (inc.get("player") or {}).get("name", "?")
        assist = (inc.get("assist1") or {}).get("name")
        extra = f" (ast: {assist})" if assist else ""
        return f"  {clock:>6} [{side}] GOAL {scorer}{extra} -> {inc.get('homeScore')}-{inc.get('awayScore')}"
    if itype == "card":
        player = (inc.get("player") or {}).get("name") or inc.get("playerName", "?")
        reason = f" ({inc['reason']})" if inc.get("reason") else ""
        return f"  {clock:>6} [{side}] {inc.get('incidentClass', 'card').upper()} {player}{reason}"
    if itype == "substitution":
        p_in = (inc.get("playerIn") or {}).get("name", "?")
        p_out = (inc.get("playerOut") or {}).get("name", "?")
        inj = " [injury]" if inc.get("injury") else ""
        return f"  {clock:>6} [{side}] SUB {p_in} for {p_out}{inj}"
    if itype == "injuryTime":
        return f"  {clock:>6} +{inc.get('length', 0)} min added time"
    return f"  {clock:>6} {itype}: {inc.get('incidentClass') or inc.get('text') or ''}"


def main():
    match_id = resolve_match_id()
    event = (get(f"/api{SPORT_PREFIX}/match/{match_id}") or {}).get("event")
    if not event:
        sys.exit(f"Match {match_id} returned no data (204).")

    home = (event.get("homeTeam") or {}).get("name", "?")
    away = (event.get("awayTeam") or {}).get("name", "?")
    hs = (event.get("homeScore") or {}).get("current", "-")
    aws = (event.get("awayScore") or {}).get("current", "-")
    status = (event.get("status") or {}).get("description", "")
    venue = (event.get("venue") or {}).get("name", "—")
    referee = (event.get("referee") or {}).get("name", "—")
    custom_id = event.get("customId")

    print(f"{home} {hs} - {aws} {away}  ({status})")
    print(f"Match id: {event['id']} | customId: {custom_id} | Venue: {venue} | Referee: {referee}\n")

    incidents = (get(f"/api{SPORT_PREFIX}/match/{match_id}/incidents") or {}).get("incidents") or []
    print(f"Timeline ({len(incidents)} incidents):")
    for inc in reversed(incidents):
        print(format_incident(inc))

    lineups = get(f"/api{SPORT_PREFIX}/match/{match_id}/lineups")
    if lineups:
        print(f"\nLineups (confirmed={lineups.get('confirmed')}):")
        for side_key, label in (("home", home), ("away", away)):
            side = lineups.get(side_key) or {}
            starters = [p for p in side.get("players") or [] if not p.get("substitute")]
            top = sorted(
                starters,
                key=lambda p: (p.get("statistics") or {}).get("rating") or 0,
                reverse=True,
            )[:3]
            top_str = ", ".join(
                f"{p['player']['name']} ({(p.get('statistics') or {}).get('rating', '—')})"
                for p in top
            )
            print(f"  {label} [{side.get('formation', '—')}]: {len(starters)} starters · top: {top_str}")

    stats = (get(f"/api{SPORT_PREFIX}/match/{match_id}/statistics") or {}).get("statistics") or []
    all_period = next((p for p in stats if p.get("period") == "ALL"), None)
    if all_period:
        print("\nMatch statistics (ALL):")
        for group in (all_period.get("groups") or [])[:2]:
            for item in (group.get("statisticsItems") or [])[:4]:
                print(f"  {item['name']:24s} {item['home']:>12s} | {item['away']:<12s}")

    if custom_id:
        h2h = (get(f"/api{SPORT_PREFIX}/match/{custom_id}/h2h") or {}).get("events") or []
        print(f"\nHead-to-head ({len(h2h)} recent meetings):")
        for prev in h2h[:5]:
            ph = (prev.get("homeTeam") or {}).get("name", "?")
            pa = (prev.get("awayTeam") or {}).get("name", "?")
            phs = (prev.get("homeScore") or {}).get("current", "-")
            pas = (prev.get("awayScore") or {}).get("current", "-")
            print(f"  {ph} {phs} - {pas} {pa}")


if __name__ == "__main__":
    main()
