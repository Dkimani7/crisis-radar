#!/usr/bin/env python3
"""Inline schema.json and the map dots into src/shell.html -> index.html."""
import base64, json, pathlib
H = pathlib.Path(__file__).parent
src = (H / "src/shell.html").read_text()
schema = json.loads((H / "schema.json").read_text())
dots = json.loads((H.parent / "mockups/data/world-dots.json").read_text())
out = src.replace("/*SCHEMA*/null", json.dumps(schema, ensure_ascii=False, separators=(",", ":"))).replace("/*DOTS*/[]", json.dumps(dots, separators=(",", ":")))
import sys; sys.path.insert(0, str(H)); import db as dbtool
import cpdb
d, issues = cpdb.xlsx_to_db(H / "Crisis-Pulse-Database.xlsx")
assert not issues, issues
import datetime as dt
d["_meta"] = {"updated_at": dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"), "source": "Excel (Crisis-Pulse-Database.xlsx)", "schema_version": d.get("SCHEMA_VERSION")}
out = out.replace("/*DB*/", dbtool.dumps(d)).replace("/*SIGT*/[]", json.dumps([[k, h] for k, h, _ in cpdb.SIGNALS_T], ensure_ascii=False))
base = out  # light version: libraries from CDNs
(H / "index.html").write_text(base)
def safe(js):
    # keep library code from ending the <script> early or opening an HTML comment
    return js.replace("</script", "<\\/script").replace("<!--", "<\\x21--")
V = H / "vendor"
xlsx, jspdf = (V / "xlsx-0.18.5.full.min.js").read_text(), (V / "jspdf-2.5.1.umd.min.js").read_text()
pdfjs, worker = (V / "pdfjs-3.11.174.min.js").read_text(), (V / "pdfjs-3.11.174.worker.min.js").read_text()
out = out.replace('<script src="https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js"></script>', "<!-- SheetJS 0.18.5 (Apache-2.0), inlined so the page works offline -->\n<script>" + safe(xlsx) + "</script>")
out = out.replace('<script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>', "<!-- jsPDF 2.5.1 (MIT), inlined -->\n<script>" + safe(jspdf) + "</script>")
i = out.rindex("</body>")
out = out[:i] + '<!-- pdf.js 3.11.174 (Apache-2.0), inlined for the PDF preview -->\n<script type="text/plain" id="vendor-pdfjs">' + safe(pdfjs) + '</script>\n<script type="text/plain" id="vendor-pdfjs-worker">' + safe(worker) + "</script>\n" + out[i:]
assert 'src="https://cdnjs' not in out.split('<!-- SheetJS')[0] and '<script src="https://' not in out[:out.index('<!-- SheetJS')], 'external script tag left in the page'
(H / "index-offline.html").write_text(out)  # self-contained version
print("wrote index.html", len(base) // 1024, "KB and index-offline.html", len(out) // 1024, "KB")

ONLINE = True
