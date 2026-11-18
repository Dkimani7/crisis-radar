#!/usr/bin/env python3
"""Inline schema.json and the map dots into src/shell.html -> index.html."""
import json, pathlib
H = pathlib.Path(__file__).parent
src = (H / "src/shell.html").read_text()
schema = json.loads((H / "schema.json").read_text())
dots = json.loads((H.parent / "mockups/data/world-dots.json").read_text())
out = src.replace("/*SCHEMA*/null", json.dumps(schema, ensure_ascii=False, separators=(",", ":"))).replace("/*DOTS*/[]", json.dumps(dots, separators=(",", ":")))
(H / "index.html").write_text(out)
print("wrote index.html", len(out) // 1024, "KB")
