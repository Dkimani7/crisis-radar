#!/usr/bin/env python3
"""Build the Crisis Pulse design mockups from one edition of Crisis Radar data.

Usage: python3 mockups/build.py   (writes mockups/*.html)
Then:  node mockups/shoot.js      (writes mockups/shots/*.png)
"""
import html
import json
import pathlib
from collections import Counter, defaultdict

HERE = pathlib.Path(__file__).parent
D = json.loads((HERE / "data/edition-2026-10-13.json").read_text())
DOTS = json.loads((HERE / "data/world-dots.json").read_text())

E = D["EDITION"]
ST = [s for s in D["STORIES"] if s.get("status") == "active"]
BY = {s["id"]: s for s in ST}
SEVS = ["Critical", "High", "Watch", "Low"]
RANK = {s: i for i, s in enumerate(SEVS)}
CNT = Counter(s["sev"] for s in ST)
AREA = Counter(a for s in ST for a in s["areas"])
MARKETS = D["SCOPE"]["markets"]
PTS = D["MAPGEO"]["pts"]

esc = html.escape


def level():
    if CNT["Critical"]:
        return "Severe"
    if CNT["High"] >= 3:
        return "Elevated"
    if CNT["High"]:
        return "Guarded"
    return "Low"


LEVEL = level()


def rag(country):
    rows = [s for s in ST if country in (s.get("geo") or []) and "countries" in s["areas"]]
    if any(s["sev"] == "Critical" for s in rows):
        return "red", rows
    if any(s["sev"] == "High" or s.get("material") for s in rows):
        return "amber", rows
    return "green", rows


def sorted_stories(rows):
    return sorted(rows, key=lambda s: (RANK[s["sev"]], s.get("relevance") != "direct", s["id"]))


def first_sentence(t):
    t = t.strip()
    for sep in (". ", "; "):
        i = t.find(sep)
        if 40 < i < 240:
            return t[: i + 1]
    return t


def clip(t, n):
    t = t.strip()
    if len(t) <= n:
        return t
    cut = t[:n].rsplit(" ", 1)[0].rstrip(",;:—–-")
    return cut + "…"


def outlet_meta(s):
    extra = len(s["sources"]) - 1
    return f'{esc(s["source"])}{f" +{extra}" if extra > 0 else ""}'


# ---------------------------------------------------------------- shared bits

PULSE = (
    '<svg class="glyph" viewBox="0 0 28 16" aria-hidden="true"><path d="M1 8h6l2.5-5 4 10 3-7 2 2H27" '
    'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'
)

NAV = [
    ("exec", "Executive", None),
    ("geo", "Geopolitics", AREA["geopolitics"]),
    ("rep", "Reputational", AREA["reputational"]),
    ("cyber", "Cyber & fraud", AREA["cyber"]),
    ("third", "Third parties", AREA["third"]),
    ("countries", "Countries", AREA["countries"]),
    ("peers", "Peers", AREA["peers"]),
    ("all", "All signals", len(ST)),
]

