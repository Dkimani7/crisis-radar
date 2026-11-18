#!/usr/bin/env python3
"""Crisis Pulse, institutional banking direction (Santander brand).

Writes:
  bank-desk.html     Desk layout, collapsible left nav (open #collapsed for the rail state)
  bank-console.html  Risk console alternative (heat map, market register)
  bank-brief.html    Monday Crisis Brief PDF redesign, A4 pages
python3 mockups/bank.py
"""
from collections import Counter

from build import (BY, CNT, D, E, ST, HERE, SEVS, LEVEL, esc, clip, sorted_stories, rag, market_rows,
                   upcoming, ev_label, HOT_EVENTS, first_sentence)

AREAS = [("geopolitics", "Geopolitics"), ("reputational", "Reputational"), ("cyber", "Cyber & fraud"),
         ("third", "Third parties"), ("countries", "Countries"), ("peers", "Peers")]
ACNT = Counter(a for s in ST for a in s["areas"])
SHORT = {"United Kingdom": "UK", "United States": "USA"}

FONTS = ('<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
         '<link href="https://fonts.googleapis.com/css2?family=Open+Sans:wght@400;500;600;700;800&family=Source+Serif+4:opsz,wght@8..60,400;8..60,600;8..60,700&display=swap" rel="stylesheet">')

