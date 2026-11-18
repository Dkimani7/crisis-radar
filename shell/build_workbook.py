#!/usr/bin/env python3
"""Write Crisis-Pulse-Data.xlsx from an edition JSON, following shell/schema.json.

python3 shell/build_workbook.py [edition.json] [out.xlsx]
Defaults: mockups/data/edition-2026-10-13.json -> shell/Crisis-Pulse-Data.xlsx
"""
import json
import pathlib
import sys

from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation

HERE = pathlib.Path(__file__).parent
SCHEMA = json.loads((HERE / "schema.json").read_text())
SEP = SCHEMA["list_sep"]

KEY_MESSAGES = [
    ("<b>No Santander-specific incident reached High this week.</b> The item to manage is the ERE at Santander’s Spanish "
     "technology units, now moved to 1 December, after the election and the general strike.", ["R40", "R11"]),
    ("Santander UK stays in the frame for <b>bank-tax changes at the 28 October Budget</b>; Spanish banks’ sovereign-debt "
     "exposure is back in focus after the 7 October sell-off.", ["R02", "R04"]),
    ("Externally, the <b>Gulf escalation</b> took Brent to $106.65, US and EU Russia sanctions are diverging, and "
     "<b>AI-driven attacks on Korean banks</b> set the cyber pattern.", ["R06", "R07", "R08", "R19"]),
]

WHY = {
    "R02": ["Santander UK named in coverage", "Live until the 28 Oct Budget", "No figures announced yet"],
    "R06": ["Brent at $106.65 feeds inflation and rates", "Credit quality across core markets", "Board-level macro driver, not a Santander incident"],
    "R19": ["Same entry route exists at any large retail bank", "First AI-agent attack wave on several banks", "Watch the 19 Oct CEO audit in Seoul"],
    "R44": ["Cloud concentration: one region, 495 clients down", "Same failure mode as any single-region core supplier", "No Santander supplier named; check exit plans"],
}
PAGES = [
    ("exec", "", "", "", "Needs attention", "Santander in the news"),
    ("geopolitics", "Geopolitics", "Wars, sanctions, elections and deadlines, read for what they do to rates, energy, credit and our markets.", "", "Lead signal", "Other geopolitical signals"),
    ("reputational", "Reputational", "Conduct, litigation, labour and service issues that put Santander's name in the news.", "", "Lead signal", "Other reputational signals"),
    ("cyber", "Cyber & fraud", "Attacks, breaches and AI-enabled fraud that could reach our customers or our playbook.", "No Santander cyber incident reported", "Lead incident", "Other cyber signals"),
    ("third", "Third parties", "Vendor, cloud and data-holder incidents that could reach our services.", "No Santander supplier incident reported", "Lead incident", "Other vendor signals"),
    ("countries", "Countries", "Red if any Critical, Amber if any High or board-material signal, Green otherwise.", "", "Lead signal", "Other market signals"),
    ("peers", "Peers", "What is happening to the banks we are compared with, and the read-across for us.", "", "Lead signal", "Other peer signals"),
    ("all", "All signals", "Every active signal in this edition, by severity.", "", "", "Signals"),
]

RED = PatternFill("solid", fgColor="EC0000")
GREY = PatternFill("solid", fgColor="F2F2F2")
HFONT = Font(bold=True, color="FFFFFF")


def cell(v, t):
    if v is None:
        return None
    if t == "list":
        return SEP.join(v) if v else None
    if t == "json":
        return None if v in (None, [], {}) else json.dumps(v, ensure_ascii=False)
    return v


def header(ws, cols, notes=None):
    ws.append(cols)
    for i, c in enumerate(ws[1], 1):
        c.fill, c.font = RED, HFONT
        c.alignment = Alignment(vertical="center")
    ws.freeze_panes = "A2"
    ws.row_dimensions[1].height = 22


def widths(ws, default=18, wide=None):
    wide = wide or {}
    for i, c in enumerate(ws[1], 1):
        ws.column_dimensions[get_column_letter(i)].width = wide.get(c.value, default)


def enum_values(d, name):
    if name in SCHEMA["lists"]["fixed"]:
        return SCHEMA["lists"]["fixed"][name]
    v = d["SCOPE"].get(name)
    if isinstance(v, list):
        return [x["f"] if isinstance(x, dict) else x for x in v]
    return None