CSS = r"""
:root{
  --bg:#F7F7F5; --surface:#FFFFFF; --ink:#111113; --ink-2:#4F5157; --ink-3:#8B8D93; --line:#E7E7E3; --line-2:#F0F0ED;
  --crit:#D23C26; --high:#E06A1F; --watch:#C2921A; --low:#A4A5AA; --green:#2E9A5E; --amber:#D9961C; --red:#D23C26;
  --chip:#F1F1EE; --dot:#D9D9D4; --shadow:0 1px 2px rgba(17,17,19,.04),0 8px 24px -12px rgba(17,17,19,.10);
  --serif:"Newsreader",Georgia,serif; --sans:"Inter",system-ui,-apple-system,"Segoe UI",sans-serif;
}
:root[data-theme="dark"]{
  --bg:#0C0C0D; --surface:#141416; --ink:#F3F3F1; --ink-2:#A9AAAE; --ink-3:#6F7075; --line:#242427; --line-2:#1C1C1F;
  --chip:#1D1D20; --dot:#2A2A2E; --low:#6F7075; --shadow:0 0 0 1px rgba(255,255,255,.02),0 20px 40px -20px rgba(0,0,0,.6);
}
*{box-sizing:border-box;margin:0;padding:0}
html,body{background:var(--bg);color:var(--ink)}
body{font-family:var(--sans);font-size:14px;line-height:1.5;-webkit-font-smoothing:antialiased;font-feature-settings:"cv11","ss01"}
.num{font-variant-numeric:tabular-nums}
a{color:inherit;text-decoration:none}

/* top bar */
.top{position:sticky;top:0;z-index:5;background:color-mix(in srgb,var(--bg) 88%,transparent);backdrop-filter:blur(12px);border-bottom:1px solid var(--line)}
.top .in{max-width:1280px;margin:0 auto;height:64px;padding:0 40px;display:flex;align-items:center;gap:32px}
.brand{display:flex;align-items:center;gap:10px;font-weight:600;letter-spacing:-.01em;font-size:15px;white-space:nowrap}
.brand .glyph{width:26px;height:16px;color:var(--ink)}
.brand b{font-weight:600;color:var(--ink-3)}
.nav{display:flex;gap:4px;flex:1}
.nav a{padding:6px 11px;border-radius:999px;color:var(--ink-2);font-size:13.5px;display:flex;gap:6px;align-items:baseline;white-space:nowrap}
.nav a sup{font-size:11px;color:var(--ink-3);top:0;font-variant-numeric:tabular-nums}
.nav a.on{background:var(--ink);color:var(--bg)}
.nav a.on sup{color:color-mix(in srgb,var(--bg) 60%,transparent)}
.stamp{font-size:12.5px;color:var(--ink-3);white-space:nowrap}
.btn{display:inline-flex;align-items:center;gap:8px;height:34px;padding:0 14px;border-radius:999px;border:1px solid var(--line);background:var(--surface);font-size:13px;font-weight:500;color:var(--ink);white-space:nowrap}
.btn.solid{background:var(--ink);color:var(--bg);border-color:var(--ink)}
.btn svg{width:14px;height:14px}

.page{max-width:1280px;margin:0 auto;padding:56px 40px 96px}
.eyebrow{font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--ink-3);font-weight:500}
.h-sec{display:flex;align-items:baseline;justify-content:space-between;border-bottom:1px solid var(--ink);padding-bottom:10px;margin:56px 0 4px}
.h-sec h2{font-size:13px;font-weight:600;letter-spacing:.02em}
.h-sec span{font-size:12.5px;color:var(--ink-3)}
.serif{font-family:var(--serif)}

/* severity */
.sev{display:inline-flex;align-items:center;gap:7px;font-size:11px;font-weight:600;letter-spacing:.07em;text-transform:uppercase}
.sev i{width:7px;height:7px;border-radius:50%;background:currentColor;display:block}
.s-Critical{color:var(--crit)} .s-High{color:var(--high)} .s-Watch{color:var(--watch)} .s-Low{color:var(--low)}
.chip{display:inline-flex;align-items:center;height:22px;padding:0 9px;border-radius:999px;background:var(--chip);font-size:11.5px;color:var(--ink-2);white-space:nowrap}

/* hero */
.hero{display:grid;grid-template-columns:minmax(0,1fr) 360px;gap:72px;align-items:end}
.level{font-size:132px;line-height:.86;font-weight:600;letter-spacing:-.055em;margin:18px 0 0}
.level em{font-style:normal;color:var(--amber)}
.lede{font-family:var(--serif);font-size:24px;line-height:1.38;color:var(--ink);margin-top:28px;max-width:760px;font-weight:400;letter-spacing:-.005em}
.lede b{font-weight:500}
.meter{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:36px;max-width:520px}
.meter div{font-size:12px;color:var(--ink-3)}
.meter div::before{content:"";display:block;height:3px;border-radius:3px;background:var(--line);margin-bottom:8px}
.meter div.on{color:var(--ink);font-weight:600}
.meter div.on::before{background:var(--amber)}
.meter div.past::before{background:color-mix(in srgb,var(--amber) 35%,var(--line))}

.counts{display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid var(--line)}
.counts div{padding:18px 0 4px}
.counts .n{font-size:44px;font-weight:600;letter-spacing:-.04em;line-height:1}
.counts .l{margin-top:10px;font-size:12.5px;color:var(--ink-2);display:flex;align-items:center;gap:7px}
.counts .l i{width:7px;height:7px;border-radius:50%}
.stack{display:flex;height:6px;border-radius:6px;overflow:hidden;gap:2px;margin-top:20px}
.stack span{display:block}
.rule{font-size:12px;color:var(--ink-3);margin-top:12px}

/* layout */
.cols{display:grid;grid-template-columns:minmax(0,1fr) 360px;gap:72px;margin-top:8px}

/* signal rows */
.sig{display:grid;grid-template-columns:96px minmax(0,1fr) 92px;gap:24px;padding:22px 0;border-bottom:1px solid var(--line)}
.sig .k{padding-top:5px}
.sig h3{font-family:var(--serif);font-weight:500;font-size:21px;line-height:1.28;letter-spacing:-.01em}
.sig p{color:var(--ink-2);margin-top:8px;font-size:14px;line-height:1.55;max-width:680px}
.sig .meta{margin-top:12px;display:flex;gap:8px;flex-wrap:wrap;align-items:center;font-size:12.5px;color:var(--ink-3)}
.sig .meta .dotsep::before{content:"·";margin-right:8px}
.sig .d{font-size:12.5px;color:var(--ink-3);text-align:right;padding-top:5px}
.sig.compact{padding:16px 0;grid-template-columns:96px minmax(0,1fr) 92px}
.sig.compact h3{font-size:17px}

/* rail */
.card{background:var(--surface);border:1px solid var(--line);border-radius:16px;padding:22px 22px;box-shadow:var(--shadow)}
.card + .card{margin-top:20px}
.card h4{font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--ink-3);font-weight:500;display:flex;justify-content:space-between}
.card h4 span{text-transform:none;letter-spacing:0}
.approve{display:flex;gap:12px;align-items:center}
.approve .ok{width:32px;height:32px;border-radius:50%;background:color-mix(in srgb,var(--green) 12%,transparent);color:var(--green);display:grid;place-items:center;flex:none}
.approve .ok svg{width:16px;height:16px}
.approve b{font-weight:600;font-size:14px;display:block}
.approve small{color:var(--ink-3);font-size:12.5px}

.mk{list-style:none;margin-top:12px}
.mk li{display:grid;grid-template-columns:14px 1fr auto;align-items:center;gap:10px;padding:9px 0;border-top:1px solid var(--line-2);font-size:14px}
.mk li:first-child{border-top:0}
.mk li i{width:8px;height:8px;border-radius:50%}
.mk li span{color:var(--ink-3);font-size:12.5px}
.r-red{background:var(--red)} .r-amber{background:var(--amber)} .r-green{background:var(--green)}
.ring{display:inline-block;border-radius:50%}

.tl{list-style:none;margin-top:14px;position:relative}
.tl::before{content:"";position:absolute;left:5px;top:8px;bottom:8px;width:1px;background:var(--line)}
.tl li{position:relative;padding:0 0 16px 26px}
.tl li::before{content:"";position:absolute;left:1px;top:6px;width:9px;height:9px;border-radius:50%;background:var(--surface);border:1.5px solid var(--ink-3)}
.tl li.hot::before{border-color:var(--amber);background:var(--amber)}
.tl .when{font-size:12px;font-weight:600;color:var(--ink);font-variant-numeric:tabular-nums}
.tl .what{font-size:13.5px;color:var(--ink-2);line-height:1.45;margin-top:2px}
.tl .where{font-size:12px;color:var(--ink-3);margin-top:2px}

.foot{max-width:1200px;margin:0 auto;padding:28px 0 48px;border-top:1px solid var(--line);display:flex;justify-content:space-between;font-size:12px;color:var(--ink-3)}

/* page header */
.ph{display:flex;align-items:end;justify-content:space-between;gap:40px}
.ph h1{font-size:72px;font-weight:600;letter-spacing:-.05em;line-height:.95}
.ph p{font-family:var(--serif);font-size:21px;color:var(--ink-2);margin-top:16px;max-width:680px;line-height:1.4}
.filters{display:flex;gap:8px;margin-top:40px;flex-wrap:wrap}
.filters a{height:32px;padding:0 14px;border-radius:999px;border:1px solid var(--line);display:inline-flex;align-items:center;gap:8px;font-size:13px;color:var(--ink-2);background:var(--surface)}
.filters a sup{font-size:11px;color:var(--ink-3);top:0}
.filters a.on{background:var(--ink);border-color:var(--ink);color:var(--bg)}
.filters a.on sup{color:color-mix(in srgb,var(--bg) 60%,transparent)}
.search{margin-left:auto;height:32px;width:260px;border-radius:999px;border:1px solid var(--line);background:var(--surface);display:flex;align-items:center;gap:8px;padding:0 14px;color:var(--ink-3);font-size:13px}
.search svg{width:14px;height:14px}

/* timeline band */
.band{margin-top:48px;padding:28px 28px 24px;border:1px solid var(--line);border-radius:16px;background:var(--surface);box-shadow:var(--shadow)}
.cps{display:grid;grid-template-columns:repeat(5,1fr);gap:28px 24px;margin-top:22px}
.cp{border-top:2px solid var(--ink-3);padding-top:12px}
.cp.hot{border-top-color:var(--amber)}
.cp .cd{display:flex;justify-content:space-between;align-items:baseline}
.cp .cd b{font-size:15px;font-weight:600;letter-spacing:-.01em}
.cp .cd span{font-size:11.5px;color:var(--ink-3)}
.cp p{font-size:13px;line-height:1.45;color:var(--ink-2);margin-top:6px}
.cp small{display:block;font-size:12px;color:var(--ink-3);margin-top:4px}
.band .axis{position:relative;height:150px;margin-top:22px}
.band .base{position:absolute;left:0;right:0;top:64px;height:1px;background:var(--line)}
.band .today{position:absolute;top:30px;bottom:44px;width:1px;background:var(--ink)}
.band .today span{position:absolute;top:-20px;left:-20px;font-size:11px;font-weight:600;letter-spacing:.06em;text-transform:uppercase}
.band .ev{position:absolute;top:58px;transform:translateX(-50%);width:13px;height:13px;border-radius:50%;background:var(--surface);border:1.5px solid var(--ink-2)}
.band .ev.hot{background:var(--amber);border-color:var(--amber)}
.band .lab{position:absolute;font-size:12px;line-height:1.35;width:132px}
.band .lab b{display:block;font-weight:600;font-variant-numeric:tabular-nums}
.band .lab span{color:var(--ink-2)}
.band .ticks{position:absolute;left:0;right:0;bottom:0;display:flex;justify-content:space-between;font-size:11px;color:var(--ink-3);letter-spacing:.06em;text-transform:uppercase}

/* themed groups */
.theme{display:grid;grid-template-columns:200px minmax(0,1fr);gap:40px;padding:28px 0;border-bottom:1px solid var(--line)}
.theme .tn{font-size:15px;font-weight:600}
.theme .tn small{display:block;color:var(--ink-3);font-weight:400;font-size:12.5px;margin-top:4px}
.theme .sig{border-bottom:0;padding:0 0 18px;grid-template-columns:88px minmax(0,1fr) 72px}
.theme .sig + .sig{padding-top:18px;border-top:1px solid var(--line-2)}

/* cyber */
.feature{background:var(--surface);border:1px solid var(--line);border-radius:20px;padding:36px;box-shadow:var(--shadow)}
.feature h3{font-family:var(--serif);font-size:30px;line-height:1.2;font-weight:500;letter-spacing:-.015em;margin-top:14px;max-width:820px}
.facts{display:grid;grid-template-columns:repeat(3,1fr);gap:28px 36px;margin-top:32px;padding-top:28px;border-top:1px solid var(--line)}
.facts dt{font-size:11.5px;letter-spacing:.08em;text-transform:uppercase;color:var(--ink-3);font-weight:500}
.facts dd{margin-top:8px;font-size:13.5px;line-height:1.55;color:var(--ink-2)}
.facts dd .src{display:block;margin-top:8px;font-size:12px;color:var(--ink-3)}
.facts .wide{grid-column:span 3;background:var(--chip);border-radius:12px;padding:16px 18px}
.facts .wide dd{color:var(--ink)}
.steps{display:flex;align-items:center;gap:0;margin-top:4px;font-size:12px;color:var(--ink-3)}
.steps span{display:flex;align-items:center;gap:8px}
.steps span::before{content:"";width:8px;height:8px;border-radius:50%;background:var(--line)}
.steps span.on{color:var(--ink);font-weight:600}
.steps span.on::before,.steps span.done::before{background:var(--ink)}
.steps em{width:40px;height:1px;background:var(--line);margin:0 10px}

.tbl{width:100%;border-collapse:collapse;margin-top:6px}
.tbl th{font-size:11.5px;letter-spacing:.06em;text-transform:uppercase;color:var(--ink-3);font-weight:500;text-align:left;padding:12px 12px 10px 0;border-bottom:1px solid var(--line)}
.tbl td{padding:14px 12px 14px 0;border-bottom:1px solid var(--line-2);vertical-align:top;font-size:13.5px}
.tbl td.m{color:var(--ink-3);white-space:nowrap;font-variant-numeric:tabular-nums}
.tbl td b{font-weight:600}
.tbl td small{display:block;color:var(--ink-3);font-size:12.5px;margin-top:2px}

/* map */
.mapwrap{position:relative;margin-top:40px;background:var(--surface);border:1px solid var(--line);border-radius:20px;box-shadow:var(--shadow);overflow:hidden}
.mapwrap svg{display:block;width:100%;height:auto}
.mapwrap .pin text{font:600 7px var(--sans);fill:var(--ink)}
.mapgrid{display:grid;grid-template-columns:minmax(0,1fr) 380px;gap:20px;margin-top:40px;align-items:stretch}
.mapgrid .mapwrap{margin-top:0}
.pop{background:var(--surface);border:1px solid var(--line);border-radius:14px;box-shadow:0 24px 48px -16px rgba(17,17,19,.25);padding:18px 20px}
.pop h5{font-size:15px;font-weight:600;display:flex;gap:8px;align-items:center}
.pop h5 small{font-weight:500;color:var(--amber);font-size:13px}
.pop ul{list-style:none;margin-top:10px}
.pop li{display:grid;grid-template-columns:62px 1fr;gap:10px;padding:9px 0;border-top:1px solid var(--line-2);font-size:13px;line-height:1.4}
.pop li > span:last-child{color:var(--ink)}
.legend{display:flex;gap:20px;font-size:12.5px;color:var(--ink-2);align-items:center}
.legend span{display:flex;align-items:center;gap:7px}
.legend i{width:8px;height:8px;border-radius:50%}
.mgrid{display:grid;grid-template-columns:repeat(6,1fr);gap:12px;margin-top:24px}
.mtile{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:14px 16px}
.mtile .t{display:flex;justify-content:space-between;align-items:center;font-size:13.5px;font-weight:500}
.mtile .t i{width:8px;height:8px;border-radius:50%}
.mtile .n{font-size:28px;font-weight:600;letter-spacing:-.03em;margin-top:8px}
.mtile .n small{font-size:12px;color:var(--ink-3);font-weight:400;letter-spacing:0;margin-left:4px}
.mtile .bar{display:flex;gap:2px;height:4px;margin-top:10px;border-radius:4px;overflow:hidden;background:var(--line-2)}
"""

