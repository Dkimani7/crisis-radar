#!/usr/bin/env python3
"""Crisis Pulse database workbook: six plain sheets, one row per record.

  Signals       one row per story per edition (edition_date links weeks; newest first)
  Editions      one row per edition: window, approval, executive summary, key messages, page summaries
  Events        one row per calendar item
  Bank attacks  one row per confirmed attack on a bank
  Markets       one row per market or map place: map position, register note, desk note
  Settings      allowed values and page titles (rarely changed)

No formulas, no macros. Lists inside a cell are separated by " | ". Extra sources go one per
line as "Outlet | URL | optional title".

Used by db.py (and mirrored by the page's own reader):
  xlsx_to_db(path) -> (db, issues)      workbook -> the board's database
  db_to_xlsx(db, path)                  the board's database -> workbook
"""
import datetime as dt
import json
import re

from openpyxl import Workbook, load_workbook
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation

SEP = re.compile(r"\s*\|\s*")
RED, HFONT = PatternFill("solid", fgColor="EC0000"), Font(bold=True, color="FFFFFF")
GREY = PatternFill("solid", fgColor="F3F3F3")

# column name, note shown in the README sheet
# Signals: (internal key, column header, note). The first columns are the Crisis Pulse Signals taxonomy.
SIGNALS_T = [
    # core signal fields
    ("id", "Signal ID", "R + number. Keep it when a story carries over to the next edition."),
    ("headline", "Headline", "Factual English headline."),
    ("published_date", "First Publication Date", "Date of the first/lead article (YYYY-MM-DD)."),
    ("summary", "Summary", "What happened, 2–5 sentences."),
    ("why_it_matters", "Why It Matters", "Why it matters to Santander and why this severity."),
    ("lead_source", "Source", "Outlet of the lead article."),
    ("lead_url", "Source URL", "Link to the lead article (https)."),
    ("severity", "Severity", "Critical, High, Watch or Low."),
    # classification
    ("risk_type", "Risk Type", "Separated by |: Geopolitics, Reputational, Cyber & fraud, Third parties, Countries, Peers, Operational. Also sets the pages it appears on."),
    ("theme", "Signal Theme", "Theme, e.g. Middle East, Russia–Ukraine, Elections (see Settings → themes)."),
    ("other_places", "Countries", "Other countries/places involved, separated by | (circled on the map)."),
    ("markets", "Santander Countries", "Santander markets it counts for, separated by | (see Markets sheet)."),
    # Santander relevance
    ("relevance", "Santander Impact", "direct (Santander is the subject), indirect (named or exposed) or context (sector/macro)."),
    ("san_entity", "Santander Entity", "Santander entity involved, e.g. Banco Santander, Santander UK. Separated by |."),
    ("santander_direct", "Santander Direct", "TRUE if the signal has direct Santander relevance."),
    ("santander_role", "Santander Role / Exposure", "subject, named or exposed."),
    # external entities
    ("peers", "Peers", "Peer banks named, separated by |."),
    ("peer_group", "Peer Group", "Peer group(s), separated by | (see Settings → peer_groups)."),
    ("vendors", "Third Parties", "Vendors, cloud providers and data holders involved, separated by |."),
    # edition and workflow
    ("edition_date", "Edition Date", "Edition this row belongs to (YYYY-MM-DD). The same Signal ID in another edition links its history."),
    ("status", "Status", "active, retired or archived. Only active rows show."),
    ("published_time_utc", "First Publication Time (UTC)", "HH:MM. Blank if unknown."),
    ("why_points", "Why It Matters Bullets", "Up to three short bullets, separated by |. Blank = taken from Why It Matters."),
    ("trust", "Source Tier", "Source tier 1–5."),
    ("other_sources", "Other Sources", "One per line: Outlet | URL | optional title (and optional tier=, lang=, published=)."),
    ("in_brief", "In Crisis Brief", "TRUE = pre-selected for the Crisis Brief PDF."),
    ("board_material", "Board Material", "TRUE = board-material (makes a market Amber)."),
    ("confidence", "Confidence", "confirmed, claimed, disputed or retracted."),
    ("stage", "Stage", "Detected, Confirmed or Contained. Blank = from confidence."),
    ("lead", "Lead Story", "TRUE pins it as the lead story on its pages."),
    ("angle", "Angle", "Short label for the kind of risk (card kicker)."),
    ("filters", "Filters", "Cyber / reputational filter keys, separated by |."),
    ("incident_types", "Incident Types", "Third-party incident types, separated by |."),
    ("tags", "Tags", "Free tags, separated by |."),
    ("event_date", "Event Date", "Date the thing happens, if any (shows on the calendar)."),
    ("event_date_end", "Event End Date", "End date, if a range."),
    ("sensitivity", "Sensitivity", "public, internal or restricted (restricted never shows)."),
    ("language", "Language", "Language of the lead source, e.g. en, es."),
    ("lead_title", "Source Title", "Title of the lead article and optional details (published=, lang=, http=)."),
    ("latest_utc", "Latest Update (UTC)", "Time of the latest update (YYYY-MM-DDTHH:MM:SSZ)."),
    ("cyber_what", "Cyber: What", "Cyber detail: what happened. End with 'Sources: A · B' to credit."),
    ("cyber_who", "Cyber: Who", "Cyber detail: who was affected."),
    ("cyber_how", "Cyber: How", "Cyber detail: attack vector."),
    ("cyber_scale", "Cyber: Scale", ""),
    ("cyber_status", "Cyber: Status", ""),
    ("cyber_why", "Cyber: Why It Matters", ""),
    ("cyber_watch", "Cyber: What To Watch", ""),
    # advanced columns: optional, rarely edited, kept so nothing is lost
    ("board_pages", "Board Pages (override)", "Advanced: pages it appears on if different from Risk Type."),
    ("published_utc", "Published (UTC, full)", "Advanced: full publish time; blank = from First Publication Date/Time."),
    ("time_unknown", "Publication Time Unknown", "Advanced: TRUE shows the date only."),
    ("rep_subject", "Reputational Subject", "Advanced: Reputational page subject line."),
    ("peer_rep", "Peer Angle", "Advanced: Peers page angle chips, separated by |."),
    ("country_scope", "Country Scope", "Advanced: Santander, Sector or Macro."),
    ("headline_original", "Headline (Original Language)", "Advanced."),
    ("summary_original", "Summary (Original Language)", "Advanced."),
    ("embargo_until", "Embargo Until (UTC)", "Advanced: hide until this time."),
    ("update_of", "Update Of", "Advanced: Signal ID this row updates."),
    ("duplicate_of", "Duplicate Of", "Advanced: Signal ID this duplicates."),
    ("severity_history", "Severity History (JSON)", "Advanced."),
    ("updates", "Updates (JSON)", "Advanced."),
    ("corrections", "Corrections (JSON)", "Advanced."),
    ("escalation", "Escalation (JSON)", "Advanced: escalation / Silver flag."),
    ("pdf_override", "PDF Override (JSON)", "Advanced: PDF-only override."),
    ("adjusted", "Adjusted (legacy)", "Advanced."),
    ("adjusted_from", "Adjusted From (legacy)", "Advanced."),
    ("adjusted_why", "Adjusted Why (legacy)", "Advanced."),
]
SIGNALS = [(k, n) for k, _, n in SIGNALS_T]
SIG_HEADER = {k: h for k, h, _ in SIGNALS_T}