def add_dropdown(ws, col_idx, values, nrows):
    if not values:
        return
    formula = '"' + ",".join(values) + '"'
    if len(formula) > 250:
        return
    dv = DataValidation(type="list", formula1=formula, allow_blank=True, showErrorMessage=False)
    col = get_column_letter(col_idx)
    dv.add(f"{col}2:{col}{max(nrows + 200, 300)}")
    ws.add_data_validation(dv)


def build(d, out):
    wb = Workbook()
    readme = wb.active
    readme.title = "README"
    E = d["EDITION"]
    ap = E.get("approval", {})
    for spec in SCHEMA["sheets"]:
        name, kind = spec["sheet"], spec["kind"]
        ws = wb.create_sheet(name)
        if kind == "keyvalue":
            header(ws, ["key", "value", "note"])
            vals = {
                "schema_version": d.get("SCHEMA_VERSION"), "approval_status": ap.get("status"), "approved_by": ap.get("approved_by"),
                "approved_at": ap.get("approved_at"), "covers_ids": ap.get("covers_ids", []), "rep_card": d.get("REP_CARD"),
                "bv_excluded_count": d.get("BV_EXCL_N"), "display_tz": d["SCOPE"].get("display_tz"),
                "brief_title": (d.get("BRIEF") or {}).get("title", "Monday Crisis Brief"),
                "brief_prepared_by": (d.get("BRIEF") or {}).get("prepared_by", "Crisis Manager"),
                "brief_audience": (d.get("BRIEF") or {}).get("audience", "Internal"),
            }
            for f in spec["fields"]:
                v = vals[f["key"]] if f["key"] in vals else E.get(f["key"])
                ws.append([f["key"], cell(v, f["type"]), f.get("note", "")])
            widths(ws, wide={"key": 22, "value": 60, "note": 80})
            add_dropdown(ws, 2, None, 0)
        elif kind == "map":
            header(ws, [spec["key"], spec["value"]])
            src = E["summaries"] if name == "Summaries" else d["COUNTRY_ES"]
            keys = spec.get("keys") or list(src)
            for k in keys:
                ws.append([k, src.get(k)])
            widths(ws, wide={spec["key"]: 18, spec["value"]: 140})
            for r in ws.iter_rows(min_row=2):
                r[1].alignment = Alignment(wrap_text=True, vertical="top")
        elif kind == "rows" and name == "Pages":
            header(ws, [f["key"] for f in spec["fields"]])
            pages = d.get("PAGES")
            rows = [[pg.get(f["key"]) for f in spec["fields"]] for pg in pages.values()] if pages else [list(r) for r in PAGES]
            for r in rows:
                ws.append([v or None for v in r])
            widths(ws, wide={"page": 14, "title": 18, "subtitle": 90, "status_line": 40, "lead_label": 18, "list_label": 26})
        elif kind == "rows" and name == "Key_Messages":
            header(ws, [f["key"] for f in spec["fields"]])
            kms = [(k.get("order") or i, k["text"], k.get("story_ids") or []) for i, k in enumerate(d["KEY_MESSAGES"], 1)] if "KEY_MESSAGES" in d else [(i, t, ids) for i, (t, ids) in enumerate(KEY_MESSAGES, 1)]
            for o, t, ids in kms:
                ws.append([o, t, SEP.join(ids) or None])
            widths(ws, wide={"order": 8, "text": 120, "story_ids": 30})
        elif kind == "rows":
            src = {"Stories": d["STORIES"], "Events": d["EVENTS"], "Bank_Victims": d["BANK_VICTIMS"], "Jurisdictions": d["JURIS"]}[name]
            cols = [f["key"] for f in spec["fields"]]
            header(ws, cols)
            for r in src:
                ex = {"why_points": WHY.get(r.get("id"), [])} if name == "Stories" and "why_points" not in r else {}
                ws.append([cell(ex[f["key"]] if f["key"] in ex else r.get(f["key"]), f["type"]) for f in spec["fields"]])
            widths(ws, wide={"headline": 60, "lede": 70, "reason": 60, "desc": 60, "url": 40, "detail": 70, "bank": 40, "scale": 50, "why": 50, "actor": 40})
            for i, f in enumerate(spec["fields"], 1):
                if f.get("enum") and f["type"] != "list":
                    add_dropdown(ws, i, enum_values(d, f["enum"]), len(src))
        elif kind == "child":
            cols = [f["key"] for f in spec["fields"]]
            header(ws, cols)
            parents = d["STORIES"] if spec["parent"] == "Stories" else d["BANK_VICTIMS"]
            for p in parents:
                for i, s in enumerate(p.get("sources", []), 1):
                    row = []
                    for f in spec["fields"]:
                        k = f["key"]
                        row.append(p["id"] if k == spec["parent_key"] else i if k == "order" else cell(s.get(k), f["type"]))
                    ws.append(row)
            widths(ws, wide={"url": 50, "title": 50, "archive_url": 40})
        elif kind == "detail":
            header(ws, [f["key"] for f in spec["fields"]])
            for s in d["STORIES"]:
                for part, v in (s.get("cyber_detail") or {}).items():
                    ws.append([s["id"], part, v.get("text"), SEP.join(v.get("src", [])) or None])
            widths(ws, wide={"text": 100, "sources": 40})
        elif kind == "lists":
            header(ws, ["list", "value", "label"])
            L = SCHEMA["lists"]
            for n in L["string"]:
                for v in d["SCOPE"].get(n, []):
                    ws.append([n, v, None])
            for n in L["objects"]:
                for o in d["SCOPE"].get(n, []):
                    ws.append([n, o["f"], o["label"]])
            for n in L["dict"]:
                for k, lab in d["SCOPE"].get(n, {}).items():
                    ws.append([n, k, lab])
            widths(ws, wide={"list": 18, "value": 34, "label": 34})
        elif kind == "points":
            header(ws, ["name", "x", "y"])
            for k, (x, y) in d["MAPGEO"]["pts"].items():
                ws.append([k, x, y])
        elif kind == "views":
            header(ws, ["view", "x", "y", "w", "h"])
            for k, v in d["MAPGEO"]["vb"].items():
                ws.append([k, *v])
        elif kind == "places":
            header(ws, ["name", "lon", "lat"])
            for k, (lon, lat) in d["SCOPE"].get("countries", {}).items():
                ws.append([k, lon, lat])
            widths(ws)
        for row in ws.iter_rows(min_row=2):
            for c in row:
                if isinstance(c.value, str):
                    c.number_format = "@"

    # README
    readme.column_dimensions["A"].width = 22
    readme.column_dimensions["B"].width = 110
    readme.append(["Crisis Pulse", "Data workbook for the Crisis Pulse board"])
    readme["A1"].font = Font(bold=True, size=16, color="EC0000")
    readme.append([])
    for t in [
        "How to update: edit the sheets, save, then in the board press Refresh (or drop this file on the board).",
        "Every page, count, badge, the threat level, country status, map and the Monday PDF come from this file.",
        "Lists in one cell are separated by ' | ' (space, bar, space). TRUE/FALSE for yes/no columns.",
        "Datetimes are UTC and end in Z, e.g. 2026-10-10T04:15:00Z. Dates are YYYY-MM-DD. Keep them as text.",
        "Rows that break a rule are held back and listed under Data → Issues; the PDF stays locked until they are fixed.",
        "Changing a story after approval, or adding one not in covers_ids, marks the summaries stale until re-approved.",
    ]:
        readme.append(["", t])
    readme.append([])
    readme.append(["Sheet", "What it holds"])
    for c in readme[readme.max_row]:
        c.fill, c.font = RED, HFONT
    for spec in SCHEMA["sheets"]:
        readme.append([spec["sheet"], spec.get("about", "")])
    readme.append([])
    readme.append(["Stories column", "Notes"])
    for c in readme[readme.max_row]:
        c.fill, c.font = RED, HFONT
    st = next(s for s in SCHEMA["sheets"] if s["sheet"] == "Stories")
    for f in st["fields"]:
        bits = [f["type"] + (" · required" if f["req"] else "")]
        if f.get("enum"):
            bits.append("allowed: Lists → " + f["enum"])
        if f.get("note"):
            bits.append(f["note"])
        readme.append([f["key"], " · ".join(bits)])
    wb.save(out)


if __name__ == "__main__":
    src = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else HERE.parent / "mockups/data/edition-2026-10-13.json"
    out = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else HERE / "Crisis-Pulse-Data.xlsx"
    build(json.loads(src.read_text()), out)
    print("wrote", out)