FONTS = (
    '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
    '<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Newsreader:opsz,wght@6..72,400;6..72,500&display=swap" rel="stylesheet">'
)


def doc(title, body, theme="light", extra_css=""):
    return (
        f'<!doctype html><html lang="en" data-theme="{theme}"><head><meta charset="utf-8">'
        f'<meta name="viewport" content="width=device-width,initial-scale=1"><title>{esc(title)}</title>'
        f"{FONTS}<style>{CSS}{extra_css}</style></head><body>{body}</body></html>"
    )


def topbar(active):
    items = "".join(
        f'<a class="{"on" if k == active else ""}" href="#">{esc(lbl)}{f"<sup>{n}</sup>" if n else ""}</a>'
        for k, lbl, n in NAV
    )
    dl = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M8 2v8m0 0 3-3m-3 3L5 7M3 13h10" stroke-linecap="round" stroke-linejoin="round"/></svg>'
    return (
        f'<header class="top"><div class="in"><div class="brand">{PULSE}Crisis Pulse</div>'
        f'<nav class="nav">{items}</nav>'
        f'<a class="btn solid" href="#">{dl}Monday brief</a></div></header>'
    )


FOOT = (
    '<footer class="foot"><span>Crisis Pulse · Edition 13 Oct 2026 · Sources 6–13 Oct · Public-source monitoring</span>'
    "<span>Design mockup · not affiliated with or endorsed by any bank</span></footer>"
)