CSS = r"""
:root{
  --red:#EC0000; --red-d:#CC0000; --red-s:#FDECEC; --ink:#1F1F1F; --ink-2:#4A4A4A; --ink-3:#7A7A7A; --line:#DADADA; --line-2:#ECECEC;
  --bg:#F2F2F2; --panel:#FFFFFF; --head:#FAFAFA; --charcoal:#2B2B2B;
  --crit:#8F0A1E; --high:#D9480F; --watch:#B7860B; --low:#8A8A8A; --green:#1E7B45; --amber:#C98A00;
  --sans:"Open Sans",Arial,sans-serif; --serif:"Source Serif 4",Georgia,serif;
}
*{box-sizing:border-box;margin:0;padding:0}
html,body{background:var(--bg);color:var(--ink)}
body{font:13px/1.45 var(--sans);-webkit-font-smoothing:antialiased}
a{color:inherit;text-decoration:none}
.num{font-variant-numeric:tabular-nums}
svg.i{width:18px;height:18px;flex:none;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}

/* app bar */
.bar{height:56px;background:var(--red);color:#fff;display:flex;align-items:center;gap:16px;padding:0 20px 0 12px}
.bar.dark{background:var(--charcoal);box-shadow:inset 0 -3px 0 var(--red)}
.tog{width:36px;height:36px;border-radius:4px;display:grid;place-items:center;color:#fff;cursor:pointer;border:0;background:transparent}
.tog:hover{background:rgba(255,255,255,.14)}
.logo{display:flex;align-items:center;gap:10px;font-weight:700;font-size:16px;letter-spacing:-.01em}
.logo .m{width:30px;height:30px;border-radius:6px;background:#fff;color:var(--red);display:grid;place-items:center}
.logo .m svg{width:18px;height:11px}
.logo small{font-weight:400;opacity:.85;font-size:13px;padding-left:12px;border-left:1px solid rgba(255,255,255,.4)}
.srch{margin-left:28px;flex:0 1 420px;height:34px;border-radius:4px;background:rgba(255,255,255,.16);display:flex;align-items:center;gap:8px;padding:0 12px;color:rgba(255,255,255,.85);font-size:13px}
.bar .sp{flex:1}
.ed{display:flex;align-items:center;gap:8px;height:34px;padding:0 12px;border:1px solid rgba(255,255,255,.45);border-radius:4px;font-size:12.5px}
.who{display:flex;align-items:center;gap:10px;font-size:12.5px}
.who b{width:32px;height:32px;border-radius:50%;background:#fff;color:var(--red);display:grid;place-items:center;font-size:12px}
.bar.dark .who b{color:var(--charcoal)}

/* frame + collapsible nav */
.frame{display:grid;grid-template-columns:240px minmax(0,1fr);min-height:calc(100vh - 56px);transition:grid-template-columns .2s ease}
body.collapsed .frame{grid-template-columns:64px minmax(0,1fr)}
.nav{background:#fff;border-right:1px solid var(--line);padding:14px 10px;display:flex;flex-direction:column;gap:2px;overflow:hidden}
.nav .g{font-size:10.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--ink-3);padding:14px 10px 6px;white-space:nowrap}
.nav a{display:flex;align-items:center;gap:12px;height:38px;padding:0 10px;border-radius:4px;color:var(--ink-2);font-size:13.5px;white-space:nowrap;position:relative}
.nav a:hover{background:var(--bg)}
.nav a .c{margin-left:auto;font-size:11.5px;font-weight:600;color:var(--ink-3);background:var(--bg);border-radius:10px;padding:1px 8px}
.nav a.on{background:var(--red-s);color:var(--red);font-weight:600}
.nav a.on::before{content:"";position:absolute;left:-10px;top:6px;bottom:6px;width:3px;background:var(--red);border-radius:0 2px 2px 0}
.nav a.on .c{background:#fff;color:var(--red)}
.nav .foot{margin-top:auto;border-top:1px solid var(--line-2);padding-top:10px}
body.collapsed .nav .g{visibility:hidden;height:14px;padding:0}
body.collapsed .nav a{justify-content:center;padding:0}
body.collapsed .nav a .t,body.collapsed .nav a .c{display:none}
body.collapsed .nav a .dot{position:absolute;top:7px;right:9px;width:7px;height:7px;border-radius:50%;background:var(--red)}
.nav a .dot{display:none}
body.collapsed .nav a .dot{display:block}
body.collapsed .nav .foot a svg{transform:rotate(180deg)}

.main{padding:0 0 48px;min-width:0}
.sub{background:#fff;border-bottom:1px solid var(--line);padding:12px 28px;display:flex;align-items:center;gap:12px;font-size:12.5px;color:var(--ink-3)}
.sub b{color:var(--ink);font-weight:600}
.sub .sp{flex:1}
.btn{display:inline-flex;align-items:center;gap:8px;height:34px;padding:0 14px;border-radius:4px;font-size:13px;font-weight:600;border:1px solid var(--line);background:#fff;color:var(--ink)}
.btn.red{background:var(--red);border-color:var(--red);color:#fff}
.btn.ol{border-color:var(--red);color:var(--red)}
.btn svg.i{width:15px;height:15px}
.wrap{padding:24px 28px 0}
.ttl{display:flex;justify-content:space-between;align-items:flex-end;gap:24px}
.ttl h1{font-size:26px;font-weight:700;letter-spacing:-.015em}
.ttl p{color:var(--ink-3);margin-top:4px}
.lvl{display:flex;align-items:center;gap:16px;background:#fff;border:1px solid var(--line);border-radius:4px;padding:10px 16px}
.lvl .k{font-size:10.5px;font-weight:700;letter-spacing:.08em;color:var(--ink-3)}
.lvl .v{font-size:20px;font-weight:800;color:var(--red);letter-spacing:.01em}
.seg{display:flex;gap:3px}
.seg span{width:34px;height:8px;background:var(--line-2)}
.seg span.f{background:#F3B1B1}.seg span.on{background:var(--red)}
.lvl small{color:var(--ink-3);font-size:11.5px;display:block;margin-top:2px}

.kpis{display:grid;grid-template-columns:repeat(5,1fr);gap:12px;margin-top:20px}
.kpi{background:#fff;border:1px solid var(--line);border-radius:4px;padding:14px 16px;border-top:3px solid var(--line)}
.kpi .l{font-size:12px;color:var(--ink-2);font-weight:600;display:flex;justify-content:space-between}
.kpi .n{font-size:30px;font-weight:700;letter-spacing:-.02em;margin-top:6px;line-height:1}
.kpi .s{font-size:11.5px;color:var(--ink-3);margin-top:6px}
.k-Critical{border-top-color:var(--crit)}.k-High{border-top-color:var(--high)}.k-Watch{border-top-color:var(--watch)}.k-Low{border-top-color:var(--low)}.k-m{border-top-color:var(--red)}

.cols{display:grid;grid-template-columns:minmax(0,1fr) 360px;gap:16px;margin-top:16px}
.pnl{background:#fff;border:1px solid var(--line);border-radius:4px}
.pnl + .pnl{margin-top:16px}
.ph{display:flex;justify-content:space-between;align-items:center;padding:12px 16px;border-bottom:1px solid var(--line);background:var(--head)}
.ph h2{font-size:13.5px;font-weight:700}
.ph span{font-size:12px;color:var(--ink-3)}
.pb{padding:14px 16px}
.appr{display:inline-flex;align-items:center;gap:6px;font-size:11.5px;font-weight:600;color:var(--green);background:#E8F4EC;border-radius:3px;padding:2px 8px}
.km{list-style:none}
.km li{display:grid;grid-template-columns:22px 1fr;gap:6px;padding:8px 0;border-top:1px solid var(--line-2);font-size:13.5px;line-height:1.5}
.km li:first-child{border-top:0;padding-top:0}
.km li b{color:var(--red);font-weight:700}

table.t{width:100%;border-collapse:collapse}
.t th{font-size:11px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--ink-3);text-align:left;padding:9px 12px;border-bottom:1px solid var(--line);background:var(--head);white-space:nowrap}
.t td{padding:10px 12px;border-bottom:1px solid var(--line-2);vertical-align:top;font-size:13px}
.t tr:last-child td{border-bottom:0}
.t td.m{color:var(--ink-3);white-space:nowrap}
.t td .hl{font-weight:600;color:var(--ink);line-height:1.4}
.t td .sm{display:block;color:var(--ink-3);font-size:12px;margin-top:2px}
.sv{display:inline-block;min-width:62px;text-align:center;font-size:10.5px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;padding:3px 6px;border-radius:2px;color:#fff}
.sv-Critical{background:var(--crit)}.sv-High{background:var(--high)}.sv-Watch{background:var(--watch)}.sv-Low{background:#B5B5B5}
.st{font-size:11.5px;font-weight:600;color:var(--ink-2);display:inline-flex;align-items:center;gap:6px;white-space:nowrap}
.st::before{content:"";width:7px;height:7px;border-radius:50%;background:var(--green)}

.heat{width:100%;border-collapse:separate;border-spacing:3px}
.heat th{font-size:11px;font-weight:600;color:var(--ink-3);text-align:center;padding:4px}
.heat th.r{text-align:left;color:var(--ink-2);font-size:12.5px;font-weight:600;white-space:nowrap}
.heat td{height:34px;text-align:center;font-weight:700;font-size:13px;border-radius:2px}
.rag{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:8px;vertical-align:-1px}
.rg-red{background:var(--red)}.rg-amber{background:var(--amber)}.rg-green{background:var(--green)}
.ev{list-style:none}
.ev li{display:grid;grid-template-columns:64px 1fr;gap:10px;padding:9px 0;border-top:1px solid var(--line-2);font-size:12.5px;line-height:1.4}
.ev li:first-child{border-top:0;padding-top:0}
.ev li b{font-weight:700}
.ev li.hot b{color:var(--red)}
.ev li small{display:block;color:var(--ink-3);margin-top:1px}
.hint{position:absolute;font-size:11.5px;font-weight:600;color:#fff;background:var(--charcoal);padding:6px 10px;border-radius:4px;white-space:nowrap}
"""

