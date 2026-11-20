#!/usr/bin/env python3
"""Turn the supplied Risk-Monitor.html into src/app.html: same design and journeys, with
- every data constant read from one embedded data block (built from the Excel workbook);
- the six crisis risks stored on each signal (no display-time rules);
- the gear drawer showing the full data panel (upload with row checks, what is loaded, download Excel, save page);
- one frozen filter bar component on every list view;
- calendar colours, times, multi-day spans, side-panel detail and a core-markets switch;
- a map on the Santander Markets view;
- dates and copy that were typed into the code moved into Settings.
Each change is an exact, asserted replacement. Usage: python3 tools/make_app.py src/risk-monitor.original.html src/app.html"""
import re, sys, os
src, out = sys.argv[1], sys.argv[2]
HERE = os.path.dirname(os.path.abspath(__file__))
h = open(src, encoding='utf-8').read()
part = lambda n: open(os.path.join(HERE, n), encoding='utf-8').read().strip()

def rep(old, new, count=1):
    global h
    n = h.count(old)
    assert n == count, f'expected {count} x {old[:90]!r}, found {n}'
    h = h.replace(old, new)

def stmt(name):
    m = re.search(r'^(?:const|let) ' + re.escape(name) + r'\s*=', h, re.M)
    assert m, name
    i = m.end(); depth = 0; q = None
    while i < len(h):
        c = h[i]
        if q:
            if c == '\\': i += 2; continue
            if c == q: q = None
        elif c in '\'"`': q = c
        elif c in '([{': depth += 1
        elif c in ')]}': depth -= 1
        elif c == ';' and depth == 0: return m.start(), i + 1
        i += 1
    raise AssertionError(name)

def swap(name, new):
    global h
    a, b = stmt(name); h = h[:a] + new + h[b:]

# ---------- 1. data comes from the embedded workbook data ----------
for name, new in [
    ('edition', 'let edition=DB.settings.news_edition;'),
    ('crisisEdition', 'let crisisEdition=DB.crisisEdition;'),
    ('signals', 'let signals=DB.signals;'),
    ('previousSignals', 'let previousSignals=DB.previousSignals;'),
    ('news', 'let news=newsList();'),
    ('radar', 'let radar=DB.radar;'),
    ('radarEdition', 'let radarEdition=DB.settings.radar_edition;'),
    ('events', 'let events=frontEvents();'),
    ('crisisAudiences', 'let crisisAudiences=DB.crisisAudiences;'),
    ('srbResources', 'let srbResources=DB.srbResources;'),
    ('resolutionNews', 'let resolutionNews=resolutionList();'),
    ('catalog', 'let catalog={crisis:signals,news:[...news,...resolutionNews],radar};'),
    ('euroAreaPlaces', 'let euroAreaPlaces=new Set(DB.euroAreaPlaces);'),
    ('radarClassification', 'let radarClassification=DB.radarClassification;'),
    ('radarEvents', 'let radarEvents=DB.radarEvents;'),
    ('ssmWorkplan', 'let ssmWorkplan=DB.settings.ssm_workplan_url;'),
    ('ssmTopics', 'let ssmTopics=DB.ssmTopics;'),
    ('executiveBrief', 'let executiveBrief=DB.executiveBrief;'),
    ('peerNames', 'let peerNames=DB.peerNames;'),
    ('peerSignals', 'let peerSignals=DB.peerSignals;'),
    ('intelligence', 'let intelligence=DB.intelligence;'),
    ('geopoliticsBriefs', 'let geopoliticsBriefs=DB.geopoliticsBriefs;'),
    ('geopoliticsContext', 'let geopoliticsContext=DB.geopoliticsContext;'),
    ('archiveBriefs', 'let archiveBriefs=DB.archiveBriefs;'),
    ('scheduleLabels', 'let scheduleLabels=DB.scheduleLabels;'),
    ('additionalScheduleTopics', 'let additionalScheduleTopics=DB.additionalScheduleTopics;'),
]:
    swap(name, new)
a = h.index('for(const entry of geopoliticsBriefs){'); b = h.index('\n}\n', a) + 3; h = h[:a] + h[b:]   # briefs are stored merged

