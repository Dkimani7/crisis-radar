#!/usr/bin/env python3
"""Crisis Pulse vision: one combined design direction.

Combines the reference directions (three-pane docs layout, dark "statement word"
hero, lifecycle stepper + "why it matters", ring-style market status, glowing
dot map, dark brief cover) with the first mockup set's data-first restraint.

python3 mockups/vision.py  ->  mockups/vision-*.html
"""
import datetime as dt
from collections import Counter

import build as b
from build import BY, CNT, D, E, ST, esc, clip, sorted_stories, rag, market_rows, upcoming, ev_label, HOT_EVENTS, PULSE, LEVEL, SEVS

HERE = b.HERE

CSS = r"""
:root{
  --bg:#0A0B0D; --panel:#111215; --panel-2:#16181C; --ink:#F2F3F5; --ink-2:#A3A7AF; --ink-3:#646872; --line:#1F2126; --line-2:#191B1F;
  --steel:#8FA6C2; --grad:linear-gradient(100deg,#F4F5F7 0%,#C9D2DE 45%,#7F98B8 100%);
  --crit:#E5484D; --high:#F07A2B; --watch:#E6A23C; --low:#6B6F78; --green:#3DBE7A; --amber:#E6A23C; --red:#E5484D;
  --dot:#24272D; --chip:#1A1C20; --edge:linear-gradient(90deg,rgba(255,255,255,.0),rgba(143,166,194,.55),rgba(255,255,255,.0));
  --sans:"Inter",system-ui,sans-serif; --serif:"Newsreader",Georgia,serif;
}
:root[data-theme="light"]{
  --bg:#F6F6F4; --panel:#FFFFFF; --panel-2:#FAFAF9; --ink:#111214; --ink-2:#555860; --ink-3:#8C8F96; --line:#E6E6E2; --line-2:#EFEFEC;
  --steel:#4E6A8C; --grad:linear-gradient(100deg,#111214 0%,#2B3440 50%,#4E6A8C 100%);
  --low:#A2A4AA; --dot:#DCDCD7; --chip:#F0F0ED; --edge:linear-gradient(90deg,rgba(0,0,0,0),rgba(78,106,140,.45),rgba(0,0,0,0));
}
*{box-sizing:border-box;margin:0;padding:0}
html,body{background:var(--bg);color:var(--ink)}
body{font:14px/1.5 var(--sans);-webkit-font-smoothing:antialiased;font-feature-settings:"cv11","ss01"}
.num{font-variant-numeric:tabular-nums}
a{color:inherit;text-decoration:none}
.grain{background-image:radial-gradient(var(--line) 1px,transparent 1px);background-size:22px 22px}
.serif{font-family:var(--serif)}
.eyebrow{font-size:11.5px;letter-spacing:.09em;text-transform:uppercase;color:var(--ink-3);font-weight:500}
.sev{display:inline-flex;align-items:center;gap:7px;font-size:10.5px;font-weight:600;letter-spacing:.08em;text-transform:uppercase}
.sev i{width:7px;height:7px;border-radius:50%;background:currentColor}
.s-Critical{color:var(--crit)}.s-High{color:var(--high)}.s-Watch{color:var(--watch)}.s-Low{color:var(--low)}
.pill{display:inline-flex;align-items:center;height:22px;padding:0 9px;border-radius:6px;font-size:10.5px;font-weight:600;letter-spacing:.07em;text-transform:uppercase}
.p-High{background:color-mix(in srgb,var(--high) 16%,transparent);color:var(--high)}
.p-Watch{background:color-mix(in srgb,var(--watch) 16%,transparent);color:var(--watch)}
.p-Low{background:var(--chip);color:var(--ink-2)}
.chip{display:inline-flex;align-items:center;height:22px;padding:0 9px;border-radius:999px;background:var(--chip);font-size:11.5px;color:var(--ink-2)}
.ring{width:12px;height:12px;border-radius:50%;border:2.5px solid;flex:none;display:inline-block}
.rg-red{border-color:var(--red)}.rg-amber{border-color:var(--amber)}.rg-green{border-color:var(--green)}
.panel{background:var(--panel);border:1px solid var(--line);border-radius:14px;position:relative;overflow:hidden}
.panel.edge::before{content:"";position:absolute;left:0;right:0;top:0;height:1px;background:var(--edge)}

/* shell: left nav · main · right rail */
.shell{display:grid;grid-template-columns:248px minmax(0,1fr) 300px;min-height:100vh}
.side{border-right:1px solid var(--line);padding:24px 16px;display:flex;flex-direction:column;gap:4px}
.side .bottom{position:sticky;bottom:24px}
.brand{display:flex;align-items:center;gap:10px;font-weight:600;font-size:15.5px;letter-spacing:-.01em;padding:0 10px 22px}
.brand svg{width:28px;height:16px;color:var(--steel)}
.side a{display:flex;justify-content:space-between;align-items:center;padding:8px 10px;border-radius:8px;color:var(--ink-2);font-size:13.5px}
.side a span{font-size:11.5px;color:var(--ink-3);min-width:22px;height:20px;border-radius:6px;background:var(--chip);display:grid;place-items:center;font-variant-numeric:tabular-nums}
.side a.on{background:var(--panel-2);color:var(--ink);box-shadow:inset 2px 0 0 var(--steel)}
.side .grp{font-size:11px;letter-spacing:.09em;text-transform:uppercase;color:var(--ink-3);padding:18px 10px 6px}
.side .bottom{margin-top:28px;display:flex;flex-direction:column;gap:10px}
.btn{display:flex;align-items:center;justify-content:center;gap:8px;height:38px;border-radius:10px;font-size:13px;font-weight:500;border:1px solid var(--line);color:var(--ink);background:var(--panel)}
.btn.solid{background:var(--ink);color:var(--bg);border-color:var(--ink)}
.btn svg{width:14px;height:14px}
.theme-sw{display:flex;gap:4px;padding:3px;border-radius:10px;background:var(--chip);font-size:12px}
.theme-sw span{flex:1;text-align:center;padding:5px 0;border-radius:7px;color:var(--ink-3)}
.theme-sw span.on{background:var(--panel);color:var(--ink)}

.main{padding:40px 56px 80px;min-width:0}
.rail{border-left:1px solid var(--line);padding:40px 24px;display:flex;flex-direction:column;gap:20px}

/* hero */
.crumb{display:flex;justify-content:space-between;align-items:center;font-size:12.5px;color:var(--ink-3)}
.crumb b{color:var(--ink-2);font-weight:500}
.live{display:inline-flex;align-items:center;gap:8px}
.live i{width:7px;height:7px;border-radius:50%;background:var(--green);box-shadow:0 0 0 4px color-mix(in srgb,var(--green) 18%,transparent)}
.word{font-size:136px;line-height:.9;font-weight:700;letter-spacing:-.06em;margin-top:28px;background:var(--grad);-webkit-background-clip:text;background-clip:text;color:transparent;display:inline-block;padding-bottom:6px}
.word em{font-style:normal;-webkit-text-fill-color:var(--amber)}
.verdict{font-family:var(--serif);font-size:25px;line-height:1.38;margin-top:20px;max-width:760px;color:var(--ink)}
.verdict span{color:var(--ink-2)}
.ladder{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin-top:30px;max-width:560px;border:1px solid var(--line);border-radius:10px;padding:4px;background:var(--panel)}
.ladder div{text-align:center;font-size:12.5px;padding:7px 0;border-radius:7px;color:var(--ink-3)}
.ladder div.on{background:color-mix(in srgb,var(--amber) 16%,transparent);color:var(--amber);font-weight:600;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--amber) 45%,transparent)}
.ladder-rule{font-size:12px;color:var(--ink-3);margin-top:10px}

.strip{display:grid;grid-template-columns:repeat(4,1fr);margin-top:36px}
.strip > div{padding:18px 20px;border-right:1px solid var(--line)}
.strip > div:last-child{border-right:0}
.strip .t{display:flex;justify-content:space-between;align-items:center;font-size:13px;color:var(--ink-2)}
.strip .n{font-size:40px;font-weight:600;letter-spacing:-.04em;line-height:1;margin-top:10px}
.bars{display:flex;gap:3px;align-items:flex-end;height:26px;margin-top:14px}
.bars span{flex:1;border-radius:2px;background:var(--line);min-height:2px}
.strip .cap{font-size:11px;color:var(--ink-3);margin-top:6px;display:flex;justify-content:space-between}

.sec{display:flex;justify-content:space-between;align-items:baseline;margin:44px 0 14px}
.sec h2{font-size:15px;font-weight:600;letter-spacing:-.005em}
.sec span{font-size:12.5px;color:var(--ink-3)}

/* signal card with stepper + why */
.card{display:grid;grid-template-columns:minmax(0,1fr) 260px}
.card + .card{margin-top:14px}
.card .body{padding:24px 26px}
.card .top{display:flex;gap:10px;align-items:center}
.card .top .src{margin-left:auto;font-size:12px;color:var(--ink-3)}
.card h3{font-family:var(--serif);font-weight:500;font-size:23px;line-height:1.25;letter-spacing:-.01em;margin-top:14px}
.card p{color:var(--ink-2);margin-top:10px;font-size:13.5px;line-height:1.55}
.card .foot{display:flex;justify-content:space-between;align-items:center;margin-top:18px;font-size:12px;color:var(--ink-3)}
.card .why{border-left:1px solid var(--line);padding:24px 22px;background:var(--panel-2)}
.card .why h4{font-size:12px;font-weight:600;color:var(--ink)}
.card .why ul{list-style:none;margin-top:10px}
.card .why li{font-size:12.5px;color:var(--ink-2);padding:9px 0;border-top:1px solid var(--line);line-height:1.4}
.card .why li:first-child{border-top:0}
.steps{display:flex;align-items:center;font-size:11.5px;color:var(--ink-3);gap:8px}
.steps span{display:flex;align-items:center;gap:6px}
.steps span::before{content:"";width:7px;height:7px;border-radius:50%;background:var(--line)}
.steps span.done::before{background:var(--ink-2)}
.steps span.on{color:var(--ink);font-weight:600}
.steps span.on::before{background:var(--ink);box-shadow:0 0 0 3px color-mix(in srgb,var(--ink) 18%,transparent)}
.steps em{width:26px;height:1px;background:var(--line)}

.rows .r{display:grid;grid-template-columns:86px minmax(0,1fr) 120px 56px;gap:16px;padding:14px 0;border-top:1px solid var(--line);align-items:baseline;font-size:13.5px}
.rows .r .h{color:var(--ink)}
.rows .r .m{color:var(--ink-3);font-size:12.5px}
.rows .r .d{color:var(--ink-3);font-size:12.5px;text-align:right}

/* rail */
.rail h5{font-size:13px;font-weight:600;margin-bottom:10px;display:flex;justify-content:space-between}
.rail h5 span{font-weight:400;color:var(--ink-3);font-size:12px}
.vl{list-style:none;position:relative;padding:4px 0}
.vl::before{content:"";position:absolute;left:6px;top:14px;bottom:14px;width:1px;background:var(--line)}
.vl li{display:flex;align-items:center;gap:12px;padding:7px 8px;border-radius:8px;font-size:13.5px;color:var(--ink-3);position:relative}
.vl li i{width:13px;height:13px;border-radius:50%;background:var(--panel);border:2px solid var(--ink-3);margin-left:-1px;z-index:1}
.vl li.on{background:color-mix(in srgb,var(--amber) 14%,transparent);color:var(--amber);font-weight:600}
.vl li.on i{border-color:var(--amber);background:var(--amber)}
.mkt{list-style:none}
.mkt li{display:flex;align-items:center;gap:10px;padding:8px 0;border-top:1px solid var(--line-2);font-size:13.5px}
.mkt li:first-child{border-top:0}
.mkt li b{margin-left:auto;font-weight:500;color:var(--ink-3);font-size:12.5px}
.ck{list-style:none}
.ck li{display:grid;grid-template-columns:52px 1fr;gap:10px;padding:9px 0;border-top:1px solid var(--line-2);font-size:12.5px;line-height:1.4}
.ck li:first-child{border-top:0}
.ck li b{font-weight:600;color:var(--ink)}
.ck li.hot b{color:var(--amber)}
.ck li span{color:var(--ink-2)}
.ck li small{display:block;color:var(--ink-3);margin-top:2px}
.ok{display:flex;gap:10px;align-items:center;font-size:12.5px;color:var(--ink-2)}
.ok i{width:26px;height:26px;border-radius:50%;display:grid;place-items:center;background:color-mix(in srgb,var(--green) 16%,transparent);color:var(--green);flex:none}
.ok svg{width:13px;height:13px}
.ok b{display:block;color:var(--ink);font-weight:600;font-size:13px}

/* filters */
.filters{display:flex;gap:8px;margin-top:28px;align-items:center;flex-wrap:wrap}
.filters a{height:32px;padding:0 14px;border-radius:999px;border:1px solid var(--line);display:inline-flex;align-items:center;gap:8px;font-size:13px;color:var(--ink-2)}
.filters a sup{font-size:11px;color:var(--ink-3);top:0}
.filters a.on{background:var(--ink);color:var(--bg);border-color:var(--ink)}
.search{margin-left:auto;height:34px;width:260px;border-radius:10px;border:1px solid var(--line);background:var(--panel);display:flex;align-items:center;gap:8px;padding:0 12px;color:var(--ink-3);font-size:13px}
.search svg{width:14px;height:14px}
.h1{font-size:72px;font-weight:700;letter-spacing:-.055em;line-height:.95;margin-top:22px;background:var(--grad);-webkit-background-clip:text;background-clip:text;color:transparent;display:inline-block;padding-bottom:6px}
.sub{font-family:var(--serif);font-size:21px;color:var(--ink-2);margin-top:12px;max-width:700px;line-height:1.4}

/* theme cards */
.tcards{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-top:28px}
.tc{padding:22px}
.tc .hd{display:flex;justify-content:space-between;align-items:center}
.tc .hd b{font-size:17px;font-weight:600;letter-spacing:-.01em}
.tc .dots{display:flex;gap:4px;margin-top:16px}
.tc .dots span{width:100%;height:4px;border-radius:2px;background:var(--line)}
.tc .lt{font-size:11px;color:var(--ink-3);margin-top:6px;display:flex;justify-content:space-between}
.tc .latest{font-family:var(--serif);font-size:16px;line-height:1.35;margin-top:16px;padding-top:14px;border-top:1px solid var(--line)}
.tc .nx{display:flex;justify-content:space-between;align-items:center;margin-top:16px;padding-top:12px;border-top:1px solid var(--line);font-size:12.5px;color:var(--ink-2)}
.tc .nx span:last-child{background:var(--chip);border-radius:999px;padding:3px 10px;font-size:12px;color:var(--ink)}

/* map */
.mapbox{margin-top:28px;display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:14px}
.mapbox svg{display:block;width:100%;height:auto}
.tip{position:absolute;left:57%;top:47%;width:380px;padding:16px 18px;background:var(--panel-2);border:1px solid var(--line);border-radius:12px;box-shadow:0 30px 60px -20px rgba(0,0,0,.6)}
.tip::before{content:"";position:absolute;left:0;right:0;top:0;height:1px;background:var(--edge)}
.tip h6{font-size:14px;font-weight:600}
.tip h6 em{font-style:normal;color:var(--amber);font-weight:500}
.tip li{list-style:none;font-size:12.5px;padding:8px 0;border-top:1px solid var(--line);color:var(--ink-2);display:grid;grid-template-columns:58px 1fr;gap:8px}
.tip li:first-of-type{margin-top:8px}
.mlist{display:flex;flex-direction:column;gap:8px}
.mlist div{display:flex;align-items:center;gap:12px;padding:12px 14px;font-size:14px}
.mlist div b{margin-left:auto;font-weight:500;color:var(--ink-3);font-size:12.5px}
.mlist div.sel{border-color:color-mix(in srgb,var(--amber) 45%,var(--line))}
"""