ICONS = {
    "exec": '<path d="M3 13h4v7H3zM10 9h4v11h-4zM17 4h4v16h-4z"/>',
    "geopolitics": '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
    "reputational": '<path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.5 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"/>',
    "cyber": '<path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
    "third": '<rect x="3" y="4" width="18" height="6" rx="1"/><rect x="3" y="14" width="18" height="6" rx="1"/><path d="M7 7h.01M7 17h.01"/>',
    "countries": '<path d="M12 21s-7-6.2-7-11a7 7 0 0114 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    "peers": '<path d="M3 21h18M5 21V10l7-5 7 5v11M9 21v-6h6v6"/>',
    "all": '<path d="M4 6h16M4 12h16M4 18h10"/>',
    "brief": '<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 12h7M9 16h7"/>',
    "events": '<rect x="3" y="5" width="18" height="16" rx="1"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    "collapse": '<path d="M15 6l-6 6 6 6"/>',
    "menu": '<path d="M4 7h16M4 12h16M4 17h16"/>',
    "search": '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4-4"/>',
    "dl": '<path d="M12 4v11m0 0l4-4m-4 4l-4-4M5 20h14"/>',
    "share": '<path d="M4 12v7h16v-7M12 3v12M8 7l4-4 4 4"/>',
    "check": '<path d="M5 12l5 5 9-10"/>',
    "chev": '<path d="M6 9l6 6 6-6"/>',
}


def ic(k, cls="i"):
    return f'<svg class="{cls}" viewBox="0 0 24 24" aria-hidden="true">{ICONS[k]}</svg>'


PULSE = '<svg viewBox="0 0 28 16" aria-hidden="true"><path d="M1 8h6l2.5-5 4 10 3-7 2 2H27" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'


def appbar(dark=False):
    return (f'<header class="bar{" dark" if dark else ""}"><button class="tog" id="navToggle" type="button" aria-label="Collapse navigation" aria-expanded="true">{ic("menu")}</button>'
            f'<div class="logo"><span class="m">{PULSE}</span>Crisis Pulse<small>Santander · Crisis Management</small></div>'
            f'<div class="srch">{ic("search")}Search signals, markets, vendors</div><div class="sp"></div>'
            f'<div class="ed">Edition 13 Oct 2026 {ic("chev")}</div><div class="who"><span>Crisis Manager</span><b>CM</b></div></header>')


def nav(active):
    hi = {"geopolitics", "cyber", "countries"}  # areas holding a High item
    def item(k, label, n=None):
        on = " on" if k == active else ""
        dot = '<span class="dot"></span>' if k in hi else ""
        cnt = f'<span class="c num">{n}</span>' if n else ""
        return f'<a class="{on.strip()}" href="#" title="{esc(label)}">{ic(k)}<span class="t">{esc(label)}</span>{cnt}{dot}</a>'
    areas = "".join(item(k, l, ACNT[k]) for k, l in AREAS)
    return (f'<nav class="nav" aria-label="Sections"><div class="g">Overview</div>{item("exec", "Executive")}{item("all", "All signals", len(ST))}'
            f'<div class="g">Risk areas</div>{areas}<div class="g">Outputs</div>{item("brief", "Monday brief")}{item("events", "Events calendar")}'
            f'<div class="foot"><a href="#" id="navToggle2">{ic("collapse")}<span class="t">Collapse menu</span></a></div></nav>')