EDITIONS = [
    ("edition_date", "Edition day (YYYY-MM-DD). The latest edition is the one the board shows."),
    ("edition_label", "Long date, e.g. 13 October 2026."),
    ("window_start", "First day of the news window (YYYY-MM-DD)."),
    ("window_label", "e.g. 6–13 Oct 2026."),
    ("window_short", "e.g. 6–13 Oct."),
    ("as_of", "Desk 'as of' stamp, e.g. 13 Oct 2026 · 13:30 CEST."),
    ("approval_status", "draft, in_review or approved. Only approved unlocks the PDF."),
    ("approved_by", "Approver."),
    ("approved_at_utc", "When approved (UTC, YYYY-MM-DDTHH:MM:SSZ)."),
    ("approved_signal_ids", "Story ids the summary covers, separated by |. Blank = all signals in the edition."),
    ("exec_summary", "Executive summary. Plain text or simple HTML (<p>, <b>); <a class=\"es-ref\" data-id=\"R40\"> links a story."),
    ("key_message_1", "Key message 1 (Executive page and PDF cover)."),
    ("key_message_2", ""), ("key_message_3", ""), ("key_message_4", ""), ("key_message_5", ""),
    ("summary_geopolitics", "Desk summary for the Geopolitics page."),
    ("summary_reputational", ""), ("summary_cyber", ""), ("summary_third_parties", ""), ("summary_countries", ""),
    ("summary_peers", ""), ("summary_all_signals", ""),
    ("countries_note", "Note shown on the Countries page when no market is selected."),
    ("countries_note_none", "Note used when no market has news."),
    ("reputation_status", "Reputation status line."),
    ("unconfirmed_bank_reports", "Number of unconfirmed bank-attack reports left out."),
    ("brief_title", "PDF title."), ("brief_prepared_by", "PDF 'Prepared by'."), ("brief_audience", "PDF classification, e.g. Internal."),
]
EVENTS = [
    ("id", "E + number."), ("status", "active or retired."), ("type", "Event type (see Settings → event_groups)."),
    ("date", "YYYY-MM-DD. Blank with to_be_confirmed = TRUE if not known."), ("end_date", "Last day, if a range."),
    ("time", "HH:MM Madrid time. Blank = all day."), ("to_be_confirmed", "TRUE if the date is not set yet."),
    ("description", "What happens."), ("country", "Where; several separated by ·."), ("linked_signal", "Story id this relates to."),
    ("source", "Outlet for the date."), ("source_url", "Link."), ("event_status", "scheduled, rescheduled, cancelled or held."),
    ("rescheduled_from", "Previous date, if rescheduled."), ("display_label", "Optional label instead of the date, e.g. Late Oct."),
]
ATTACKS = [
    ("id", "BV + number."), ("status", "active or retired."), ("bank", "Victim institution(s)."), ("country", ""),
    ("date", "Date used for the 90-day window (YYYY-MM-DD)."), ("date_label", "Display date."), ("date_note", ""),
    ("attack_date", ""), ("confirmed_date", ""), ("institutions", "Number of institutions."), ("attack_types", "Separated by |."),
    ("actor", ""), ("confirmation", "How it was confirmed."), ("scale", ""), ("why_it_matters", ""), ("confidence", ""),
    ("linked_signal", "Story id."), ("sources", "One per line: Outlet | URL | http=200."), ("month", ""), ("sp", "Advanced."),
]
MARKETS = [
    ("name", "Market or place name."), ("is_market", "TRUE for Santander markets (in display order)."),
    ("map_x", "Map position."), ("map_y", ""), ("role", "e.g. Core market."), ("register_status", "red, amber or green (desk view)."),
    ("register_note", "One-line note in the market register."), ("desk_note", "Countries page note for this market."),
]
SETTINGS = [("type", "list, page_title, page_subtitle, page_status, page_lead_label, page_list_label, map_view or setting."),
            ("key", ""), ("value", ""), ("label", "")]
