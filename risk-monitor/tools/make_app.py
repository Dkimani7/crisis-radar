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
import os, re, sys, os, json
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
rep("Evidence reviewed 10 December 2026.", "Evidence reviewed '+esc(DB.settings.ssm_reviewed||'')+'.")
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
rep("settingsButton.addEventListener('click',settingsPanel);\n", part('ui_extras.js') + "\n" + part('library.js') + "\n" + part('signals.js') + "\n" + part('calendar.js') + "\n")
rep('<script id="embedded-workbook" type="application/json">null</script>', '<script id="rm-db" type="application/json">/*DB*/</script>\n<script>/*DBXLSX*/</script>')
rep('<circle cx="12" cy="12" r="3"/></svg></button>', '<circle cx="12" cy="12" r="3"/></svg><i class="gear-dot" hidden></i></button>')
rep("<script>\nconst researchPack=", "<script>\n" + part('data_layer.js') + "\nconst researchPack=")
swap('researchPack', 'let researchPack=researchFromDB();')
a, b = stmt('researchRows'); lit = h[a:b][h[a:b].index('=')+1:].rstrip(';')
h = h[:a] + 'function buildResearchRows(){return ' + lit + ';}\nlet researchRows=buildResearchRows();' + h[b:]   # rebuilt after an Excel upload
swap('researchRecords', 'let researchRecords=new Map(Object.values(researchRows).flat().map(row=>[row.id,row]));')

# ---------- 4. frozen filter bar: the shared component replaces the simple wrapper ----------
a = h.index('function stickyFilters(label,controls){'); b = h.index('\n}\n', a) + 3; h = h[:a] + h[b:]

# ---------- 5. deadlines without a document link no longer break the Radar calendar ----------
rep("""'</div><div class="schedule-source">'+documentLink(event.document)+'</div></li>'""", """'</div><div class="schedule-source">'+(event.document?documentLink(event.document):'')+'</div></li>'""")

# ---------- 6. board view, desk assessments and short headlines come from the Signals sheet ----------
swap('crisisAssessments', "let crisisAssessments=Object.fromEntries(DB.signals.filter(s=>s.assessment).map(s=>[s.id,s.assessment]));")
rep("signals=signals.filter(item=>crisisAssessments[item.id]);\n", "")   # every signal stays; the board view filters (library.js)
swap('editionAssessment', "const editionAssessment=DB.executiveBrief;")
a = h.index("crisisEdition.summaries.Executive=editionAssessment+"); b = h.index('\n', a) + 1; h = h[:a] + h[b:]   # in Editions → Summary: Executive
swap('bundledHighlights', "let bundledHighlights=Object.fromEntries(DB.signals.concat(DB.previousSignals).filter(s=>s.shortTitle).map(s=>[s.id,s.shortTitle]));")
h = re.sub(r"\(!importedWorkbook&&bundledHighlights\[(\w+)\.id\]\)", r"\1.shortTitle", h)
h = re.sub(r"\(!importedWorkbook&&crisisAssessments\[(\w+)\.id\]\)", r"\1.assessment", h)

rep("['All signals',...executiveRiskTypes,santanderTopic,'Countries','Peers','Bank incidents','Edition history']", "['All signals','Board material',...executiveRiskTypes,santanderTopic,'Countries','Peers','Bank incidents','Edition history']")
rep("signals.length+' signals · '+crisisEdition.events.length+' tracked events'", "signals.length+' on the dashboard · '+briefItems().length+' in the report'")

rep("subnav+categoryNav+(selected==='Peers'?", "subnav+categoryNav+(selected==='Third party'?'<div class=\"crisis-secondary section\"><a class=\"link\" href=\"#crisis/providers\">Third-party register · 104 providers →</a></div>':'')+(selected==='Peers'?")

rep("geopoliticsBriefs.filter(x=>x[1]==='Middle East conflict')", "geopoliticsBriefs", 2)   # every Geopolitics briefing in the workbook is shown (page and PDF export)

# the report is the published PDF selection (Signals → PDF Report, in PDF Order); the header shows the publication stamp
rep("const briefItems=()=>[...saved].map(id=>signals.find(x=>x.id===id)).filter(Boolean);", "const briefItems=()=>pdfItems();")
rep("' · '+esc(crisisEdition.approval.status)+' edition'", "' · '+esc(editionState())")
rep("Report cart ('+saved.size+')", "PDF report ('+briefItems().length+')")

# the front page lead card is built from the stories picked in the workspace (Signals → Front Page); the data comes from risk-monitor-data.js
rep("<h1>'+esc(DB.settings.front_headline||'')+'</h1>'+frontParagraphs(DB.settings.front_text)+'", "<h1>'+esc(frontHeadline())+'</h1>'+frontLeadHTML()+'")