TOGGLE_JS = r"""<script>
(function(){
  var b=document.body;
  function set(c){b.classList.toggle('collapsed',c);var t=document.getElementById('navToggle');if(t){t.setAttribute('aria-expanded',String(!c));t.setAttribute('aria-label',c?'Expand navigation':'Collapse navigation');}
    var l=document.querySelector('#navToggle2 .t');if(l)l.textContent=c?'Expand menu':'Collapse menu';try{localStorage.setItem('cp.nav',c?'1':'0')}catch(e){}}
  var init=location.hash==='#collapsed';try{if(!location.hash&&localStorage.getItem('cp.nav')==='1')init=true}catch(e){}
  set(init);
  ['navToggle','navToggle2'].forEach(function(id){var e=document.getElementById(id);if(e)e.addEventListener('click',function(ev){ev.preventDefault();set(!b.classList.contains('collapsed'));});});
})();
</script>"""


def doc(title, body, extra=""):
    return (f'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
            f'<title>{esc(title)}</title>{FONTS}<style>{CSS}{extra}</style></head><body>{body}{TOGGLE_JS}</body></html>')


def level_box():
    lv = ["Low", "Guarded", "Elevated", "Severe"]
    i = lv.index(LEVEL)
    seg = "".join(f'<span class="{"on" if j == i else "f" if j < i else ""}"></span>' for j in range(4))
    return (f'<div class="lvl"><div><div class="k">THREAT LEVEL</div><div class="v">{LEVEL.upper()}</div></div>'
            f'<div><div class="seg">{seg}</div><small>3 or more High = Elevated</small></div></div>')


def kpis():
    amber = sum(1 for m, r, n in market_rows() if r == "amber")
    tiles = "".join(f'<div class="kpi k-{s}"><div class="l">{s}</div><div class="n num">{CNT[s]}</div>'
                    f'<div class="s">{"No Critical signals" if s=="Critical" and not CNT[s] else f"{round(CNT[s]/len(ST)*100)}% of {len(ST)} signals"}</div></div>' for s in SEVS)
    return (f'<div class="kpis">{tiles}<div class="kpi k-m"><div class="l">Markets at Amber</div><div class="n num">{amber}<span style="font-size:16px;color:var(--ink-3);font-weight:600"> / {len(D["SCOPE"]["markets"])}</span></div>'
            f'<div class="s">Spain · UK · Brazil</div></div></div>')


def area_of(s):
    for k, l in AREAS:
        if k in s["areas"]:
            return l
    return ""


def signal_table(rows):
    tr = ""
    for s in rows:
        mk = ", ".join(SHORT.get(g, g) for g in (s.get("geo") or [])) or "Sector"
        tr += (f'<tr><td><span class="sv sv-{s["sev"]}">{s["sev"]}</span></td><td><span class="hl">{esc(clip(s["headline"], 110))}</span>'
               f'<span class="sm">{esc(s["angle"])}</span></td><td>{esc(area_of(s))}</td><td>{esc(mk)}</td>'
               f'<td class="m">{esc(s["source"])}<span class="sm">+{len(s["sources"])-1} sources</span></td><td class="m num">{esc(s.get("date",""))}</td>'
               f'<td><span class="st">Confirmed</span></td></tr>')
    return (f'<table class="t"><thead><tr><th>Severity</th><th>Signal</th><th>Area</th><th>Market</th><th>Source</th><th>Date</th><th>Status</th></tr></thead>'
            f'<tbody>{tr}</tbody></table>')


def heatmap():
    col = {"Critical": "143,10,30", "High": "217,72,15", "Watch": "183,134,11", "Low": "138,138,138"}
    m = {(k, s): sum(1 for x in ST if k in x["areas"] and x["sev"] == s) for k, _ in AREAS for s in SEVS}
    mx = max(m.values())
    head = "".join(f"<th>{s}</th>" for s in SEVS)
    body = ""
    for k, l in AREAS:
        cells = ""
        for s in SEVS:
            n = m[(k, s)]
            a = 0.12 + 0.8 * n / mx if n else 0
            bg = f"rgba({col[s]},{a:.2f})" if n else "var(--bg)"
            fg = "#fff" if a > 0.45 else "var(--ink)"
            cells += f'<td class="num" style="background:{bg};color:{fg if n else "var(--ink-3)"}">{n or "–"}</td>'
        body += f'<tr><th class="r">{l}</th>{cells}</tr>'
    return f'<table class="heat"><thead><tr><th></th>{head}</tr></thead><tbody>{body}</tbody></table>'


