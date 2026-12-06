"""
Standings and rankings: resolve a tournament path to its season/stage IDs,
parse the football standings table from `/overview/{stageId}?tab=1`, list
top scorers, and decode parallel-array ATP tennis rankings from
`/rankings/resolve` -> `/rankings/{rankingId}`.

Usage:
    export RAPIDAPI_KEY="your_key_here"
    pip install requests
    python standings_and_rankings.py
    TOURNAMENT_PATH=football/england/premier-league python standings_and_rankings.py
"""

import os
import sys
import time

import requests

HOST = os.environ.get("RAPIDAPI_HOST", "livescoresapi.p.rapidapi.com")
BASE_URL = f"https://{HOST}"
API_KEY = os.environ.get("RAPIDAPI_KEY")
TOURNAMENT_PATH = os.environ.get("TOURNAMENT_PATH", "football/england/premier-league")
RANKING_PATH = os.environ.get("RANKING_PATH", "tennis/rankings/atp")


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


def decode_parallel_rankings(records):
    """Decode `property_type[]` + `property_value[]` pairs into ranking rows."""
    players = []
    cur = {}
    for rec in records or []:
        f = rec.get("fields") or {}
        ptypes = f.get("property_type") or []
        pvals = f.get("property_value") or []
        for k, v in zip(ptypes, pvals):
            if k == "ID" and cur:
                players.append(cur)
                cur = {}
            cur[k] = v
    if cur:
        players.append(cur)
    return players


def main():
    resolved = get("/api/livescores/tournaments/resolve", params={"path": TOURNAMENT_PATH}) or {}
    t_id = resolved.get("tournamentId")
    s_id = resolved.get("stageId")
    if t_id and s_id:
        print(f"Resolved {TOURNAMENT_PATH}: tournamentId={t_id}, stageId={s_id}\n")
        overview = get(f"/api/livescores/tournaments/{t_id}/overview/{s_id}", params={"tab": "1"}) or {}

        zones = {}
        rows = []
        for rec in overview.get("records") or []:
            f = rec.get("fields") or {}
            if "TR" in f:
                rows.append(f)
            elif "legend_color" in f:
                lc = f["legend_color"]
                for i in range(0, len(lc) - 2, 3):
                    zones[lc[i]] = lc[i + 1]

        print(f"{'#':>2} {'Team':<22} {'MP':>3} {'W':>3} {'D':>3} {'L':>3} {'F:A':>6} {'GD':>4} {'PTS':>4}  Zone")
        print("-" * 82)
        for r in rows[:20]:
            zone = zones.get(r.get("rank_key"), "")
            print(
                f"{r.get('TR', '?'):>2} {r.get('participant_team_name', '?'):<22} "
                f"{r.get('cricket_wins_with_abandoned', '0'):>3} {r.get('wins', '0'):>3} "
                f"{r.get('draws', '0'):>3} {r.get('losses', '0'):>3} "
                f"{r.get('cricket_net_run_rate', '0:0'):>6} {r.get('goals_for_against_diff', '0'):>4} "
                f"{r.get('tourn_played', '0'):>4}  {zone}"
            )

        scorers = get(f"/api/livescores/tournaments/{t_id}/top-scorers/{s_id}") or {}
        scorer_rows = [
            r["fields"] for r in (scorers.get("records") or []) if "UA" in (r.get("fields") or {})
        ]
        print("\nTop scorers:")
        for s in scorer_rows[:5]:
            print(
                f"  {s.get('UA', '?'):>2}. {s.get('final', '?'):<20} "
                f"({s.get('team_name', '')})  G={s.get('goals', '0')} A={s.get('assists', '0')}"
            )

    rk_res = get("/api/livescores/rankings/resolve", params={"path": RANKING_PATH}) or {}
    rk_id = rk_res.get("rankingId")
    if rk_id:
        rk = get(f"/api/livescores/rankings/{rk_id}", params={"variant": "ran", "tab": "1"}) or {}
        players = decode_parallel_rankings(rk.get("records"))
        print(f"\nRankings {RANKING_PATH} (rankingId={rk_id}, {len(players)} entries):")
        for p in players[:8]:
            print(
                f"  #{p.get('RA', '?'):<3} {p.get('PN', '?'):<24} "
                f"{p.get('CN', ''):<16} pts={p.get('PO', '—')}"
            )


if __name__ == "__main__":
    main()