SHEETS = [("Signals", SIGNALS), ("Editions", EDITIONS), ("Events", EVENTS), ("Bank attacks", ATTACKS), ("Markets", MARKETS), ("Settings", SETTINGS)]

AREA_LABELS = {"geopolitics": "Geopolitics", "reputational": "Reputational", "cyber": "Cyber & fraud", "third": "Third parties", "countries": "Countries", "peers": "Peers"}
SUMMARY_COLS = {"geopolitics": "summary_geopolitics", "reputational": "summary_reputational", "cyber": "summary_cyber", "third": "summary_third_parties",
                "countries": "summary_countries", "peers": "summary_peers", "all": "summary_all_signals"}
CYBER = [("what", "cyber_what"), ("who", "cyber_who"), ("vector", "cyber_how"), ("scale", "cyber_scale"), ("status", "cyber_status"), ("read_across", "cyber_why"), ("watch", "cyber_watch")]
STRING_LISTS = ["severities", "areas", "peer_groups", "santander_entities", "peers", "third_incidents", "confidence", "status", "sensitivity", "event_groups", "bv_types", "relevance"]
OBJECT_LISTS = ["themes", "cyber_filters", "rep_filters"]


# ---------------------------------------------------------------- helpers
def joinl(v):
    return " | ".join(v) if v else None


def splitl(v):
    return [x.strip() for x in SEP.split(str(v)) if x.strip()] if v not in (None, "") else []


def num(v):
    if isinstance(v, float) and v.is_integer():
        return int(v)
    return v


def as_date(v):
    if v is None or (isinstance(v, str) and not v.strip()):
        return None
    if isinstance(v, (dt.datetime, dt.date)):
        return v.strftime("%Y-%m-%d")
    return str(v).strip()[:10]


def as_time(v):
    if v is None or (isinstance(v, str) and not v.strip()):
        return None
    if isinstance(v, dt.datetime):
        return v.strftime("%H:%M")
    if isinstance(v, dt.time):
        return v.strftime("%H:%M")
    if isinstance(v, (int, float)):  # Excel day fraction
        mins = round(float(v) % 1 * 1440)
        return f"{mins // 60:02d}:{mins % 60:02d}"
    s = str(v).strip()
    m = re.match(r"^(\d{1,2}):(\d{2})", s)
    return f"{int(m.group(1)):02d}:{m.group(2)}" if m else s


def as_dt(v):
    if v is None or (isinstance(v, str) and not v.strip()):
        return None
    if isinstance(v, dt.datetime):
        return v.strftime("%Y-%m-%dT%H:%M:%SZ")
    if isinstance(v, dt.date):
        return v.strftime("%Y-%m-%dT00:00:00Z")
    return str(v).strip()


def as_str(v):
    if v is None:
        return None
    if isinstance(v, float) and v.is_integer():
        v = int(v)
    s = str(v)
    return s if s.strip() else None


def as_int(v):
    if v is None or (isinstance(v, str) and not v.strip()):
        return None
    return int(round(float(v)))


def as_bool(v):
    if isinstance(v, bool):
        return v
    if v is None:
        return False
    return bool(re.fullmatch(r"(true|yes|y|1|x)", str(v).strip(), re.I))


SRC_KEYS = {"title": "title", "published": "published", "tier": "tier", "lang": "lang", "http": "http_status", "status": "status", "archive": "archive_url", "note": "note"}
SRC_FLAGS = {"date-only": "dateOnly", "paywalled": "paywalled"}
SRC_FULL = ["outlet", "tier", "title", "url", "published", "dateOnly", "http_status", "paywalled", "lang", "status", "archive_url", "note"]


def src_line(o):
    parts = [o.get("outlet") or "", o.get("url") or ""]
    if o.get("title"):
        parts.append(o["title"])
    for k, f in (("published", "published"), ("tier", "tier"), ("lang", "lang"), ("http", "http_status"), ("status", "status"), ("archive", "archive_url"), ("note", "note")):
        v = o.get(f)
        if v not in (None, "") and not (k == "status" and v == "ok"):
            parts.append(f"{k}={v}")
    for flag, f in SRC_FLAGS.items():
        if o.get(f):
            parts.append(flag)
    return " | ".join(parts)


def src_lines(text, full=True):
    out = []
    for line in str(text or "").splitlines():
        parts = [p.strip() for p in line.split(" | ")]
        if not parts or not parts[0]:
            continue
        o = {"outlet": parts[0], "url": parts[1] if len(parts) > 1 else ""}
        extra = {}
        title = []
        for p in parts[2:]:
            k, _, v = p.partition("=")
            if _ and k in SRC_KEYS:
                extra[SRC_KEYS[k]] = int(v) if k in ("tier", "http") and v.isdigit() else v
            elif p in SRC_FLAGS:
                extra[SRC_FLAGS[p]] = True
            elif p:
                title.append(p)
        if title:
            extra["title"] = " | ".join(title)
        if full:
            o = {k: None for k in SRC_FULL} | {"outlet": o["outlet"], "url": o["url"], "dateOnly": False, "paywalled": False, "status": "ok"} | extra
        else:
            o.update(extra)
        out.append(o)
    return out