FONTS = b.FONTS
CHECK = b.CHECK
DL = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M8 2v8m0 0 3-3m-3 3L5 7M3 13h10" stroke-linecap="round" stroke-linejoin="round"/></svg>'
SEARCH = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="7" cy="7" r="4.5"/><path d="m10.5 10.5 3 3" stroke-linecap="round"/></svg>'
DAYS = [dt.date(2026, 10, 6) + dt.timedelta(d) for d in range(8)]


def doc(title, body, theme="dark", extra=""):
    return (f'<!doctype html><html lang="en" data-theme="{theme}"><head><meta charset="utf-8">'
            f'<meta name="viewport" content="width=device-width,initial-scale=1"><title>{esc(title)}</title>{FONTS}'
            f'<style>{CSS}{extra}</style></head><body>{body}</body></html>')


def pub_day(s):
    return dt.date.fromisoformat(s["published"][:10])


def side(active, theme):
    a = b.AREA
    items = [("exec", "Executive", None), ("geo", "Geopolitics", a["geopolitics"]), ("rep", "Reputational", a["reputational"]),
             ("cyber", "Cyber & fraud", a["cyber"]), ("third", "Third parties", a["third"]), ("countries", "Countries", a["countries"]),
             ("peers", "Peers", a["peers"]), ("all", "All signals", len(ST))]
    links = "".join(f'<a class="{"on" if k == active else ""}" href="#">{esc(l)}{f"<span>{n}</span>" if n else ""}</a>' for k, l, n in items)
    sw = f'<div class="theme-sw"><span class="{"on" if theme=="dark" else ""}">Command</span><span class="{"on" if theme=="light" else ""}">Reading</span></div>'
    return (f'<aside class="side"><div class="brand">{PULSE}Crisis Pulse</div><div class="grp">Edition 13 Oct</div>{links}'
            f'<div class="bottom">{sw}<a class="btn solid" href="#">{DL}Monday brief (PDF)</a></div></aside>')