def sevlab(sev):
    return f'<span class="sev s-{sev}"><i></i>{sev}</span>'


def sig(s, compact=False, why=True):
    p = f"<p>{esc(first_sentence(s['reason']))}</p>" if why and not compact else ""
    tags = []
    if s.get("relevance") == "direct":
        tags.append('<span class="chip">Santander</span>')
    for g in (s.get("geo") or [])[:2]:
        tags.append(f'<span class="chip">{esc("UK" if g == "United Kingdom" else g)}</span>')
    return (
        f'<article class="sig{" compact" if compact else ""}"><div class="k">{sevlab(s["sev"])}</div><div>'
        f'<h3>{esc(s["headline"])}</h3>{p}<div class="meta"><span>{esc(s["angle"])}</span>'
        f'<span class="dotsep">{outlet_meta(s)}</span>{"".join(tags)}</div></div>'
        f'<div class="d num">{esc(s.get("date") or "")}<br>{esc(s.get("clock") or "")}</div></article>'
    )


def stackbar(height=6):
    total = sum(CNT[s] for s in SEVS)
    col = {"Critical": "var(--crit)", "High": "var(--high)", "Watch": "var(--watch)", "Low": "var(--low)"}
    return (
        f'<div class="stack" style="height:{height}px">'
        + "".join(f'<span style="flex:{CNT[s]};background:{col[s]}"></span>' for s in SEVS if CNT[s])
        + "</div>"
    )


def counts():
    col = {"Critical": "var(--crit)", "High": "var(--high)", "Watch": "var(--watch)", "Low": "var(--low)"}
    return '<div class="counts">' + "".join(
        f'<div><div class="n num">{CNT[s]}</div><div class="l"><i style="background:{col[s]}"></i>{s}</div></div>'
        for s in SEVS
    ) + "</div>"


def meter():
    lv = ["Low", "Guarded", "Elevated", "Severe"]
    i = lv.index(LEVEL)
    return '<div class="meter">' + "".join(
        f'<div class="{"on" if j == i else "past" if j < i else ""}">{l}</div>' for j, l in enumerate(lv)
    ) + "</div>"


def market_rows(limit=None, show_zero=True):
    rows = []
    for m in MARKETS:
        r, ss = rag(m)
        rows.append((m, r, len(ss)))
    order = {"red": 0, "amber": 1, "green": 2}
    rows.sort(key=lambda x: (order[x[1]], -x[2], x[0]))
    if not show_zero:
        rows = [r for r in rows if r[2]]
    return rows[:limit] if limit else rows


def upcoming(limit=9):
    evs = [e for e in D["EVENTS"] if e.get("status") == "active"]
    dated = sorted([e for e in evs if e.get("date")], key=lambda e: e["date"])
    dated = [e for e in dated if e["date"] >= E["date"]]
    return dated[:limit]


def ev_label(e):
    return e.get("label") or e["date"]


HOT_EVENTS = {"2026-10-25", "2026-10-28", "2026-11-11", "2026-11-29", "2026-12-01"}

CHECK = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2"><path d="m3.5 8.5 3 3 6-7" stroke-linecap="round" stroke-linejoin="round"/></svg>'


