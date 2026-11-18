#!/usr/bin/env python3
"""TEST ONLY: add a made-up earlier edition (6 Oct 2026) to a copy of the database workbook,
so the history features have something to compare. Never shipped as real data.
python3 tests/make_two_editions.py Crisis-Pulse-Database.xlsx out.xlsx"""
import sys
from openpyxl import load_workbook
wb = load_workbook(sys.argv[1])
ws = wb["Signals"]; h = [c.value for c in ws[1]]; col = {k: i for i, k in enumerate(h)}
cur = [list(r) for r in ws.iter_rows(min_row=2, values_only=True)]
prev = []
for r in cur:
    r = list(r); sid = r[col["Signal ID"]]
    if sid in ("R44", "R43"):          # these two are new in 13 Oct
        continue
    r[col["Edition Date"]] = "2026-10-06"
    if sid == "R19": r[col["Severity"]] = "Watch"   # escalated to High on 13 Oct
    if sid == "R04": r[col["Severity"]] = "High"    # de-escalated to Watch on 13 Oct
    prev.append(r)
gone = list(cur[0]); gone[col["Edition Date"]] = "2026-10-06"; gone[col["Signal ID"]] = "R01"; gone[col["Severity"]] = "Watch"
gone[col["Headline"]] = "TEST ROW: story reported on 6 Oct only"; prev.append(gone)      # no longer reported on 13 Oct
for r in prev: ws.append(r)
e = wb["Editions"]; eh = [c.value for c in e[1]]; first = [c.value for c in e[2]]
row = list(first); row[eh.index("edition_date")] = "2026-10-06"; row[eh.index("edition_label")] = "6 October 2026 (TEST)"; row[eh.index("window_label")] = "29 Sep–6 Oct 2026"
e.append(row); wb.save(sys.argv[2]); print("wrote", sys.argv[2], len(prev), "rows for 6 Oct")