def split_sources(text):
    m = re.search(r"\s*Sources?:\s*(.+)$", text or "")
    if not m:
        return text, []
    return text[: m.start()].rstrip(), [s.strip() for s in re.split(r"\s*·\s*", m.group(1)) if s.strip()]


# ---------------------------------------------------------------- database -> workbook
def _story_row(s, edition_date, cats):
    lead = (s.get("sources") or [{}])[0]
    pub = s.get("published") or ""
    known = bool(s.get("clock")) or s.get("date") is None
    row = {
        "edition_date": edition_date, "id": s["id"], "status": s.get("status"), "severity": s.get("sev"), "headline": s.get("headline"),
        "summary": s.get("lede"), "why_it_matters": s.get("reason"), "why_points": joinl(s.get("why_points")),
        "risk_type": joinl([cats.get(a, a) for a in (s.get("risk_types") or s.get("areas") or [])]),
        "board_pages": None if (s.get("risk_types") or s.get("areas")) == s.get("areas") else joinl([cats.get(a, a) for a in s.get("areas") or []]),
        "markets": joinl(s.get("geo")), "san_entity": joinl(s.get("san_entity")), "peer_group": joinl(s.get("peer_group")),
        "lead_source": s.get("source") or lead.get("outlet"), "lead_url": s.get("url") or lead.get("url"),
        "published_date": pub[:10] or None, "published_time_utc": pub[11:16] if pub else None,
        "trust": s.get("trust"),
        "other_sources": "\n".join(src_line(o) for o in (s.get("sources") or [])[1:]) or None,
        "in_brief": bool(s.get("monday")), "board_material": bool(s.get("material")), "relevance": s.get("relevance"),
        "confidence": s.get("confidence"), "stage": s.get("stage"), "lead": bool(s.get("lead")), "angle": s.get("angle"),
        "theme": s.get("theme"), "filters": joinl(s.get("filters")), "incident_types": joinl(s.get("incident")),
        "peers": joinl(s.get("peers")), "vendors": joinl(s.get("vendors")), "other_places": joinl(s.get("loc")), "tags": joinl(s.get("tags")),
        "event_date": s.get("event_date"), "event_date_end": s.get("event_date_end"), "sensitivity": s.get("sensitivity"),
        "language": s.get("lang"), "lead_title": src_line({k: v for k, v in lead.items() if k not in ("outlet", "url", "tier")})[3:] or None,
        "latest_utc": s.get("latest"),
        "published_utc": None if pub[16:] == ":00Z" else pub or None, "time_unknown": True if not s.get("clock") and s.get("date") else None,
        "rep_subject": s.get("rep_subject"), "peer_rep": joinl(s.get("peer_rep")), "country_scope": s.get("country_scope"),
        "santander_role": s.get("san_role"), "santander_direct": s.get("san_direct"),
        "headline_original": s.get("headline_original"), "summary_original": s.get("lede_original"), "embargo_until": s.get("embargo_until"),
        "update_of": s.get("parent_id"), "duplicate_of": s.get("duplicate_of"),
        "severity_history": json.dumps(s["sev_history"], ensure_ascii=False) if s.get("sev_history") else None,
        "updates": json.dumps(s["updates"], ensure_ascii=False) if s.get("updates") else None,
        "corrections": json.dumps(s["corrections"], ensure_ascii=False) if s.get("corrections") else None,
        "escalation": json.dumps(s["escalation"], ensure_ascii=False) if s.get("escalation") else None,
        "pdf_override": json.dumps(s["pdf_override"], ensure_ascii=False) if s.get("pdf_override") else None,
        "adjusted": s.get("adjusted") or None, "adjusted_from": s.get("adjFrom"), "adjusted_why": s.get("adjWhy"),
    }
    cd = s.get("cyber_detail") or {}
    for part, col in CYBER:
        v = cd.get(part)
        if v:
            row[col] = v["text"] + (f" Sources: {' · '.join(v['src'])}" if v.get("src") else "")
    return row


