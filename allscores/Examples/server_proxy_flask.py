"""
Server-side proxy (Python / Flask) that keeps your RapidAPI key SECRET.

Your front-end or visualizers call THIS server (with no key), and the server adds
X-RapidAPI-Key / X-RapidAPI-Host and forwards requests to AllScores.
Works for JSON endpoints, raw PNG image routes (/api/allscores/img/...), and
single-encoded /paging cursors.

Run:
    export RAPIDAPI_KEY="your_key_here"
    pip install flask requests
    python server_proxy_flask.py

Then point a visualizer Host / Proxy URL at:
    http://localhost:3000
"""

import os

import requests
from flask import Flask, Response, request

HOST = os.environ.get("RAPIDAPI_HOST", "allscores.p.rapidapi.com")
API_KEY = os.environ.get("RAPIDAPI_KEY")
PORT = int(os.environ.get("PORT", 3000))

if not API_KEY:
    raise SystemExit("Set RAPIDAPI_KEY in your environment first.")

app = Flask(__name__)


@app.route("/api/allscores/<path:subpath>")
def proxy(subpath):
    """Forward /api/allscores/<subpath> (preserving raw query string) to AllScores."""
    raw_qs = request.query_string.decode("utf-8") if request.query_string else ""
    target = f"https://{HOST}/api/allscores/{subpath}" + (f"?{raw_qs}" if raw_qs else "")
    headers = {"X-RapidAPI-Key": API_KEY, "X-RapidAPI-Host": HOST}

    api_res = requests.get(target, headers=headers, timeout=25)

    response = Response(
        api_res.content,
        status=api_res.status_code,
        content_type=api_res.headers.get("Content-Type", "application/json"),
    )
    # CORS for local front-end development — restrict the origin in production!
    response.headers["Access-Control-Allow-Origin"] = "*"
    return response


if __name__ == "__main__":
    app.run(port=PORT)