# crisis risks are stored on each signal (Signals → Risk Type); no display-time rules
a = h.index('function riskTypes(item){'); b = h.index('\n}\n', a) + 3
h = h[:a] + "function riskTypes(item){\n return executiveRiskTypes.filter(topic=>item.areas.includes(topic));\n}\n" + h[b:]

# market status: the workbook can override the calculated rating
rep("const rating=items.some(x=>x.level==='Critical')?'red':items.some(x=>x.level==='High'||x.boardMaterial)?'amber':'green';",
    "const rating=m.status||(items.some(x=>x.level==='Critical')?'red':items.some(x=>x.level==='High'||x.boardMaterial)?'amber':'green');")

# ---------- 2. copy that was typed into the code ----------
rep("""'+esc(crisisEdition.label)+' · Draft edition</span></div><div class="split"><article class="panel feature dark"><div class="eyebrow">Next dated crisis checkpoint</div><div class="date">19 Nov</div><h2>Berlin meeting on Ukraine</h2><p>US, Ukrainian and European representatives are due to meet in Berlin. On the agenda: security guarantees, economic recovery and preparations for further talks.</p>""",
    """'+esc(crisisEdition.label)+' · '+editionState()+'</span></div><div class="split"><article class="panel feature dark"><div class="eyebrow">Next dated crisis checkpoint</div><div class="date">'+esc(DB.settings.front_checkpoint_label||'')+'</div><h2>'+esc(DB.settings.front_checkpoint_title||'')+'</h2><p>'+esc(DB.settings.front_checkpoint_text||'')+'</p>""")
a = h.index('<h1>Deutsche Bank data leak and Hormuz shipping disruption</h1>'); b = h.index("</article></div>'+", a)
h = h[:a] + "<h1>'+esc(DB.settings.front_headline||'')+'</h1>'+frontParagraphs(DB.settings.front_text)+'" + h[b:]
rep("['news','Latest supervisory update','ECB Financial Stability Review'],['radar','Next consultation close','25 Nov · Investment firm reclassification']",
    "['news','Latest supervisory update',esc(DB.settings.news_desk_title||'')],['radar','Next consultation close',nextRadarClose()]")
rep("<p>Reviewed 19 November 2026. High flags", "<p>Reviewed '+esc(DB.settings.ssm_reviewed||'')+'. High flags")
rep("(global?'Source check · 19 November 2026':", "(global?'Source check · '+esc(DB.settings.geopolitics_as_of||''):")
rep("source:'Source check',date:'19 November 2026',", "source:'Source check',date:DB.settings.geopolitics_as_of,")
rep("(crisisTopic()==='Geopolitics'&&!importedWorkbook?'19 November 2026':esc(crisisEdition.label)", "(crisisTopic()==='Geopolitics'&&!importedWorkbook?esc(DB.settings.geopolitics_as_of||''):esc(crisisEdition.label)")
rep("""'<div class="panel"><div class="eyebrow">Lead update · Europe</div><h2>ECB Financial Stability Review</h2><p>ECB · 18 Nov 2026</p><button class="link" data-open="supervisory-R73">Read briefing ↗</button></div>'""",
    """'<div class="panel"><div class="eyebrow">'+esc(DB.settings.news_lead_eyebrow||'')+'</div><h2>'+esc(DB.settings.news_lead_title||'')+'</h2><p>'+esc(DB.settings.news_lead_meta||'')+'</p><button class="link" data-open="'+esc(DB.settings.news_lead_id||'')+'">Read briefing ↗</button></div>'""")
rep("(crisisTopic()==='Geopolitics'&&!importedWorkbook?'19 November 2026':crisisEdition.label+' | '+crisisEdition.window)", "(crisisTopic()==='Geopolitics'&&!importedWorkbook?DB.settings.geopolitics_as_of:crisisEdition.label+' | '+crisisEdition.window)")
rep("(crisisTopic()==='Geopolitics'&&!importedWorkbook?'2026-11-19':crisisEdition.date):'2026-11-18')", "crisisEdition.date:radarEdition)")
TSE = "['Brazil TSE · Official result','https://www.tse.jus.br/comunicacao/noticias/2026/Outubro/presidente-do-tse-anuncia-reeleicao-de-lula-e-faz-balanco-do-2o-turno-das-eleicoes-2026']"
rep("sources:item.id==='E01'?[...item.sources," + TSE + "]:item.sources};", "sources:item.sources};")   # E01's link lives in the Events sheet
rep("+(x.id==='E01'?documentLink(" + TSE + "):'')", "")
rep("<footer>Risk Monitor · Prototype · Crisis Pulse draft · Selected supervisory entries are illustrative</footer>", '<footer id="footer"></footer>')