def rail():
    mk = "".join(
        f'<li><i class="r-{r}"></i>{esc(m)}<span class="num">{n or "—"}</span></li>' for m, r, n in market_rows(9)
    )
    tl = "".join(
        f'<li class="{"hot" if e["date"] in HOT_EVENTS else ""}"><div class="when">{esc(ev_label(e))}</div>'
        f'<div class="what">{esc(clip(e["desc"].split(":")[0], 92))}</div><div class="where">{esc(e.get("country") or "")}</div></li>'
        for e in upcoming(7)
    )
    return (
        f'<aside><div class="card"><div class="approve"><div class="ok">{CHECK}</div><div><b>Summary approved</b>'
        f"<small>Crisis Manager · 13 Oct, 13:30 CEST · covers all 29 signals</small></div></div></div>"
        f'<div class="card"><h4>Markets<span>Red · Amber · Green</span></h4><ul class="mk">{mk}</ul></div>'
        f'<div class="card"><h4>Next checkpoints<span>dated</span></h4><ul class="tl">{tl}</ul></div></aside>'
    )


# ---------------------------------------------------------------- screens

def executive(theme="light"):
    high = sorted_stories([s for s in ST if s["sev"] == "High"])
    san = sorted_stories([s for s in ST if s.get("relevance") == "direct" and s["sev"] != "High"])[:5]
    body = topbar("exec") + f"""
<main class="page">
  <section class="hero">
    <div>
      <div class="eyebrow">Threat level · Week of 6–13 October 2026</div>
      <div class="level">{LEVEL}<em>.</em></div>
      {meter()}
      <p class="lede"><b>No Santander-specific incident reached High this week.</b> Three High signals — the UK bank-tax
      debate, the Gulf escalation and AI-driven attacks on Korean banks — hold the level at Elevated: driven by
      markets, geopolitics and sector cyber rather than a Santander crisis.</p>
    </div>
    <div>
      {counts()}
      {stackbar()}
      <div class="rule">{len(ST)} signals from {sum(len(s["sources"]) for s in ST)} sources · as of 13 Oct, 13:30 CEST · Elevated = three or more High</div>
    </div>
  </section>
  <div class="cols">
    <div>
      <div class="h-sec"><h2>Needs attention</h2><span>High · board-material</span></div>
      {''.join(sig(s) for s in high)}
      <div class="h-sec"><h2>Santander in the news</h2><span>Santander is the subject</span></div>
      {''.join(sig(s, compact=True) for s in san)}
    </div>
    <div style="padding-top:56px">{rail()}</div>
  </div>
</main>{FOOT}"""
    return doc("Crisis Pulse — Executive", body, theme)


def geopolitics():
    themes = D["SCOPE"]["themes"]
    geo = [s for s in ST if "geopolitics" in s["areas"]]
    by = defaultdict(list)
    for s in geo:
        by[s.get("theme") or "Other"].append(s)
    chips = f'<a class="on" href="#">All<sup>{len(geo)}</sup></a>' + "".join(
        f'<a href="#">{esc(t["label"])}<sup>{len(by[t["f"]])}</sup></a>' for t in themes
    )
    import datetime as dt

    today = dt.date.fromisoformat(E["date"])
    evs = upcoming(10)
    cells = ""
    for e in evs:
        d = dt.date.fromisoformat(e["date"])
        n = (d - today).days
        rel = "in 1 day" if n == 1 else f"in {n} days" if n < 60 else f"in {round(n / 30)} months"
        hot = " hot" if e["date"] in HOT_EVENTS else ""
        cells += (f'<div class="cp{hot}"><div class="cd"><b>{esc(ev_label(e))}</b><span>{rel}</span></div>'
                  f'<p>{esc(clip(e["desc"].split(":")[0], 70))}</p><small>{esc(e.get("country") or "")}</small></div>')
    band = f"""
<section class="band">
  <div style="display:flex;justify-content:space-between;align-items:baseline"><h4 class="eyebrow" style="color:var(--ink)">Dated checkpoints</h4>
  <span class="legend"><span><i style="background:var(--amber)"></i>Touches a core market</span><span><i style="background:var(--ink-3)"></i>Other</span></span></div>
  <div class="cps">{cells}</div>
</section>"""
    groups = ""
    for t in themes:
        rows = sorted_stories(by.get(t["f"], []))
        if not rows:
            continue
        groups += (
            f'<div class="theme"><div class="tn">{esc(t["label"])}<small>{len(rows)} signal{"s" if len(rows) > 1 else ""}</small></div>'
            f'<div>{"".join(sig(s) for s in rows)}</div></div>'
        )
    body = topbar("geo") + f"""
<main class="page">
  <div class="ph"><div><div class="eyebrow">Geopolitics · 6–13 Oct 2026</div><h1 style="margin-top:14px">Geopolitics</h1>
  <p>Wars, sanctions, elections and deadlines — read for what they do to rates, energy, credit and the
  markets we operate in.</p></div>
  <div style="text-align:right"><div class="sev s-High"><i></i>1 High</div><div class="rule">Gulf escalation drives the week</div></div></div>
  {band}
  <div class="filters">{chips}</div>
  <div style="margin-top:8px;border-top:1px solid var(--ink)">{groups}</div>
</main>{FOOT}"""
    return doc("Crisis Pulse — Geopolitics", body)