def rail():
    lv = ["Low", "Guarded", "Elevated", "Severe"]
    ladder = "".join(f'<li class="{"on" if l == LEVEL else ""}"><i></i>{l}</li>' for l in lv)
    mk = "".join(f'<li><i class="ring rg-{r}"></i>{esc("UK" if m=="United Kingdom" else "USA" if m=="United States" else m)}<b class="num">{n or "—"}</b></li>'
                 for m, r, n in market_rows(8))
    ck = "".join(f'<li class="{"hot" if e["date"] in HOT_EVENTS else ""}"><b>{esc(ev_label(e))}</b><span>{esc(clip(e["desc"].split(":")[0], 58))}'
                 f'<small>{esc(e.get("country") or "")}</small></span></li>' for e in upcoming(6))
    return (f'<aside class="rail"><div class="panel edge" style="padding:16px"><div class="ok"><i>{CHECK}</i><div><b>Summary approved</b>Crisis Manager · 13:30 CEST</div></div></div>'
            f'<div><h5>Threat level<span>3+ High = Elevated</span></h5><div class="panel" style="padding:8px"><ul class="vl">{ladder}</ul></div></div>'
            f'<div><h5>Markets<span>RAG</span></h5><ul class="mkt">{mk}</ul></div>'
            f'<div><h5>Next checkpoints</h5><ul class="ck">{ck}</ul></div></aside>')


