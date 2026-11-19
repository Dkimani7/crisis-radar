#!/usr/bin/env python3
"""Turn the original index2.html into src/app.html: same design and UX, with
- every data constant read from one embedded data block (filled from the Excel workbook),
- navigation that works inside sandboxed previews,
- calculated market status, one counting rule, robust dates,
- a jsPDF export with real characters, live links and a print date,
- a settings (gear) icon that opens a right-hand panel to upload / download the workbook.
Each change is an exact, asserted replacement so nothing changes silently.
Usage: python3 tools/make_app.py src/index2.original.html src/app.html"""
import re, sys

src, out = sys.argv[1], sys.argv[2]
h = open(src, encoding='utf-8').read()

def rep(old, new, count=1):
    global h
    n = h.count(old)
    assert n == count, f'expected {count} x {old[:80]!r}, found {n}'
    h = h.replace(old, new)

def stmt_span(name, start_pat=None):
    """Find `const NAME=` at line start and return (start, end) of the whole statement."""
    m = re.search(start_pat or (r'^const ' + re.escape(name) + r'\s*=' ), h, re.M)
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
        elif c == '\n' and depth == 0 and h[m.end():i].strip(): return m.start(), i
        i += 1
    raise AssertionError(name)

def replace_stmt(name, new, start_pat=None):
    global h
    a, b = stmt_span(name, start_pat)
    h = h[:a] + new + h[b:]

# ---------- 1. data constants -> embedded data ----------
replace_stmt('edition', "let edition=DB.settings.news_edition;")
replace_stmt('crisisEdition', "let crisisEdition=DB.crisisEdition;")
replace_stmt('signals', "let signals=DB.signals;")
replace_stmt('previousSignals', "let previousSignals=DB.previousSignals;")
replace_stmt('news', "let news=newsList();")
replace_stmt('radar', "let radar=DB.radar;", r'^const radar=')
replace_stmt('radarEdition', "let radarEdition=DB.settings.radar_edition;")
replace_stmt('events', "let events=frontEvents();", r'^const events=')
replace_stmt('crisisAudiences', "let crisisAudiences=DB.crisisAudiences;")
replace_stmt('euroAreaPlaces', "let euroAreaPlaces=new Set(DB.euroAreaPlaces);")
replace_stmt('radarClassification', "let radarClassification=DB.radarClassification;")
replace_stmt('radarEvents', "let radarEvents=DB.radarEvents;")
replace_stmt('executiveBrief', "let executiveBrief=DB.executiveBrief;")
replace_stmt('peerNames', "let peerNames=DB.peerNames;")
replace_stmt('peerSignals', "let peerSignals=DB.peerSignals;")
replace_stmt('executiveTopics', "let executiveTopics=DB.executiveTopics;")
replace_stmt('intelligence', "let intelligence=DB.intelligence;")
replace_stmt('geopoliticsBriefs', "let geopoliticsBriefs=DB.geopoliticsBriefs;")
replace_stmt('geopoliticsContext', "let geopoliticsContext=DB.geopoliticsContext;")
replace_stmt('archiveBriefs', "let archiveBriefs=DB.archiveBriefs;")
replace_stmt('scheduleLabels', "let scheduleLabels=DB.scheduleLabels;")
replace_stmt('additionalScheduleTopics', "let additionalScheduleTopics=DB.additionalScheduleTopics;")
# the geopolitics merge loop is now done once, in the data (the workbook holds the merged briefs)
a = h.index('for(const entry of geopoliticsBriefs){'); b = h.index('\n}\n', a) + 3
h = h[:a] + h[b:]