def cyber():
    r19 = BY["R19"]
    cd = r19["cyber_detail"]
    def fact(k, label, cls=""):
        v = cd.get(k)
        if not v:
            return ""
        return (f'<div class="{cls}"><dt>{label}</dt><dd>{esc(v["text"])}'
                f'<span class="src">{esc(" · ".join(v.get("src", [])))}</span></dd></div>')
    facts = (fact("read_across", "Why it matters to us", "wide") + fact("what", "What happened") + fact("vector", "How")
             + fact("scale", "Scale") + fact("who", "Who") + fact("status", "Status") + fact("watch", "What to watch"))
    others = sorted_stories([s for s in ST if ("cyber" in s["areas"] or "third" in s["areas"]) and s["id"] != "R19"])
    vt = ""
    for s in others:
        who = ", ".join(s.get("vendors") or []) or "—"
        inc = " · ".join(s.get("incident") or []) or esc(s["angle"])
        vt += (f'<tr><td>{sevlab(s["sev"])}</td><td><b>{esc(clip(s["headline"], 120))}</b>'
               f'<small>{esc(inc)}</small></td><td>{esc(who)}</td><td class="m">{outlet_meta(s)}</td><td class="m">{esc(s.get("date",""))}</td></tr>')
    bv = ""
    for b in D["BANK_VICTIMS"][:9]:
        bv += (f'<tr><td class="m">{esc(b["date_label"].replace(" 2026",""))}</td><td><b>{esc(b["bank"].split(",")[0].split("(")[0].strip())}</b>'
               f'<small>{esc(b["country"])}</small></td><td>{esc(" · ".join(b["types"]))}</td></tr>')
    body = topbar("cyber") + f"""
<main class="page">
  <div class="ph"><div><div class="eyebrow">Cyber, fraud & third parties · 6–13 Oct 2026</div><h1 style="margin-top:14px">Cyber &amp; fraud</h1>
  <p>Attacks, breaches and vendor incidents that could reach our customers, our suppliers or our playbook.</p></div>
  <div class="steps"><span class="done">Detected</span><em></em><span class="on">Confirmed</span><em></em><span>Contained</span></div></div>
  <div class="filters"><a class="on" href="#">All<sup>{len(others)+1}</sup></a><a href="#">AI / deepfake<sup>2</sup></a><a href="#">Attacks on banks<sup>1</sup></a><a href="#">Vendor / data holder<sup>5</sup></a><a href="#">Santander-named<sup>0</sup></a>
  <div class="search"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="7" cy="7" r="4.5"/><path d="m10.5 10.5 3 3" stroke-linecap="round"/></svg>Search vendors, banks, actors</div></div>
  <section class="feature" style="margin-top:28px">
    <div style="display:flex;gap:12px;align-items:center">{sevlab("High")}<span class="chip">Confirmed</span><span class="chip">AI-enabled</span><span class="chip">13 sources</span>
    <span style="margin-left:auto;color:var(--ink-3);font-size:12.5px">BleepingComputer · 10 Oct · updated 13 Oct</span></div>
    <h3>{esc(r19["headline"])}</h3>
    <dl class="facts">{facts}</dl>
  </section>
  <div class="cols" style="grid-template-columns:minmax(0,1fr) 380px">
    <div><div class="h-sec"><h2>Other incidents</h2><span>Sorted by severity</span></div>
      <table class="tbl"><thead><tr><th style="width:92px">Severity</th><th>Incident</th><th>Third party</th><th>Source</th><th>Date</th></tr></thead><tbody>{vt}</tbody></table></div>
    <div><div class="h-sec"><h2>Attacks on banks</h2><span>Confirmed · last 90 days</span></div>
      <table class="tbl"><thead><tr><th>Date</th><th>Bank</th><th>Type</th></tr></thead><tbody>{bv}</tbody></table>
      <div class="rule">{D.get("BV_EXCL_N", 0)} further reports excluded as unconfirmed.</div></div>
  </div>
</main>{FOOT}"""
    return doc("Crisis Pulse — Cyber & fraud", body)


def world_svg(pins, dot_r=1.55, vb=(130, 38, 860, 400)):
    dots = "".join(f'<circle cx="{x}" cy="{y}" r="{dot_r}"/>' for x, y in DOTS)
    p = ""
    for name, r, n in pins:
        if name not in PTS:
            continue
        x, y = PTS[name]
        c = {"red": "var(--red)", "amber": "var(--amber)", "green": "var(--green)"}[r]
        size = 3.6 + min(n, 9) * 0.36
        p += (f'<g class="pin"><circle cx="{x}" cy="{y}" r="{size*1.9:.1f}" fill="{c}" opacity=".16"/>'
              f'<circle cx="{x}" cy="{y}" r="{size:.1f}" fill="{c}"/>'
              f'<text x="{x}" y="{y+1.6}" text-anchor="middle" style="fill:#fff;font-size:{4.6 if n<10 else 4}px">{n}</text></g>')
    return (f'<svg viewBox="{" ".join(map(str, vb))}" aria-label="World map of monitored markets">'
            f'<g fill="var(--dot)">{dots}</g>{p}</svg>')


def countries():
    rows = market_rows()
    pins = [r for r in rows if r[2]]
    spain = sorted_stories(rag("Spain")[1])
    li = "".join(f'<li><span>{sevlab(s["sev"])}</span><span>{esc(clip(s["headline"], 104))}</span></li>' for s in spain[:6])
    col = {"Critical": "var(--crit)", "High": "var(--high)", "Watch": "var(--watch)", "Low": "var(--low)"}
    tiles = ""
    for m, r, n in rows:
        ss = rag(m)[1]
        c = Counter(s["sev"] for s in ss)
        bar = "".join(f'<span style="flex:{c[s]};background:{col[s]}"></span>' for s in SEVS if c[s])
        tiles += (f'<div class="mtile"><div class="t">{esc("UK" if m=="United Kingdom" else "USA" if m=="United States" else m)}<i class="r-{r}"></i></div>'
                  f'<div class="n num">{n}<small>signal{"s" if n!=1 else ""}</small></div><div class="bar">{bar}</div></div>')
    body = topbar("countries") + f"""
<main class="page">
  <div class="ph"><div><div class="eyebrow">Countries · 6–13 Oct 2026</div><h1 style="margin-top:14px">Countries</h1>
  <p>Our twelve markets at a glance. Red if any Critical, Amber if any High or board-material signal, Green otherwise.</p></div>
  <div class="legend"><span><i class="r-red"></i>Red 0</span><span><i class="r-amber"></i>Amber 3</span><span><i class="r-green"></i>Green 9</span></div></div>
  <div class="mapgrid">
    <div class="mapwrap">{world_svg(pins, dot_r=1.45, vb=(150, 52, 450, 352))}</div>
    <div class="pop"><div class="eyebrow">Selected market</div><h5 style="margin-top:10px"><i class="ring r-amber" style="width:10px;height:10px"></i>Spain <small>Amber · {len(spain)} signals</small></h5>
      <ul>{li}</ul><div class="rule" style="margin-top:12px">+{max(len(spain)-6,0)} more · General strike 11 Nov · Snap election 29 Nov · ERE talks 1 Dec</div></div>
  </div>
  <div class="mgrid">{tiles}</div>
</main>{FOOT}"""
    return doc("Crisis Pulse — Countries", body)


