#!/usr/bin/env python3
"""Run Crisis Pulse locally so the board can read a workbook from any file path.

    python3 serve.py                      # then open http://127.0.0.1:8765
    python3 serve.py --port 9000
    python3 serve.py --workbook "C:/Crisis/Crisis-Pulse-Data.xlsx"   # default path for the board

Only listens on 127.0.0.1 (this computer). Serves this folder, plus:
  GET /api/ping                     -> {"ok": true, "default_path": ...}
  GET /api/workbook?path=<path>     -> the .xlsx bytes (Last-Modified header set)
Paths may be absolute or relative to this folder. Only .xlsx / .xlsm files are served.
"""
import argparse
import email.utils
import json
import mimetypes
import os
import pathlib
import urllib.parse
import webbrowser
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

HERE = pathlib.Path(__file__).resolve().parent
DEFAULT = {"path": ""}


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=str(HERE), **k)

    def log_message(self, fmt, *args):
        pass

    def _json(self, code, obj):
        body = json.dumps(obj).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        u = urllib.parse.urlparse(self.path)
        if u.path == "/api/ping":
            return self._json(200, {"ok": True, "default_path": DEFAULT["path"]})
        if u.path == "/api/workbook":
            q = urllib.parse.parse_qs(u.query)
            raw = (q.get("path") or [DEFAULT["path"]])[0].strip().strip('"')
            if not raw:
                return self._json(400, {"error": "No path given."})
            p = pathlib.Path(os.path.expanduser(raw))
            if not p.is_absolute():
                p = HERE / p
            if p.suffix.lower() not in (".xlsx", ".xlsm"):
                return self._json(400, {"error": "Only .xlsx or .xlsm files can be loaded."})
            if not p.is_file():
                return self._json(404, {"error": f"File not found: {p}"})
            data = p.read_bytes()
            self.send_response(200)
            self.send_header("Content-Type", mimetypes.types_map.get(".xlsx", "application/octet-stream"))
            self.send_header("Cache-Control", "no-store")
            self.send_header("Last-Modified", email.utils.formatdate(p.stat().st_mtime, usegmt=True))
            self.send_header("X-File-Name", urllib.parse.quote(p.name))
            self.send_header("X-File-Path", urllib.parse.quote(str(p)))
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            self.wfile.write(data)
            return
        return super().do_GET()


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--port", type=int, default=8765)
    ap.add_argument("--workbook", default="", help="Default workbook path for the board")
    ap.add_argument("--no-browser", action="store_true")
    a = ap.parse_args()
    DEFAULT["path"] = a.workbook
    srv = ThreadingHTTPServer(("127.0.0.1", a.port), Handler)
    url = f"http://127.0.0.1:{a.port}/"
    print(f"Crisis Pulse running at {url}  (Ctrl+C to stop)")
    if not a.no_browser:
        try:
            webbrowser.open(url)
        except Exception:
            pass
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == "__main__":
    main()