# derived values become recomputable so a new workbook can be applied without reloading the page
rep("""const crisisLists={'Events calendar':crisisEdition.events,'Bank incidents':crisisEdition.victims};
const crisisGeos=[...new Set([...signals.flatMap(x=>x.geos),...crisisEdition.markets.map(m=>m.label)])].sort();
const crisisHigh=signals.filter(x=>x.level==='High').length;
const crisisThreat=signals.some(x=>x.level==='Critical')?'Severe':crisisHigh>=3?'Elevated':crisisHigh?'Guarded':'Low';
const catalog={crisis:signals,news,radar};""",
"""let crisisLists,crisisGeos,crisisHigh,crisisThreat,catalog;
function derive(){
 crisisLists={'Events calendar':crisisEdition.events,'Bank incidents':crisisEdition.victims};
 crisisGeos=[...new Set([...signals.flatMap(x=>x.geos),...crisisEdition.markets.map(m=>m.label)])].sort();
 crisisHigh=signals.filter(x=>x.level==='High').length;
 crisisThreat=signals.some(x=>x.level==='Critical')?'Severe':crisisHigh>=3?'Elevated':crisisHigh?'Guarded':'Low';
 catalog={crisis:signals,news,radar};
 // Market status is calculated unless the workbook overrides it: red if any Critical, amber if any High, green otherwise.
 crisisEdition.markets.forEach(m=>{const rows=signals.filter(x=>marketOf(x).includes(m.label));m._rag=m.status||(rows.some(x=>x.level==='Critical')?'red':rows.some(x=>x.level==='High')?'amber':'green');});
}
derive();""")

# brief keys depend on the edition date
rep("const briefKey='risk-monitor.crisis.brief.'+crisisEdition.date;", "let briefKey='risk-monitor.crisis.brief.'+crisisEdition.date;")
rep("const reportKey=briefKey+'.report';", "let reportKey=briefKey+'.report';")

# ---------- 2. one counting rule + calculated status in the market register ----------
rep("""  const items=signals.filter(x=>x.geos.includes(m.label)&&x.areas.includes('Countries'));
  return '<tr><td><button data-region="'+esc(m.label)+'">'+esc(m.label)+'</button></td><td class="'+esc(m.status||'')+'"><span class="dot"></span>'+esc(m.status||'Unrated')+'</td>""",
"""  const items=signals.filter(x=>x.geos.includes(m.label)).sort((a,b)=>sevRank(a.level)-sevRank(b.level));
  return '<tr><td><button data-region="'+esc(m.label)+'">'+esc(m.label)+'</button></td><td class="'+esc(m._rag||'')+'"><span class="dot"></span>'+esc(m._rag?m._rag[0].toUpperCase()+m._rag.slice(1):'Unrated')+'</td>""")