def events_list(n=6):
    return '<ul class="ev">' + "".join(
        f'<li class="{"hot" if e["date"] in HOT_EVENTS else ""}"><b class="num">{esc(ev_label(e))}</b><span>{esc(clip(e["desc"].split(":")[0], 70))}'
        f'<small>{esc(e.get("group",""))} · {esc(e.get("country") or "")}</small></span></li>' for e in upcoming(n)) + "</ul>"


def market_table(full=False):
    tr = ""
    for m, r, n in market_rows(None if full else 7):
        ss = sorted_stories(rag(m)[1])
        top = ss[0] if ss else None
        lab = {"red": "Red", "amber": "Amber", "green": "Green"}[r]
        key = f'<td>{esc(clip(top["headline"], 70))}</td>' if full else ""
        tr += (f'<tr><td><span class="rag rg-{r}"></span>{esc(SHORT.get(m, m))}</td><td>{lab}</td><td class="num">{n}</td>'
               f'<td>{f"<span class=\"sv sv-{top["sev"]}\">{top["sev"]}</span>" if top else "<span class=\"m\" style=\"color:var(--ink-3)\">—</span>"}</td>{key}</tr>')
    kh = "<th>Lead item</th>" if full else ""
    return f'<table class="t"><thead><tr><th>Market</th><th>Status</th><th>Signals</th><th>Highest</th>{kh}</tr></thead><tbody>{tr}</tbody></table>'


def desk():
    rows = sorted_stories([s for s in ST if s["sev"] in ("High", "Watch") and (s.get("monday") or s["sev"] == "High")])[:8]
    km = [
        "<b>No Santander-specific incident reached High.</b> The item to manage is the ERE at the Spanish technology units, now moved to 1 December.",
        "Santander UK stays in frame for <b>bank-tax changes</b> at the 28 October Budget; Spanish banks' sovereign exposure is back in focus.",
        "Externally, the <b>Gulf escalation</b> (Brent $106.65), diverging Russia sanctions and <b>AI-driven attacks on Korean banks</b> set the picture.",
    ]
    kml = "".join(f"<li><span class=\"num\" style=\"color:var(--ink-3);font-weight:700\">{i+1}</span><span>{t}</span></li>" for i, t in enumerate(km))
    body = f"""{appbar()}
<div class="frame">{nav("exec")}
<main class="main">
  <div class="sub"><span>Home</span>›<b>Executive overview</b><span class="sp"></span>
    <a class="btn" href="#">{ic("share")}Share</a><a class="btn red" href="#">{ic("dl")}Export Monday brief (PDF)</a></div>
  <div class="wrap">
    <div class="ttl"><div><h1>Executive overview</h1><p>Week of 6–13 October 2026 · As of 13 Oct, 13:30 CEST · {len(ST)} signals from {sum(len(s["sources"]) for s in ST)} sources</p></div>{level_box()}</div>
    {kpis()}
    <div class="cols">
      <div>
        <section class="pnl"><div class="ph"><h2>Key messages</h2><span class="appr">{ic("check")}Approved · Crisis Manager · 13:30</span></div><div class="pb"><ul class="km">{kml}</ul></div></section>
        <section class="pnl"><div class="ph"><h2>Priority signals</h2><span>High and brief-selected Watch · sorted by severity</span></div>{signal_table(rows)}</section>
      </div>
      <div>
        <section class="pnl"><div class="ph"><h2>Risk heat map</h2><span>Signals by area × severity</span></div><div class="pb" style="padding:10px 12px">{heatmap()}</div></section>
        <section class="pnl"><div class="ph"><h2>Upcoming events</h2><span>Red = core market</span></div><div class="pb">{events_list(6)}</div></section>
        <section class="pnl"><div class="ph"><h2>Markets</h2><span>RAG</span></div>{market_table()}</section>
      </div>
    </div>
  </div>
</main></div>"""
    return doc("Crisis Pulse · Executive overview", body)


CONSOLE_CSS = r"""
.strip{display:grid;grid-template-columns:260px repeat(4,1fr);background:#fff;border:1px solid var(--line);border-radius:4px;margin-top:20px}
.strip > div{padding:16px 18px;border-left:1px solid var(--line)}
.strip > div:first-child{border-left:0;background:var(--red);color:#fff;border-radius:4px 0 0 4px}
.strip .k{font-size:10.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;opacity:.8}
.strip .v{font-size:26px;font-weight:800;margin-top:4px;letter-spacing:.01em}
.strip .r{font-size:11.5px;opacity:.85;margin-top:2px}
.strip .n{font-size:28px;font-weight:700;margin-top:4px}
.strip .bar2{height:4px;background:var(--line-2);margin-top:10px}
.strip .bar2 span{display:block;height:4px}
.grid2{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:16px}
.hb{display:grid;grid-template-columns:120px 1fr 32px;gap:10px;align-items:center;padding:7px 0;font-size:12.5px}
.hb .tr{display:flex;height:16px;background:var(--bg)}
.hb .tr span{display:block;height:16px}
.leg{display:flex;gap:14px;font-size:11.5px;color:var(--ink-3);padding-top:8px}
.leg i{display:inline-block;width:10px;height:10px;margin-right:5px;vertical-align:-1px}
.tl{display:grid;grid-template-columns:repeat(7,1fr);border-top:1px solid var(--line)}
.tl > div{padding:12px 12px;border-left:1px solid var(--line-2);font-size:12px;line-height:1.4}
.tl > div:first-child{border-left:0}
.tl b{display:block;font-size:13px}
.tl .hot b{color:var(--red)}
.tl small{display:block;color:var(--ink-3);margin-top:4px}
"""


