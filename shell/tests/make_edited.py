#!/usr/bin/env python3
"""Make an edited copy of the workbook to prove Refresh picks up changes.
python3 shell/tests/make_edited.py in.xlsx out.xlsx"""
import sys
from openpyxl import load_workbook
wb = load_workbook(sys.argv[1])
st = wb["Stories"]; hdr = [c.value for c in st[1]]; col = {h: i for i, h in enumerate(hdr)}
for row in st.iter_rows(min_row=2):
    if row[col["id"]].value == "R19":
        row[col["sev"]].value = "Critical"
    if row[col["id"]].value == "R44":
        new = [c.value for c in row]
st.append(new); r = st[st.max_row]
r[col["id"]].value = "R45"; r[col["headline"]].value = "Test story added in Excel: payments processor outage hits Spanish card transactions"
r[col["published"]].value = "2026-10-13T08:00:00Z"; r[col["date"]].value = "13 Oct"; r[col["time"]].value = "13 Oct"; r[col["clock"]].value = "10:00"
r[col["source"]].value = "Test outlet"; r[col["outlet"]].value = "Test outlet"; r[col["url"]].value = "https://example.com/r45"; r[col["corroborating"]].value = 0; r[col["trust"]].value = None
src = wb["Story_Sources"]; sh = [c.value for c in src[1]]; row = {k: None for k in sh}; row.update(story_id="R45", order=1, outlet="Test outlet", url="https://example.com/r45", status="ok", dateOnly=False, paywalled=False); src.append([row[k] for k in sh])
sm = wb["Summaries"]
for row in sm.iter_rows(min_row=2):
    if row[0].value == "exec":
        row[1].value = "<p><b>EDITED in Excel.</b> R19 is now Critical, so the threat level moves to Severe.</p>"
wb["Key_Messages"].append([4, "<b>Added in Excel:</b> a fourth key message appears after Refresh.", "R19"])
wb.save(sys.argv[2]); print("wrote", sys.argv[2])
