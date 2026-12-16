/* Risk Monitor · workbook <-> page data. No libraries: reads and writes .xlsx itself.
   One sheet per thing, one row per item, one column per field.
   Conventions: lists in a cell are separated by " | "; links and facts are one per line written "Label | URL";
   dates are YYYY-MM-DD (Excel dates are accepted too); TRUE/FALSE for yes/no. */
(function(root){
'use strict';
const SEP = ' | ';
const SEVERITIES = ['Critical','High','Watch','Low'];
const RISKS = ['Geopolitics','Reputational & conduct','Cyber, Fraud & AI-related risks','Third parties','Operational','Physical & Environmental'];
const LENSES = ['Countries','Peers'];

/* ---------- sheets: [header, key, note] ---------- */
const SIGNALS = [
 ['Signal ID','id','Unique within an edition, e.g. R45. Keep the same ID when a story continues in a later edition.'],
 ['Headline','title','One line.'],
 ['First Publication Date','published','When the lead source first published, UTC, e.g. 2026-11-17T20:54:00Z (or just the date).'],
 ['Summary','text','What happened, with sources in brackets.'],
 ['Why It Matters','reason','Why the desk cares, and why this severity.'],
 ['Source','source','Lead outlet name.'],
 ['Source URL','source_url','Lead article link.'],
 ['Severity','level','Critical, High, Watch or Low.'],
 ['Risk Type','areas','One or more of the six crisis risks: '+RISKS.join(' | ')+'. Add Countries and/or Peers to list the signal under those views too.'],
 ['Signal Theme','theme','Optional short theme, e.g. Sanctions, Ransomware, Outage.'],
 ['Countries','geos','Every place the story concerns, separated by " | ".'],
 ['Santander Countries','santanderCountries','Only the Santander markets among them (see Markets). Drives market status and the map.'],
 ['Santander Impact','relevance','direct, indirect or context.'],
 ['Santander Entity','entity','e.g. Santander UK, Banco Santander Brasil. Optional.'],
 ['Santander Direct','direct','TRUE if Santander is named or directly affected (the "Santander specific" filter).'],
 ['Santander Role / Exposure','role','e.g. subject, counterparty, market exposure. Optional.'],
 ['Peers','peers','Peer banks involved, separated by " | " (names from Settings → peer_names).'],
 ['Peer Group','peerGroup','Optional, e.g. Spanish banks, UK banks.'],
 ['Third Parties','thirdParties','Vendors or providers involved, separated by " | ". Optional.'],
 ['Edition Date','edition_date','The edition this row belongs to (YYYY-MM-DD, must exist in Editions).'],
 ['Date Label','date','Short date shown on cards, e.g. 17 Nov.'],
 ['Place','place','Place line shown under the headline.'],
 ['Primary Topic','type','Label shown on the card.'],
 ['Stage','stage','confirmed, claimed, disputed …'],
 ['Tags','tags','Free tags separated by " | ". "AI" marks AI-related items.'],
 ['Other Sources','more_sources','More sources, one per line: Outlet | URL'],
 ['Peer View','peerView','TRUE to include under the "Peers" filter on the Executive view.'],
 ['Incident Group','incidentGroup','Lists the signal on the Incidents page: Group, Subsidiaries, Peers or Other. Leave blank if it is not an incident.'],
 ['Incident Units','incidentUnits','Units or organisations named, separated by " | ".'],
 ['Incident Nature','incidentNature','e.g. Data leak and regulatory probe. Required for the Incidents page.'],
 ['Incident Figures','incidentFigures','Impact shown on the incident card, e.g. ~15 million internal files reported. Optional.'],
 ['Incident Tags','incidentTags','Risk tags on the incident card: Cyber, Fraud, Operational, Third party, Physical & Environmental, separated by " | ". Optional (worked out from the nature if blank).'],
 ['Incident Status','incidentStatus','Active, Resolved or TBD: the flag on the incident card. Active = still unfolding; Resolved = restored or closed with nothing open; TBD = not confirmed or no update since first reports.'],
 ['Santander Scope','santanderScope','Why Santander is likely affected although not named, e.g. a shared utility such as Redsys or Pix. Puts the incident in the Santander group on Incidents. Optional.'],
 ['Dashboard','board','TRUE puts the signal on the dashboard at the next publication: Executive view, key topics, Incidents, Map, topic pages and front page. (Older workbooks call this column Board Material.)'],
 ['PDF Report','pdf','TRUE puts the signal in the PDF report at the next publication.'],
 ['PDF Order','pdfOrder','Position in the PDF report (1, 2, 3 …). Optional.'],
 ['Workspace Status','ws','New, Accepted, Bin or Archive. Blank counts as New. Bin and Archive keep the row but take it out of the workspace.'],
 ['Desk Note','deskNote','Why an item was binned or kept, or a note for the report. Printed under the item in the PDF when it is in the report.'],
 ['Desk Topics','deskTopics','Desk-made topics that group related items, separated by " | ", e.g. Hormuz shipping.'],
 ['Front Page','frontOrder','Lead stories on the front page, in order (1, 2, 3 …). Blank if not a lead story.'],
 ['Desk Assessment','assessment','One action line for the board, e.g. Assess shipping and energy exposure if disruption at Hormuz persists.'],
 ['Short Headline','shortTitle','Shorter headline for cards. Optional.'],
 ['Region','region','Region-wide signal shown in the Map region breakdown, e.g. Europe. Optional.'],
];
const EDITIONS = [
 ['Edition Date','date','YYYY-MM-DD. The latest edition is the one shown.'],['Label','label','e.g. 19 November 2026'],['Window','window','e.g. 12–19 Nov 2026'],
 ['Window Start','start','YYYY-MM-DD'],['As Of','asOf','e.g. 19 Nov 2026 · 05:11 CET'],['Approval Status','approval_status','draft or approved'],
 ['Approved By','approved_by',''],['Approved At (UTC)','approved_at','e.g. 2026-11-19T09:00:00Z'],['Covers IDs','covers_ids','Signal IDs the approval covers, separated by " | ".'],
 ['Executive Brief','executiveBrief','Short paragraph at the top of the Executive view.'],['Key Messages','messages','One message per line.']];
const SUMMARY_TABS = ['Executive','Geopolitics','Reputational','Cyber & fraud','Third parties','Countries','Peers','All signals'];
SUMMARY_TABS.forEach(t=>EDITIONS.push(['Summary: '+t,'summary:'+t,'Desk summary for '+t+'.']));
const COUNTRY = [['Country','country','Market name, or "All markets" for the general note.'],['Note','note','Desk note.']];
const MARKETS = [['Market ID','id',''],['Market','label','Name as used in Santander Countries.'],['Role','role','e.g. Core market'],['Status','status','Leave blank: calculated (Red if any Critical, Amber if any High, Green otherwise). Type Red / Amber / Green to override.'],['Desk Note','detail','']];
const EVENTS = [
 ['Event ID','id','E + number.'],['Record Status','recordStatus','active or retired (retired events move to the archive list).'],['Title','title','Full title.'],
 ['Display Title','displayTitle','Short title used on the calendar. Optional.'],['Brief','brief','One or two lines shown on the calendar. Optional.'],
 ['Type','text','Group and status, e.g. Elections · scheduled. The group sets the calendar colour.'],['Date','date','YYYY-MM-DD, or text such as "Late Nov" if not fixed (shown under Date to be confirmed).'],
 ['End Date','endDate','YYYY-MM-DD for events over several days. Optional.'],['Time','time','HH:MM, Madrid time. Optional.'],['Date Label','dateLabel','e.g. 29 Nov, Late Nov'],
 ['Place','place','Places separated by " · "'],['Source','source','Outlet'],['Sources','sources','One per line: Outlet | URL'],
 ['Linked Signal','related','Signal ID this event relates to.'],['Extra Topics','extraTopics','Crisis risks this event also belongs to, separated by " | ".'],['Region','region','Region-wide checkpoint for the Map region breakdown, e.g. Europe. Optional.']];
const VICTIMS = [['Incident ID','id','BV + number.'],['Record Status','recordStatus','active or retired'],['Bank','title','Bank or banks affected.'],['Description','text',''],
 ['Date','date','e.g. 30 Sep 2026'],['Date Label','dateLabel','Optional'],['Place','place',''],['Attack Type','type','e.g. Intrusion, Data breach'],['Why It Matters','reason',''],
 ['Source','source',''],['Sources','sources','One per line: Outlet | URL'],['Linked Signal','related','Optional'],['Incident Status','incidentStatus','Active, Resolved or TBD.'],['Santander Scope','santanderScope','Why Santander is likely affected though not named. Optional.']];
const FRONT = [['Date','date','YYYY-MM-DD. Days to go are calculated from the edition date.'],['Kind','kind','e.g. Crisis checkpoint, Consultation closes'],['Title','title',''],['Opens','area','crisis or radar'],['Record ID','record','Event or radar item opened on click.']];
const INTEL = [['Topic','topic','One of the six crisis risks'],['Group','group','Heading the card sits under.'],['Title','title',''],['Summary','summary',''],['Signal IDs','ids','Separated by " | "'],['Event IDs','eventIds','Separated by " | "']];
const BRIEFS = [['Group','group','e.g. Wars & trade, Political landscape'],['Title','title',''],['Tone','tone','Colour theme: energy, spain, us, brazil or blank.'],['Summary','summary',''],['Metrics','metrics','One per line: Label | Value'],['Facts','facts','One per line: Label | Detail (a label starting "19 Nov" sorts by date)'],['Sources','sources','One per line: Label | URL'],['Order','order','Optional number: places the briefing within its group, lower first (blank = 0); equal numbers keep the newest first.']];
const WORKFLOW = [['Dashboard','board','TRUE puts the item on the page at the next publication (set in the Workshop).'],['PDF Report','pdf','TRUE puts it in the report.'],['Workspace Status','ws','New, Accepted, Bin or Archive (set in the Workshop).'],['Desk Note','deskNote','Comment, e.g. why it was binned.'],['Published','live','Set by Publish: TRUE (on the page), PDF (on the page and in the report) or FALSE. Blank counts as published.']];
const NEWS = [['ID','id',''],['Stream','stream','supervisory or resolution'],['Place','place',''],['Type','type','Speech, Workshop, Press conference, Guidance, Publication …'],['Authority','authority',''],['Date','date','As shown, e.g. 18 Nov 2026'],['Title','title',''],['Text','text',''],['Sources','sources','One per line: Label | URL']];
NEWS.push(...WORKFLOW);
const SSM = [['Priority','topic','ECB priority heading'],['Rating','rating','e.g. High'],['Title','title',''],['Text','text',''],['Source Label','label',''],['Source URL','url','']];
const RESOURCES = [['Label','label','SRB resource shown on the Resolution stream'],['URL','url','']];
const RADAR = [['ID','id',''],['Place','place',''],['Authority','authority',''],['Title','title',''],['Opens','start','YYYY-MM-DD'],['Closes','close','YYYY-MM-DD or text such as "Closed · multiple papers"'],['Final','final','YYYY-MM-DD'],['Applies','apply','YYYY-MM-DD'],['Planned','planned','e.g. Q2 2027'],
 ['Summary','text',''],['What Changes','change',''],['Who Is Affected','scope',''],['What To Assess','assessment',''],['URL','url','Official page'],['Documents','documents','One per line: Label | URL'],['Topic','topic','supervisory or resolution'],['Audience','audience','si | small'],['Audience Label','audienceLabel','']];
RADAR.push(...WORKFLOW);
const RADAR_EV = [['Topic','topic','supervisory or resolution'],['When','when','As shown, e.g. Q2 2027'],['Sort Date','order','YYYY-MM-DD or YYYY-MM'],['Kind','kind',''],['Title','title',''],['Detail','detail',''],['Document','document','Label | URL']];
const SETTINGS_KEYS = [
 ['news_edition','Date shown on S&R News'],['radar_edition','Regulatory Radar as-of date (YYYY-MM-DD)'],
 ['news_from_signals','Signal IDs also listed under supervisory news, separated by " | "'],['resolution_from_radar','Radar IDs also listed under resolution news, separated by " | "'],
 ['ssm_workplan_url','Link to the ECB supervisory priorities page'],['ssm_reviewed','Date the SSM priority ratings were reviewed'],
 ['news_lead_id','Record opened by the news lead card'],['news_lead_eyebrow','News lead card label'],['news_lead_title','News lead card title'],['news_lead_meta','News lead card date line'],
 ['geopolitics_as_of','Date shown on the Geopolitics intelligence page'],
 ['front_checkpoint_label','Front page dark card: date'],['front_checkpoint_title','Front page dark card: title'],['front_checkpoint_text','Front page dark card: text'],
 ['front_headline','Front page headline'],['front_text','Front page paragraphs, one per line: Lead | text'],['news_desk_title','Front page "Across the desk" news title'],
 ['peer_names','Peer banks, separated by " | "'],['euro_area_places','Places counted as Euro area on the Radar, separated by " | "'],['footer','Footer line']];
const PUBLICATIONS = [['Published At','at','YYYY-MM-DD HH:MM (Madrid)'],['Published By','by',''],['Note','note',''],['Edition Date','edition',''],['Dashboard IDs','dashboard','Signal IDs on the dashboard, separated by " | "'],['PDF IDs','pdf','Signal IDs in the PDF, in report order']];
const TOPICS = [['Topic','name','A desk topic that groups related signals, e.g. Hormuz shipping.'],['Parent Topic','parent','Where it sits in the established taxonomy: '+RISKS.join(', ')+', Santander specific, Countries or Peers.'],['Description','description','One line on what belongs here.'],['Status','status','active, retired, proposed or rejected. Retired topics stay on past items but cannot be picked. Proposed = drafted by the AI after a pull: it feeds no page until the desk approves it (All Signals → Topics, or Workshop → Topics), which sets it to active. Rejected = declined by the desk; kept as a record, shown nowhere.'],['Search Terms','terms','Words or phrases that retrieve items for the topic, separated by " | " (any language), e.g. Redsys | Bizum.'],['Section','section','Section the topic is listed under on its Key topics page. Optional (default: Monitored topics).'],['Part of Briefing','briefing','The Key topics briefing this topic belongs to, e.g. Middle East conflict. Optional: its reports then sit in News under that briefing.'],['Proposed By','proposedBy','Who drafted a proposed topic and when, e.g. AI first draft · 16 Dec 2026. Optional.'],['Why Proposed','why','For a proposed topic: what the pull found that no current topic covers, with the items it would collect. Optional.']];
const TOPIC_PARENTS = [...RISKS, 'Santander specific', ...LENSES];
const SHEETS = [['Signals',SIGNALS],['Editions',EDITIONS],['Country notes',COUNTRY],['Markets',MARKETS],['Events',EVENTS],['Bank incidents',VICTIMS],['Front page',FRONT],['Intelligence',INTEL],['Briefs',BRIEFS],['News',NEWS],['SSM priorities',SSM],['Resources',RESOURCES],['Radar',RADAR],['Radar events',RADAR_EV],['Settings',null]];

/* Research library: optional sheets. A missing sheet only leaves its section empty. Rows are kept as text. */
const LIBRARY = [
  ['2026 Signals','log',[['ID','id','Baseline number.'],['Date','date','YYYY-MM-DD where known; otherwise as written.'],['Region','region',''],['Category','category','e.g. Geopolitics, Bank disclosure, Failure/Resolution, Rating action, Macro/markets, Santander, Cyber, Third party'],['Sub-category','sub',''],['Entity','entity',''],['Headline','headline',''],['Crisis','crisis','The crisis or exposure the item points to.'],['Severity','severity','High, Medium or Low'],['Source','source',''],['URL','url',''],['Verified','verified','Yes, or Unverified with the reason.'],['Source check','checkLabel','Optional: label of a second source the desk checked.'],['Source check URL','checkUrl',''],['Source check note','checkNote','What the check found.']]],
  ['Third parties','providers',[['Provider','name',''],['HQ','hq',''],['Category','category',''],['Services to banks','services',''],['Notable bank clients','clients',''],['DORA CTPP','dora','Designated critical ICT third-party provider under DORA (Yes/No/…)'],['UK CTP','uk','Designated UK critical third party'],['2026 incidents','incidents',''],['Concentration note','note',''],['Source URL','url','']]],
  ['Peer capital','capital',[['Bank ID','id',''],['Bank','name',''],['Profile','sub','e.g. G-SIB · ES'],['Santander','me','TRUE for the Santander row.'],['CET1 %','cet1','Latest reported CET1 ratio.'],['CET1 as of','cet1Src',''],['CET1 requirement 2027 %','req27','Blank if not published.'],['CET1 requirement 2026 %','req26',''],['Total capital requirement 2027 %','tcr27',''],['Pillar 1 %','p1',''],['P2R in CET1 %','p2r',''],['Conservation buffer %','ccb',''],['G-SIB / O-SII %','sys',''],['Countercyclical %','ccyb',''],['Systemic risk / other %','oth',''],['Management target','target',''],['Confidence','conf','How the figures were sourced.'],['Sources','sources','One per line: Label | URL'],['Cohort','cohort','domestic, europe and/or international (space separated); blank for Santander.'],['Framework','fw','ECB SREP, US Federal Reserve, UK PRA, FINMA or BCB.'],['Source quality','quality','Bank release, or Press report (not checked against the bank release).']]],
  ['P2R history','p2rHist',[['Bank','name',''],['Group','group','Core peer or Other peer'],['P2R 2024 %','y2024',''],['P2R 2025 %','y2025',''],['P2R 2026 %','y2026',''],['P2R 2027 %','y2027','Blank if not yet published.']]],
  ['SREP 2026','srep',[['Key','key','Used by the page; leave as is.'],['Section','section',''],['Metric','metric',''],['Value','value',''],['Previous','prev',''],['Note','note','']]],
  ['Court cases','cases',[['Date','date','YYYY-MM-DD'],['Case','case',''],['Parties','parties',''],['Question','question',''],['Outcome','outcome',''],['Result','result','Supervisor won, Bank won, Mixed, Withdrawn, Pending or Not stated'],['Peer bank','peer','TRUE when a Santander peer is a party.']]],
  ['Supervisors','people',[['Organisation','org','ECB, ECB Banking Supervision, Banco de España, EBA'],['Tier','tier',''],['Portfolio','group','Board member or division the unit sits under.'],['Unit','unit',''],['Name','name',''],['Role','role',''],['Deputies','deputies',''],['In post since','since',''],['Term','term',''],['Nationality','nat',''],['Topics','topics','Separated by " | "'],['Career','career','Separated by " | "'],['Education','edu',''],['Why it matters','why',''],['Flag','flag','e.g. verify, in transition'],['Source','source','URL']]],
  ['Supervisor notes','orgs',[['Organisation','org',''],['Full name','orgName',''],['Summary','summary',''],['Watch list','watch',''],['Organisation page','url','Link to the authority’s own organisation chart.']]],
  ['Regulatory watchlist','regs',[['Category','category','e.g. CRR3 / CRD6 & Basel'],['Instrument','instrument','Level 1 law, RTS / ITS / delegated act, EBA guidelines, ECB guide, Consultation, Opinion / response, Policy / communication, Supervisory publication, Basel standard'],['Date','date','YYYY-MM-DD'],['Authority','authority',''],['Impact','impact','1 (low) to 3 (high)'],['Horizon','horizon','0 = now, 1 = next 12 months, 2 = later'],['Stage','stage','Consultation or proposal, Negotiation, Political agreement, Adopted or final, Applies'],['Title','title',''],['Reference','ref',''],['Summary','summary',''],['Banking implications','soWhat',''],['Next step','next',''],['Source URL','url',''],['Official source','official','Label | URL'],['Needs review','review','TRUE if the item still needs checking.']]],
  ['Watchlist dates','regDates',[['Date','date','YYYY-MM-DD'],['Title','title',''],['Reference','ref',''],['Category','category','']]]
];
const DATE_FIELDS = new Set(['Edition Date','Window Start','Date','End Date','Opens','Closes','Final','Applies','Sort Date']);
const STAMP_FIELDS = new Set(['First Publication Date','Approved At (UTC)']);

/* ---------- cell helpers ---------- */
const list = v => v==null||v==='' ? [] : String(v).split(/\s*\|\s*/).map(s=>s.trim()).filter(Boolean);
const join = a => (a||[]).join(SEP);
const lines = v => v==null||v==='' ? [] : String(v).split(/\r?\n/).map(s=>s.trim()).filter(Boolean).map(l=>{ const i = l.indexOf(' | '); return i<0 ? [l,''] : [l.slice(0,i).trim(), l.slice(i+3).trim()]; });
const unlines = a => (a||[]).map(p=>p[0]+(p[1]!==undefined&&p[1]!==''?SEP+p[1]:'')).join('\n');
const bool = v => v===true || /^(true|yes|y|1|x)$/i.test(String(v==null?'':v).trim());
const pad = n => String(n).padStart(2,'0');
function serialToIso(n, withTime){ const ms = Math.round((Number(n) - 25569) * 86400000); const d = new Date(ms); if(isNaN(d)) return String(n);
  const day = d.getUTCFullYear()+'-'+pad(d.getUTCMonth()+1)+'-'+pad(d.getUTCDate()); const t = d.getUTCHours()*60+d.getUTCMinutes();
  return withTime && t ? day+'T'+pad(d.getUTCHours())+':'+pad(d.getUTCMinutes())+':00Z' : day; }
function cellText(v, header){
  if(v==null) return '';
  if(v instanceof Date){ const iso = v.getFullYear()+'-'+pad(v.getMonth()+1)+'-'+pad(v.getDate()); return (v.getHours()||v.getMinutes()) && STAMP_FIELDS.has(header) ? iso+'T'+pad(v.getHours())+':'+pad(v.getMinutes())+':00Z' : iso; }
  if(typeof v==='boolean') return v ? 'TRUE' : 'FALSE';
  const s = String(v).trim();
  if(header==='Time' && /^0?\.\d+$/.test(s)){ const m = Math.round(Number(s)*1440); return pad(Math.floor(m/60))+':'+pad(m%60); }
  if((DATE_FIELDS.has(header)||STAMP_FIELDS.has(header)) && /^\d{5}(\.\d+)?$/.test(s)) return serialToIso(s, STAMP_FIELDS.has(header));
  return s;
}
/* sheets come in as {name: [[row1 cells], [row2 cells], …]} */
function sheetRows(book, name){
  const aoa = book[name]; if(!aoa) return null;
  if(!aoa.length) return {head:[], rows:[]};
  const head = aoa[0].map(h=>cellText(h));
  const rows = aoa.slice(1).map((r,i)=>({n:i+2, get:h=>{ const j = head.indexOf(h); return j<0 ? '' : cellText(r[j], h); }}))
    .filter(r=>head.some(h=>h && r.get(h)!==''));
  return {head, rows};
}

/*PAGE-OMIT-START: workbook writing lives in the build tools only*/
/* ---------- page data -> sheets ---------- */
function toSheets(db){
  const out = [];
  const add = (name, cols, rows) => out.push({name, aoa:[cols.map(c=>c[0])].concat(rows.map(r=>cols.map(c=>{ const v = r[c[1]]; return v==null ? '' : String(v); })))});
  const ce = db.crisisEdition, cur = ce.date, markets = ce.markets.map(m=>m.label);
  const sigRow = (s, isCur) => ({...s, edition_date:s.edition_date||cur, areas:join(s.areas), geos:join(s.geos), tags:join(s.tags),
    santanderCountries: join(s.santanderCountries || (s.geos||[]).filter(g=>markets.includes(g))),
    source_url:(s.sources&&s.sources[0]||[])[1]||'', more_sources:unlines((s.sources||[]).slice(1)),
    direct: (s.direct!==undefined ? s.direct : (db.crisisAudiences[s.id]||[])[0]) ? 'TRUE' : 'FALSE',
    peerView: (s.peerView!==undefined ? s.peerView : (db.crisisAudiences[s.id]||[])[1]) ? 'TRUE' : 'FALSE',
    peers: join(s.peers!==undefined ? s.peers : db.peerSignals[s.id]), pdf:s.pdf?'TRUE':'FALSE', ws:s.ws||'New', deskTopics:join(s.deskTopics), peerGroup:join(s.peerGroup), thirdParties:join(s.thirdParties), entity:join(s.entity), incidentUnits:join(s.incidentUnits), incidentTags:join(s.incidentTags), board:s.board?'TRUE':'FALSE'});
  add('README', [['Read me','a']], readme().map(a=>({a})));
  add('Signals', SIGNALS, (db.workspace || db.signals.concat(db.previousSignals)).map(s=>sigRow(s,true)));
  if(db.hasPublication) add('Published edition', SIGNALS, db.signals.map(s=>sigRow(s,true)));
  add('Topics', TOPICS, (db.topics||[]).map(t=>({...t, terms:join(t.terms)})));
  add('Publications', PUBLICATIONS, (db.publications||[]).map(p=>({...p, dashboard:join(p.dashboard), pdf:join(p.pdf)})));
  add('Editions', EDITIONS, ce.editions.map(e=>{
    const c = e.edition_date===cur;
    return {date:e.edition_date, label:c?ce.label:e.edition_label, window:c?ce.window:e.window_label, start:c?ce.start:e.start, asOf:c?ce.asOf:e.asOf,
      approval_status:c?ce.approval.status:e.approval_status, approved_by:(c?ce.approval.approved_by:e.approved_by)||'', approved_at:(c?ce.approval.approved_at:e.approved_at_utc)||'',
      covers_ids:join(c?ce.approval.covers_ids:e.covers_ids), executiveBrief:c?db.executiveBrief:e.executiveBrief, messages:((c?ce.messages:e.messages)||[]).join('\n'),
      ...Object.fromEntries(SUMMARY_TABS.map(t=>['summary:'+t, ((c?ce.summaries:e.summaries)||{})[t]||'']))};
  }));
  add('Country notes', COUNTRY, Object.entries(ce.country||{}).map(([k,v])=>({country:k==='_all'?'All markets':k, note:v})));
  add('Markets', MARKETS, ce.markets);
  add('Events', EVENTS, ce.events.concat(ce.retired.filter(r=>/^E/.test(r.id))).map(e=>({...e, displayTitle:(db.scheduleLabels[e.id]||[])[0]||'', brief:(db.scheduleLabels[e.id]||[])[1]||'', sources:unlines(e.sources), extraTopics:join(db.additionalScheduleTopics[e.id])})));
  add('Bank incidents', VICTIMS, ce.victims.concat(ce.retired.filter(r=>!/^E/.test(r.id))).map(v=>({...v, sources:unlines(v.sources)})));
  add('Front page', FRONT, db.frontDates);
  add('Intelligence', INTEL, Object.entries(db.intelligence).flatMap(([topic, rows])=>rows.map(r=>({topic, group:r[0], title:r[1], summary:db.archiveBriefs[r[1]]||'', ids:join(r[2]), eventIds:join(r[5])}))));
  add('Briefs', BRIEFS, db.geopoliticsBriefs.map(b=>({group:b[0], title:b[1], summary:b[2], facts:unlines(b[3]), sources:unlines(b[4]), tone:(db.geopoliticsContext[b[1]]||{}).tone||'', metrics:unlines((db.geopoliticsContext[b[1]]||{}).metrics), order:(db.geopoliticsContext[b[1]]||{}).order??''})));
  add('News', NEWS, db.news.map(n=>({...n, stream:'supervisory', sources:unlines(n.sources)})).concat(db.resolutionNews.map(n=>({...n, stream:'resolution', sources:unlines(n.sources)}))));
  add('SSM priorities', SSM, db.ssmTopics.flatMap(([topic, bullets])=>bullets.map(([rating,title,text,label,url])=>({topic, rating, title, text, label, url}))));
  add('Resources', RESOURCES, db.srbResources.map(([label,url])=>({label,url})));
  add('Radar', RADAR, db.radar.map(r=>({...r, documents:unlines(r.documents), topic:(db.radarClassification[r.id]||{}).topic||'', audience:join((db.radarClassification[r.id]||{}).audience), audienceLabel:(db.radarClassification[r.id]||{}).label||''})));
  add('Radar events', RADAR_EV, db.radarEvents.map(e=>({...e, document:e.document?unlines([e.document]):''})));
  LIBRARY.forEach(([name,key,cols])=>add(name, cols, ((db.library||{})[key])||[]));
  const st = db.settings;
  add('Settings', [['Key','k'],['Value','v'],['What it does','n']], SETTINGS_KEYS.map(([k,n])=>({k, v:Array.isArray(st[k])?join(st[k]):(st[k]==null?'':st[k]), n})));
  return out;
}
function readme(){
  const out = [
   'RISK MONITOR · DATA WORKBOOK',
   'This workbook holds everything the Risk Monitor page shows. Edit it in Excel, save, then in the page click the gear icon → Upload Excel. No code, internet connection or AI is needed.',
   '', 'HOW TO PUBLISH A NEW CRISIS EDITION',
   '1. Editions: add a row with the new Edition Date (YYYY-MM-DD), label, window, summaries and approval. The latest date is the edition shown.',
   '2. Signals: add one row per story with that Edition Date. Keep the Signal ID when a story continues from last week, so history and change tracking link up.',
   '3. Events / Bank incidents: add new rows; set Record Status to retired for items that are over (they move to the archive list).',
   '4. Save, upload in the page, read the "Checks" list in the panel and fix anything flagged, then upload again.',
   '5. To share a page that opens with this data built in, click "Save page with this data" in the panel and send that HTML file.',
   '', 'RULES',
   '• One sheet per thing, one row per item. Row 1 holds the column names: do not rename them.',
   '• Lists inside a cell are separated by " | ", e.g. Spain | Portugal.',
   '• Links and facts go one per line inside the cell (Alt+Enter in Excel), written "Label | URL".',
   '• Dates: YYYY-MM-DD. Times: HH:MM Madrid time. Yes/no columns: TRUE or FALSE.',
   '• Crisis risks (Signals → Risk Type): '+RISKS.join(', ')+'. "Santander specific" comes from Santander Direct; Countries and Peers come from their own columns.',
   '• Market status (Red / Amber / Green) is calculated from Santander Countries and Severity unless you type an override in Markets → Status.',
   '• Edition history is built from the Signals rows of every edition. There is no separate history sheet.',
   '', 'COLUMNS'];
  out.splice(out.indexOf('COLUMNS'),0,'RESEARCH LIBRARY','Sheets '+LIBRARY.map(l=>l[0]).join(', ')+' feed the 2026 Signals, Third parties, Peers capital and Supervision views. They are optional: a missing sheet leaves its section empty.','');
  SHEETS.concat(LIBRARY.map(l=>[l[0],l[2]])).forEach(([name, cols])=>{ out.push(''); out.push(name.toUpperCase()); (cols || SETTINGS_KEYS.map(([k,n])=>[k,k,n])).forEach(c=>out.push('  '+c[0]+(c[2]?' — '+c[2]:''))); });
  return out;
}

/*PAGE-OMIT-END*/
/* ---------- sheets -> page data (+ checks) ---------- */
function fromSheets(book){
  const issues = [], flag = (sheet,row,col,msg,fatal) => issues.push({sheet,row,col,msg,fatal:!!fatal});
  const need = name => { const r = sheetRows(book, name); if(!r){ flag(name,'','','Sheet is missing.',true); return {head:[],rows:[]}; } return r; };
  const S = {}; SHEETS.forEach(([n])=>S[n] = need(n));
  SHEETS.forEach(([n,cols])=>{ if(!cols || !S[n].head.length) return; cols.forEach(c=>{ if(!S[n].head.includes(c[0])) flag(n,1,c[0],'Column is missing (treated as blank).'); }); });
  const obj = (cols, r) => Object.fromEntries(cols.map(([h,k])=>[k, r.get(h)]));
  const set = {}; S.Settings.rows.forEach(r=>{ const k = r.get('Key'); if(k) set[k] = r.get('Value'); });
  const settings = {...set, news_from_signals:list(set.news_from_signals), resolution_from_radar:list(set.resolution_from_radar), peer_names:list(set.peer_names), euro_area_places:list(set.euro_area_places)};
  const eds = S.Editions.rows.map(r=>({...obj(EDITIONS,r), _n:r.n})).filter(e=>e.date);
  eds.forEach(e=>{ if(!/^\d{4}-\d{2}-\d{2}$/.test(e.date)) flag('Editions',e._n,'Edition Date','"'+e.date+'" is not a date (YYYY-MM-DD).',true); });
  eds.sort((a,b)=>b.date.localeCompare(a.date));
  // the edition shown is the one last published (Publications sheet); before any publication, the latest in Editions
  const pubLog = (sheetRows(book, 'Publications')||{rows:[]}).rows.filter(r=>r.get('Published At'));
  const lastPub = pubLog.length ? pubLog[pubLog.length-1].get('Edition Date') : '';
  const E = eds.find(e=>e.date===lastPub) || eds[0] || {}; if(!eds.length) flag('Editions','','','No editions found.',true);
  const markets = S.Markets.rows.map(r=>obj(MARKETS,r)).filter(m=>m.label), mk = new Set(markets.map(m=>m.label)), seen = {};
  const allowed = new Set([...RISKS, ...LENSES]);
  const parseSig = (rows, sheet) => { const seen = {}; return rows.map(r=>{
    const o = obj(SIGNALS,r), n = r.n; if(o.board===''&&r.get('Board Material')!=='') o.board = r.get('Board Material');
    if(!o.id){ flag(sheet,n,'Signal ID','Row has no Signal ID; skipped.'); return null; }
    if(!o.edition_date) o.edition_date = E.date;
    if(!eds.some(e=>e.date===o.edition_date)) flag(sheet,n,'Edition Date','Edition '+o.edition_date+' is not in the Editions sheet.');
    const key = o.edition_date+'|'+o.id; if(seen[key]) flag(sheet,n,'Signal ID',o.id+' appears twice in edition '+o.edition_date+' (rows '+seen[key]+' and '+n+').'); seen[key] = n;
    if(!SEVERITIES.includes(o.level)) flag(sheet,n,'Severity','"'+o.level+'" is not one of '+SEVERITIES.join(', ')+'.');
    if(!o.title) flag(sheet,n,'Headline','Headline is empty.');
    const areas = list(o.areas); areas.filter(a=>!allowed.has(a)).forEach(a=>flag(sheet,n,'Risk Type','"'+a+'" is not a crisis risk ('+RISKS.join(', ')+') or Countries / Peers.'));
    const sc = list(o.santanderCountries); sc.filter(c=>!mk.has(c)).forEach(c=>flag(sheet,n,'Santander Countries','"'+c+'" is not in the Markets sheet.'));
    const sources = (o.source || o.source_url) ? [[o.source, o.source_url]] : [];
    sources.push(...lines(o.more_sources));
    sources.forEach(([,u])=>{ if(u && !/^https?:\/\//i.test(u)) flag(sheet,n,'Sources','"'+u+'" is not a web link.'); });
    if(!o.source_url) flag(sheet,n,'Source URL','No source link.');
    if(o.published && isNaN(new Date(o.published))) flag(sheet,n,'First Publication Date','"'+o.published+'" is not a date.');
    return {id:o.id, title:o.title, text:o.text, level:o.level, source:o.source, date:o.date, type:o.type, areas, geos:list(o.geos), place:o.place, stage:o.stage, reason:o.reason, sources, tags:list(o.tags), relevance:o.relevance, published:o.published,
      santanderCountries:sc, theme:o.theme, entity:list(o.entity), role:o.role, peerGroup:list(o.peerGroup), thirdParties:list(o.thirdParties), edition_date:o.edition_date, _direct:bool(o.direct), _peerView:bool(o.peerView), _peers:list(o.peers),
      ...(o.incidentNature?{incidentGroup:o.incidentGroup, incidentUnits:list(o.incidentUnits), incidentNature:o.incidentNature, incidentFigures:o.incidentFigures||'', incidentTags:list(o.incidentTags)}:{}), ...(o.incidentStatus?{incidentStatus:o.incidentStatus}:{}), ...(o.santanderScope?{santanderScope:o.santanderScope}:{}),
      ...(bool(o.board)?{board:true}:{}), ...(o.assessment?{assessment:o.assessment}:{}), ...(o.shortTitle?{shortTitle:o.shortTitle}:{}), ...(o.region?{region:o.region}:{}),
      ws:(o.ws||'New'), ...(bool(o.pdf)?{pdf:true}:{}), ...(o.pdfOrder!==''&&!isNaN(Number(o.pdfOrder))?{pdfOrder:Number(o.pdfOrder)}:{}), ...(o.deskNote?{deskNote:o.deskNote}:{}), ...(list(o.deskTopics).length?{deskTopics:list(o.deskTopics)}:{}), ...(o.frontOrder!==''&&!isNaN(Number(o.frontOrder))?{frontOrder:Number(o.frontOrder)}:{})};
  }).filter(Boolean); };
  const allSig = parseSig(S.Signals.rows, 'Signals');
  const pubSheet = sheetRows(book, 'Published edition');
  const published = pubSheet && pubSheet.rows.length ? parseSig(pubSheet.rows, 'Published edition') : null;
  allSig.forEach(s=>{ if(!['New','Accepted','Bin','Archive'].includes(s.ws)) flag('Signals','', 'Workspace Status', s.id+': "'+s.ws+'" should be New, Accepted, Bin or Archive.'); });
  // the main pages show the last publication (Published edition); before any publication, the latest edition's rows
  const signals = published || allSig.filter(s=>s.edition_date===E.date), previousSignals = allSig.filter(s=>s.edition_date<E.date&&s.ws!=='Bin');
  if(E.date && !signals.length) flag(published?'Published edition':'Signals','','Edition Date','No signals for the latest edition ('+E.date+').',true);
  const publications = pubLog.map(r=>({at:r.get('Published At'), by:r.get('Published By'), note:r.get('Note'), edition:r.get('Edition Date'), dashboard:list(r.get('Dashboard IDs')), pdf:list(r.get('PDF IDs'))}));
  const crisisAudiences = {}, peerSignals = {};
  signals.forEach(s=>{ crisisAudiences[s.id] = [s._direct, s._peerView]; peerSignals[s.id] = s._peers; });
  [...allSig, ...(published||[])].forEach(s=>{ s.direct = s._direct; s.peerView = s._peerView; s.peers = s._peers; delete s._direct; delete s._peerView; delete s._peers; });
  const topicRows = (sheetRows(book, 'Topics')||{rows:[]}).rows, seenTopic = {};
  const topics = topicRows.map(r=>({name:String(r.get('Topic')||'').trim(), parent:r.get('Parent Topic'), description:r.get('Description'), status:String(r.get('Status')||'active').trim().toLowerCase()||'active', terms:list(r.get('Search Terms')), section:String(r.get('Section')||'').trim(), briefing:String(r.get('Part of Briefing')||'').trim(), proposedBy:String(r.get('Proposed By')||'').trim(), why:String(r.get('Why Proposed')||'').trim(), _n:r.n})).filter(t=>t.name);
  topics.forEach(t=>{ if(!TOPIC_PARENTS.includes(t.parent)) flag('Topics',t._n,'Parent Topic','"'+t.parent+'" is not an established topic ('+TOPIC_PARENTS.join(', ')+').');
    if(!['active','retired','proposed','rejected'].includes(t.status)) flag('Topics',t._n,'Status','"'+t.status+'" is not a topic status (active, retired, proposed or rejected). The topic is treated as proposed: it feeds no page until approved.');
    const k = t.name.toLowerCase(); if(seenTopic[k]) flag('Topics',t._n,'Topic',t.name+' appears twice.'); seenTopic[k] = 1; delete t._n; });
  const topicNames = new Set(topics.map(t=>t.name));
  allSig.forEach(s=>(s.deskTopics||[]).forEach(t=>{ if(!topicNames.has(t)) flag('Signals','','Desk Topics',s.id+': desk topic "'+t+'" is not in the Topics sheet.'); }));
  const sigIds = new Set([...allSig, ...(published||[])].map(s=>s.id));   // the published edition counts too (in the reader copy, Signals holds only earlier editions)
  const scheduleLabels = {}, additionalScheduleTopics = {};
  const ev = S.Events.rows.map(r=>({...obj(EVENTS,r), _n:r.n})).filter(e=>e.id).map(e=>{
    if(e.displayTitle||e.brief) scheduleLabels[e.id] = [e.displayTitle||e.title, e.brief||e.text];
    const xt = list(e.extraTopics); if(xt.length) additionalScheduleTopics[e.id] = xt;
    if(e.related && !sigIds.has(e.related)) flag('Events',e._n,'Linked Signal',e.related+' is not a Signal ID.');
    if(e.date && !/^\d{4}-\d{2}-\d{2}$/.test(e.date)) flag('Events',e._n,'Date','"'+e.date+'" is not YYYY-MM-DD: listed under Date to be confirmed.');
    if(e.endDate && (!/^\d{4}-\d{2}-\d{2}$/.test(e.endDate) || e.endDate<e.date)) flag('Events',e._n,'End Date','"'+e.endDate+'" should be YYYY-MM-DD, on or after Date.');
    if(e.time && !/^\d{1,2}:\d{2}$/.test(e.time)) flag('Events',e._n,'Time','"'+e.time+'" should be HH:MM.');
    return clean({id:e.id, title:e.title, text:e.text, date:e.date, endDate:e.endDate, time:e.time, dateLabel:e.dateLabel, place:e.place, source:e.source, related:e.related||null, sources:lines(e.sources), recordStatus:e.recordStatus||'active', region:e.region}); });
  const bv = S['Bank incidents'].rows.map(r=>obj(VICTIMS,r)).filter(v=>v.id).map(v=>clean({id:v.id, title:v.title, text:v.text, date:v.date, dateLabel:v.dateLabel, place:v.place, type:v.type, reason:v.reason, source:v.source, sources:lines(v.sources), related:v.related||null, recordStatus:v.recordStatus||'active', incidentStatus:v.incidentStatus, santanderScope:v.santanderScope}));
  const country = {}; S['Country notes'].rows.forEach(r=>{ const c = r.get('Country'); if(c) country[c==='All markets'?'_all':c] = r.get('Note'); });
  const sums = e => Object.fromEntries(SUMMARY_TABS.map(t=>[t, e['summary:'+t]||'']).filter(([,v])=>v));
  const crisisEdition = {label:E.label, window:E.window, start:E.start, date:E.date, asOf:E.asOf,
    approval:{status:E.approval_status||'draft', approved_by:E.approved_by||null, approved_at:E.approved_at||null, covers_ids:list(E.covers_ids)},
    summaries:sums(E), messages:String(E.messages||'').split(/\r?\n/).map(s=>s.trim()).filter(Boolean),
    markets: markets.map(m=>({id:m.id||m.label, label:m.label, role:m.role, status:m.status?m.status.toLowerCase():null, detail:m.detail})),
    events: ev.filter(e=>e.recordStatus!=='retired'), victims: bv.filter(v=>v.recordStatus!=='retired'),
    retired: ev.filter(e=>e.recordStatus==='retired').concat(bv.filter(v=>v.recordStatus==='retired')),
    history: signals.concat(previousSignals.slice().sort((a,b)=>b.edition_date.localeCompare(a.edition_date)||a.id.localeCompare(b.id,undefined,{numeric:true}))).map(s=>({edition_date:s.edition_date, id:s.id, sev:s.level, status:'active', headline:s.title})),   // current edition in sheet order, earlier editions by ID
    editions: eds.map(e=>({edition_date:e.date, edition_label:e.label, window_label:e.window, start:e.start, asOf:e.asOf, approval_status:e.approval_status, approved_by:e.approved_by||null, approved_at_utc:e.approved_at||null,
      covers_ids:list(e.covers_ids), executiveBrief:e.executiveBrief, messages:String(e.messages||'').split(/\r?\n/).filter(Boolean), summaries:sums(e)})),
    country};
  if(E.approval_status==='approved'){ const cov = new Set(list(E.covers_ids)); const miss = signals.filter(s=>!cov.has(s.id)).map(s=>s.id); if(miss.length) flag('Editions','','Covers IDs','Approval does not cover '+miss.join(', ')+': the summary needs re-approval.'); }
  const frontDates = S['Front page'].rows.map(r=>obj(FRONT,r)).filter(f=>f.title);
  const intelligence = {}, archiveBriefs = {};
  S.Intelligence.rows.forEach(r=>{ const o = obj(INTEL,r); if(!o.topic||!o.title) return; if(!RISKS.includes(o.topic)) flag('Intelligence',r.n,'Topic','"'+o.topic+'" is not a crisis risk.');
    (intelligence[o.topic] = intelligence[o.topic]||[]).push([o.group, o.title, list(o.ids), null, null, list(o.eventIds)]); if(o.summary) archiveBriefs[o.title] = o.summary;
    list(o.ids).filter(id=>!sigIds.has(id)).forEach(id=>flag('Intelligence',r.n,'Signal IDs',id+' is not a Signal ID.')); });
  const geopoliticsBriefs = [], geopoliticsContext = {};
  S.Briefs.rows.forEach(r=>{ const o = obj(BRIEFS,r); if(!o.title) return; geopoliticsBriefs.push([o.group, o.title, o.summary, lines(o.facts), lines(o.sources)]);
    if(o.tone || o.metrics || o.order) geopoliticsContext[o.title] = {tone:o.tone||'neutral', metrics:lines(o.metrics), ...(o.order!=null&&String(o.order).trim()!==''?{order:Number(o.order)}:{})}; });
  const newsRows = S.News.rows.map(r=>({...obj(NEWS,r), _n:r.n})).filter(n=>n.id);
  const truthy = v => v===true || /^(true|yes|y|1|x)$/i.test(String(v??'').trim());
  const wfOf = o => { const raw = String(o.live??'').trim().toUpperCase(), live = raw===''||raw==='TRUE'||raw==='PDF';
    const ws = String(o.ws??'').trim() || (live ? 'Accepted' : 'New'), shown = raw==='' ? !['New','Bin','Archive'].includes(ws) : live;
    return {ws, board:String(o.board??'').trim()==='' ? shown : truthy(o.board), pdfDraft:String(o.pdf??'').trim()==='' ? raw==='PDF' : truthy(o.pdf), deskNote:o.deskNote||'', live:shown, pdfLive:raw==='PDF'}; };
  const nws = n => ({id:n.id, stream:n.stream, authority:n.authority, place:n.place, type:n.type, date:n.date, title:n.title, text:n.text, sources:lines(n.sources), ...wfOf(n)});
  newsRows.filter(n=>!['supervisory','resolution'].includes(n.stream)).forEach(n=>flag('News',n._n,'Stream','"'+n.stream+'" should be supervisory or resolution.'));
  const ssm = []; S['SSM priorities'].rows.forEach(r=>{ const o = obj(SSM,r); if(!o.title) return; let t = ssm.find(x=>x[0]===o.topic); if(!t){ t = [o.topic, []]; ssm.push(t); } t[1].push([o.rating, o.title, o.text, o.label, o.url]); });
  const radarClassification = {};
  const radar = S.Radar.rows.map(r=>{ const o = obj(RADAR,r); if(!o.id) return null;
    radarClassification[o.id] = {topic:o.topic||'supervisory', audience:list(o.audience).length?list(o.audience):['si','small'], label:o.audienceLabel||''};
    const x = {id:o.id, place:o.place, authority:o.authority, title:o.title, close:o.close||null, final:o.final||null, apply:o.apply||null, text:o.text, url:o.url, change:o.change, scope:o.scope, assessment:o.assessment, documents:lines(o.documents), ...wfOf(o)};
    if(o.start) x.start = o.start; if(o.planned) x.planned = o.planned; if(!x.documents.length) flag('Radar',r.n,'Documents','No document links.'); return x; }).filter(Boolean);
  const radarEvents = S['Radar events'].rows.map(r=>{ const o = obj(RADAR_EV,r); const d = lines(o.document)[0]; return clean({topic:o.topic, when:o.when, order:o.order, kind:o.kind, title:o.title, detail:o.detail, document:d||undefined}); }).filter(e=>e.title);
  const library = {};
  LIBRARY.forEach(([name,key,cols])=>{ const r = sheetRows(book, name); if(!r){ library[key] = []; flag(name,'','','Sheet is missing (its section shows empty).'); return; }
    library[key] = r.rows.map(row=>{ const o = {}; cols.forEach(([h,k])=>{ const v = row.get(h); if(v!=='') o[k] = String(v); }); return o; }).filter(o=>Object.keys(o).length); });
  const db = {library, topics, workspace:allSig, publications, hasPublication:!!published, crisisEdition, signals, previousSignals, crisisAudiences, peerSignals, peerNames:settings.peer_names, executiveBrief:E.executiveBrief||'',
    newsAll:newsRows.map(nws), radarAll:radar,
    news:newsRows.filter(n=>n.stream!=='resolution').map(nws).filter(n=>n.live), resolutionNews:newsRows.filter(n=>n.stream==='resolution').map(nws).filter(n=>n.live),
    ssmTopics:ssm, srbResources:S.Resources.rows.map(r=>[r.get('Label'), r.get('URL')]).filter(r=>r[0]),
    radar:radar.filter(x=>x.live), radarClassification, radarEvents, intelligence, geopoliticsBriefs, geopoliticsContext, archiveBriefs, scheduleLabels, additionalScheduleTopics, frontDates,
    euroAreaPlaces:settings.euro_area_places, settings};
  return {db, issues};
}
function clean(o){ Object.keys(o).forEach(k=>{ if(o[k]===undefined || o[k]==='') delete o[k]; }); return o; }

/*PAGE-OMIT-START: no file handling in the page*/
/* ---------- .xlsx writer (stored ZIP, inline strings, frozen header row, bold headers) ---------- */
const CRC = (()=>{ const t = new Uint32Array(256); for(let n=0;n<256;n++){ let c = n; for(let k=0;k<8;k++) c = c&1 ? 0xEDB88320^(c>>>1) : c>>>1; t[n] = c>>>0; } return t; })();
const crc32 = b => { let c = 0xFFFFFFFF; for(let i=0;i<b.length;i++) c = CRC[(c^b[i])&255]^(c>>>8); return (c^0xFFFFFFFF)>>>0; };
const xmlEsc = s => String(s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'').replace(/[<>&"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c]));
const colName = i => { let s = ''; i++; while(i){ const m = (i-1)%26; s = String.fromCharCode(65+m)+s; i = Math.floor((i-1)/26); } return s; };
function writeXlsx(sheets){
  const enc = new TextEncoder(), files = [];
  const add = (name, text) => files.push({name, data:enc.encode(text)});
  const ws = sheets.map((s,i)=>{
    const widths = s.aoa[0].map((_,c)=>Math.min(70, Math.max(10, ...s.aoa.slice(0,60).map(r=>String(r[c]||'').split('\n')[0].length*0.9+2))));
    const rows = s.aoa.map((r,ri)=>'<row r="'+(ri+1)+'">'+r.map((v,ci)=>v===''||v==null ? '' : '<c r="'+colName(ci)+(ri+1)+'" t="inlineStr"'+(ri===0?' s="1"':' s="2"')+'><is><t xml:space="preserve">'+xmlEsc(v)+'</t></is></c>').join('')+'</row>').join('');
    add('xl/worksheets/sheet'+(i+1)+'.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"'+(i===0?' tabSelected="1"':'')+'>'+(s.name==='README'?'':'<pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/>')+'</sheetView></sheetViews><cols>'+widths.map((w,c)=>'<col min="'+(c+1)+'" max="'+(c+1)+'" width="'+w.toFixed(1)+'" customWidth="1"/>').join('')+'</cols><sheetData>'+rows+'</sheetData></worksheet>');
  });
  add('[Content_Types].xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'+sheets.map((_,i)=>'<Override PartName="/xl/worksheets/sheet'+(i+1)+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>').join('')+'</Types>');
  add('_rels/.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>');
  add('xl/workbook.xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>'+sheets.map((s,i)=>'<sheet name="'+xmlEsc(s.name)+'" sheetId="'+(i+1)+'" r:id="rId'+(i+1)+'"/>').join('')+'</sheets>'+'</workbook>');
  add('xl/_rels/workbook.xml.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+sheets.map((_,i)=>'<Relationship Id="rId'+(i+1)+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet'+(i+1)+'.xml"/>').join('')+'<Relationship Id="rId'+(sheets.length+1)+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>');
  add('xl/styles.xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFEBEBE6"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="3"><xf/><xf fontId="1" fillId="2" applyFont="1" applyFill="1"><alignment vertical="top" wrapText="1"/></xf><xf applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf></cellXfs></styleSheet>');
  // stored ZIP
  const parts = [], central = []; let off = 0;
  const u16 = n => [n&255, n>>8&255], u32 = n => [n&255, n>>8&255, n>>16&255, n>>>24&255];
  files.forEach(f=>{ const name = enc.encode(f.name), crc = crc32(f.data), size = f.data.length;
    const head = new Uint8Array([0x50,0x4b,3,4, ...u16(20), ...u16(0x0800), ...u16(0), ...u16(0), ...u16(0x21), ...u32(crc), ...u32(size), ...u32(size), ...u16(name.length), ...u16(0)]);
    parts.push(head, name, f.data);
    central.push(new Uint8Array([0x50,0x4b,1,2, ...u16(20), ...u16(20), ...u16(0x0800), ...u16(0), ...u16(0), ...u16(0x21), ...u32(crc), ...u32(size), ...u32(size), ...u16(name.length), ...u16(0), ...u16(0), ...u16(0), ...u16(0), ...u32(0), ...u32(off)]), name);
    off += head.length + name.length + size; });
  const cdSize = central.reduce((n,p)=>n+p.length,0);
  const end = new Uint8Array([0x50,0x4b,5,6, ...u16(0), ...u16(0), ...u16(files.length), ...u16(files.length), ...u32(cdSize), ...u32(off), ...u16(0)]);
  const all = [...parts, ...central, end], out = new Uint8Array(all.reduce((n,p)=>n+p.length,0)); let p = 0; all.forEach(a=>{ out.set(a,p); p += a.length; });
  return out;
}

/* ---------- .xlsx reader (browser: DecompressionStream + DOMParser) -> {name: aoa} ---------- */
async function readXlsx(buffer){
  const bytes = new Uint8Array(buffer), view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const u16 = i => view.getUint16(i,true), u32 = i => view.getUint32(i,true);
  let end = bytes.length-22; while(end>=Math.max(0,bytes.length-65557) && u32(end)!==0x06054b50) end--;
  if(end<Math.max(0,bytes.length-65557)) throw Error('This file is not an Excel .xlsx workbook.');
  const dec = new TextDecoder(), members = new Map(); let off = u32(end+16), total = 0;
  for(let i=0;i<u16(end+10);i++){
    if(u32(off)!==0x02014b50) throw Error('The workbook is damaged.');
    const method = u16(off+10), size = u32(off+20), outSize = u32(off+24), nl = u16(off+28), name = dec.decode(bytes.subarray(off+46, off+46+nl)), local = u32(off+42);
    const start = local+30+u16(local+26)+u16(local+28); total += outSize; if(total>64*1024*1024) throw Error('The workbook is too large to open in the browser.');
    members.set(name, {method, start, size}); off += 46+nl+u16(off+30)+u16(off+32);
  }
  const text = async name => { const m = members.get(name); if(!m) return null; const data = bytes.subarray(m.start, m.start+m.size);
    if(m.method===0) return dec.decode(data);
    if(m.method!==8) throw Error('Unsupported compression in '+name+'.');
    return dec.decode(await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()); };
  const parse = async name => { const t = await text(name); if(t==null) return null; const d = new DOMParser().parseFromString(t,'application/xml'); if(d.getElementsByTagName('parsererror').length) throw Error('Invalid XML in '+name+'.'); return d; };
  const nodes = (d,n) => d ? [...d.getElementsByTagNameNS('*',n)] : [];
  const shared = nodes(await parse('xl/sharedStrings.xml'),'si').map(si=>nodes(si,'t').map(t=>t.textContent).join(''));
  const rels = Object.fromEntries(nodes(await parse('xl/_rels/workbook.xml.rels'),'Relationship').map(r=>[r.getAttribute('Id'), r.getAttribute('Target')]));
  const book = {};
  for(const sh of nodes(await parse('xl/workbook.xml'),'sheet')){
    const target = rels[sh.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','id')]; if(!target) continue;
    const doc = await parse(target.startsWith('/') ? target.slice(1) : 'xl/'+target.replace(/^\.\//,''));
    const aoa = [];
    nodes(doc,'row').forEach(row=>{ const ri = Number(row.getAttribute('r'))-1; const r = aoa[ri] = aoa[ri] || [];
      nodes(row,'c').forEach(c=>{ const ref = (c.getAttribute('r')||'').match(/^[A-Z]+/); if(!ref) return; let ci = 0; for(const ch of ref[0]) ci = ci*26 + ch.charCodeAt(0)-64; ci--;
        const t = c.getAttribute('t'), v = (nodes(c,'v')[0]||{}).textContent;
        r[ci] = t==='s' ? shared[Number(v)] : t==='inlineStr' ? nodes(c,'t').map(x=>x.textContent).join('') : t==='b' ? v==='1' : t==='str'||t==='e' ? v : v==null ? '' : (isNaN(Number(v)) ? v : Number(v)); }); });
    for(let i=0;i<aoa.length;i++) aoa[i] = aoa[i] || [];
    book[sh.getAttribute('name')] = aoa;
  }
  return book;
}

/*PAGE-OMIT-END*/
const API = {fromSheets, SHEETS, LIBRARY, SEVERITIES, RISKS, TOPIC_PARENTS};
/*PAGE-OMIT-START: build tools only*/Object.assign(API, {toSheets, writeXlsx, readXlsx});/*PAGE-OMIT-END*/
if(typeof module!=='undefined' && module.exports) module.exports = API; else root.RMX = API;
})(typeof self!=='undefined' ? self : this);
