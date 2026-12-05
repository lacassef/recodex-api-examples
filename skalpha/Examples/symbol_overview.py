"""
Symbol overview: search a ticker, load its company profile and GICS sector,
fetch the live quote, valuation metrics, Quant factor grades (1-13 -> A+..F),
and next estimated earnings announcement.

Usage:
    export RAPIDAPI_KEY="your_key_here"
    pip install requests
    python symbol_overview.py
    SYMBOL=msft python symbol_overview.py
"""

import os
import sys
import time

import requests

HOST = os.environ.get("RAPIDAPI_HOST", "skalpha1.p.rapidapi.com")
BASE_URL = f"https://{HOST}"
API_KEY = os.environ.get("RAPIDAPI_KEY")
TERM = os.environ.get("SYMBOL", "aapl")

GRADE_LETTERS = {
    1: "A+", 2: "A", 3: "A-",
    4: "B+", 5: "B", 6: "B-",
    7: "C+", 8: "C", 9: "C-",
    10: "D+", 11: "D", 12: "D-",
    13: "F",
}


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


def fmt_money(val):
    if val is None:
        return "—"
    if abs(val) >= 1e12:
        return f"${val / 1e12:.2f}T"
    if abs(val) >= 1e9:
        return f"${val / 1e9:.2f}B"
    if abs(val) >= 1e6:
        return f"${val / 1e6:.2f}M"
    return f"${val:,.2f}"


def main():
    search = get(
        "/api/skalpha/search",
        params={
            "term": TERM,
            "limit": 5,
            "symbols": 1,
            "indices": 1,
            "crypto": 1,
            "actively_traded": 1,
            "currency": "USD",
        },
    )
    matches = (search or {}).get("symbols") or []
    if not matches:
        sys.exit(f"No matches found for '{TERM}'.")

    hit = matches[0]
    slug = hit["slug"]
    profile_payload = get(f"/api/skalpha/symbols/{slug}") or {}
    data = profile_payload.get("data") or {}
    attrs = data.get("attributes") or {}
    inc = index_included(profile_payload)

    comp_ref = ((data.get("relationships") or {}).get("companyInfo") or {}).get("data")
    comp = (inc.get(("companyInfo", str(comp_ref["id"]))) or {}).get("attributes", {}) if comp_ref else {}

    print(f"{attrs.get('companyName', hit['content'])} ({attrs.get('name', hit['name'])})")
    print(
        f"Slug: {slug} | ID: {data.get('id', hit['id'])} | "
        f"Exchange: {attrs.get('exchange', '—')} | "
        f"Sector: {attrs.get('sectorDisplay', '—')} / {attrs.get('industryDisplay', '—')}"
    )
    if comp:
        print(
            f"HQ: {comp.get('city', '—')}, {comp.get('state', '')} {comp.get('country', '')} | "
            f"Founded: {comp.get('yearfounded', '—')} | Employees: {comp.get('numberOfEmployees', '—'):,}"
        )

    quote_res = get("/api/skalpha/quotes/realtime", params={"sa_slugs": slug}) or {}
    quotes = quote_res.get("real_time_quotes") or []
    if quotes:
        q = quotes[0]
        last, prev = q.get("last"), q.get("prev_close")
        pct = f" ({(last - prev) / prev * 100:+.2f}%)" if last is not None and prev else ""
        ext = f" | {q['ext_market']}: ${q['ext_price']:.2f}" if q.get("ext_price") is not None else ""
        print(f"Quote: ${last:.2f}{pct}{ext}  [info: {q.get('info', '—')}]")

    fields = "marketcap,tev,total_cash,total_debt,pe_nongaap,pe_ratio"
    metrics_payload = get(
        "/api/skalpha/metrics",
        params={"filter_slugs": slug, "filter_fields": fields, "minified": "false"},
    )
    grades_payload = get(
        "/api/skalpha/ticker-metric-grades",
        params={
            "filter_slugs": slug,
            "filter_fields": "pe_nongaap,pe_ratio",
            "filter_algos": "main_quant",
            "minified": "false",
        },
    )

    m_inc = index_included(metrics_payload)
    metrics_map = {}
    for row in (metrics_payload or {}).get("data") or []:
        mtype_id = str(row["relationships"]["metric_type"]["data"]["id"])
        field_name = m_inc.get(("metric_type", mtype_id), {}).get("attributes", {}).get("field")
        if field_name:
            metrics_map[field_name] = row["attributes"].get("value")

    g_inc = index_included(grades_payload)
    grades_map = {}
    for row in (grades_payload or {}).get("data") or []:
        mtype_id = str(row["relationships"]["metric_type"]["data"]["id"])
        field_name = g_inc.get(("metric_type", mtype_id), {}).get("attributes", {}).get("field")
        if field_name:
            gnum = row["attributes"].get("grade")
            grades_map[field_name] = GRADE_LETTERS.get(gnum, str(gnum))

    print("\nKey Valuation & Balance Sheet Metrics:")
    print(f"  Market Cap:   {fmt_money(metrics_map.get('marketcap'))}")
    print(f"  Enterprise V: {fmt_money(metrics_map.get('tev'))}")
    print(f"  Total Cash:   {fmt_money(metrics_map.get('total_cash'))}")
    print(f"  Total Debt:   {fmt_money(metrics_map.get('total_debt'))}")
    if "pe_nongaap" in metrics_map:
        g = f" (Grade: {grades_map['pe_nongaap']})" if "pe_nongaap" in grades_map else ""
        print(f"  P/E Non-GAAP: {metrics_map['pe_nongaap']:.2f}{g}")
    if "pe_ratio" in metrics_map:
        g = f" (Grade: {grades_map['pe_ratio']})" if "pe_ratio" in grades_map else ""
        print(f"  P/E GAAP:     {metrics_map['pe_ratio']:.2f}{g}")

    est_earn = get("/api/skalpha/symbol-data/estimated-earning-announces", params={"slug": slug})
    if est_earn:
        info = next(iter(est_earn.values()))
        print(
            f"\nNext Estimated Earnings: {info.get('release_date', '—')[:10]} "
            f"({info.get('release_time', '—')})"
        )


if __name__ == "__main__":
    main()