def why_points(s):
    pts = {
        "R02": ["Santander UK named in coverage", "Live until the 28 Oct Budget", "No figures announced yet"],
        "R06": ["Brent at $106.65 feeds inflation and rates", "Credit quality across core markets", "Board-level macro driver, not a Santander incident"],
        "R19": ["Same entry route exists at any large retail bank", "First AI-agent attack wave on several banks", "Watch the 19 Oct CEO audit in Seoul"],
    }
    return pts.get(s["id"], [first(s["reason"])])


def first(t):
    return b.first_sentence(t)


def stepper(cur="Confirmed"):
    st = ["Detected", "Confirmed", "Contained"]
    i = st.index(cur)
    out = []
    for j, x in enumerate(st):
        cls = "on" if j == i else "done" if j < i else ""
        out.append(f'<span class="{cls}">{x}</span>')
    return '<div class="steps">' + "<em></em>".join(out) + "</div>"


def card(s, stage="Confirmed"):
    why = "".join(f"<li>{esc(p)}</li>" for p in why_points(s))
    extra = len(s["sources"]) - 1
    return (f'<article class="panel edge card"><div class="body"><div class="top"><span class="pill p-{s["sev"]}">{s["sev"]}</span>'
            f'<span class="chip">{esc(s["angle"])}</span><span class="src">{esc(s["source"])}{f" +{extra}" if extra else ""} · {esc(s.get("date",""))}</span></div>'
            f'<h3>{esc(s["headline"])}</h3><p>{esc(clip(s["lede"], 240))}</p>'
            f'<div class="foot"><span>{esc(", ".join(s.get("geo") or []) or "Sector-wide")}</span>{stepper(stage)}</div></div>'
            f'<div class="why"><h4>Why it matters</h4><ul>{why}</ul></div></article>')