BRIEF_CSS = r"""
body{background:#E9E9E6}
.sheet-row{display:flex;gap:48px;justify-content:center;padding:64px 0}
.sheet{width:744px;height:1053px;background:#fff;box-shadow:0 30px 60px -30px rgba(0,0,0,.35),0 0 0 1px rgba(0,0,0,.04);padding:64px 64px 48px;position:relative;display:flex;flex-direction:column}
.sheet .brand{font-size:14px}
.sheet .ft{margin-top:auto;display:flex;justify-content:space-between;font-size:10.5px;color:var(--ink-3);border-top:1px solid var(--line);padding-top:12px}
.cover h1{font-size:84px;font-weight:600;letter-spacing:-.05em;line-height:.92;margin-top:150px}
.cover .sub{font-family:var(--serif);font-size:20px;color:var(--ink-2);margin-top:18px}
.cover .lvl{margin-top:64px}
.cover .lvl b{font-size:40px;letter-spacing:-.04em;font-weight:600}
.cover .lvl b em{font-style:normal;color:var(--amber)}
.sheet h2{font-size:11.5px;letter-spacing:.08em;text-transform:uppercase;font-weight:600;border-bottom:1px solid var(--ink);padding-bottom:8px;margin-top:24px}
.sheet h2:first-child{margin-top:0}
.sheet .p{font-family:var(--serif);font-size:14.5px;line-height:1.5;margin-top:12px;color:var(--ink)}
.bl{display:grid;grid-template-columns:72px 1fr 54px;gap:14px;padding:9px 0;border-bottom:1px solid var(--line-2);font-size:12.5px;line-height:1.4}
.bl .h{font-weight:500}
.bl .h small{display:block;font-weight:400;color:var(--ink-3);margin-top:3px}
.bl .dt{text-align:right;color:var(--ink-3)}
.sheet .sev{font-size:10px}
.cal{display:grid;grid-template-columns:repeat(5,1fr);gap:10px;margin-top:14px}
.cal div{border-top:2px solid var(--amber);padding-top:8px;font-size:11.5px;line-height:1.35;color:var(--ink-2)}
.cal b{display:block;color:var(--ink);font-size:12.5px}
"""


def brief():
    allpicks = sorted_stories([s for s in ST if s.get("monday")])
    picks = allpicks[:6]
    rows = "".join(
        f'<div class="bl">{sevlab(s["sev"])}<div class="h">{esc(clip(s["headline"], 118))}'
        f'<small>{esc(s["angle"])} · {esc(s["source"])}</small></div><div class="dt num">{esc(s.get("date",""))}</div></div>'
        for s in picks
    )
    cal = "".join(
        f'<div><b>{esc(ev_label(e))}</b>{esc(clip(e["desc"].split(":")[0].split(",")[0], 60))}</div>'
        for e in [e for e in upcoming(20) if e["date"] in HOT_EVENTS][:5]
    )
    mk = market_rows(6, show_zero=False)
    mkh = "".join(f'<span style="display:inline-flex;align-items:center;gap:6px;margin-right:18px;font-size:12.5px"><i class="r-{r}" style="width:8px;height:8px;border-radius:50%;display:inline-block"></i>{esc("UK" if m=="United Kingdom" else m)} <span style="color:var(--ink-3)">{n}</span></span>' for m, r, n in mk)
    body = f"""
<div class="sheet-row">
  <section class="sheet cover">
    <div class="brand">{PULSE}Crisis Pulse</div>
    <h1>Monday<br>Brief</h1>
    <div class="sub">13 October 2026 · Sources 6–13 Oct</div>
    <div class="lvl"><div class="eyebrow">Threat level</div><b>{LEVEL}<em>.</em></b>{meter()}</div>
    <div style="margin-top:44px">{counts()}{stackbar(4)}</div>
    <div class="approve" style="margin-top:44px"><div class="ok">{CHECK}</div><div><b>Approved for distribution</b><small>Crisis Manager · 13 Oct 2026, 13:30 CEST</small></div></div>
    <div class="ft"><span>Public-source monitoring · design mockup</span><span>Not affiliated with or endorsed by any bank</span></div>
  </section>
  <section class="sheet">
    <h2>Executive summary</h2>
    <p class="p"><b>No Santander-specific incident reached High this week.</b> The item to manage is the ERE at Santander’s
    Spanish technology units, now moved to 1 December, read alongside union protests at headquarters from 15 October.
    Santander UK stays in the frame for bank-tax changes at the 28 October Budget, and Spanish banks’ sovereign exposure
    is back in focus after the 7 October sell-off. The Gulf escalation, diverging Russia sanctions and AI-driven attacks
    on Korean banks set the external picture.</p>
    <h2>Selected signals</h2>
    {rows}
    <div class="rule">+{len(allpicks) - len(picks)} more selected signals and all {len(ST)} rows in the app</div>
    <h2>Checkpoints</h2>
    <div class="cal">{cal}</div>
    <h2>Markets</h2>
    <div style="margin-top:12px">{mkh}</div>
    <div class="ft"><span>Crisis Pulse · Monday Brief · 13 Oct 2026</span><span>Page 2</span></div>
  </section>
</div>"""
    return doc("Crisis Pulse — Monday Brief", body, extra_css=BRIEF_CSS)