def db_to_xlsx(db, path):
    E, sc = db["EDITION"], db["SCOPE"]
    cats = dict(AREA_LABELS, **(sc.get("categories") or {}))
    wb = Workbook()
    rd = wb.active
    rd.title = "README"
    rows = {name: [] for name, _ in SHEETS}

    for s in db["STORIES"]:
        rows["Signals"].append(_story_row(s, E["date"], cats))
    for h in db.get("HISTORY_ROWS") or []:
        if h.get("edition_date") != E["date"]:
            rows["Signals"].append(h)

    ap = E.get("approval") or {}
    story_ids = [s["id"] for s in db["STORIES"]]
    covers = ap.get("covers_ids") or []
    ed = {"edition_date": E["date"], "edition_label": E.get("label"), "window_start": E.get("window_start"), "window_label": E.get("window"),
          "window_short": E.get("window_short"), "as_of": E.get("asOf"), "approval_status": ap.get("status"), "approved_by": ap.get("approved_by"),
          "approved_at_utc": ap.get("approved_at"), "approved_signal_ids": None if sorted(covers) == sorted(story_ids) else joinl(covers),
          "exec_summary": E["summaries"].get("exec"), "countries_note": (db.get("COUNTRY_ES") or {}).get("_all"),
          "countries_note_none": (db.get("COUNTRY_ES") or {}).get("_none"),
          "reputation_status": db.get("REP_CARD"), "unconfirmed_bank_reports": db.get("BV_EXCL_N"),
          "brief_title": (db.get("BRIEF") or {}).get("title"), "brief_prepared_by": (db.get("BRIEF") or {}).get("prepared_by"),
          "brief_audience": (db.get("BRIEF") or {}).get("audience")}
    for k, col in SUMMARY_COLS.items():
        ed[col] = E["summaries"].get(k)
    for i, k in enumerate((db.get("KEY_MESSAGES") or [])[:5], 1):
        ed[f"key_message_{i}"] = k["text"]
    rows["Editions"].append(ed)
    for e in db.get("EDITION_ROWS") or []:
        if e.get("edition_date") != E["date"]:
            rows["Editions"].append(e)

    for e in db["EVENTS"]:
        rows["Events"].append({"id": e["id"], "status": e.get("status"), "type": e.get("group"), "date": e.get("date"), "end_date": e.get("date_end"),
                               "time": e.get("time"), "to_be_confirmed": bool(e.get("tbc")), "description": e.get("desc"), "country": e.get("country"),
                               "linked_signal": e.get("story"), "source": e.get("outlet"), "source_url": e.get("url"), "event_status": e.get("event_status"),
                               "rescheduled_from": e.get("rescheduled_from"), "display_label": e.get("label")})
    for b in db["BANK_VICTIMS"]:
        rows["Bank attacks"].append({"id": b["id"], "status": b.get("status_flag"), "bank": b.get("bank"), "country": b.get("country"), "date": b.get("date"),
                                     "date_label": b.get("date_label"), "date_note": b.get("date_note"), "attack_date": b.get("attack_date"),
                                     "confirmed_date": b.get("confirmed_date"), "institutions": b.get("institutions"), "attack_types": joinl(b.get("types")),
                                     "actor": b.get("actor"), "confirmation": b.get("status"), "scale": b.get("scale"), "why_it_matters": b.get("why"),
                                     "confidence": b.get("confidence"), "linked_signal": b.get("story"),
                                     "sources": "\n".join(src_line(o) for o in b.get("sources") or []) or None, "month": b.get("month"), "sp": b.get("sp")})
    J = {j["id"]: j for j in db.get("JURIS") or []}
    pts = db["MAPGEO"]["pts"]
    markets = sc.get("markets") or []
    for m in markets + [k for k in pts if k not in markets]:
        p = pts.get(m) or [None, None]
        j = J.get(m, {})
        rows["Markets"].append({"name": m, "is_market": m in markets, "map_x": p[0], "map_y": p[1], "role": j.get("role"),
                                "register_status": j.get("status"), "register_note": j.get("detail"), "desk_note": (db.get("COUNTRY_ES") or {}).get(m)})
    for n in STRING_LISTS:
        for v in sc.get(n) or []:
            rows["Settings"].append({"type": "list", "key": n, "value": v})
    for n in OBJECT_LISTS:
        for o in sc.get(n) or []:
            rows["Settings"].append({"type": "list", "key": n, "value": o["f"], "label": o["label"]})
    for k, v in (sc.get("categories") or {}).items():
        rows["Settings"].append({"type": "list", "key": "categories", "value": k, "label": v})
    for k, pg in (db.get("PAGES") or {}).items():
        for f in ("title", "subtitle", "status_line", "lead_label", "list_label"):
            if pg.get(f):
                rows["Settings"].append({"type": "page_" + ("status" if f == "status_line" else f), "key": k, "value": pg[f]})
    for k, v in db["MAPGEO"]["vb"].items():
        rows["Settings"].append({"type": "map_view", "key": k, "value": ", ".join(str(num(x)) for x in v)})
    for k, v in (("display_tz", sc.get("display_tz")), ("schema_version", db.get("SCHEMA_VERSION")), ("page_size", E.get("page_size")),
                 ("archive_days", E.get("archive_days"))):
        if v is not None:
            rows["Settings"].append({"type": "setting", "key": k, "value": v})
    for k, (lon, lat) in (sc.get("countries") or {}).items():
        rows["Settings"].append({"type": "extra_place", "key": k, "value": f"{lon}, {lat}"})

    lists = {n: [x["f"] if isinstance(x, dict) else x for x in (sc.get(n) or [])] for n in STRING_LISTS + OBJECT_LISTS}
    drop = {"severity": lists["severities"], "status": lists["status"], "confidence": lists["confidence"], "relevance": lists["relevance"],
            "sensitivity": lists["sensitivity"], "stage": ["Detected", "Confirmed", "Contained"], "type": lists["event_groups"],
            "approval_status": ["draft", "in_review", "approved"], "event_status": ["scheduled", "rescheduled", "cancelled", "held"]}
    for name, cols in SHEETS:
        ws = wb.create_sheet(name)
        keys = [c for c, _ in cols]
        ws.append([SIG_HEADER.get(k, k) for k in keys] if name == "Signals" else keys)
        for c in ws[1]:
            c.fill, c.font = RED, HFONT
        ws.freeze_panes = "C2" if name == "Signals" else "B2"
        if name == "Signals":
            for i, (k, _, _) in enumerate(SIGNALS_T, 1):
                if i <= 19:
                    ws.cell(row=1, column=i).fill = PatternFill("solid", fgColor="B00000")
        for r in rows[name]:
            ws.append([r.get(k) for k in keys])
        for i, k in enumerate(keys, 1):
            col = get_column_letter(i)
            long = k in ("headline", "summary", "why_it_matters", "exec_summary", "description", "other_sources", "desk_note", "register_note", "scale",
                         "why_points", "sources", "bank") or k.startswith(("summary_", "key_message", "cyber_"))
            ws.column_dimensions[col].width = 60 if long else 16 if k not in ("value", "label") else 40
            vals = drop.get(k) if not (name == "Settings") else None
            if vals and len('"' + ",".join(vals) + '"') <= 255:
                dv = DataValidation(type="list", formula1='"' + ",".join(vals) + '"', allow_blank=True, showErrorMessage=False)
                dv.add(f"{col}2:{col}2000")
                ws.add_data_validation(dv)
        for row in ws.iter_rows(min_row=2):
            for c in row:
                if isinstance(c.value, str):
                    c.number_format = "@"
                    c.alignment = Alignment(wrap_text=False, vertical="top")
        ws.auto_filter.ref = ws.dimensions

    rd.column_dimensions["A"].width = 26
    rd.column_dimensions["B"].width = 110
    rd.append(["Crisis Pulse database"])
    rd["A1"].font = Font(bold=True, size=16, color="EC0000")
    for t in ["One row per record. Edit cells, add rows, save, then press Refresh in the board (or load the file).",
              "Signals holds every edition: give each row its edition_date. Keep the same id when a story carries over, so the board can show its history.",
              "The board shows the latest edition in the Editions sheet. Lists inside a cell use ' | '. TRUE/FALSE for yes/no columns.",
              "No formulas or macros are needed or read."]:
        rd.append(["", t])
    for name, cols in SHEETS:
        rd.append([])
        rd.append([name, ""])
        rd[rd.max_row][0].fill, rd[rd.max_row][0].font = RED, HFONT
        for c, note in cols:
            if note:
                rd.append([SIG_HEADER.get(c, c) if name == "Signals" else c, note])
    wb.move_sheet("README", offset=len(SHEETS))
    wb.active = 0
    wb.save(path)


