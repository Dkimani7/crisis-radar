#!/usr/bin/env python3
"""Crisis Pulse database tool: the board's data lives inside index.html.

The page carries one JSON block, <script id="cp-db" type="application/json">…</script>.
Change that block and the board changes. Three ways in:
  1. Excel upload in the browser (then "Save page with this data"), or this tool's from-xlsx.
  2. Direct edit: extract the JSON, edit it, inject it back (what an agent does).
  3. Link to Excel: serve.py + a file path / web link on the Data source page.

Commands
  python3 db.py extract   [index.html] [db.json]        write the embedded database to a file
  python3 db.py inject    [index.html] [db.json]        put a (edited) database back into the page
  python3 db.py from-xlsx <workbook.xlsx> [index.html]  replace the database with a workbook's data (database or older format)
  python3 db.py to-xlsx   [index.html] [workbook.xlsx]  write the database out as the six-sheet database workbook
  python3 db.py check     [index.html | db.json]        validate and print the threat level and counts
Defaults: index.html and db.json next to this file.
"""
import datetime as dt
import json
import pathlib
import re
import sys

HERE = pathlib.Path(__file__).resolve().parent
SCHEMA = json.loads((HERE / "schema.json").read_text())
SPEC = {s["sheet"]: s for s in SCHEMA["sheets"]}
BLOCK = re.compile(r'(<script id="cp-db" type="application/json">)(.*?)(</script>)', re.S)
SEP = re.compile(r"\s*\|\s*")
SEVS_DEFAULT = ["Critical", "High", "Watch", "Low"]


# ---------------------------------------------------------------- page block
def read_page(page):
    m = BLOCK.search(pathlib.Path(page).read_text(encoding="utf-8"))
    if not m:
        sys.exit(f"No cp-db block found in {page}")
    return json.loads(m.group(2))


def dumps(db):
    # '<' escaped so text such as </script> inside a story can never close the block
    return json.dumps(db, ensure_ascii=False, indent=1).replace("<", "\\u003c")