def strip():
    col = {"Critical": "var(--crit)", "High": "var(--high)", "Watch": "var(--watch)", "Low": "var(--low)"}
    cells = ""
    for sv in SEVS:
        per = Counter(pub_day(s) for s in ST if s["sev"] == sv)
        mx = max([1] + list(per.values()))
        bars = "".join(f'<span style="height:{max(2, per[d] / mx * 26):.0f}px;{"background:" + col[sv] if per[d] else ""}"></span>' for d in DAYS)
        cells += (f'<div><div class="t"><span>{sv}</span><span class="sev s-{sv}"><i></i></span></div><div class="n num">{CNT[sv]}</div>'
                  f'<div class="bars">{bars}</div><div class="cap"><span>6 Oct</span><span>13 Oct</span></div></div>')
    return f'<div class="panel edge strip">{cells}</div>'


def command(theme="dark"):
    high = sorted_stories([s for s in ST if s["sev"] == "High"])
    san = sorted_stories([s for s in ST if s.get("relevance") == "direct" and s["sev"] != "High"])[:5]
    rows = "".join(f'<div class="r"><span class="sev s-{s["sev"]}"><i></i>{s["sev"]}</span><span class="h serif" style="font-size:16px">{esc(s["headline"])}</span>'
                   f'<span class="m">{esc(s["source"])}</span><span class="d num">{esc(s.get("date",""))}</span></div>' for s in san)
    lv = ["Low", "Guarded", "Elevated", "Severe"]
    body = f"""
<div class="shell">{side("exec", theme)}
<main class="main {'grain' if theme=='dark' else ''}">
  <div class="crumb"><span><b>Executive</b> · Week of 6–13 Oct 2026</span><span class="live"><i></i>As of 13 Oct, 13:30 CEST · {len(ST)} signals · {sum(len(s["sources"]) for s in ST)} sources</span></div>
  <div class="word">{LEVEL}<em>.</em></div>
  <p class="verdict">No Santander-specific incident reached High this week. <span>Three High signals hold the level: the UK bank-tax debate, the Gulf escalation and AI-driven attacks on Korean banks.</span></p>
  {strip()}
  <div class="sec"><h2>Needs attention</h2><span>3 High · each with why it matters to us</span></div>
  {''.join(card(s) for s in high)}
  <div class="sec"><h2>Santander in the news</h2><span>Santander is the subject</span></div>
  <div class="rows">{rows}</div>
</main>{rail()}</div>"""
    return doc("Crisis Pulse — Command", body, theme)