# ---------------------------------------------------------------- workbook -> database
ALIAS = {h.lower(): k for k, h, _ in SIGNALS_T}
ALIAS.update({k: k for k, _, _ in SIGNALS_T})
ALIAS.update({"area": "risk_type", "risk_types": "risk_type", "in monday brief": "in_brief"})   # earlier column names


def _rows(wb, name, issues):
    if name not in wb.sheetnames:
        issues.append({"where": name, "msg": "sheet missing", "fatal": name in ("Signals", "Editions")})
        return []
    it = wb[name].iter_rows(values_only=True)
    hdr = [str(h).strip() if h is not None else None for h in next(it, [])]
    if name == "Signals":
        hdr = [ALIAS.get(h.lower(), ALIAS.get(h, h)) if h else None for h in hdr]
    out = []
    for r in it:
        d = {h: v for h, v in zip(hdr, r) if h}
        if any(v is not None and str(v).strip() != "" for v in d.values()):
            out.append(d)
    return out


MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]


def display(pub, tz="Europe/Madrid"):
    """Board display date ('6 Oct') and clock ('13:18') in Madrid time, as the page computes them."""
    if not pub:
        return None, None
    import zoneinfo
    try:
        t = dt.datetime.fromisoformat(pub.replace("Z", "+00:00")).astimezone(zoneinfo.ZoneInfo(tz))
    except Exception:
        return None, None
    return f"{t.day} {MON[t.month - 1]}", t.strftime("%H:%M")


def raw(v):
    """A cell value as stored in the database for older editions (same rule as the page)."""
    if isinstance(v, dt.datetime):
        return v.strftime("%Y-%m-%d") if (v.hour, v.minute, v.second) == (0, 0, 0) else v.strftime("%Y-%m-%dT%H:%M:%SZ")
    if isinstance(v, dt.date):
        return v.strftime("%Y-%m-%d")
    if isinstance(v, dt.time):
        return v.strftime("%H:%M")
    if isinstance(v, float) and v.is_integer():
        return int(v)
    return v