# ---------- 3. text that was typed into the code now comes from the data ----------
rep("""'<div class="edition"><span>Executive briefing</span><span>'+crisisEdition.label+' · Draft edition</span></div><div class="split"><article class="panel feature dark"><div class="eyebrow">Next dated crisis checkpoint</div><div class="date">19 Nov</div><h2>Berlin meeting on Ukraine</h2><p>US, Ukrainian and European representatives were expected to meet, according to the supplied edition.</p>""",
"""'<div class="edition"><span>Executive briefing</span><span>'+crisisEdition.label+' · '+editionState()+'</span></div><div class="split"><article class="panel feature dark"><div class="eyebrow">Next dated crisis checkpoint</div><div class="date">'+esc(DB.settings.front_checkpoint_label||'')+'</div><h2>'+esc(DB.settings.front_checkpoint_title||'')+'</h2><p>'+esc(DB.settings.front_checkpoint_text||'')+'</p>""")
rep("""<h1>Gulf escalation and a major peer leak lead the brief.</h1><p>The 19 November draft tracks two High signals. Spain’s election and Santander’s capital position are the group items to monitor.</p>""",
"""<h1>'+esc(DB.settings.front_headline||'')+'</h1><p>'+esc(DB.settings.front_text||'')+'</p>""")
rep("""['news','Latest supervisory update','ECB Financial Stability Review'],['radar','Next consultation close','25 Nov · Investment firm reclassification']]""",
"""['news','Latest supervisory update',esc(DB.settings.news_desk_title||'')],['radar','Next consultation close',nextRadarClose()]]""")
rep("""(crisisTopic()==='Geopolitics'?'19 November 2026':crisisEdition.label+' · '+crisisEdition.window):edition)+(key==='crisis'?(crisisTopic()==='Geopolitics'?' · Source snapshot':' · Draft edition')""",
"""(crisisTopic()==='Geopolitics'?DB.settings.geopolitics_as_of:crisisEdition.label+' · '+crisisEdition.window):edition)+(key==='crisis'?(crisisTopic()==='Geopolitics'?' · Source snapshot':' · '+editionState())""")
rep("""'<div class="panel"><div class="eyebrow">Lead update · Europe</div><h2>ECB Financial Stability Review</h2><p>ECB · 18 Nov 2026</p><button class="link" data-open="supervisory-R73">Read briefing ↗</button></div>'""",
"""'<div class="panel"><div class="eyebrow">'+esc(DB.settings.news_lead_eyebrow||'')+'</div><h2>'+esc(DB.settings.news_lead_title||'')+'</h2><p>'+esc(DB.settings.news_lead_meta||'')+'</p><button class="link" data-open="'+esc(DB.settings.news_lead_id||'')+'">Read briefing ↗</button></div>'""")
rep("""(global?'Source check · 19 November 2026. The linked news breakdown is from the 19 November Crisis Pulse edition.':""",
"""(global?'Source check · '+esc(DB.settings.geopolitics_as_of)+'. The linked news breakdown is from the '+esc(crisisEdition.label.replace(/ \\d{4}$/,''))+' Crisis Pulse edition.':""")
rep("source:'Source check',date:'19 November 2026',", "source:'Source check',date:DB.settings.geopolitics_as_of,")
# the Brazil result link now lives in the E01 row of the Events sheet
rep("""   sources:item.id==='E01'?[...item.sources,['Brazil TSE · Official result','https://www.tse.jus.br/comunicacao/noticias/2026/Outubro/presidente-do-tse-anuncia-reeleicao-de-lula-e-faz-balanco-do-2o-turno-das-eleicoes-2026']]:item.sources};""",
"""   sources:item.sources};""")
rep("""x.sources.map(documentLink).join('')+(x.id==='E01'?documentLink(['Brazil TSE · Official result','https://www.tse.jus.br/comunicacao/noticias/2026/Outubro/presidente-do-tse-anuncia-reeleicao-de-lula-e-faz-balanco-do-2o-turno-das-eleicoes-2026']):'')""",
"""x.sources.map(documentLink).join('')""")
rep("""<p>'+crisisEdition.editions.length+' edition in the supplied archive.</p>""",
"""<p>'+crisisEdition.editions.length+' edition'+(crisisEdition.editions.length===1?'':'s')+' in the supplied archive.</p>""")
# dates: any month, year from the edition
a, b = stmt_span('monthNumbers')
h = h[:a] + "const monthNumbers={Jan:'01',Feb:'02',Mar:'03',Apr:'04',May:'05',Jun:'06',Jul:'07',Aug:'08',Sep:'09',Oct:'10',Nov:'11',Dec:'12'};" + h[b:]
rep("""function briefingDate(label){
 const match=/^(\\d{1,2}) (Jun|Oct|Nov)\\b/.exec(label);
 return match?'2026-'+monthNumbers[match[2]]+'-'+match[1].padStart(2,'0'):'';
}""", """function briefingDate(label){
 const match=/^(\\d{1,2}) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\\b/.exec(label);
 if(!match)return '';
 let year=Number(crisisEdition.date.slice(0,4));const md=monthNumbers[match[2]]+'-'+match[1].padStart(2,'0');
 if(year+'-'+md>crisisEdition.date&&Number(monthNumbers[match[2]])-Number(crisisEdition.date.slice(5,7))>6)year--; // e.g. "28 Dec" seen in a January edition
 return year+'-'+md;
}""")

