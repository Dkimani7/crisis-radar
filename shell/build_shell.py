#!/usr/bin/env python3
"""Inline schema.json and the map dots into src/shell.html -> index.html."""
import base64, json, pathlib
H = pathlib.Path(__file__).parent
src = (H / "src/shell.html").read_text()
schema = json.loads((H / "schema.json").read_text())
dots = json.loads((H.parent / "mockups/data/world-dots.json").read_text())
out = src.replace("/*SCHEMA*/null", json.dumps(schema, ensure_ascii=False, separators=(",", ":"))).replace("/*DOTS*/[]", json.dumps(dots, separators=(",", ":")))
import sys; sys.path.insert(0, str(H)); import db as dbtool
d, issues = dbtool.from_xlsx(H / "Crisis-Pulse-Data.xlsx")
import datetime as dt
d["_meta"] = {"updated_at": dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"), "source": "Excel (Crisis-Pulse-Data.xlsx)", "schema_version": d.get("SCHEMA_VERSION")}
out = out.replace("/*DB*/", dbtool.dumps(d))
(H / "index.html").write_text(out)
print("wrote index.html", len(out) // 1024, "KB")