# ---------- 7. Incidents: classification, impact and risk tags come from the Signals sheet; bank incidents join the feed ----------
rep(" if(!importedWorkbook)return bundledIncidentDetails[item.id];\n", "")
a, b = stmt('bundledIncidentDetails'); h = h[:a] + h[b:]
a = h.index(" const bundled={R54:"); b = h.index('\n', a) + 1; h = h[:a] + h[b:]
rep(" if(!importedWorkbook&&bundled[item.id])bundled[item.id].forEach(label=>labels.add(label));", " if(item.incidentTags?.length)item.incidentTags.forEach(label=>labels.add(label));")
a = h.index(" const impacts={R54:"); b = h.index('\n', a) + 1; h = h[:a] + h[b:]
rep("(!importedWorkbook&&impacts[item.id])||classification[3]", "classification[3]")
rep("""<div class="incident-byline">'+status(item.level)+' '""", """<div class="incident-byline">'+(item.level?status(item.level):'<span class="status">Bank incident</span>')+' '""")
rep("(full?'':incidentLink({...item,title:'Open report'}))", """(full?'':String(item.id).startsWith('BV')?'<button data-open="'+esc(item.id)+'">Open report</button>':incidentLink({...item,title:'Open report'}))""")

# ---------- 8. security: the page never builds or downloads files, loads nothing from the internet, and says so ----------
a = h.index('function exportPDF('); b = h.index('\n}\n', a) + 3; h = h[:a] + h[b:]            # replaced by a print view (library.js)
a = h.index('function downloadCalendar('); b = h.index('\n}\n', a) + 3; h = h[:a] + h[b:]    # replaced by the supplied .ics file + copy (library.js)
rep(">Download .ics</button>", ">Calendar (.ics)</button>")
a, b = stmt('leadershipPhotos'); h = h[:a] + 'const leadershipPhotos=' + open(os.path.join(os.path.dirname(__file__), 'photos.json'), encoding='utf-8').read().strip() + ';' + h[b:]   # portraits embedded in the page (no outside loads); others show initials
# lighter world map: one decimal place, no points closer than 0.6 degrees, no islands smaller than about 1 degree (the shapes look the same at page size)
def _thin(path):
    out = []
    for ring in re.findall(r'M[^M]*', path):
        pts = [(float(x), float(y)) for x, y in re.findall(r'(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)', ring)]
        keep = []
        for i, (x, y) in enumerate(pts):
            if not keep or i == len(pts) - 1 or abs(x - keep[-1][0]) + abs(y - keep[-1][1]) >= 0.6: keep.append((x, y))
        xs, ys = [p[0] for p in pts], [p[1] for p in pts]
        if len(keep) >= 3 and (max(xs) - min(xs)) + (max(ys) - min(ys)) >= 1.0:
            out.append('M' + 'L'.join('%s,%s' % (('%.1f' % x).rstrip('0').rstrip('.'), ('%.1f' % y).rstrip('0').rstrip('.')) for x, y in keep) + ('Z' if ring.rstrip().endswith('Z') else ''))
    return ''.join(out)
a, b = stmt('worldCountries'); txt = h[a:b]
countries = json.loads(txt[txt.index('=') + 1:].rstrip(';'))
h = h[:a] + 'const worldCountries=' + json.dumps({k: _thin(v) for k, v in countries.items()}, ensure_ascii=False, separators=(',', ':')) + ';' + h[b:]

# ---------- 6b. Calendar (16 Dec 2026): a calendar icon in the header, and a colour hook on calendar entries ----------
CAL_SVG = ('<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" '
           'stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="17" rx="1.5"/><path d="M3.5 9.5h17M8 2.5v4M16 2.5v4"/></svg>')
rep('<nav aria-label="Main navigation" id="nav"></nav>', '<nav aria-label="Main navigation" id="nav"></nav><a id="open-calendar" class="settings-gear cal-icon" href="#calendar" aria-label="Calendar" title="Calendar: every date across the sections">' + CAL_SVG + '</a>')
rep('\'<span class="crisis-day-event\'+(calendarPast(event)?\' past\':\'\')+\'"', '\'<span class="crisis-day-event\'+(calendarPast(event)?\' past\':\'\')+calSecClass(event)+\'"')
rep("""'<span class="week-event">'""", """'<span class="week-event'+calSecClass(event)+'">'""")
rep('\'<li><button class="crisis-event-row\'+(event===next?\' next-event\':\'\')+\'"', '\'<li><button class="crisis-event-row\'+(event===next?\' next-event\':\'\')+calSecClass(event)+\'"')
rep("""return '<li><article><h4>'""", """return '<li><article class="'+calSecClass(event).trim()+'"><h4>'""")
rep("""return '<article><button class="link" data-open="'""", """return '<article class="'+calSecClass(event).trim()+'"><button class="link" data-open="'""")

# ---------- 7. styles ----------
rep("</style>", part('app.css') + "\n" + part('library.css') + "\n" + part('signals.css') + "\n" + part('calendar.css') + "\n</style>")
open(out, 'w', encoding='utf-8').write(h)
print('wrote', out, len(h), 'bytes')
