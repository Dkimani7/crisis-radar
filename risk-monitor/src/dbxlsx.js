/* Risk Monitor · workbook <-> page data.
   One sheet per thing, one row per item, one column per field. Used by the page (upload / download)
   and by tools/build.js (to make the starter workbook and to embed data in the page).
   Conventions: lists in a cell are separated by " | "; links and facts are one per line written "Label | URL";
   dates are YYYY-MM-DD (Excel dates are accepted too); TRUE/FALSE for yes/no. */
(function(root){
'use strict';
const SEP = ' | ';
const SEVERITIES = ['Critical','High','Watch','Low'];

/* ---------- sheet definitions: [header, key, note] ---------- */
const SIGNALS = [
 ['Signal ID','id','Unique within an edition, e.g. R45. Keep the same ID when a story is updated in a later edition.'],
 ['Headline','title','One line.'],
 ['First Publication Date','published','When the lead source first published it, UTC, e.g. 2026-11-17T20:54:00Z (or just the date).'],
 ['Summary','text','What happened, with sources in brackets.'],
 ['Why It Matters','reason','Why the desk cares, and why this severity.'],
 ['Source','source','Lead outlet name.'],
 ['Source URL','source_url','Lead article link.'],
 ['Severity','level','Critical, High, Watch or Low.'],
 ['Risk Type','areas','Topics this signal appears under: Geopolitics | Reputational | Cyber & fraud | Third parties | Countries | Peers.'],
 ['Signal Theme','theme','Optional short theme, e.g. Sanctions, Ransomware.'],
 ['Countries','geos','Every place the story concerns, separated by " | ".'],
 ['Santander Countries','santanderCountries','Only the Santander markets among them (see Markets sheet). Drives market status.'],
 ['Santander Impact','relevance','direct, indirect or context.'],
 ['Santander Entity','entity','e.g. Santander UK, Banco Santander Brasil. Optional.'],
 ['Santander Direct','direct','TRUE if Santander is named or directly affected (shown under "Santander only").'],
 ['Santander Role / Exposure','role','e.g. subject, counterparty, market exposure. Optional.'],
 ['Peers','peers','Peer banks involved, separated by " | " (names from Settings → peer_names).'],
 ['Peer Group','peerGroup','Optional, e.g. Spanish banks, UK banks.'],
 ['Third Parties','thirdParties','Vendors or providers involved, separated by " | ". Optional.'],
 ['Edition Date','edition_date','The edition this row belongs to (YYYY-MM-DD, must exist in Editions).'],
 ['Date Label','date','Short date shown on cards, e.g. 17 Nov.'],
 ['Place','place','Place line shown under the headline.'],
 ['Primary Topic','type','The single topic used for the card label.'],
 ['Stage','stage','confirmed, claimed, disputed …'],
 ['Tags','tags','Free tags separated by " | ".'],
 ['Other Sources','more_sources','More sources, one per line: Outlet | URL'],
 ['Peer View','peerView','TRUE to include under "Peers" on the Executive view.'],
];
const EDITIONS = [
 ['Edition Date','date','YYYY-MM-DD. The latest edition is the one shown.'],
 ['Label','label','e.g. 19 November 2026'],
 ['Window','window','e.g. 12–19 Nov 2026'],
 ['Window Start','start','YYYY-MM-DD'],
 ['As Of','asOf','e.g. 19 Nov 2026 · 05:11 CET'],
 ['Approval Status','approval_status','draft or approved'],
 ['Approved By','approved_by',''],
 ['Approved At (UTC)','approved_at','e.g. 2026-11-19T09:00:00Z'],
 ['Covers IDs','covers_ids','Signal IDs the approval covers, separated by " | ".'],
 ['Executive Brief','executiveBrief','Short paragraph at the top of the Executive view.'],
 ['Key Messages','messages','One message per line.'],
];
const SUMMARY_TABS = ['Executive','Geopolitics','Reputational','Cyber & fraud','Third parties','Countries','Peers','All signals'];
SUMMARY_TABS.forEach(t=>EDITIONS.push(['Summary: '+t,'summary:'+t,'Desk summary for '+t+'. Blank lines start new paragraphs.']));
const COUNTRY = [['Country','country','Market name, or "All markets" for the general note.'],['Note','note','Desk note shown on the Countries view.']];
const MARKETS = [['Market ID','id',''],['Market','label','Name as used in Santander Countries.'],['Role','role','e.g. Core market'],['Status','status','Leave blank: calculated (Red if any Critical, Amber if any High, Green otherwise). Type Red / Amber / Green to override.'],['Desk Note','detail','']];
const EVENTS = [
 ['Event ID','id','E + number.'],['Record Status','recordStatus','active or retired (retired events move to the archive list).'],
 ['Title','title','Full title.'],['Display Title','displayTitle','Short title used on the calendar. Optional.'],['Brief','brief','One or two lines shown on the calendar. Optional.'],
 ['Type','text','Group and status, e.g. Elections · scheduled'],['Date','date','YYYY-MM-DD'],['Date Label','dateLabel','e.g. 29 Nov, Late Nov'],
 ['Place','place','Places separated by " · "'],['Source','source','Outlet'],['Sources','sources','One per line: Outlet | URL'],
 ['Linked Signal','related','Signal ID this event relates to.'],['Extra Topics','extraTopics','Executive topics this event also belongs to, separated by " | ".']];
const VICTIMS = [
 ['Incident ID','id','BV + number.'],['Record Status','recordStatus','active or retired'],['Bank','title','Bank or banks affected.'],['Description','text',''],
 ['Date','date','e.g. 30 Sep 2026'],['Date Label','dateLabel','Optional'],['Place','place',''],['Attack Type','type','e.g. Intrusion, Data breach'],['Why It Matters','reason',''],
 ['Source','source',''],['Sources','sources','One per line: Outlet | URL'],['Linked Signal','related','Optional']];
const FRONT = [['Date','date','YYYY-MM-DD. Days to go are calculated from the edition date.'],['Kind','kind','e.g. Crisis checkpoint, Consultation closes'],['Title','title',''],['Opens','area','crisis or radar'],['Record ID','record','Event or radar item opened on click.']];
const INTEL = [['Topic','topic','Reputational, Cyber & fraud or Third parties'],['Group','group','Heading the card sits under.'],['Title','title',''],['Summary','summary',''],['Signal IDs','ids','Separated by " | "'],['Event IDs','eventIds','Separated by " | "']];
const BRIEFS = [['Group','group','e.g. Wars & trade, Elections'],['Title','title',''],['Tone','tone','Colour theme: energy, spain, us, brazil or blank.'],['Summary','summary',''],['Metrics','metrics','One per line: Label | Value'],['Facts','facts','One per line: Label | Detail (label starting "19 Nov" sorts by date)'],['Sources','sources','One per line: Label | URL']];
const NEWS = [['ID','id',''],['Place','place',''],['Type','type','Supervisory priorities, Speech, Publication or Guidance'],['Authority','authority',''],['Date','date','e.g. 18 Nov 2026'],['Title','title',''],['Text','text','']];
const RADAR = [['ID','id',''],['Place','place',''],['Authority','authority',''],['Title','title',''],['Opens','start','YYYY-MM-DD'],['Closes','close','YYYY-MM-DD or text such as "Closed · multiple papers"'],['Final','final','YYYY-MM-DD'],['Applies','apply','YYYY-MM-DD'],['Planned','planned','e.g. Q2 2027 for consultations not yet launched'],
 ['Summary','text',''],['What Changes','change',''],['Who Is Affected','scope',''],['What To Assess','assessment',''],['URL','url','Official page'],['Documents','documents','One per line: Label | URL'],['Topic','topic','supervisory or resolution'],['Audience','audience','si | small'],['Audience Label','audienceLabel','']];
const RADAR_EV = [['Topic','topic','supervisory or resolution'],['When','when','As shown, e.g. Q2 2027'],['Sort Date','order','YYYY-MM-DD or YYYY-MM'],['Kind','kind',''],['Title','title',''],['Detail','detail',''],['Document','document','Label | URL']];
const SETTINGS_KEYS = [
 ['news_edition','Date shown on Supervisory News'],['radar_edition','Regulatory Radar as-of date (YYYY-MM-DD)'],
 ['news_from_signals','Signal IDs also listed under Supervisory News, separated by " | "'],
 ['news_lead_id','Record opened by the News lead card'],['news_lead_eyebrow','News lead card label'],['news_lead_title','News lead card title'],['news_lead_meta','News lead card date line'],
 ['geopolitics_as_of','Date shown on the Geopolitics intelligence page'],
 ['front_checkpoint_label','Front page dark card: date'],['front_checkpoint_title','Front page dark card: title'],['front_checkpoint_text','Front page dark card: text'],
 ['front_headline','Front page headline'],['front_text','Front page standfirst'],['news_desk_title','Front page "Across the desk" news title'],
 ['executive_topics','Topics on the Executive view, separated by " | "'],['peer_names','Peer banks, separated by " | "'],['euro_area_places','Places counted as Euro area on the Radar, separated by " | "'],
 ['footer','Footer line']];
const SHEETS = [['Signals',SIGNALS],['Editions',EDITIONS],['Country notes',COUNTRY],['Markets',MARKETS],['Events',EVENTS],['Bank incidents',VICTIMS],['Front page',FRONT],['Intelligence',INTEL],['Briefs',BRIEFS],['News',NEWS],['Radar',RADAR],['Radar events',RADAR_EV],['Settings',null]];

/* ---------- helpers ---------- */
const list = v => v==null||v==='' ? [] : String(v).split(/\s*\|\s*/).map(s=>s.trim()).filter(Boolean);
const join = a => (a||[]).join(SEP);
const lines = v => v==null||v==='' ? [] : String(v).split(/\r?\n/).map(s=>s.trim()).filter(Boolean).map(l=>{ const i = l.indexOf(' | '); return i<0 ? [l,''] : [l.slice(0,i).trim(), l.slice(i+3).trim()]; });
const unlines = a => (a||[]).map(p=>p[0]+(p[1]!==undefined&&p[1]!==''?SEP+p[1]:'')).join('\n');
const bool = v => v===true || /^(true|yes|y|1|x)$/i.test(String(v==null?'':v).trim());
const pad = n => String(n).padStart(2,'0');
function cellText(v){
  if(v==null) return '';
  if(v instanceof Date){ return v.getFullYear()+'-'+pad(v.getMonth()+1)+'-'+pad(v.getDate()) + (v.getHours()||v.getMinutes() ? 'T'+pad(v.getHours())+':'+pad(v.getMinutes())+':00' : ''); }
  if(typeof v==='boolean') return v ? 'TRUE' : 'FALSE';
  return String(v).trim();
}
function sheetRows(XLSX, wb, name){
  const ws = wb.Sheets[name]; if(!ws) return null;
  const aoa = XLSX.utils.sheet_to_json(ws, {header:1, raw:true, defval:null, blankrows:false});
  if(!aoa.length) return {head:[], rows:[]};
  const head = aoa[0].map(h=>cellText(h));
  const rows = aoa.slice(1).map((r,i)=>({n:i+2, get:h=>{ const j = head.indexOf(h); return j<0 ? '' : cellText(r[j]); }, has:h=>head.includes(h)}))
    .filter(r=>head.some(h=>h && r.get(h)!==''));
  return {head, rows};
}

/* ---------- page data -> workbook ---------- */
function toWorkbook(db, XLSX){
  const wb = XLSX.utils.book_new();
  const add = (name, cols, rows, widths) => {
    const aoa = [cols.map(c=>c[0])].concat(rows.map(r=>cols.map(c=>{ const v = r[c[1]]; return v==null ? '' : v; })));
    const ws = XLSX.utils.aoa_to_sheet(aoa);
    ws['!cols'] = cols.map(c=>({wch: Math.min(60, Math.max(10, c[0].length+2, ...rows.slice(0,40).map(r=>String(r[c[1]]==null?'':r[c[1]]).split('\n')[0].length*0.6)))}));
    XLSX.utils.book_append_sheet(wb, ws, name);
  };
  const ce = db.crisisEdition, cur = ce.date;
  const markets = ce.markets.map(m=>m.label);
  const sigRow = (s, ed, isCur) => ({...s, edition_date:ed, areas:join(s.areas), geos:join(s.geos), tags:join(s.tags),
    santanderCountries: join(s.santanderCountries || (s.geos||[]).filter(g=>markets.includes(g))),
    source_url:(s.sources&&s.sources[0]||[])[1]||'', more_sources:unlines((s.sources||[]).slice(1)),
    direct: isCur ? ((db.crisisAudiences[s.id]||[])[0] ? 'TRUE' : 'FALSE') : (s.direct?'TRUE':''),
    peerView: isCur ? ((db.crisisAudiences[s.id]||[])[1] ? 'TRUE' : 'FALSE') : (s.peerView?'TRUE':''),
    peers: join(isCur ? db.peerSignals[s.id] : s.peers), peerGroup:join(s.peerGroup), thirdParties:join(s.thirdParties), entity:join(s.entity)});
  const prevDate = (ce.editions.find(e=>e.edition_date!==cur)||{}).edition_date || '';
  const leadMismatch = [...db.signals, ...db.previousSignals].filter(s=>s.sources && s.sources[0] && s.sources[0][0]!==s.source).map(s=>s.id);
  add('README', [['Read me','a']], readme(leadMismatch).map(a=>({a})));
  add('Signals', SIGNALS, db.signals.map(s=>sigRow(s,cur,true)).concat(db.previousSignals.map(s=>sigRow(s, s.edition_date||prevDate, false))));
  const edRows = ce.editions.map(e=>{
    if(e.edition_date===cur) return {date:cur, label:ce.label, window:ce.window, start:ce.start, asOf:ce.asOf, approval_status:ce.approval.status, approved_by:ce.approval.approved_by||'', approved_at:ce.approval.approved_at||'',
      covers_ids:join(ce.approval.covers_ids), executiveBrief:db.executiveBrief, messages:(ce.messages||[]).join('\n'), ...Object.fromEntries(SUMMARY_TABS.map(t=>['summary:'+t, (ce.summaries||{})[t]||'']))};
    return {date:e.edition_date, label:e.edition_label||'', window:e.window_label||'', start:e.start||'', asOf:e.asOf||'', approval_status:e.approval_status||'', approved_by:e.approved_by||'', approved_at:e.approved_at_utc||'', covers_ids:join(e.covers_ids), executiveBrief:e.executiveBrief||'', messages:(e.messages||[]).join('\n'), ...Object.fromEntries(SUMMARY_TABS.map(t=>['summary:'+t, (e.summaries||{})[t]||'']))};
  });
  add('Editions', EDITIONS, edRows);
  add('Country notes', COUNTRY, Object.entries(ce.country||{}).map(([k,v])=>({country:k==='_all'?'All markets':k, note:v})));
  add('Markets', MARKETS, ce.markets);
  const evAll = ce.events.concat(ce.retired.filter(r=>/^E/.test(r.id)));
  add('Events', EVENTS, evAll.map(e=>({...e, displayTitle:(db.scheduleLabels[e.id]||[])[0]||'', brief:(db.scheduleLabels[e.id]||[])[1]||'', sources:unlines(e.sources), extraTopics:join(db.additionalScheduleTopics[e.id])})));
  const bvAll = ce.victims.concat(ce.retired.filter(r=>!/^E/.test(r.id)));
  add('Bank incidents', VICTIMS, bvAll.map(v=>({...v, sources:unlines(v.sources)})));
  add('Front page', FRONT, db.frontDates);
  add('Intelligence', INTEL, Object.entries(db.intelligence).flatMap(([topic, rows])=>rows.map(r=>({topic, group:r[0], title:r[1], summary:db.archiveBriefs[r[1]]||'', ids:join(r[2]), eventIds:join(r[5])}))));
  add('Briefs', BRIEFS, db.geopoliticsBriefs.map(b=>({group:b[0], title:b[1], summary:b[2], facts:unlines(b[3]), sources:unlines(b[4]), tone:(db.geopoliticsContext[b[1]]||{}).tone||'', metrics:unlines((db.geopoliticsContext[b[1]]||{}).metrics)})));
  add('News', NEWS, db.news);
  add('Radar', RADAR, db.radar.map(r=>({...r, documents:unlines(r.documents), topic:(db.radarClassification[r.id]||{}).topic||'', audience:join((db.radarClassification[r.id]||{}).audience), audienceLabel:(db.radarClassification[r.id]||{}).label||''})));
  add('Radar events', RADAR_EV, db.radarEvents.map(e=>({...e, document:e.document?unlines([e.document]):''})));
  const st = db.settings;
  add('Settings', [['Key','k'],['Value','v'],['What it does','n']], SETTINGS_KEYS.map(([k,n])=>({k, v:Array.isArray(st[k])?join(st[k]):(st[k]==null?'':st[k]), n})));
  return wb;
}
function readme(leadMismatch){
  const out = [
   'RISK MONITOR · DATA WORKBOOK',
   'This workbook holds everything the Risk Monitor page shows. Edit it in Excel, save, then in the page click the settings (gear) icon → Upload Excel. No code or AI is needed.',
   '',
   'HOW TO PUBLISH A NEW CRISIS EDITION',
   '1. Editions: add a row with the new Edition Date (YYYY-MM-DD), label, window, summaries and approval. The latest date is the edition shown.',
   '2. Signals: add one row per story with that Edition Date. Keep the Signal ID when a story continues from last week, so history links up.',
   '3. Events / Bank incidents: add new rows; set Record Status to retired for items that are over (they move to the archive list).',
   '4. Save, upload in the page, read the "Checks" list in the panel and fix anything flagged, then upload again.',
   '5. To share a page that opens with this data built in, click "Save page with this data" in the panel and send that HTML file.',
   '',
   'RULES',
   '• One sheet per thing, one row per item. Row 1 holds the column names: do not rename them.',
   '• Lists inside a cell are separated by " | ", e.g. Spain | Portugal.',
   '• Links and facts go one per line inside the cell (Alt+Enter in Excel), written "Label | URL".',
   '• Dates: YYYY-MM-DD. Yes/no columns: TRUE or FALSE.',
   '• Market status (Red / Amber / Green) is calculated from Santander Countries and Severity unless you type an override in Markets → Status.',
   '• Edition history is built from the Signals rows of every edition. There is no separate history sheet to maintain.',
   '',
   'COLUMNS'];
  SHEETS.forEach(([name, cols])=>{ out.push(''); out.push(name.toUpperCase());
    (cols || SETTINGS_KEYS.map(([k,n])=>[k,k,n])).forEach(c=>out.push('  '+c[0]+(c[2]?' — '+c[2]:''))); });
  if(leadMismatch && leadMismatch.length) out.push('', 'NOTE: for '+leadMismatch.join(', ')+' the first link label differs from Source; the label is kept in Other Sources.');
  return out;
}

/* ---------- workbook -> page data (+ checks) ---------- */
function fromWorkbook(wb, XLSX){
  const issues = [], need = name => { const r = sheetRows(XLSX, wb, name); if(!r){ issues.push({sheet:name, row:'', col:'', msg:'Sheet is missing.', fatal:true}); return {head:[],rows:[]}; } return r; };
  const flag = (sheet,row,col,msg,fatal) => issues.push({sheet,row,col,msg,fatal:!!fatal});
  const S = {}; SHEETS.forEach(([n])=>S[n] = need(n));
  // header check
  SHEETS.forEach(([n,cols])=>{ if(!cols || !S[n].head.length) return; cols.forEach(c=>{ if(!S[n].head.includes(c[0])) flag(n,1,c[0],'Column is missing (the page will treat it as blank).'); }); });
  const obj = (sheet, cols, r) => Object.fromEntries(cols.map(([h,k])=>[k, r.get(h)]));
  // settings
  const set = {}; S.Settings.rows.forEach(r=>{ const k = r.get('Key'); if(k) set[k] = r.get('Value'); });
  const settings = {...set, news_from_signals:list(set.news_from_signals), executive_topics:list(set.executive_topics), peer_names:list(set.peer_names), euro_area_places:list(set.euro_area_places)};
  if(!settings.executive_topics.length) settings.executive_topics = ['Geopolitics','Reputational','Cyber & fraud','Third parties','Countries','Peers'];
  // editions
  const eds = S.Editions.rows.map(r=>({...obj('Editions',EDITIONS,r), _n:r.n})).filter(e=>e.date);
  eds.forEach(e=>{ if(!/^\d{4}-\d{2}-\d{2}$/.test(e.date)) flag('Editions',e._n,'Edition Date','"'+e.date+'" is not a date (YYYY-MM-DD).',true); });
  eds.sort((a,b)=>b.date.localeCompare(a.date));
  const E = eds[0] || {}; if(!eds.length) flag('Editions','','','No editions found.',true);
  const prev = eds[1];
  // signals
  const markets = S.Markets.rows.map(r=>obj('Markets',MARKETS,r)).filter(m=>m.label);
  const mk = new Set(markets.map(m=>m.label)), seen = {};
  const topics = new Set(settings.executive_topics);
  const allSig = S.Signals.rows.map(r=>{
    const o = obj('Signals',SIGNALS,r), n = r.n;
    if(!o.id){ flag('Signals',n,'Signal ID','Row has no Signal ID; skipped.'); return null; }
    if(!o.edition_date) o.edition_date = E.date;
    if(!eds.some(e=>e.date===o.edition_date)) flag('Signals',n,'Edition Date','Edition '+o.edition_date+' is not in the Editions sheet.');
    const key = o.edition_date+'|'+o.id; if(seen[key]) flag('Signals',n,'Signal ID',o.id+' appears twice in edition '+o.edition_date+' (rows '+seen[key]+' and '+n+').'); seen[key] = n;
    if(!SEVERITIES.includes(o.level)) flag('Signals',n,'Severity','"'+o.level+'" is not one of '+SEVERITIES.join(', ')+'.');
    if(!o.title) flag('Signals',n,'Headline','Headline is empty.');
    const areas = list(o.areas); areas.filter(a=>!topics.has(a)).forEach(a=>flag('Signals',n,'Risk Type','"'+a+'" is not an Executive topic (Settings → executive_topics).'));
    const sc = list(o.santanderCountries); sc.filter(c=>!mk.has(c)).forEach(c=>flag('Signals',n,'Santander Countries','"'+c+'" is not in the Markets sheet.'));
    const sources = (o.source || o.source_url) ? [[o.source, o.source_url]] : [];
    const more = lines(o.more_sources); sources.push(...more);
    sources.forEach(([l,u])=>{ if(u && !/^https?:\/\//i.test(u)) flag('Signals',n,'Sources','"'+u+'" is not a web link.'); });
    if(!o.source_url) flag('Signals',n,'Source URL','No source link.');
    if(o.published && isNaN(new Date(o.published))) flag('Signals',n,'First Publication Date','"'+o.published+'" is not a date.');
    const s = {id:o.id, title:o.title, text:o.text, level:o.level, source:o.source, date:o.date, type:o.type, areas, geos:list(o.geos), place:o.place, stage:o.stage, reason:o.reason, sources, tags:list(o.tags), relevance:o.relevance, published:o.published,
      santanderCountries:sc, theme:o.theme, entity:list(o.entity), role:o.role, peerGroup:list(o.peerGroup), thirdParties:list(o.thirdParties), edition_date:o.edition_date, _direct:bool(o.direct), _peerView:bool(o.peerView), _peers:list(o.peers)};
    return s;
  }).filter(Boolean);
  const signals = allSig.filter(s=>s.edition_date===E.date);
  const previousSignals = allSig.filter(s=>s.edition_date!==E.date);
  const crisisAudiences = {}, peerSignals = {};
  signals.forEach(s=>{ crisisAudiences[s.id] = [s._direct, s._peerView]; peerSignals[s.id] = s._peers; });
  previousSignals.forEach(s=>{ s.direct = s._direct; s.peerView = s._peerView; s.peers = s._peers; });
  allSig.forEach(s=>{ delete s._direct; delete s._peerView; delete s._peers; });
  const sigIds = new Set(allSig.map(s=>s.id));
  // events, bank incidents
  const evRows = S.Events.rows.map(r=>({...obj('Events',EVENTS,r), _n:r.n})).filter(e=>e.id);
  const scheduleLabels = {}, additionalScheduleTopics = {};
  const ev = evRows.map(e=>{ if(e.displayTitle||e.brief) scheduleLabels[e.id] = [e.displayTitle||e.title, e.brief||e.text]; const xt = list(e.extraTopics); if(xt.length) additionalScheduleTopics[e.id] = xt;
    if(e.related && !sigIds.has(e.related)) flag('Events',e._n,'Linked Signal',e.related+' is not a Signal ID.');
    if(e.date && !/^\d{4}-\d{2}-\d{2}$/.test(e.date)) flag('Events',e._n,'Date','"'+e.date+'" is not YYYY-MM-DD (it will show as written).');
    return clean({id:e.id, title:e.title, text:e.text, date:e.date, dateLabel:e.dateLabel, place:e.place, source:e.source, related:e.related||null, sources:lines(e.sources), recordStatus:e.recordStatus||'active'}); });
  const bv = S['Bank incidents'].rows.map(r=>({...obj('Bank incidents',VICTIMS,r), _n:r.n})).filter(v=>v.id).map(v=>clean({id:v.id, title:v.title, text:v.text, date:v.date, dateLabel:v.dateLabel, place:v.place, type:v.type, reason:v.reason, source:v.source, sources:lines(v.sources), related:v.related||null, recordStatus:v.recordStatus||'active'}));
  const country = {}; S['Country notes'].rows.forEach(r=>{ const c = r.get('Country'); if(c) country[c==='All markets'?'_all':c] = r.get('Note'); });
  const summaries = Object.fromEntries(SUMMARY_TABS.map(t=>[t, E['summary:'+t]||'']).filter(([,v])=>v));
  const history = allSig.map(s=>({edition_date:s.edition_date, id:s.id, sev:s.level, status:'active', headline:s.title})).sort((a,b)=>b.edition_date.localeCompare(a.edition_date));
  const editions = eds.map(e=>e.date===E.date ? {edition_date:e.date, edition_label:e.label, window_label:e.window, approval_status:e.approval_status, approved_by:e.approved_by||null, approved_at_utc:e.approved_at||null}
    : {edition_date:e.date, edition_label:e.label, window_label:e.window, approval_status:e.approval_status, approved_by:e.approved_by||null, approved_at_utc:e.approved_at||null});
  const crisisEdition = {label:E.label, window:E.window, start:E.start, date:E.date, asOf:E.asOf,
    approval:{status:E.approval_status||'draft', approved_by:E.approved_by||null, approved_at:E.approved_at||null, covers_ids:list(E.covers_ids)},
    summaries, messages:String(E.messages||'').split(/\r?\n/).map(s=>s.trim()).filter(Boolean),
    markets: markets.map(m=>({id:m.id||m.label, label:m.label, role:m.role, status:m.status?m.status.toLowerCase():null, detail:m.detail})),
    events: ev.filter(e=>e.recordStatus!=='retired'), victims: bv.filter(v=>v.recordStatus!=='retired'),
    retired: ev.filter(e=>e.recordStatus==='retired').concat(bv.filter(v=>v.recordStatus==='retired')), history, editions, country};
  if(E.approval_status==='approved'){ const cov = new Set(list(E.covers_ids)); const miss = signals.filter(s=>!cov.has(s.id)).map(s=>s.id); if(miss.length) flag('Editions','','Covers IDs','Approval does not cover '+miss.join(', ')+': the summary needs re-approval.'); }
  // other sheets
  const frontDates = S['Front page'].rows.map(r=>obj('Front page',FRONT,r)).filter(f=>f.title);
  const intelligence = {}, archiveBriefs = {};
  S.Intelligence.rows.forEach(r=>{ const o = obj('Intelligence',INTEL,r); if(!o.topic||!o.title) return; (intelligence[o.topic] = intelligence[o.topic]||[]).push([o.group, o.title, list(o.ids), null, null, list(o.eventIds)]); if(o.summary) archiveBriefs[o.title] = o.summary;
    list(o.ids).filter(id=>!sigIds.has(id)).forEach(id=>flag('Intelligence',r.n,'Signal IDs',id+' is not a Signal ID.')); });
  const geopoliticsBriefs = [], geopoliticsContext = {};
  S.Briefs.rows.forEach(r=>{ const o = obj('Briefs',BRIEFS,r); if(!o.title) return; geopoliticsBriefs.push([o.group, o.title, o.summary, lines(o.facts), lines(o.sources)]);
    if(o.tone || o.metrics) geopoliticsContext[o.title] = {tone:o.tone||'neutral', metrics:lines(o.metrics)}; });
  const news = S.News.rows.map(r=>obj('News',NEWS,r)).filter(n=>n.id);
  const radarClassification = {};
  const radar = S.Radar.rows.map(r=>{ const o = obj('Radar',RADAR,r); if(!o.id) return null;
    radarClassification[o.id] = {topic:o.topic||'supervisory', audience:list(o.audience).length?list(o.audience):['si','small'], label:o.audienceLabel||''};
    const x = {id:o.id, place:o.place, authority:o.authority, title:o.title, close:o.close||null, final:o.final||null, apply:o.apply||null, text:o.text, url:o.url, change:o.change, scope:o.scope, assessment:o.assessment, documents:lines(o.documents)};
    if(o.start) x.start = o.start; if(o.planned) x.planned = o.planned; if(!x.documents.length) flag('Radar',r.n,'Documents','No document links.'); return x; }).filter(Boolean);
  const radarEvents = S['Radar events'].rows.map(r=>{ const o = obj('Radar events',RADAR_EV,r); const d = lines(o.document)[0]; return clean({topic:o.topic, when:o.when, order:o.order, kind:o.kind, title:o.title, detail:o.detail, document:d||undefined}); }).filter(e=>e.title);
  const db = {crisisEdition, signals, previousSignals, news, radar, radarClassification, radarEvents, crisisAudiences, peerSignals, peerNames:settings.peer_names, executiveBrief:E.executiveBrief||'', executiveTopics:settings.executive_topics,
    intelligence, geopoliticsBriefs, geopoliticsContext, archiveBriefs, scheduleLabels, additionalScheduleTopics, frontDates, euroAreaPlaces:settings.euro_area_places, settings};
  return {db, issues};
}
function clean(o){ Object.keys(o).forEach(k=>{ if(o[k]===undefined || o[k]==='') delete o[k]; }); return o; }

const API = {toWorkbook, fromWorkbook, SHEETS, SEVERITIES};
if(typeof module!=='undefined' && module.exports) module.exports = API; else root.RMX = API;
})(typeof self!=='undefined' ? self : this);