def console():
    col = {"Critical": "var(--crit)", "High": "var(--high)", "Watch": "var(--watch)", "Low": "#B5B5B5"}
    tiles = "".join(f'<div><div class="k" style="color:var(--ink-3);opacity:1">{s}</div><div class="n num">{CNT[s]}</div>'
                    f'<div class="bar2"><span style="width:{CNT[s]/len(ST)*100:.0f}%;background:{col[s]}"></span></div></div>' for s in SEVS)
    strip = (f'<div class="strip"><div><div class="k">Threat level</div><div class="v">{LEVEL.upper()}</div><div class="r">3 High · 0 Critical · rule: 3+ High</div></div>{tiles}</div>')
    hb = ""
    mx = max(ACNT.values())
    for k, l in AREAS:
        c = Counter(s["sev"] for s in ST if k in s["areas"])
        segs = "".join(f'<span style="width:{c[s]/mx*100:.1f}%;background:{col[s]}"></span>' for s in SEVS if c[s])
        hb += f'<div class="hb"><span>{l}</span><div class="tr">{segs}</div><b class="num">{ACNT[k]}</b></div>'
    leg = "".join(f'<span><i style="background:{col[s]}"></i>{s}</span>' for s in SEVS)
    tl = "".join(f'<div class="{"hot" if e["date"] in HOT_EVENTS else ""}"><b class="num">{esc(ev_label(e))}</b>{esc(clip(e["desc"].split(":")[0].split(",")[0], 54))}'
                 f'<small>{esc(e.get("country") or "")}</small></div>' for e in upcoming(7))
    high = sorted_stories([s for s in ST if s["sev"] == "High"])
    body = f"""{appbar(dark=True)}
<div class="frame">{nav("exec")}
<main class="main">
  <div class="sub"><span>Home</span>›<b>Risk console</b><span class="sp"></span><a class="btn" href="#">{ic("share")}Share</a><a class="btn ol" href="#">{ic("dl")}Export Monday brief (PDF)</a></div>
  <div class="wrap">
    <div class="ttl"><div><h1>Risk console</h1><p>Edition 13 October 2026 · window 6–13 Oct · summary approved by Crisis Manager at 13:30 CEST</p></div></div>
    {strip}
    <div class="grid2">
      <section class="pnl"><div class="ph"><h2>Risk heat map</h2><span>Area × severity · counts</span></div><div class="pb">{heatmap()}</div></section>
      <section class="pnl"><div class="ph"><h2>Signals by area</h2><span>Stacked by severity</span></div><div class="pb">{hb}<div class="leg">{leg}</div></div></section>
    </div>
    <section class="pnl" style="margin-top:16px"><div class="ph"><h2>Next 60 days</h2><span>Dated checkpoints · red = core market</span></div><div class="tl">{tl}</div></section>
    <div class="grid2">
      <section class="pnl"><div class="ph"><h2>High signals</h2><span>{len(high)} this edition</span></div>{signal_table(high).replace("<th>Area</th><th>Market</th>","<th>Area</th><th>Market</th>")}</section>
      <section class="pnl"><div class="ph"><h2>Market register</h2><span>12 markets · RAG</span></div>{market_table()}</section>
    </div>
  </div>
</main></div>"""
    return doc("Crisis Pulse · Risk console", body, CONSOLE_CSS)


# ------------------------------------------------------------------ PDF

