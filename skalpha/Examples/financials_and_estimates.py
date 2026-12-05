"""
Financials & consensus estimates: fetch the annual Income Statement
(/fundamentals_metrics), filter out locked archive columns (`value is False` /
`class == "archive-lock"`), print key line items with YoY%, and display
forward consensus EPS estimates (/symbol-data/estimates).

Usage:
    export RAPIDAPI_KEY="your_key_here"
    pip install requests
    python financials_and_estimates.py
    SYMBOL=tgt STATEMENT=income-statement python financials_and_estimates.py
"""

import os
import sys
import time

import requests

HOST = os.environ.get("RAPIDAPI_HOST", "skalpha1.p.rapidapi.com")
BASE_URL = f"https://{HOST}"
API_KEY = os.environ.get("RAPIDAPI_KEY")
SYMBOL = os.environ.get("SYMBOL", "aapl")
STATEMENT = os.environ.get("STATEMENT", "income-statement")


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


def main():
    search = get("/api/skalpha/search", params={"term": SYMBOL, "limit": 1, "symbols": 1})
    hit = ((search or {}).get("symbols") or [None])[0]
    if not hit:
        sys.exit(f"Ticker '{SYMBOL}' not found.")

    slug, ticker_id = hit["slug"], hit["id"]

    sections = get(
        f"/api/skalpha/symbols/{slug}/fundamentals_metrics",
        params={
            "period_type": "annual",
            "statement_type": STATEMENT,
            "target_currency": "USD",
        },
    )
    if not sections:
        print(f"No statement data for {slug} (204).")
        return

    # Collect unlocked period headers from the first populated row.
    sample_row = next((r for s in sections for r in s.get("rows") or [] if r.get("cells")), None)
    unlocked_cols = [
        c["name"]
        for c in (sample_row or {}).get("cells") or []
        if c.get("class") != "archive-lock" and c.get("value") is not False
    ]
    recent_cols = unlocked_cols[-4:]

    print(f"{hit['content']} ({hit['name']}) — Annual {STATEMENT} ($M except per-share):\n")
    print(f"{'Line Item':<36} " + " ".join(f"{col:>14}" for col in recent_cols))
    print("-" * (37 + 15 * len(recent_cols)))

    target_rows = {
        "total_revenue",
        "gross_profit",
        "operating_income",
        "net_income",
        "diluted_eps",
        "ebitda",
        "cash_from_operations",
        "free_cash_flow",
        "total_assets",
        "total_debt",
    }
    for section in sections:
        for row in section.get("rows") or []:
            if row.get("name") not in target_rows:
                continue
            by_col = {c["name"]: c for c in row.get("cells") or []}
            vals = []
            for col in recent_cols:
                cell = by_col.get(col) or {}
                v = cell.get("value")
                vals.append(str(v) if v is not False and v is not None else "—")
            print(f"{row.get('term', row['name'])[:36]:<36} " + " ".join(f"{v:>14}" for v in vals))

    est = get(
        "/api/skalpha/symbol-data/estimates",
        params={
            "ticker_ids": ticker_id,
            "period_type": "annual",
            "estimates_data_items": "eps_primary",
            "relative_periods": "0,1,2",
            "group_by_month": "false",
        },
    )
    t_est = ((est or {}).get("estimates") or {}).get(str(ticker_id)) or {}
    mean_map = t_est.get("eps_normalized_consensus_mean") or {}
    low_map = t_est.get("eps_normalized_consensus_low") or {}
    high_map = t_est.get("eps_normalized_consensus_high") or {}
    cnt_map = t_est.get("eps_normalized_num_of_estimates") or {}

    if mean_map:
        print("\nConsensus Normalized EPS Estimates:")
        for rel in sorted(mean_map.keys(), key=int):
            row = mean_map[rel][0]
            fy = (row.get("period") or {}).get("fiscalyear", rel)
            mean_val = float(row["dataitemvalue"])
            lo = float(low_map[rel][0]["dataitemvalue"]) if rel in low_map else None
            hi = float(high_map[rel][0]["dataitemvalue"]) if rel in high_map else None
            cnt = int(float(cnt_map[rel][0]["dataitemvalue"])) if rel in cnt_map else 0
            rng = f" (range ${lo:.2f}–${hi:.2f}, {cnt} analysts)" if lo is not None and hi is not None else ""
            print(f"  FY{fy}: ${mean_val:.2f}{rng}")


if __name__ == "__main__":
    main()
