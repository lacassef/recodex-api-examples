"""
Search and profile: search entities by name, load club details + squad roster +
confirmed transfers, and fetch a full player profile (`/athlete-details`).

Usage:
    export RAPIDAPI_KEY="your_key_here"
    pip install requests
    python search_and_profile.py
    QUERY=arsenal ATHLETE_ID=65760 python search_and_profile.py
"""

import os
import sys
import time

import requests

HOST = os.environ.get("RAPIDAPI_HOST", "allscores.p.rapidapi.com")
BASE_URL = f"https://{HOST}"
API_KEY = os.environ.get("RAPIDAPI_KEY")
QUERY = os.environ.get("QUERY", "arsenal")
ATHLETE_ID = os.environ.get("ATHLETE_ID", "65760")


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
    search_res = get(
        "/api/allscores/search", params={"query": QUERY, "filter": "all", "sport": "1"}
    ) or {}
    competitors = search_res.get("competitors") or []
    print(f"Search '{QUERY}' -> {len(competitors)} competitors")
    if competitors:
        top = competitors[0]
        comp_id = top["id"]
        details = get(
            "/api/allscores/competitor-details",
            params={"competitorId": comp_id, "withSeasons": "true"},
        ) or {}
        comp_obj = (details.get("competitors") or [top])[0]
        print(
            f"Club: {comp_obj.get('longName') or comp_obj.get('name')} "
            f"(id={comp_id}, mainComp={comp_obj.get('mainCompetitionId')})"
        )

        squad_res = get("/api/allscores/competitor-squads", params={"competitorId": comp_id}) or {}
        roster = ((squad_res.get("squads") or [{}])[0]).get("athletes") or []
        print(f"Squad members ({len(roster)} total):")
        for p in roster[:6]:
            pos = (p.get("formationPosition") or {}).get("name") or (p.get("position") or {}).get("name") or "?"
            print(f"  #{str(p.get('jerseyNum', '-')):<3} {p.get('name', '?'):<22} {pos}")

        transfers_res = get(
            "/api/allscores/transfers",
            params={"competitors": comp_id, "onlyConfirmed": "true", "limit": "5"},
        ) or {}
        ath_names = {a["id"]: a.get("name", "?") for a in transfers_res.get("athletes") or []}
        print(f"Confirmed transfers ({len(transfers_res.get('transfers') or [])}):")
        for tr in (transfers_res.get("transfers") or [])[:5]:
            print(
                f"  {ath_names.get(tr.get('athleteId'), tr.get('athleteId')):<22}  "
                f"{tr.get('price', '—')}  ({tr.get('statusName', '')})"
            )

    ath_res = get(
        "/api/allscores/athlete-details",
        params={"athleteId": ATHLETE_ID, "fullDetails": "true"},
    ) or {}
    athlete = (ath_res.get("athletes") or [None])[0]
    if athlete:
        pos = (athlete.get("formationPosition") or {}).get("name") or "?"
        print(
            f"\nAthlete: {athlete.get('name')} (#{athlete.get('jerseyNum', '-')}, "
            f"{pos}, {athlete.get('nationalityName', '')})"
        )
        for group in (athlete.get("highlightStats") or [])[:2]:
            tops = [f"{s['name']}={s['value']}" for s in group.get("stats") or [] if s.get("isTop")]
            print(f"  {group.get('competitionName')}: {', '.join(tops)}")


if __name__ == "__main__":
    main()
