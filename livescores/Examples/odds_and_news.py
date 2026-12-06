"""
Odds and news: fetch daily 1X2 odds with opening movement, inspect TV / betting
metadata on one match (`/odds-detail`), and load headlines -> an article body.

Usage:
    export RAPIDAPI_KEY="your_key_here"
    pip install requests
    python odds_and_news.py
    SPORT_ID=1 EVENT_ID=GK1VG236 python odds_and_news.py
"""

import json
import os
import sys
import time
from datetime import datetime, timezone

import requests

HOST = os.environ.get("RAPIDAPI_HOST", "livescoresapi.p.rapidapi.com")
BASE_URL = f"https://{HOST}"
API_KEY = os.environ.get("RAPIDAPI_KEY")
SPORT_ID = os.environ.get("SPORT_ID", "1")
EVENT_ID = os.environ.get("EVENT_ID", "GK1VG236")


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
    odds_res = get(
        f"/api/livescores/sports/{SPORT_ID}/odds", params={"dayOffset": "0", "lang": "en"}
    ) or {}
    records = odds_res.get("records") or []
    print(f"Day 1X2 odds for sportId={SPORT_ID} ({len(records)} events):")
    for rec in records[:6]:
        f = rec.get("fields") or {}
        print(
            f"  event={f.get('sharedindexes_event_id')}  "
            f"1={f.get('oddsindexes_odds_1', '-')} (open {f.get('oddsindexes_odds_1_previous', '-')}) | "
            f"X={f.get('odds0', '-')} | "
            f"2={f.get('oddsindexes_odds_2', '-')} (open {f.get('oddsindexes_odds_2_previous', '-')})  "
            f"[bookmaker={f.get('main_bookmaker_id', '-')}]"
        )

    detail = get(f"/api/livescores/matches/{EVENT_ID}/odds-detail") or {}
    header = detail.get("header") or {}
    if header.get("bookmaker_id") or header.get("tv_live_streaming"):
        tv_raw = header.get("tv_live_streaming") or "{}"
        try:
            tv_map = json.loads(tv_raw) if isinstance(tv_raw, str) else tv_raw
            broadcasters = [b.get("BN") for lst in tv_map.values() for b in lst if b.get("BN")]
        except (ValueError, AttributeError):
            broadcasters = []
        print(
            f"\nMatch {EVENT_ID} odds-detail: bookmaker={header.get('bookmaker_id', '-')} | "
            f"TV channels={', '.join(broadcasters[:5]) or 'none'}"
        )

    news_res = get("/api/livescores/news", params={"sportId": SPORT_ID, "sectionId": "59"}) or {}
    sections = (news_res.get("data") or {}).get("sections") or []
    articles = (sections[0].get("articles") or []) if sections else []
    print(f"\nNews articles ({len(articles)}):")
    for art in articles[:4]:
        pub = (
            datetime.fromtimestamp(int(art["published"]), tz=timezone.utc).strftime("%Y-%m-%d")
            if art.get("published")
            else "—"
        )
        print(f"  [{art['id']}] {pub}  {art.get('title')}")

    if articles:
        first_id = articles[0]["id"]
        art_res = get(f"/api/livescores/news/articles/{first_id}") or {}
        art = (art_res.get("data") or {}).get("findCatArticleById") or {}
        if art:
            print(f"\nLoaded article detail ({first_id}): {art.get('title')} ({art.get('type')})")


if __name__ == "__main__":
    main()