BRIEF_CSS = r"""
body{background:#D9D9D9}
.pages{display:flex;gap:40px;justify-content:center;padding:56px 40px;flex-wrap:wrap}
.pg{width:794px;height:1123px;background:#fff;box-shadow:0 20px 50px -20px rgba(0,0,0,.35);position:relative;display:flex;flex-direction:column;padding:0 64px 40px}
.rh{display:flex;justify-content:space-between;align-items:center;height:60px;border-bottom:2px solid var(--red);font-size:10.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--ink-3)}
.rh .lg{display:flex;align-items:center;gap:8px;color:var(--ink);letter-spacing:0;text-transform:none;font-size:13px}
.rh .lg .m{width:22px;height:22px;border-radius:4px;background:var(--red);color:#fff;display:grid;place-items:center}
.rh .lg .m svg{width:13px;height:8px}
.pf{margin-top:auto;display:flex;justify-content:space-between;border-top:1px solid var(--line);padding-top:10px;font-size:10px;color:var(--ink-3)}
.band{margin:0 -64px;background:var(--red);color:#fff;padding:30px 64px 26px}
.band .k{font-size:11px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;opacity:.85}
.band h1{font-family:var(--serif);font-size:44px;font-weight:700;letter-spacing:-.01em;margin-top:6px;line-height:1.05}
.band .meta{display:flex;gap:28px;margin-top:16px;font-size:12px;opacity:.95}
.band .meta b{display:block;font-size:10px;letter-spacing:.08em;text-transform:uppercase;opacity:.75;font-weight:700}
.sec{font-size:10.5px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--red);margin-top:22px;padding-bottom:6px;border-bottom:1px solid var(--line)}
.tl2{display:grid;grid-template-columns:200px 1fr;gap:20px;margin-top:18px}
.lv2{border:1px solid var(--line);border-left:4px solid var(--red);padding:12px 14px}
.lv2 .k{font-size:9.5px;font-weight:700;letter-spacing:.1em;color:var(--ink-3)}
.lv2 .v{font-size:22px;font-weight:800;color:var(--red);margin-top:2px}
.lv2 .seg{margin-top:8px}.lv2 .seg span{width:36px;height:6px}
.lv2 small{display:block;font-size:10px;color:var(--ink-3);margin-top:6px}
.kt{width:100%;border-collapse:collapse;font-size:11.5px}
.kt th{font-size:9.5px;text-transform:uppercase;letter-spacing:.06em;color:var(--ink-3);font-weight:700;text-align:left;padding:5px 8px;border-bottom:1px solid var(--line);background:var(--head)}
.kt td{padding:6px 8px;border-bottom:1px solid var(--line-2);vertical-align:top}
.kt .sv{min-width:52px;font-size:9px;padding:2px 4px}
.msg{list-style:none;margin-top:10px}
.msg li{display:grid;grid-template-columns:18px 1fr;gap:6px;font-family:var(--serif);font-size:13.5px;line-height:1.5;padding:5px 0}
.msg li span:first-child{font-family:var(--sans);font-weight:700;color:var(--red);font-size:12px;padding-top:2px}
.sig{display:grid;grid-template-columns:150px 1fr;gap:22px;padding:18px 0;border-bottom:1px solid var(--line)}
.sig .mc{font-size:10.5px;color:var(--ink-2)}
.sig .mc div{padding:5px 0;border-bottom:1px solid var(--line-2)}
.sig .mc b{display:block;font-size:9px;letter-spacing:.08em;text-transform:uppercase;color:var(--ink-3)}
.sig h3{font-family:var(--serif);font-size:19px;line-height:1.25;font-weight:700}
.sig p{font-family:var(--serif);font-size:12.5px;line-height:1.55;color:var(--ink-2);margin-top:8px}
.why{background:#F7F7F7;border-left:3px solid var(--red);padding:9px 12px;margin-top:10px;font-size:11.5px;line-height:1.5}
.why b{display:block;font-size:9px;letter-spacing:.1em;text-transform:uppercase;color:var(--red);margin-bottom:2px}
.src{font-size:9.5px;color:var(--ink-3);margin-top:8px;word-break:break-all}
.evg{font-size:9.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--ink-2);background:var(--head);padding:5px 8px;border-bottom:1px solid var(--line)}
"""


