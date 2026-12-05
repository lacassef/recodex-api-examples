"""
News, analysis, two-step comments, and SEC filings for a symbol:
  1. Fetch /symbols/{slug}/analysis with author & ticker includes, resolving JSON:API included[].
  2. Fetch /news with primaryTickers,secondaryTickers (note: /news does NOT support include=author).
  3. Demonstrate two-step comments: comment-maps -> comments?comment_ids=...
  4. Fetch SEC 10-K / 10-Q filings (/symbols/{slug}/sec-filings?include=formType).

Usage:
    export RAPIDAPI_KEY="your_key_here"
    pip install requests
    python news_and_filings.py
    SYMBOL=msft python news_and_filings.py
"""

import os
import sys
import time

import requests

HOST = os.environ.get("RAPIDAPI_HOST", "skalpha1.p.rapidapi.com")
BASE_URL = f"https://{HOST}"
API_KEY = os.environ.get("RAPIDAPI_KEY")
SYMBOL = os.environ.get("SYMBOL", "aapl")


def get(path, *, params=None, max_retries=4, timeout=25):
    if not API_KEY:
        sys.exit("Set RAPIDAPI_KEY in your environment first.")

    headers = {"X-RapidAPI-Key": API_KEY, "X-RapidAPI-Host": HOST}
    backoff = 1.5
    for attempt in range(1, max_retries + 1):
        try:
            resp = requests.get(
                f"{BASE_URL}{path}", headers=headers, params=params, timeout=timeout
            )
        except requests.RequestException:
            if attempt == max_retries:
                raise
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
            time.sleep(float(resp.headers.get("Retry-After", backoff)))
            backoff *= 2
            continue
        resp.raise_for_status()
    return None


def index_included(payload):
    return {
        (item["type"], str(item["id"])): item
        for item in (payload or {}).get("included") or []
    }


def main():
    analysis = get(
        f"/api/skalpha/symbols/{SYMBOL}/analysis",
        params={"include": "author,primaryTickers", "page_size": 3},
    )
    a_inc = index_included(analysis)
    print(f"=== Recent Analysis for {SYMBOL.upper()} ===")
    for item in (analysis or {}).get("data") or []:
        attrs = item.get("attributes") or {}
        auth_ref = ((item.get("relationships") or {}).get("author") or {}).get("data")
        nick = (
            a_inc.get((auth_ref["type"], str(auth_ref["id"])), {})
            .get("attributes", {})
            .get("nick", "—")
            if auth_ref
            else "—"
        )
        print(f"  [{item['id']}] {attrs.get('title')}  (by {nick}, {attrs.get('commentCount', 0)} comments)")

    news = get(
        "/api/skalpha/news",
        params={
            "filter_category": "market-news::all",
            "include": "primaryTickers,secondaryTickers",
            "page_size": 5,
        },
    )
    n_inc = index_included(news)
    print("\n=== Latest Market News ===")
    commented_item = None
    for item in (news or {}).get("data") or []:
        attrs = item.get("attributes") or {}
        pt_refs = ((item.get("relationships") or {}).get("primaryTickers") or {}).get("data") or []
        tickers = [
            n_inc.get((r["type"], str(r["id"])), {}).get("attributes", {}).get("name", "?")
            for r in pt_refs
        ]
        t_str = f" [{', '.join(tickers)}]" if tickers else ""
        print(f"  [{item['id']}]{t_str} {attrs.get('title')} ({attrs.get('commentCount', 0)} comments)")
        if not commented_item and (attrs.get("commentCount") or 0) > 0:
            commented_item = item

    if commented_item:
        nid = commented_item["id"]
        cmaps = get(
            f"/api/skalpha/news/{nid}/comment-maps",
            params={"include": "user", "sort": "-top_parent_id"},
        )
        cids = [row["id"] for row in ((cmaps or {}).get("data") or [])[:3]]
        if cids:
            comments = get(
                f"/api/skalpha/news/{nid}/comments",
                params={"comment_ids": ",".join(cids), "include": "user", "sort": "-top_parent_id"},
            )
            c_inc = index_included(comments)
            print(f"\n=== Sample Comments on News {nid} ===")
            for c in (comments or {}).get("data") or []:
                uref = ((c.get("relationships") or {}).get("user") or {}).get("data")
                user = (
                    c_inc.get((uref["type"], str(uref["id"])), {}).get("attributes", {}).get("nick", "?")
                    if uref
                    else "?"
                )
                body = (c.get("attributes") or {}).get("content", "").replace("\n", " ")[:120]
                print(f"  {user}: {body}")

    filings = get(
        f"/api/skalpha/symbols/{SYMBOL}/sec-filings",
        params={"filter_filing_category": "financials", "include": "formType", "page_size": 5},
    )
    f_inc = index_included(filings)
    print(f"\n=== Recent Financial SEC Filings for {SYMBOL.upper()} ===")
    for f in (filings or {}).get("data") or []:
        attrs = f.get("attributes") or {}
        ft_ref = ((f.get("relationships") or {}).get("form_type") or {}).get("data")
        ft = (
            f_inc.get((ft_ref["type"], str(ft_ref["id"])), {}).get("attributes", {})
            if ft_ref
            else {}
        )
        print(
            f"  [{f['id']}] {ft.get('sec_code', '?'):<6} {attrs.get('filed_at', '')[:10]}  "
            f"({ft.get('description', '')})  PDF: /api/skalpha/filings/pdf/{f['id']}"
        )


if __name__ == "__main__":
    main()