def xlsx_to_db(path):
    wb = load_workbook(path, data_only=True)
    issues = []
    R = {name: _rows(wb, name, issues) for name, _ in SHEETS}

    sc = {n: [] for n in STRING_LISTS + OBJECT_LISTS}
    sc["categories"] = {}
    pages, vb, settings, places = {}, {}, {}, {}
    for r in R["Settings"]:
        t, k, v, lab = (as_str(r.get("type")) or "").strip(), as_str(r.get("key")), as_str(r.get("value")), as_str(r.get("label"))
        if not t or k is None:
            continue
        if t == "list":
            if k in STRING_LISTS:
                sc[k].append(v)
            elif k in OBJECT_LISTS:
                sc[k].append({"f": v, "label": lab if lab is not None else v})
            elif k == "categories":
                sc["categories"][v] = lab if lab is not None else v
        elif t.startswith("page_"):
            f = {"page_status": "status_line"}.get(t, t[5:])
            pages.setdefault(k, {"page": k, "title": None, "subtitle": None, "status_line": None, "lead_label": None, "list_label": None})[f] = v
        elif t == "map_view":
            vb[k] = [num(float(x)) for x in str(v).split(",")]
        elif t == "extra_place":
            places[k] = [num(float(x)) for x in str(v).split(",")]
        elif t == "setting":
            settings[k] = v
    if not sc["severities"]:
        sc["severities"] = ["Critical", "High", "Watch", "Low"]
    sc["countries"] = places
    sc["display_tz"] = settings.get("display_tz") or "Europe/Madrid"
    label_to_key = {v.lower(): k for k, v in dict(AREA_LABELS, **sc["categories"]).items()}

    eds = []
    for r in R["Editions"]:
        e = {c: r.get(c) for c, _ in EDITIONS}
        for c in ("edition_date", "window_start"):
            e[c] = as_date(e[c])
        e["approved_at_utc"] = as_dt(e["approved_at_utc"])
        e["unconfirmed_bank_reports"] = as_int(e["unconfirmed_bank_reports"])
        for c, _ in EDITIONS:
            if c not in ("edition_date", "window_start", "approved_at_utc", "unconfirmed_bank_reports"):
                e[c] = as_str(e[c])
        if e["edition_date"]:
            eds.append(e)
    eds.sort(key=lambda e: e["edition_date"], reverse=True)
    if not eds:
        issues.append({"where": "Editions", "msg": "no edition row", "fatal": True})
        eds = [{c: None for c, _ in EDITIONS}]
    cur = eds[0]

    def jsn(v, default):
        if v in (None, ""):
            return json.loads(json.dumps(default))
        try:
            return json.loads(v)
        except Exception:
            issues.append({"where": "Signals", "msg": "not valid JSON: " + str(v)[:40]})
            return json.loads(json.dumps(default))

    def story(r, i):
        g = lambda c: r.get(c)
        pd_, pt = as_date(g("published_date")), as_time(g("published_time_utc"))
        pub = as_dt(g("published_utc")) or (f"{pd_}T{pt}:00Z" if pd_ and pt else (f"{pd_}T12:00:00Z" if pd_ else None))
        lt = src_lines(" | ".join(["x", "y"] + ([as_str(g("lead_title"))] if as_str(g("lead_title")) else [])))[0]
        lead = {k: lt.get(k) for k in SRC_FULL}
        lead.update(outlet=as_str(g("lead_source")) or "", url=as_str(g("lead_url")) or "", tier=as_int(g("trust")))
        srcs = [lead] + src_lines(g("other_sources"))
        cd = {}
        for part, col in CYBER:
            t_ = as_str(g(col))
            if t_:
                text, src = split_sources(t_)
                cd[part] = {"text": text, "src": src}
        risk = [label_to_key.get(a.lower(), a.lower()) for a in splitl(g("risk_type"))]
        pages_ov = [label_to_key.get(a.lower(), a.lower()) for a in splitl(g("board_pages"))]
        areas = pages_ov or risk[:]
        date_s, clock = display(pub)
        unknown = as_bool(g("time_unknown"))
        return {
            "id": as_str(g("id")), "sev": as_str(g("severity")), "published": pub, "latest": as_dt(g("latest_utc")),
            "date": date_s, "time": date_s, "clock": "" if unknown else clock,
            "areas": areas, "geo": splitl(g("markets")), "peers": splitl(g("peers")), "vendors": splitl(g("vendors")), "theme": as_str(g("theme")),
            "angle": as_str(g("angle")) or "", "source": lead["outlet"], "outlet": lead["outlet"], "trust": as_int(g("trust")), "url": lead["url"],
            "headline": as_str(g("headline")), "lede": as_str(g("summary")) or "", "reason": as_str(g("why_it_matters")) or "",
            "adjusted": as_bool(g("adjusted")), "adjFrom": as_str(g("adjusted_from")), "adjWhy": as_str(g("adjusted_why")),
            "tags": splitl(g("tags")), "material": as_bool(g("board_material")), "monday": as_bool(g("in_brief")), "corroborating": len(srcs) - 1,
            "sources": srcs, "rep_subject": as_str(g("rep_subject")), "peer_rep": splitl(g("peer_rep")), "country_scope": as_str(g("country_scope")),
            "incident": splitl(g("incident_types")), "san_role": as_str(g("santander_role")),
            "san_direct": as_bool(g("santander_direct")) if g("santander_direct") is not None else as_str(g("relevance")) == "direct",
            "risk_types": risk, "cyber_detail": cd or None, "san_entity": splitl(g("san_entity")), "peer_group": splitl(g("peer_group")), "loc": splitl(g("other_places")), "filters": splitl(g("filters")),
            "status": as_str(g("status")) or "active", "confidence": as_str(g("confidence")) or "confirmed", "parent_id": as_str(g("update_of")),
            "duplicate_of": as_str(g("duplicate_of")), "event_date": as_date(g("event_date")), "event_date_end": as_date(g("event_date_end")),
            "lang": as_str(g("language")), "headline_original": as_str(g("headline_original")), "lede_original": as_str(g("summary_original")),
            "embargo_until": as_dt(g("embargo_until")), "sensitivity": as_str(g("sensitivity")) or "public",
            "updates": jsn(g("updates"), []), "sev_history": jsn(g("severity_history"), []), "corrections": jsn(g("corrections"), []),
            "relevance": as_str(g("relevance")) or "context", "escalation": jsn(g("escalation"), None), "pdf_override": jsn(g("pdf_override"), None),
            "why_points": splitl(g("why_points")), "stage": as_str(g("stage")), "lead": as_bool(g("lead")),
            "_edition": as_date(g("edition_date")) or cur["edition_date"], "_row": i + 2,
        }

    all_rows = [story(r, i) for i, r in enumerate(R["Signals"])]
    cur_rows = [s for s in all_rows if s["_edition"] == cur["edition_date"]]
    history = [{"edition_date": s["_edition"], "id": s["id"], "sev": s["sev"], "status": s["status"], "headline": s["headline"],
                "areas": s["areas"], "geo": s["geo"], "source": s["source"], "published": s["published"], "monday": s["monday"]} for s in all_rows]
    stories = []
    for s in cur_rows:
        s = dict(s)
        s.pop("_edition"), s.pop("_row")
        stories.append(s)

    markets, pts, juris, notes = [], {}, [], {}
    for r in R["Markets"]:
        n = as_str(r.get("name"))
        if not n:
            continue
        if r.get("map_x") is not None and r.get("map_y") is not None:
            pts[n] = [num(float(r["map_x"])), num(float(r["map_y"]))]
        if as_bool(r.get("is_market")):
            markets.append(n)
            juris.append({"id": n, "label": n, "role": as_str(r.get("role")), "status": as_str(r.get("register_status")), "detail": as_str(r.get("register_note"))})
        if as_str(r.get("desk_note")):
            notes[n] = as_str(r.get("desk_note"))
    sc["markets"] = markets
    if cur.get("countries_note"):
        notes = dict({"_all": cur["countries_note"]}, **notes)
    if cur.get("countries_note_none"):
        notes["_none"] = cur["countries_note_none"]

    events = []
    for r in R["Events"]:
        events.append({"id": as_str(r.get("id")), "status": as_str(r.get("status")) or "active", "group": as_str(r.get("type")), "date": as_date(r.get("date")),
                       "date_end": as_date(r.get("end_date")), "time": as_time(r.get("time")), "tbc": as_bool(r.get("to_be_confirmed")),
                       "desc": as_str(r.get("description")) or "", "country": as_str(r.get("country")) or "", "story": as_str(r.get("linked_signal")),
                       "outlet": as_str(r.get("source")) or "", "url": as_str(r.get("source_url")) or "", "event_status": as_str(r.get("event_status")) or "scheduled",
                       "rescheduled_from": as_date(r.get("rescheduled_from")), "label": as_str(r.get("display_label"))})
    bv = []
    for r in R["Bank attacks"]:
        bv.append({"id": as_str(r.get("id")), "status_flag": as_str(r.get("status")) or "active", "bank": as_str(r.get("bank")) or "", "country": as_str(r.get("country")) or "",
                   "date": as_date(r.get("date")), "date_label": as_str(r.get("date_label")), "date_note": as_str(r.get("date_note")),
                   "attack_date": as_date(r.get("attack_date")), "confirmed_date": as_date(r.get("confirmed_date")), "institutions": as_int(r.get("institutions")),
                   "types": splitl(r.get("attack_types")), "actor": as_str(r.get("actor")), "status": as_str(r.get("confirmation")), "scale": as_str(r.get("scale")),
                   "why": as_str(r.get("why_it_matters")), "confidence": as_str(r.get("confidence")), "story": as_str(r.get("linked_signal")),
                   "sources": src_lines(r.get("sources"), full=False), "month": as_str(r.get("month")), "sp": as_str(r.get("sp"))})

    summaries = {"exec": cur.get("exec_summary") or ""}
    for k, col in SUMMARY_COLS.items():
        if cur.get(col):
            summaries[k] = cur[col]
    covers = splitl(cur.get("approved_signal_ids")) or [s["id"] for s in stories]
    km = [{"order": i, "text": cur[f"key_message_{i}"], "story_ids": []} for i in range(1, 6) if cur.get(f"key_message_{i}")]
    editions = [{k: e.get(k) for k in ("edition_date", "edition_label", "window_label", "approval_status", "approved_by", "approved_at_utc")} for e in eds]
    db = {
        "EDITION": {"date": cur["edition_date"], "label": cur.get("edition_label"), "asOf": cur.get("as_of"), "window": cur.get("window_label"), "summaries": summaries,
                    "window_start": cur.get("window_start"), "window_short": cur.get("window_short"),
                    "approval": {"status": cur.get("approval_status"), "approved_by": cur.get("approved_by"), "approved_at": cur.get("approved_at_utc"), "covers_ids": covers},
                    "page_size": as_int(settings.get("page_size")) or 50, "archive_days": as_int(settings.get("archive_days")) or 90},
        "STORIES": stories, "COUNTRY_ES": notes, "JURIS": juris, "EVENTS": events, "MAPGEO": {"vb": vb, "pts": pts}, "BANK_VICTIMS": bv,
        "BV_EXCL_N": cur.get("unconfirmed_bank_reports"), "REP_CARD": cur.get("reputation_status"), "SCOPE": sc,
        "SCHEMA_VERSION": as_int(settings.get("schema_version")) or 2, "KEY_MESSAGES": km, "PAGES": pages,
        "BRIEF": {"title": cur.get("brief_title") or "Crisis Brief", "prepared_by": cur.get("brief_prepared_by") or cur.get("approved_by") or "",
                  "audience": cur.get("brief_audience") or "Internal"},
        "EDITIONS": editions, "HISTORY": history,
        "HISTORY_ROWS": [{k: raw(v) for k, v in r.items() if v is not None and str(v).strip() != ""} for r, s in zip(R["Signals"], all_rows) if s["_edition"] != cur["edition_date"]],
        "EDITION_ROWS": [{k: raw(v) for k, v in r.items() if v is not None and str(v).strip() != ""} for r in R["Editions"] if as_date(r.get("edition_date")) != cur["edition_date"]],
    }
    return db, issues


if __name__ == "__main__":
    import sys
    if len(sys.argv) == 3 and sys.argv[1].endswith(".json"):
        db_to_xlsx(json.load(open(sys.argv[1])), sys.argv[2])
        print("wrote", sys.argv[2])
    else:
        d, iss = xlsx_to_db(sys.argv[1])
        print(json.dumps({"stories": len(d["STORIES"]), "history_rows": len(d["HISTORY"]), "editions": len(d["EDITIONS"]), "issues": iss}, indent=1))