def third():
    rows_src = [s for s in ST if "third" in s["areas"]]
    feat = BY["R44"]
    inc = Counter(i for s in rows_src for i in (s.get("incident") or []))
    chips = f'<a class="on" href="#">All<sup>{len(rows_src)}</sup></a>' + "".join(f'<a href="#">{esc(k)}<sup>{v}</sup></a>' for k, v in inc.most_common())
    others = sorted_stories([s for s in rows_src if s["id"] != feat["id"]])
    rows = "".join(f'<div class="r" style="grid-template-columns:86px minmax(0,1fr) 170px 56px"><span class="sev s-{s["sev"]}"><i></i>{s["sev"]}</span>'
                   f'<span class="h">{esc(clip(s["headline"], 120))}</span><span class="m">{esc(", ".join(s.get("vendors") or []))}</span>'
                   f'<span class="d num">{esc(s.get("date",""))}</span></div>' for s in others)
    why = ["Cloud concentration: one region, 495 clients down", "Same failure mode as any single-region core supplier", "No Santander supplier named; check exit plans"]
    body = f"""
<div class="shell">{side("third", "dark")}
<main class="main grain">
  <div class="crumb"><span><b>Third parties</b> · Week of 6–13 Oct 2026</span><span class="live"><i></i>No Santander supplier incident reported</span></div>
  <div class="h1">Third parties</div>
  <p class="sub">Vendor, cloud and data-holder incidents that could reach our services.</p>
  <div class="filters">{chips}<div class="search">{SEARCH}Search vendors</div></div>
  <div class="sec"><h2>Lead incident</h2><span>Highest-rated vendor signal this week</span></div>
  <article class="panel edge card"><div class="body"><div class="top"><span class="pill p-{feat["sev"]}">{feat["sev"]}</span><span class="chip">Ransomware</span><span class="chip">Outage</span>
  <span class="src">{esc(feat["source"])} +{len(feat["sources"])-1} · {esc(feat["date"])}</span></div>
  <h3>{esc(feat["headline"])}</h3><p>{esc(clip(feat["lede"], 260))}</p>
  <div class="foot"><span>Vendor: {esc(", ".join(feat["vendors"]))} · Japan</span>{stepper("Confirmed")}</div></div>
  <div class="why"><h4>Why it matters</h4><ul>{''.join(f"<li>{esc(x)}</li>" for x in why)}</ul></div></article>
  <div class="sec"><h2>Other vendor signals</h2><span>{len(others)} · sorted by severity</span></div>
  <div class="rows">{rows}</div>
</main>{rail()}</div>"""
    return doc("Crisis Pulse — Third parties", body)