def brief():
    picks = sorted([s for s in ST if s.get("monday")], key=lambda s: (s.get("relevance") != "direct", RANKS[s["sev"]]))
    lv = ["Low", "Guarded", "Elevated", "Severe"]
    seg = "".join(f'<span class="{"on" if l == LEVEL else "f" if lv.index(l) < lv.index(LEVEL) else ""}"></span>' for l in lv)
    rh = lambda r: (f'<div class="rh"><span class="lg"><span class="m">{PULSE}</span>Crisis Pulse</span><span>{r}</span></div>')
    pf = lambda n: f'<div class="pf"><span>Crisis Pulse · Monday Crisis Brief · 13 October 2026 · Internal</span><span>Page {n} of 6</span></div>'
    contents = "".join(f'<tr><td class="num" style="color:var(--ink-3)">{i+1}</td><td><span class="sv sv-{s["sev"]}">{s["sev"]}</span></td>'
                       f'<td>{esc(clip(s["headline"], 92))}</td><td style="color:var(--ink-3)">{esc(area_of(s))}</td><td class="num" style="color:var(--ink-3)">{2 + i//2}</td></tr>'
                       for i, s in enumerate(picks))
    km = [
        "No Santander-specific incident reached High this week. The item to manage is the ERE at Santander’s Spanish technology units, now moved to 1 December, after the election and the general strike.",
        "Santander UK remains in the frame for possible bank-tax changes at the 28 October Budget; Spanish banks’ sovereign-debt exposure is back in focus after the 7 October sell-off.",
        "Externally: a Houthi strike on Riyadh airport took Brent to $106.65; US and EU Russia sanctions are diverging; AI-driven attacks on Korean banks set the cyber pattern.",
    ]
    kmh = "".join(f"<li><span>{i+1}</span><span>{esc(t)}</span></li>" for i, t in enumerate(km))
    amber = [SHORT.get(m, m) for m, r, n in market_rows() if r == "amber"]
    kt = "".join(f'<tr><td>{s}</td><td class="num" style="text-align:right;font-weight:700">{CNT[s]}</td></tr>' for s in SEVS)
    p1 = f"""<section class="pg">{rh("Monday Crisis Brief")}
  <div class="band"><div class="k">Banco Santander · Crisis Management</div><h1>Monday Crisis Brief</h1>
  <div class="meta"><div><b>Edition</b>13 October 2026</div><div><b>News window</b>6–13 Oct 2026</div><div><b>Prepared by</b>Crisis Manager</div><div><b>Signals</b>{len(picks)} selected of {len(ST)}</div></div></div>
  <div class="tl2"><div><div class="lv2"><div class="k">THREAT LEVEL</div><div class="v">{LEVEL.upper()}</div><div class="seg">{seg}</div><small>Any Critical = Severe · 3+ High = Elevated</small></div>
    <table class="kt" style="margin-top:12px"><thead><tr><th>Severity</th><th style="text-align:right">Count</th></tr></thead><tbody>{kt}</tbody></table>
    <div class="lv2" style="margin-top:12px;border-left-color:var(--amber)"><div class="k">MARKETS AT AMBER</div><div style="font-weight:700;margin-top:4px">{", ".join(amber)}</div></div></div>
    <div><div class="sec" style="margin-top:0">Key messages</div><ul class="msg">{kmh}</ul></div></div>
  <div class="sec">In this brief</div>
  <table class="kt" style="margin-top:6px"><thead><tr><th>#</th><th>Severity</th><th>Signal</th><th>Area</th><th>Page</th></tr></thead><tbody>{contents}</tbody></table>
  {pf(1)}</section>"""
    groups = {}
    for e in sorted([e for e in D["EVENTS"] if e.get("status") == "active"], key=lambda e: e.get("date") or "9999"):
        groups.setdefault(e["group"], []).append(e)
    evh = ""
    for g, es in groups.items():
        evh += f'<div class="evg">{esc(g)}</div><table class="kt"><tbody>' + "".join(
            f'<tr><td style="width:90px;font-weight:700" class="num">{esc(ev_label(e) if e.get("date") else "Date TBC")}</td><td>{esc(e["desc"])}</td>'
            f'<td style="width:120px;color:var(--ink-3)">{esc(e.get("country") or "")}</td></tr>' for e in es) + "</tbody></table>"
    p2 = f"""<section class="pg">{rh("Events ahead")}<div class="sec">Events ahead · dated, earliest first</div><div style="margin-top:8px">{evh}</div>{pf(2)}</section>"""

    def sigblock(i, s):
        mk = ", ".join(SHORT.get(g, g) for g in (s.get("geo") or [])) or "Sector-wide"
        return (f'<div class="sig"><div class="mc"><span class="sv sv-{s["sev"]}" style="min-width:70px">{s["sev"]}</span>'
                f'<div style="margin-top:8px"><b>Signal</b>{i} · {esc(s["id"])}</div><div><b>Area</b>{esc(area_of(s))}</div><div><b>Market</b>{esc(mk)}</div>'
                f'<div><b>Lead source</b>{esc(s["source"])}</div><div><b>Published</b>{esc(s.get("date",""))} · {esc(s.get("clock",""))} CEST</div>'
                f'<div><b>Source trust</b>{s.get("trust","")}/5 · +{len(s["sources"])-1} corroborating</div></div>'
                f'<div><h3>{esc(s["headline"])}</h3><p>{esc(clip(s["lede"], 520))}</p>'
                f'<div class="why"><b>Why it matters</b>{esc(s["reason"])}</div><div class="src">{esc(s["url"])}</div></div></div>')
    p3 = f"""<section class="pg">{rh("Signals in detail")}<div class="sec">Signals in detail</div>{sigblock(1, picks[0])}{sigblock(2, picks[1])}{pf(3)}</section>"""
    return doc("Crisis Pulse · Monday Crisis Brief", f'<div class="pages">{p1}{p2}{p3}</div>', BRIEF_CSS)


RANKS = {s: i for i, s in enumerate(SEVS)}

if __name__ == "__main__":
    for name, html in {"bank-desk.html": desk(), "bank-console.html": console(), "bank-brief.html": brief()}.items():
        (HERE / name).write_text(html)
    print("ok")