MOBILE_CSS = r"""
body{width:390px}
.mt{display:flex;justify-content:space-between;align-items:center;padding:16px 20px;border-bottom:1px solid var(--line);position:sticky;top:0;background:var(--bg);z-index:3}
.mt .brand{font-size:15px}
.mt .mn{width:36px;height:36px;border-radius:50%;border:1px solid var(--line);display:grid;place-items:center}
.mt .mn svg{width:16px;height:16px}
.tabs{display:flex;gap:6px;overflow:hidden;padding:12px 20px;border-bottom:1px solid var(--line)}
.tabs a{flex:none;height:30px;padding:0 12px;border-radius:999px;font-size:13px;display:flex;align-items:center;gap:5px;color:var(--ink-2);border:1px solid var(--line)}
.tabs a.on{background:var(--ink);color:var(--bg);border-color:var(--ink)}
.tabs a sup{font-size:10.5px;top:0;opacity:.6}
.m{padding:28px 20px 40px}
.m .level{font-size:76px;margin-top:10px}
.m .lede{font-size:19px;margin-top:18px}
.m .meter{margin-top:24px}
.m .counts{grid-template-columns:repeat(4,1fr);margin-top:28px}
.m .counts .n{font-size:32px}
.m .counts .l{font-size:11.5px}
.m .sig,.m .sig.compact{grid-template-columns:1fr;gap:6px;padding:18px 0}
.m .sig .d{display:none}
.m .sig h3{font-size:18px}
.m .sig p{font-size:13.5px}
.m .card{margin-top:24px}
.m .h-sec{margin-top:36px}
.bnav{position:sticky;bottom:0;display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid var(--line);background:var(--bg);padding:10px 8px 22px}
.bnav a{display:flex;flex-direction:column;align-items:center;gap:4px;font-size:11px;color:var(--ink-3)}
.bnav a.on{color:var(--ink);font-weight:600}
.bnav svg{width:20px;height:20px}
"""


def mobile():
    high = sorted_stories([s for s in ST if s["sev"] == "High"])
    menu = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M2.5 5h11M2.5 11h11" stroke-linecap="round"/></svg>'
    tabs = "".join(
        f'<a class="{"on" if k == "exec" else ""}" href="#">{esc(l)}{f"<sup>{n}</sup>" if n else ""}</a>' for k, l, n in NAV[:5]
    )
    tl = "".join(
        f'<li class="{"hot" if e["date"] in HOT_EVENTS else ""}"><div class="when">{esc(ev_label(e))}</div>'
        f'<div class="what">{esc(clip(e["desc"].split(":")[0], 80))}</div></li>'
        for e in upcoming(4)
    )
    ic = lambda d: f'<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">{d}</svg>'
    bnav = (
        f'<nav class="bnav"><a class="on" href="#">{ic("<path d=\"M2 10h4l2-5 4 10 2-5h4\"/>")}Pulse</a>'
        f'<a href="#">{ic("<path d=\"M4 5h12M4 10h12M4 15h8\"/>")}Signals</a>'
        f'<a href="#">{ic("<circle cx=\"10\" cy=\"10\" r=\"7\"/><path d=\"M3 10h14M10 3c2.5 2.5 2.5 11.5 0 14M10 3c-2.5 2.5-2.5 11.5 0 14\"/>")}Countries</a>'
        f'<a href="#">{ic("<path d=\"M6 2h6l4 4v12H6z\"/><path d=\"M12 2v4h4\"/>")}Brief</a></nav>'
    )
    body = f"""
<header class="mt"><div class="brand">{PULSE}Crisis Pulse</div><span class="mn">{menu}</span></header>
<div class="tabs">{tabs}</div>
<main class="m">
  <div class="eyebrow">Threat level · 6–13 Oct</div>
  <div class="level">{LEVEL}<em>.</em></div>
  {meter()}
  <p class="lede"><b>No Santander-specific incident reached High.</b> UK bank tax, the Gulf and AI attacks on Korean banks hold the level.</p>
  {counts()}{stackbar(5)}
  <div class="h-sec"><h2>Needs attention</h2><span>3 High</span></div>
  {''.join(sig(s) for s in high)}
  <div class="card"><h4>Next checkpoints</h4><ul class="tl">{tl}</ul></div>
</main>{bnav}"""
    return doc("Crisis Pulse — Mobile", body, extra_css=MOBILE_CSS)


def gallery():
    items = [
        ("executive", "Executive", "The week in one sentence: threat level, counts, what needs attention, what’s next."),
        ("executive-dark", "Executive · dark", "Same page for the war-room screen."),
        ("geopolitics", "Geopolitics", "Dated checkpoints on one line, then signals grouped by theme."),
        ("cyber", "Cyber & fraud", "One incident, fully structured; the rest as a scannable ledger; 90-day bank-attack tracker."),
        ("countries", "Countries", "Dot-matrix world map with RAG per market, then a tile per market."),
        ("brief", "Monday brief (PDF)", "Two A4 pages: a cover a board member can read in ten seconds, then the detail."),
        ("mobile", "Mobile", "The executive view, one thumb wide."),
    ]
    cards = "".join(
        f'<a class="g" href="{k}.html"><img src="shots/{k}.png" alt="{esc(t)}"><div><b>{esc(t)}</b><span>{esc(d)}</span></div></a>'
        for k, t, d in items
    )
    css = """.gl{max-width:1280px;margin:0 auto;padding:64px 40px}.gl h1{font-size:64px;font-weight:600;letter-spacing:-.05em}
.gl p.i{font-family:var(--serif);font-size:21px;color:var(--ink-2);margin-top:14px;max-width:720px}
.gg{display:grid;grid-template-columns:repeat(2,1fr);gap:40px;margin-top:48px}
.g{display:block}.g img{width:100%;aspect-ratio:16/10;object-fit:cover;object-position:top;border-radius:14px;border:1px solid var(--line);background:var(--surface)}
.g div{margin-top:14px}.g b{font-weight:600;display:block}.g span{color:var(--ink-2);font-size:13.5px}
@media(max-width:800px){.gg{grid-template-columns:1fr}.gl{padding:40px 16px}.gl h1{font-size:44px}}"""
    body = (f'<header class="top"><div class="in"><div class="brand">{PULSE}Crisis Pulse</div></div></header>'
            f'<main class="gl"><div class="eyebrow">Design mockups · Edition 13 Oct 2026</div><h1 style="margin-top:12px">Crisis Pulse</h1>'
            f'<p class="i">One calm surface for a noisy week. Every screen uses real rows from the 13 October edition.</p>'
            f'<div class="gg">{cards}</div></main>{FOOT}')
    return doc("Crisis Pulse — Mockups", body, extra_css=css)


if __name__ == "__main__":
    out = {
        "executive.html": executive(),
        "executive-dark.html": executive("dark"),
        "geopolitics.html": geopolitics(),
        "cyber.html": cyber(),
        "countries.html": countries(),
        "brief.html": brief(),
        "mobile.html": mobile(),
        "index.html": gallery(),
    }
    for name, content in out.items():
        (HERE / name).write_text(content)
    print("wrote", ", ".join(out))