def geo():
    themes = D["SCOPE"]["themes"]
    gs = [s for s in ST if "geopolitics" in s["areas"]]
    nextev = {"Middle East": None, "RU–UA": "2026-10-31", "Elections": "2026-10-25", "Deadlines": "2027-04-07", "Callouts": "2026-11-11"}
    evs = {e["date"]: e for e in D["EVENTS"] if e.get("date")}
    cards = ""
    for t in themes:
        rows = sorted_stories([s for s in gs if s.get("theme") == t["f"]])
        if not rows:
            continue
        top = rows[0]
        per = Counter(pub_day(s) for s in rows)
        dots = "".join(f'<span style="{"background:var(--" + rows[0]["sev"].lower() + ")" if per[d] else ""}"></span>' for d in DAYS)
        ne = evs.get(nextev.get(t["f"]) or "")
        nx = f'<div class="nx"><span>Next checkpoint</span><span>{esc(ev_label(ne))}</span></div>' if ne else '<div class="nx"><span>Next checkpoint</span><span>None dated</span></div>'
        cards += (f'<div class="panel edge tc"><div class="hd"><b>{esc(t["label"])}</b><span class="pill p-{top["sev"]}">{top["sev"]}</span></div>'
                  f'<div class="dots">{dots}</div><div class="lt"><span>Signals by day · 6–13 Oct</span><span>{len(rows)}</span></div>'
                  f'<div class="latest">{esc(clip(top["headline"], 110))}</div><div style="font-size:12px;color:var(--ink-3);margin-top:8px">{esc(top["source"])} · {esc(top.get("date",""))}</div>{nx}</div>')
    cards += ('<div class="panel tc" style="display:flex;flex-direction:column;justify-content:center;gap:8px;border-style:dashed">'
              '<b style="font-size:15px">Add a theme</b><span style="color:var(--ink-3);font-size:13px">Themes come from SCOPE.themes in the data file.</span></div>')
    tl = "".join(f'<div style="display:flex;flex-direction:column;gap:6px"><span style="width:11px;height:11px;border-radius:50%;background:{"var(--amber)" if e["date"] in HOT_EVENTS else "var(--panel)"};border:2px solid {"var(--amber)" if e["date"] in HOT_EVENTS else "var(--ink-3)"};position:relative;z-index:1"></span>'
                 f'<b style="font-size:13px">{esc(ev_label(e))}</b><span style="font-size:12px;color:var(--ink-2);line-height:1.4">{esc(clip(e["desc"].split(":")[0].split(",")[0], 44))}</span></div>' for e in upcoming(6))
    body = f"""
<div class="shell">{side("geo", "dark")}
<main class="main grain">
  <div class="crumb"><span><b>Geopolitics</b> · Week of 6–13 Oct 2026</span><span class="live"><i></i>{len(gs)} signals · 1 High</span></div>
  <div class="h1">Geopolitics</div>
  <p class="sub">Wars, sanctions, elections and deadlines, read for what they do to rates, energy, credit and our markets.</p>
  <div class="tcards">{cards}</div>
  <div class="sec"><h2>Upcoming dates</h2><span>Amber touches a core market</span></div>
  <div class="panel edge" style="padding:24px 26px"><div style="position:relative;display:grid;grid-template-columns:repeat(6,1fr);gap:20px">
  <div style="position:absolute;left:5px;right:0;top:5px;height:1px;background:var(--line)"></div>{tl}</div></div>
</main>{rail()}</div>"""
    return doc("Crisis Pulse — Geopolitics", body)


def countries():
    rows = market_rows()
    pins = [r for r in rows if r[2]]
    dots = "".join(f'<circle cx="{x}" cy="{y}" r="1.45"/>' for x, y in b.DOTS)
    p = ""
    for name, r, n in pins:
        x, y = b.PTS[name]
        c = {"red": "var(--red)", "amber": "var(--amber)", "green": "var(--green)"}[r]
        p += (f'<circle cx="{x}" cy="{y}" r="9" fill="{c}" opacity=".12"/><circle cx="{x}" cy="{y}" r="5" fill="{c}" opacity=".25"/>'
              f'<circle cx="{x}" cy="{y}" r="2.8" fill="{c}"/>')
    svg = f'<svg viewBox="150 52 450 352"><defs></defs><g fill="var(--dot)">{dots}</g>{p}</svg>'
    spain = sorted_stories(rag("Spain")[1])
    tip = "".join(f'<li><span class="sev s-{s["sev"]}"><i></i>{s["sev"]}</span><span>{esc(clip(s["headline"], 80))} · {esc(s["source"])}</span></li>' for s in spain[:4])
    ml = "".join(f'<div class="panel {"edge sel" if m=="Spain" else ""}"><i class="ring rg-{r}"></i>{esc("UK" if m=="United Kingdom" else "USA" if m=="United States" else m)}<b class="num">{n} signal{"s" if n!=1 else ""}</b></div>' for m, r, n in rows[:9])
    body = f"""
<div class="shell" style="grid-template-columns:248px minmax(0,1fr)">{side("countries", "dark")}
<main class="main grain">
  <div class="crumb"><span><b>Countries</b> · Week of 6–13 Oct 2026</span><span class="live"><i></i>Red 0 · Amber 3 · Green 9</span></div>
  <div class="h1">Countries</div>
  <p class="sub">Red if any Critical · Amber if any High or board-material signal · Green otherwise.</p>
  <div class="mapbox"><div class="panel edge" style="position:relative">{svg}
    <div class="tip"><h6>Spain · <em>Amber</em> · {len(spain)} signals</h6><ul>{tip}</ul></div></div>
    <div class="mlist">{ml}</div></div>
</main></div>"""
    return doc("Crisis Pulse — Countries", body)


