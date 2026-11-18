#!/usr/bin/env python3
"""Crisis Pulse in Santander brand style: the vision screens re-skinned.

python3 mockups/santander.py  ->  mockups/santander-*.html
"""
import vision as v

BRAND_CSS = r"""
:root,:root[data-theme="light"]{
  --bg:#F6F6F6; --panel:#FFFFFF; --panel-2:#FAFAFA; --ink:#222222; --ink-2:#5A5A5A; --ink-3:#8F8F8F; --line:#E3E3E3; --line-2:#EEEEEE;
  --red:#EC0000; --red-deep:#CC0000; --red-soft:#FDEBEB;
  --steel:#EC0000; --grad:linear-gradient(100deg,#222 0%,#222 100%);
  --crit:#8F0A1E; --high:#E06A00; --watch:#C99700; --low:#9A9A9A; --green:#1E8A4C; --amber:#E0A100;
  --dot:#E2E2E2; --chip:#F2F2F2; --edge:linear-gradient(90deg,transparent,transparent);
}
body{font-family:"Inter",system-ui,sans-serif}
.serif,.card h3,.tc .latest,.verdict,.sub{font-family:"Source Serif 4",Georgia,serif}
.grain{background-image:none}
.topband{height:4px;background:var(--red)}
.brand{gap:12px;padding:2px 10px 22px}
.brand .mark{width:34px;height:34px;border-radius:9px;background:var(--red);display:grid;place-items:center;color:#fff;flex:none}
.brand .mark svg{width:20px;height:12px;color:#fff}
.brand b{display:block;font-size:15px;font-weight:700;color:var(--ink);line-height:1.15}
.brand small{display:block;font-size:11.5px;color:var(--ink-3);font-weight:500}
.side{background:#fff}
.side a.on{background:var(--red-soft);color:var(--red);box-shadow:inset 3px 0 0 var(--red);font-weight:600}
.side a.on span{background:#fff;color:var(--red)}
.btn.solid{background:var(--red);border-color:var(--red);color:#fff}
.theme-sw{display:none}
.word{font-weight:800;letter-spacing:-.055em}
.word em{-webkit-text-fill-color:var(--red)}
.h1{font-weight:800}
.live i{background:var(--red);box-shadow:0 0 0 4px var(--red-soft)}
.panel{box-shadow:0 1px 2px rgba(0,0,0,.04),0 6px 18px -10px rgba(0,0,0,.12)}
.panel.edge::before{display:none}
.card .why{background:#FAFAFA}
.card .why h4{color:var(--red)}
.filters a.on{background:var(--red);border-color:var(--red);color:#fff}
.vl li.on{background:var(--red-soft);color:var(--red)}
.vl li.on i{border-color:var(--red);background:var(--red)}
.ck li.hot b{color:var(--red)}
.mlist div.sel{border-color:var(--red);box-shadow:inset 3px 0 0 var(--red)}
.steps span.on::before{background:var(--red);box-shadow:0 0 0 3px var(--red-soft)}
.steps span.on{color:var(--red)}
.ok i{background:var(--red-soft);color:var(--red)}
.tip{background:#fff;box-shadow:0 24px 48px -16px rgba(0,0,0,.25)}
.tip h6 em{color:var(--amber)}
/* brief: red cover */
body.brief{background:#E9E9E9}
.cover{background:var(--red)!important;color:#fff!important}
.cover .word{background:none;-webkit-text-fill-color:#fff;color:#fff}
.cover .word em{-webkit-text-fill-color:#fff}
.cover .meta{color:rgba(255,255,255,.85)!important}
.cover .ladder{background:rgba(255,255,255,.1);border-color:rgba(255,255,255,.35)}
.cover .ladder div{color:rgba(255,255,255,.75)}
.cover .ladder div.on{background:#fff;color:var(--red);box-shadow:none}
.cover .kpis div{color:rgba(255,255,255,.9)!important}
.cover .kpis b{color:#fff}
.cover .fine{color:rgba(255,255,255,.8)}
.cover .brand .mark{background:#fff}
.cover .brand .mark svg{color:var(--red)}
.cover .brand b,.cover .brand small{color:#fff}
.inside h2{border-top-color:var(--red)}
"""

MARK = ('<span class="mark"><svg viewBox="0 0 28 16" aria-hidden="true"><path d="M1 8h6l2.5-5 4 10 3-7 2 2H27" fill="none" '
        'stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>')
BRAND = f'{MARK}<span><b>Crisis Pulse</b><small>Santander · Crisis Management</small></span>'


def skin(html, brief=False):
    html = html.replace('data-theme="dark"', 'data-theme="light"')
    html = html.replace(f'{v.PULSE}Crisis Pulse', BRAND)
    html = html.replace("Not affiliated with any bank · design mockup", "Internal · Crisis Management")
    html = html.replace("</style>", BRAND_CSS + "</style>", 1)
    html = html.replace(
        "Source+Serif", "Source+Serif")  # no-op, fonts below
    html = html.replace("family=Inter:wght@400;500;600;700", "family=Inter:wght@400;500;600;700;800&family=Source+Serif+4:opsz,wght@8..60,400;8..60,600", 1)
    html = html.replace("<body>", '<body class="brief">' if brief else '<body><div class="topband"></div>', 1)
    html = html.replace("<title>Crisis Pulse —", "<title>Crisis Pulse · Santander —")
    return html


if __name__ == "__main__":
    out = {
        "santander-executive.html": skin(v.command("light")),
        "santander-third-parties.html": skin(v.third()),
        "santander-geopolitics.html": skin(v.geo()),
        "santander-countries.html": skin(v.countries()),
        "santander-brief.html": skin(v.brief(), brief=True),
    }
    for k, html in out.items():
        (v.HERE / k).write_text(html)
    print("wrote", ", ".join(out))