def write_page(page, db, source):
    db = dict(db)
    db["_meta"] = {"updated_at": dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"), "source": source, "schema_version": db.get("SCHEMA_VERSION")}
    p = pathlib.Path(page)
    html = p.read_text(encoding="utf-8")
    if not BLOCK.search(html):
        sys.exit(f"No cp-db block found in {page}")
    p.write_text(BLOCK.sub(lambda m: m.group(1) + "\n" + dumps(db) + "\n" + m.group(3), html, count=1), encoding="utf-8")
    return db["_meta"]


# ---------------------------------------------------------------- workbook -> database (mirrors the page's reader)
def _num(v):
    if isinstance(v, float) and v.is_integer():
        return int(v)
    return v


def conv(v, f, issues, where):
    t = f["type"]
    if isinstance(v, dt.datetime) or isinstance(v, dt.date):
        if t == "datetime":
            if isinstance(v, dt.datetime):
                return v.strftime("%Y-%m-%dT%H:%M:%SZ")
            return v.strftime("%Y-%m-%dT00:00:00Z")
        return v.strftime("%Y-%m-%d")
    blank = v is None or (isinstance(v, str) and v.strip() == "")
    if t == "list":
        return [] if blank else [x.strip() for x in SEP.split(str(v)) if x.strip()]
    if t == "bool":
        if blank:
            return False
        if isinstance(v, bool):
            return v
        return bool(re.fullmatch(r"(true|yes|y|1|x)", str(v).strip(), re.I))
    if t == "json":
        if blank:
            return json.loads(json.dumps(f.get("default"))) if "default" in f else None
        try:
            return json.loads(v)
        except Exception:
            issues.append({"where": where, "msg": f"{f['key']}: not valid JSON"})
            return f.get("default")
    if blank:
        return f.get("blank") if "blank" in f else None
    if t == "int":
        try:
            return int(round(float(v)))
        except Exception:
            issues.append({"where": where, "msg": f'{f["key"]}: "{v}" is not a number'})
            return None
    if isinstance(v, float) and v.is_integer():
        v = int(v)
    return v if isinstance(v, str) else str(v)


def from_xlsx(path):
    from openpyxl import load_workbook
    wb = load_workbook(path, data_only=True)
    issues = []

    def rows_of(name):
        if name not in wb.sheetnames:
            if name not in ("Pages", "Key_Messages", "Extra_Places", "Cyber_Detail"):
                issues.append({"where": name, "msg": "sheet missing", "fatal": True})
            return []
        ws = wb[name]
        it = ws.iter_rows(values_only=True)
        hdr = [str(h).strip() if h is not None else None for h in next(it, [])]
        out = []
        for r in it:
            d = {h: v for h, v in zip(hdr, r) if h}
            if any(v is not None and str(v).strip() != "" for v in d.values()):
                out.append(d)
        return out

    def typed(name, r, i):
        return {f["key"]: conv(r.get(f["key"]), f, issues, f"{name} row {i + 2}") for f in SPEC[name]["fields"]}

    ed = {str(r["key"]).strip(): r.get("value") for r in rows_of("Edition") if r.get("key")}
    E = {f["key"]: conv(ed.get(f["key"]), f, issues, f"Edition {f['key']}") for f in SPEC["Edition"]["fields"]}

    def map_sheet(name):
        s = SPEC[name]
        return {str(r[s["key"]]).strip(): ("" if r.get(s["value"]) is None else str(r[s["value"]])) for r in rows_of(name) if r.get(s["key"]) is not None}

    L = SCHEMA["lists"]
    lists = {n: [] for n in L["string"] + L["objects"]}
    lists.update({n: {} for n in L["dict"]})
    for i, r in enumerate(rows_of("Lists")):
        n = str(r.get("list") or "").strip()
        v = None if r.get("value") is None else str(_num(r["value"]))
        if not n or v is None:
            continue
        lab = r.get("label")
        if n in L["string"]:
            lists[n].append(v)
        elif n in L["objects"]:
            lists[n].append({"f": v, "label": v if lab is None else str(lab)})
        elif n in L["dict"]:
            lists[n][v] = v if lab is None else str(lab)
        else:
            issues.append({"where": f"Lists row {i + 2}", "msg": f'unknown list "{n}"'})
    if not lists["severities"]:
        lists["severities"] = SEVS_DEFAULT[:]
    places = {str(r["name"]): [_num(float(r["lon"])), _num(float(r["lat"]))] for r in rows_of("Extra_Places") if r.get("name")}
    scope = dict(lists, countries=places, display_tz=E.get("display_tz") or "Europe/Madrid")

    stories = [typed("Stories", r, i) for i, r in enumerate(rows_of("Stories"))]
    by = {s["id"]: s for s in stories}
    for s in stories:
        s["sources"], s["cyber_detail"] = [], None
    src = [typed("Story_Sources", r, i) for i, r in enumerate(rows_of("Story_Sources"))]
    src.sort(key=lambda r: (r.get("story_id") or "", r.get("order") or 0))
    for i, r in enumerate(src):
        p = by.get(r["story_id"])
        if not p:
            issues.append({"where": "Story_Sources", "msg": f'story "{r["story_id"]}" not found'})
            continue
        p["sources"].append({k: v for k, v in r.items() if k not in ("story_id", "order")})
    for i, r0 in enumerate(rows_of("Cyber_Detail")):
        r = typed("Cyber_Detail", r0, i)
        p = by.get(r["story_id"])
        if p:
            p["cyber_detail"] = p["cyber_detail"] or {}
            p["cyber_detail"][r["part"]] = {"text": r["text"], "src": r["sources"]}
    events = [typed("Events", r, i) for i, r in enumerate(rows_of("Events"))]
    bv = [typed("Bank_Victims", r, i) for i, r in enumerate(rows_of("Bank_Victims"))]
    bvb = {b["id"]: b for b in bv}
    for b in bv:
        b["sources"] = []
    vs = sorted([typed("Victim_Sources", r, i) for i, r in enumerate(rows_of("Victim_Sources"))], key=lambda r: (r.get("victim_id") or "", r.get("order") or 0))
    for r in vs:
        if r["victim_id"] in bvb:
            bvb[r["victim_id"]]["sources"].append({k: v for k, v in r.items() if k not in ("victim_id", "order")})
    juris = [typed("Jurisdictions", r, i) for i, r in enumerate(rows_of("Jurisdictions"))]
    pts = {str(r["name"]): [_num(float(r["x"])), _num(float(r["y"]))] for r in rows_of("Map_Points") if r.get("name") is not None}
    vb = {str(r["view"]): [_num(float(r[k])) for k in ("x", "y", "w", "h")] for r in rows_of("Map_Views") if r.get("view") is not None}
    pages = {}
    for i, r in enumerate(rows_of("Pages")):
        pg = typed("Pages", r, i)
        if pg["page"]:
            pages[pg["page"]] = pg
    km = sorted([typed("Key_Messages", r, i) for i, r in enumerate(rows_of("Key_Messages"))], key=lambda k: k.get("order") or 0)
    db = {
        "EDITION": {"date": E["date"], "label": E["label"], "asOf": E["asOf"], "window": E["window"], "summaries": map_sheet("Summaries"),
                    "window_start": E["window_start"], "window_short": E["window_short"],
                    "approval": {"status": E["approval_status"], "approved_by": E["approved_by"], "approved_at": E["approved_at"], "covers_ids": E["covers_ids"]},
                    "page_size": E["page_size"], "archive_days": E["archive_days"]},
        "STORIES": stories, "COUNTRY_ES": map_sheet("Country_Notes"), "JURIS": juris, "EVENTS": events, "MAPGEO": {"vb": vb, "pts": pts},
        "BANK_VICTIMS": bv, "BV_EXCL_N": E["bv_excluded_count"], "REP_CARD": E["rep_card"], "SCOPE": scope, "SCHEMA_VERSION": E["schema_version"],
        "KEY_MESSAGES": km, "PAGES": pages,
        "BRIEF": {"title": E.get("brief_title") or "Monday Crisis Brief", "prepared_by": E.get("brief_prepared_by") or E.get("approved_by") or "", "audience": E.get("brief_audience") or "Internal"},
    }
    return db, issues


def read_any_xlsx(path):
    """The six-sheet database workbook (Signals, Editions, …) or the older multi-sheet one."""
    from openpyxl import load_workbook
    names = load_workbook(path, read_only=True).sheetnames
    if "Signals" in names and "Editions" in names:
        sys.path.insert(0, str(HERE))
        import cpdb
        return cpdb.xlsx_to_db(path)
    return from_xlsx(path)


# ---------------------------------------------------------------- check
def summary(db):
    st = [s for s in db["STORIES"] if s.get("status") == "active" and s.get("sensitivity") != "restricted" and s.get("confidence") != "retracted"
          and not s.get("duplicate_of") and not s.get("parent_id")]
    sevs = db["SCOPE"].get("severities") or SEVS_DEFAULT
    c = {k: sum(1 for s in st if s["sev"] == k) for k in sevs}
    lvl = "Severe" if c.get("Critical") else "Elevated" if c.get("High", 0) >= 3 else "Guarded" if c.get("High") else "Low"
    problems = []
    seen = set()
    for s in db["STORIES"]:
        if not re.fullmatch(r"R\d+", str(s.get("id"))):
            problems.append(f"{s.get('id')}: id must be R + number")
        if s.get("id") in seen:
            problems.append(f"{s['id']}: duplicate id")
        seen.add(s.get("id"))
        if s.get("sev") not in sevs:
            problems.append(f"{s['id']}: severity {s.get('sev')!r} not allowed")
        if not s.get("sources"):
            problems.append(f"{s['id']}: needs at least one source")
        for g in s.get("geo") or []:
            if g not in db["SCOPE"]["markets"]:
                problems.append(f"{s['id']}: market {g!r} not in SCOPE.markets")
    ap = db["EDITION"]["approval"]
    missing = [s["id"] for s in st if s["id"] not in set(ap.get("covers_ids") or [])]
    return lvl, c, len(st), problems, ap.get("status"), missing


def main(argv):
    if len(argv) < 2 or argv[1] in ("-h", "--help"):
        print(__doc__)
        return
    cmd, a = argv[1], argv[2:]
    page = HERE / "index.html"
    if cmd == "extract":
        page = a[0] if a else page
        out = pathlib.Path(a[1] if len(a) > 1 else HERE / "db.json")
        out.write_text(json.dumps(read_page(page), ensure_ascii=False, indent=1), encoding="utf-8")
        print("wrote", out)
    elif cmd == "inject":
        page = a[0] if a else page
        src = pathlib.Path(a[1] if len(a) > 1 else HERE / "db.json")
        db = json.loads(src.read_text(encoding="utf-8"))
        lvl, c, n, problems, *_ = summary(db)
        meta = write_page(page, db, f"db.json ({src.name})")
        print(f"updated {page} at {meta['updated_at']} · {n} active signals · {lvl}" + (f" · {len(problems)} problems" if problems else ""))
        for p in problems[:20]:
            print("  !", p)
    elif cmd == "from-xlsx":
        if not a:
            sys.exit("usage: db.py from-xlsx <workbook.xlsx> [index.html]")
        db, issues = read_any_xlsx(a[0])
        page = a[1] if len(a) > 1 else page
        meta = write_page(page, db, f"Excel ({pathlib.Path(a[0]).name})")
        lvl, c, n, problems, *_ = summary(db)
        print(f"updated {page} from {a[0]} at {meta['updated_at']} · {n} active signals · {lvl}")
        for i in issues + [{"where": "", "msg": p} for p in problems]:
            print("  !", i["where"], i["msg"])
    elif cmd == "to-xlsx":
        page = a[0] if a else page
        out = a[1] if len(a) > 1 else HERE / "Crisis-Pulse-Database.xlsx"
        sys.path.insert(0, str(HERE))
        import cpdb
        db = read_page(page)
        db.pop("_meta", None)
        cpdb.db_to_xlsx(db, out)
        print("wrote", out)
    elif cmd == "check":
        target = pathlib.Path(a[0]) if a else page
        db = json.loads(target.read_text()) if target.suffix == ".json" else read_page(target)
        lvl, c, n, problems, status, missing = summary(db)
        meta = db.get("_meta", {})
        print(f"Edition {db['EDITION']['label']} · {n} active signals · threat level {lvl}")
        print("  " + " · ".join(f"{k} {v}" for k, v in c.items()))
        print(f"  summaries {status}" + (f" · not covered: {', '.join(missing)}" if missing else " · cover every signal"))
        if meta:
            print(f"  database updated {meta.get('updated_at')} from {meta.get('source')}")
        print("  OK" if not problems else f"  {len(problems)} problems:")
        for p in problems[:30]:
            print("  !", p)
    else:
        sys.exit(f"unknown command {cmd!r}; run db.py --help")


if __name__ == "__main__":
    main(sys.argv)