# ---------- 3. their workbook code is replaced by the data layer ----------
a, b = stmt('workbookTemplate'); h = h[:a] + h[b:]
a, b = stmt('editionStore'); h = h[:a] + h[b:]
a = h.index('async function readWorkbook(buffer){'); b = h.index("try{\n const country=localStorage.getItem('risk-monitor.crisis.country');")
h = h[:a] + 'let importedWorkbook=null;   // always null: all data comes from the embedded workbook data (#rm-db)\n' + h[b:]
rep("settingsButton.addEventListener('click',settingsPanel);\nrender();", part('ui_extras.js') + "\n" + part('library.js') + "\nrender();")
rep('<script id="embedded-workbook" type="application/json">null</script>', '<script id="rm-db" type="application/json">/*DB*/</script>\n<script>/*DBXLSX*/</script>')
rep('<circle cx="12" cy="12" r="3"/></svg></button>', '<circle cx="12" cy="12" r="3"/></svg><i class="gear-dot" hidden></i></button>')
rep("<script>\nconst labels=", "<script>\n" + part('data_layer.js') + "\nconst labels=")

# ---------- 4. frozen filter bar: the shared component replaces the simple wrapper ----------
a = h.index('function stickyFilters(label,controls){'); b = h.index('\n}\n', a) + 3; h = h[:a] + h[b:]

# ---------- 5. calendar ----------
rep("""'" aria-pressed="'+(name===crisisCalendarGroup)+'">'+esc(name||'All topics')+' <small>'""",
    """'" aria-pressed="'+(name===crisisCalendarGroup)+'">'+(name?'<i class="cal-dot" style="--c:'+calColor(name)+'"></i>':'')+esc(name||'All topics')+' <small>'""")
rep("""'<li><strong class="schedule-date">'+esc(x.dateLabel||displayDate(x.date))+'</strong>""",
    """'<li style="--c:'+calColor(calendarTopic(x))+'"><strong class="schedule-date">'+esc(x.dateLabel||displayDate(x.date))+(x.time?'<small>'+esc(x.time)+' Madrid</small>':'')+'</strong>""")
i = h.index('data-calendar-priority'); j = h.index('</select></label>', i) + len('</select></label>')
h = h[:j] + """<label class="sfb-check"><input type="checkbox" data-calendar-core'+(calendarCore?' checked':'')+'> Core markets only</label>""" + h[j:]

rep("""'<div class="toolbar"><button data-calendar-mode="agenda" aria-pressed="'+(crisisCalendarMode==='agenda')+'">Agenda</button><button data-calendar-mode="month" aria-pressed="'+(crisisCalendarMode==='month')+'">Month</button>""",
    """'<div class="toolbar cal-modes">'+[['day','Day'],['week','Week'],['month','Month'],['agenda','Schedule']].map(([m,l])=>'<button data-calendar-mode="'+m+'" aria-pressed="'+(crisisCalendarMode===m)+'">'+l+'</button>').join('')+'""")
rep("(crisisCalendarMode==='month'?crisisMonth(visible):", "(crisisCalendarMode==='month'?crisisMonth(visible):crisisCalendarMode==='week'?crisisWeek(visible):crisisCalendarMode==='day'?crisisDay(visible):")

rep("""'</div><div class="schedule-source">'+documentLink(event.document)+'</div>""", """'</div><div class="schedule-source">'+(event.document?documentLink(event.document):'')+'</div>""")   # deadlines without a link no longer break the calendar

# ---------- 6. markets map ----------
rep("""return '<section class="panel exposure-panel">'+heading+\n  (active.length?""", """return '<section class="panel exposure-panel">'+heading+(topic==='Countries'?marketMap(data):'')+\n  (active.length?""")

# ---------- 7. styles ----------
rep("</style>", part('app.css') + "\n" + part('library.css') + "\n</style>")
open(out, 'w', encoding='utf-8').write(h)
print('wrote', out, len(h), 'bytes')
