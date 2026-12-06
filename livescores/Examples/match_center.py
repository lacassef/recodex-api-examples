"""
Match center: fetch timeline summary (/tv/long), team stats (/stats), tactical
lineups (/lineups), chained match momentum (/momentum -> /momentum/stats),
head-to-head history (/h2h), and live commentary (/commentary).

Usage:
    export RAPIDAPI_KEY="your_key_here"
    pip install requests
    python match_center.py
    EVENT_ID=YwsJMXZR python match_center.py
"""

import os
import sys
import time

import requests

HOST = os.environ.get("RAPIDAPI_HOST", "livescoresapi.p.rapidapi.com")
BASE_URL = f"https://{HOST}"
API_KEY = os.environ.get("RAPIDAPI_KEY")
EVENT_ID = os.environ.get("EVENT_ID", "YwsJMXZR")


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
    summary = get(f"/api/livescores/matches/{EVENT_ID}/tv/long") or {}
    print(f"Match {EVENT_ID} key timeline incidents:")
    for rec in summary.get("records") or []:
        f = rec.get("fields") or {}
        if "incident_time" not in f:
            continue
        side = "HOME" if f.get("incident_side") == "1" else "AWAY"
        player = f.get("incident_player_name")
        player_str = " / ".join(player) if isinstance(player, list) else (player or "?")
        sc = (
            f" [{f['incident_home_score']}:{f['incident_away_score']}]"
            if f.get("incident_home_score") and f.get("incident_away_score")
            else ""
        )
        print(f"  {f.get('incident_time', ''):>5}  {side}  {player_str}{sc}")

    stats = get(f"/api/livescores/matches/{EVENT_ID}/stats") or {}
    print("\nTop stats:")
    count = 0
    for rec in stats.get("records") or []:
        f = rec.get("fields") or {}
        if "statistic_name" in f and count < 8:
            print(f"  {f.get('home_value', '—'):>6}  {f['statistic_name']:<28}  {f.get('away_value', '—')}")
            count += 1

    lineups = get(f"/api/livescores/matches/{EVENT_ID}/lineups") or {}
    ev = (lineups.get("data") or {}).get("findEventById") or {}
    participants = ev.get("eventParticipants") or []
    print("\nLineups & formations:")
    for ep in participants:
        lu = ep.get("lineup") or {}
        agg = lu.get("aggregatedStats") or {}
        form = (lu.get("formation") or {}).get("name") or "?"
        side = (ep.get("type") or {}).get("side") or "?"
        print(
            f"  {side:<4}  formation={form:<8} avgRating={agg.get('avgRating', '-')} "
            f"avgAge={agg.get('avgAge', '-')}"
        )

    mom_snap = get(f"/api/livescores/matches/{EVENT_ID}/momentum") or {}
    provider_id = (
        ((mom_snap.get("data") or {}).get("findStaticMatchMomentumByMatchId") or {})
        .get("updateFeedProviderId") or {}
    ).get("id")
    if provider_id is not None:
        mom_stats = get(
            f"/api/livescores/matches/{EVENT_ID}/momentum/stats",
            params={"providerId": provider_id},
        ) or {}
        entries = (
            (((mom_stats.get("data") or {}).get("findMatchMomentumStatsByMatchId") or {})
             .get("momentum") or {}).get("entries") or []
        )
        if entries:
            best_h = max(entries, key=lambda e: e.get("momentumValue") or 0)
            best_a = min(entries, key=lambda e: e.get("momentumValue") or 0)
            print(
                f"\nMomentum entries: {len(entries)} | "
                f"Home peak {(best_h.get('timeFrame') or {}).get('displayTime')} ({best_h.get('momentumValue')}) | "
                f"Away peak {(best_a.get('timeFrame') or {}).get('displayTime')} ({best_a.get('momentumValue')})"
            )

    h2h = get(f"/api/livescores/matches/{EVENT_ID}/h2h") or {}
    h2h_rows = [r["fields"] for r in (h2h.get("records") or []) if "encoded_id" in (r.get("fields") or {})]
    print(f"\nH2H / recent form rows ({len(h2h_rows)}):")
    for m in h2h_rows[:5]:
        print(
            f"  {m.get('event_acronym', ''):<4}  {m.get('home_first_name')} "
            f"{m.get('KL', '-:-')} {m.get('away_first_name')}"
        )

    comm = get(f"/api/livescores/matches/{EVENT_ID}/commentary") or {}
    msgs = [r["fields"] for r in (comm.get("records") or []) if "MD" in (r.get("fields") or {})]
    print(f"\nLatest commentary ({len(msgs)}):")
    for c in msgs[:3]:
        print(f"  {c.get('matchball', '-'):>6}  {c.get('MD')}")


if __name__ == "__main__":
    main()