BRIEF = r"""
body{background:#2A2C30}
.row{display:flex;gap:48px;justify-content:center;padding:64px 0}
.sheet{width:744px;height:1053px;padding:64px;display:flex;flex-direction:column;box-shadow:0 40px 80px -30px rgba(0,0,0,.6)}
.cover{background:#0F1012;color:#F2F3F5}
.inside{background:#fff;color:#111214;--ink:#111214;--ink-2:#555860;--ink-3:#8C8F96;--line:#E6E6E2;--line-2:#EFEFEC;--panel:#fff;--chip:#F0F0ED;--low:#A2A4AA}
.cover .brand{padding:0}
.cover .word{font-size:92px;margin-top:180px}
.cover .meta{font-size:18px;color:#A3A7AF;margin-top:14px}
.cover .ladder{margin-top:96px}
.kpis{display:grid;grid-template-columns:repeat(4,1fr);margin-top:30px}
.kpis div{font-size:13px;color:#A3A7AF}
.kpis b{display:block;font-size:44px;font-weight:600;letter-spacing:-.04em;color:#F2F3F5;margin-top:4px}
.fine{margin-top:auto;font-size:11px;color:#646872;display:flex;justify-content:space-between}
.inside h2{font-size:24px;font-weight:700;letter-spacing:-.03em;margin-top:30px;padding-top:16px;border-top:2px solid #111214}
.inside h2:first-child{margin-top:0}
.inside .p{font-family:var(--serif);font-size:15px;line-height:1.5;margin-top:12px}
.bl{display:grid;grid-template-columns:76px 1fr 46px;gap:12px;padding:10px 0;border-bottom:1px solid #EFEFEC;font-size:12.5px;line-height:1.4;align-items:baseline}
.bl small{display:block;color:#8C8F96;margin-top:2px}
.rings{display:flex;gap:26px;margin-top:16px}
.rings div{display:flex;flex-direction:column;align-items:center;gap:8px;font-size:12.5px}
.rings .ring{width:30px;height:30px;border-width:4px}
"""


def brief():
    picks = sorted_stories([s for s in ST if s.get("monday")])[:6]
    lv = ["Low", "Guarded", "Elevated", "Severe"]
    rows = "".join(f'<div class="bl"><span class="pill p-{s["sev"]}">{s["sev"]}</span><div>{esc(clip(s["headline"], 110))}<small>{esc(s["source"])}</small></div><span style="color:#8C8F96">{esc(s.get("date",""))}</span></div>' for s in picks)
    rings = "".join(f'<div><i class="ring rg-{r}"></i>{esc("UK" if m=="United Kingdom" else m)}</div>' for m, r, n in market_rows(5, show_zero=False))
    body = f"""<div class="row">
<section class="sheet cover"><div class="brand">{PULSE}Crisis Pulse</div>
  <div class="word">Weekly<br>Brief<em>.</em></div><div class="meta">Edition 13 Oct 2026 · Public sources 6–13 Oct</div>
  <div class="ladder">{''.join(f'<div class="{"on" if l==LEVEL else ""}">{l}</div>' for l in lv)}</div>
  <div class="kpis"><div style="color:var(--crit)">Critical<b>{CNT["Critical"]}</b></div><div style="color:var(--high)">High<b>{CNT["High"]}</b></div><div style="color:var(--watch)">Watch<b>{CNT["Watch"]}</b></div><div style="color:var(--green)">Low<b>{CNT["Low"]}</b></div></div>
  <div class="fine"><span>Approved · Crisis Manager · 13 Oct 13:30 CEST</span><span>Not affiliated with any bank · design mockup</span></div></section>
<section class="sheet inside"><h2>Executive summary</h2>
  <p class="p"><b>No Santander-specific incident reached High this week.</b> The item to manage is the ERE at Santander’s Spanish technology units, now moved to 1 December. Santander UK stays in the frame for bank-tax changes at the 28 October Budget. The Gulf escalation, diverging Russia sanctions and AI-driven attacks on Korean banks set the external picture.</p>
  <h2>Top signals</h2>{rows}
  <h2>Countries</h2><div class="rings">{rings}</div>
  <div class="fine" style="color:#8C8F96">Crisis Pulse · Page 2</div></section></div>"""
    return doc("Crisis Pulse — Weekly Brief", body, "dark", BRIEF)


if __name__ == "__main__":
    out = {"vision-command.html": command(), "vision-reading.html": command("light"), "vision-geopolitics.html": geo(),
           "vision-third-parties.html": third(), "vision-countries.html": countries(), "vision-brief.html": brief()}
    for k, v in out.items():
        (HERE / k).write_text(v)
    print("wrote", ", ".join(out))