# ---------- 4. navigation that works inside sandboxed previews ----------
rep("location.hash=el.hash;", "go(el.getAttribute('href'));")
rep("location.hash=crisisCalendarRoute(e.target.value);", "go(crisisCalendarRoute(e.target.value));")
rep("window.addEventListener('hashchange',()=>{crisisCalendarGroup='';if(dialog.open&&dialog.classList.contains('exposure-drawer'))dialog.close();render();window.scrollTo(0,0);});",
"""/* Views switch in script; the address bar is updated only where the browser allows it.
   (Sandboxed previews block link navigation, which used to leave a blank page.) */
function go(hash){
 ROUTE=hash&&hash!=='#'?hash:'#home';
 try{if(LOCHASH!==ROUTE)history.replaceState(null,'',ROUTE);}catch{}
 crisisCalendarGroup='';if(dialog.open&&dialog.classList.contains('exposure-drawer'))dialog.close();render();try{window.scrollTo(0,0);}catch{}
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]');
 if(!a||a.getAttribute('href')==='#'||a.hasAttribute('data-open'))return;
 e.preventDefault();go(a.getAttribute('href'));
},true);
window.addEventListener('hashchange',()=>{if(LOCHASH!==ROUTE)go(LOCHASH);});""")
h = h.replace('location.hash', 'route()').replace('LOCHASH', 'location.hash')
assert h.count('route()') >= 7

# ---------- 5. PDF export: jsPDF, real characters, live links, print date ----------
a = h.index('function exportPDF(key,items=hits(key)){'); b = h.index('\nfunction setRadarScope')
h = h[:a] + open(__file__.replace('make_app.py', 'export_pdf.js'), encoding='utf-8').read().strip() + h[b:]

# ---------- 6. report builder: draft warning + print date ----------
rep("""'<div class="meta">'+esc(crisisEdition.label)+' · '+esc(crisisEdition.window)+' · '+items.length+' selected '+(items.length===1?'signal':'signals')+'</div></header>'""",
"""'<div class="meta">'+esc(crisisEdition.label)+' · '+esc(crisisEdition.window)+' · '+items.length+' selected '+(items.length===1?'signal':'signals')+' · <span data-printed>'+esc(printedLabel())+'</span></div></header>'""")
rep("""<button class="action" data-print-report'+(items.length?'':' disabled')+'>Print / Save PDF</button></div></div>'+""",
"""<button class="action" data-print-report'+(items.length?'':' disabled')+'>Print / Save PDF</button></div></div>'+
  (crisisEdition.approval.status!=='approved'?'<p class="meta amber report-draft-note">This edition is a '+esc(crisisEdition.approval.status||'draft')+' (pending approval). The printout says so on its cover.</p>':'')+""")

# ---------- 7. shell: settings icon, data block, footer from data ----------
rep("""<nav aria-label="Main navigation" id="nav"></nav></header>""",
"""<div class="hdr-r"><nav aria-label="Main navigation" id="nav"></nav><button class="gear" data-settings aria-label="Data settings: upload or download the Excel workbook" title="Data settings"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg><i class="gear-dot" hidden></i></button></div></header>""")
rep("""<footer>Risk Monitor · Prototype · Crisis Pulse draft · Selected supervisory entries are illustrative</footer>""", """<footer id="footer"></footer>""")
rep("""<dialog id="detail"></dialog>""", """<dialog id="detail"></dialog><input type="file" id="xlsx-file" accept=".xlsx,.xlsm,.xls" hidden>
<script id="rm-db" type="application/json">/*DB*/</script>
<script>/*DBXLSX*/</script>""")
rep("dialog.classList.remove('exposure-drawer','report-cart');", "dialog.classList.remove('exposure-drawer','report-cart','settings-drawer');")
rep(" document.getElementById('main').innerHTML=key==='home'?home():workspace(key);",
    " document.getElementById('main').innerHTML=key==='home'?home():workspace(key);\n document.getElementById('footer').textContent=DB.settings.footer||'';\n paintGear();")

# CSS (appended to the existing stylesheet; nothing existing is changed)
css = open(__file__.replace('make_app.py', 'app.css'), encoding='utf-8').read().strip()
rep("</style>", css + "\n</style>")

# data layer + panel go first in the main script, before any constant reads DB
pre = open(__file__.replace('make_app.py', 'data_layer.js'), encoding='utf-8').read().strip()
rep("<script>\nconst labels=", "<script>\n" + pre + "\nconst labels=")

open(out, 'w', encoding='utf-8').write(h)
print('wrote', out, len(h), 'bytes')
