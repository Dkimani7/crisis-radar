/* ===== Risk Monitor data layer =====
   One file. The page carries the desk's data as plain rows (#rm-db): every sheet of the former workbook, drafts included.
   Readers see the last published edition only. The workspace (open with ?workspace, from the gear menu) edits the rows
   and saves them back into this same file. It has no code that downloads or builds files. */
const RM_BUILT=(()=>{try{return JSON.parse(document.getElementById('rm-db').textContent);}catch(e){return null;}})();
// a reader copy (downloaded at Publish) has no Workshop and never opens in editing mode
const RM_EDITOR_LIVE=/[?&]workspace(?:[=&]|$)/.test(location.search)&&!(RM_BUILT&&RM_BUILT.meta&&RM_BUILT.meta.reader);
// changes made in the workspace but not yet written into the file are kept in this browser until they are
const RM_UNSAVED=(()=>{if(!RM_EDITOR_LIVE)return null;try{const u=JSON.parse(localStorage.getItem('risk-monitor.unsaved')||'null');
 return u&&u.book&&String(u.at)>String((RM_BUILT&&RM_BUILT.meta&&(RM_BUILT.meta.saved_at||RM_BUILT.meta.updated_at))||'')?u:null;}catch(e){return null;}})();
const RM_BOOK=RM_UNSAVED?RM_UNSAVED.book:(RM_BUILT?RM_BUILT.book:null);
const RM_META=(RM_BUILT&&RM_BUILT.meta)||{};
function rmAsDate(v){if(typeof v==='number'&&isFinite(v)){const d=new Date(Date.UTC(1899,11,30)+Math.floor(v)*864e5);return d.toISOString().slice(0,10);}const s=String(v??'').trim();return /^\d{4}-\d{2}-\d{2}$/.test(s)?s:'';}
function rmRecords(book,name){const rows=book[name]||[];if(!rows.length)return [];const h=rows[0].map(x=>String(x).trim());return rows.slice(1).filter(r=>r.some(x=>x!==''&&x!=null)).map(r=>Object.fromEntries(h.map((k,i)=>[k,r[i]??''])));}
function rmEditionDates(book){return rmRecords(book,'Editions').map(e=>rmAsDate(e['Edition Date'])).filter(Boolean).sort();}
function rmShownEdition(book){const p=rmRecords(book,'Publications'),last=p.length?rmAsDate(p[p.length-1]['Edition Date']):'',d=rmEditionDates(book);return d.includes(last)?last:(d[d.length-1]||'');}
// what readers get: the published edition plus history; the workspace's drafts and bin stay out of the reader's view
function rmReaderBook(book){
 const out={...book},sig=book.Signals||[];
 if(sig.length&&rmRecords(book,'Published edition').length){
  const h=sig[0].map(x=>String(x).trim()),ie=h.indexOf('Edition Date'),iw=h.indexOf('Workspace Status'),shown=rmShownEdition(book);
  const st=r=>iw>=0?String(r[iw]??'').trim():'';
  out.Signals=[sig[0],...sig.slice(1).filter(r=>((ie<0?'':rmAsDate(r[ie]))<shown||st(r)==='Archive')&&st(r)!=='Bin')];   // archived items stay searchable
 }
 return out;
}
const RM_EMBED=RM_BOOK?{book:RM_EDITOR_LIVE?RM_BOOK:rmReaderBook(RM_BOOK),meta:RM_META}:null;
const RM_FROM_FILE=false;
const DB_EMBEDDED=(()=>{if(!RM_EMBED)return null;const {db,issues}=RMX.fromSheets(RM_EMBED.book);db._meta={...(RM_EMBED.meta||{}),issues};return db;})();
let DB=DB_EMBEDDED,DATA_SOURCE={kind:RM_FROM_FILE?'file':'embedded',name:'Risk Monitor data',at:RM_META.saved_at||RM_META.updated_at,issues:DB_EMBEDDED?DB_EMBEDDED._meta.issues:[]};
try{localStorage.removeItem('risk-monitor.data.v2');}catch(e){}   // uploads from earlier versions are no longer used
function lastPublication(){return (DB.publications||[]).slice(-1)[0]||null;}
function stampText(at){const m=/^(\d{4}-\d{2}-\d{2})(?:[ T](\d{1,2}:\d{2}))?/.exec(String(at||''));return m?shortDate(m[1])+' '+m[1].slice(0,4)+(m[2]?', '+m[2]:''):String(at||'');}
function editionState(){const p=lastPublication();if(p)return 'Published '+stampText(p.at)+(p.by?' by '+p.by:'');return (crisisEdition.approval||{}).status==='approved'?'Approved edition':'Draft edition';}
function frontPicks(){return signals.filter(s=>s.frontOrder).sort((a,b)=>a.frontOrder-b.frontOrder);}
function frontHeadline(){const p=frontPicks();return DB.settings.front_headline||(p[0]?(p[0].shortTitle||p[0].title):'');}
function frontLeadHTML(){
 const p=frontPicks();if(!p.length)return frontParagraphs(DB.settings.front_text);
 const first=t=>{const m=String(t||'').match(/^.{40,260}?[.!?](?=\s|$)/);return m?m[0]:String(t||'').slice(0,220).replace(/\s+\S*$/,'')+'…';};
 return p.map(s=>{const label=(s.entity&&s.entity[0])||(s.peers&&s.peers[0])||s.shortTitle||s.title;
  return '<p><strong>'+esc(label)+'.</strong> '+esc(first(s.text)||s.assessment||s.reason||'')+' <a class="link front-more" href="#crisis/incident/'+esc(s.id)+'">More →</a></p>';}).join('');
}
function secPdfItems(){return [...(DB.news||[]),...(DB.resolutionNews||[])].filter(n=>n.pdfLive).map(n=>({...n,_sec:'news'})).concat((DB.radar||[]).filter(r=>r.pdfLive).map(r=>({...r,_sec:'radar'})));}
function pdfItems(){return signals.filter(s=>s.pdf).sort((a,b)=>(a.pdfOrder??999)-(b.pdfOrder??999)).concat(secPdfItems());}
const MONTHS_SHORT=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
function shortDate(iso){const d=new Date(iso+'T12:00:00Z');return isNaN(d)?String(iso||''):d.getUTCDate()+' '+MONTHS_SHORT[d.getUTCMonth()];}
function frontEvents(){
 return (DB.frontDates||[]).filter(f=>/^\d{4}-\d{2}-\d{2}$/.test(f.date||'')).map(f=>{
  const days=Math.round((new Date(f.date+'T12:00:00Z')-new Date(crisisEdition.date+'T12:00:00Z'))/864e5);
  return [String(days),shortDate(f.date),f.kind||'',f.title||'',f.area||'crisis',f.record||''];
 }).filter(e=>Number(e[0])>=0);
}
function newsList(){
 const year=String(crisisEdition.date||'').slice(0,4);
 return (DB.news||[]).concat((DB.settings.news_from_signals||[]).map(id=>signals.find(x=>x.id===id)).filter(Boolean).map(item=>
  ({...item,id:'supervisory-'+item.id,authority:item.source,type:'Publication',date:item.date+' '+year,level:undefined})));
}
function resolutionList(){
 return (DB.resolutionNews||[]).concat(radar.filter(item=>(DB.settings.resolution_from_radar||[]).includes(item.id)).map(item=>({
  id:'resolution-'+item.id,place:item.place,authority:item.authority,title:item.title,
  type:item.planned?'Planned consultation':'Consultation',date:item.planned||'6 Jul 2026 · Consultation closed',
  text:item.change+' '+item.text,sources:item.documents})));
}
function nextRadarClose(){
 const open=DB.radar.filter(x=>/^\d{4}-\d{2}-\d{2}$/.test(x.close||'')&&x.close>=DB.settings.radar_edition).sort((a,b)=>a.close.localeCompare(b.close))[0];
 if(!open)return 'No open consultation';
 const f=(DB.frontDates||[]).find(x=>x.record===open.id);
 return esc(shortDate(open.close)+' · '+(f?f.title:open.title));
}
function frontParagraphs(text){
 return String(text||'').split(/\r?\n/).map(l=>l.trim()).filter(Boolean).map(l=>{const i=l.indexOf(' | ');return '<p>'+(i<0?esc(l):'<strong>'+esc(l.slice(0,i))+'</strong> '+esc(l.slice(i+3)))+'</p>';}).join('');
}
function madridParts(d){return Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Madrid',day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZoneName:'short'}).formatToParts(d).map(p=>[p.type,p.value]));}
function stamp(iso){if(!iso)return '';const d=new Date(iso);if(isNaN(d))return String(iso);const p=madridParts(d);return p.day+' '+p.month+' '+p.year+', '+p.hour+':'+p.minute+' '+p.timeZoneName;}

/* apply a new data set without reloading the page */
function applyDB(db,source){
 DB=db;DATA_SOURCE=source;
 edition=DB.settings.news_edition;crisisEdition=DB.crisisEdition;signals=DB.signals;previousSignals=DB.previousSignals;radar=DB.radar;radarEdition=DB.settings.radar_edition;
 crisisAudiences=DB.crisisAudiences;euroAreaPlaces=new Set(DB.euroAreaPlaces);radarClassification=DB.radarClassification;radarEvents=DB.radarEvents;executiveBrief=DB.executiveBrief;
 peerNames=DB.peerNames;peerSignals=DB.peerSignals;intelligence=DB.intelligence;geopoliticsBriefs=DB.geopoliticsBriefs;geopoliticsContext=DB.geopoliticsContext;
 archiveBriefs=DB.archiveBriefs;scheduleLabels=DB.scheduleLabels;additionalScheduleTopics=DB.additionalScheduleTopics;srbResources=DB.srbResources;ssmTopics=DB.ssmTopics;ssmWorkplan=DB.settings.ssm_workplan_url;
 news=newsList();resolutionNews=resolutionList();events=frontEvents();
 crisisLists={'Events calendar':crisisEdition.events,'Bank incidents':crisisEdition.victims};
 crisisGeos=[...new Set([...signals.flatMap(x=>x.geos),...crisisEdition.markets.map(m=>m.label)])].sort();
 crisisHigh=signals.filter(x=>x.level==='High').length;
 crisisThreat=signals.some(x=>x.level==='Critical')?'Severe':crisisHigh>=3?'Elevated':crisisHigh?'Guarded':'Low';
 catalog={crisis:signals,news:[...news,...resolutionNews],radar};
 if(typeof bundledHighlights!=='undefined'){crisisAssessments=Object.fromEntries(DB.signals.filter(s=>s.assessment).map(s=>[s.id,s.assessment]));bundledHighlights=Object.fromEntries(DB.signals.concat(DB.previousSignals).filter(s=>s.shortTitle).map(s=>[s.id,s.shortTitle]));}
 if(typeof buildResearchRows==='function'){researchPack=researchFromDB();researchRows=buildResearchRows();researchRecords=new Map(Object.values(researchRows).flat().map(row=>[row.id,row]));}
 crisisCalendarMonth=new Date(crisisEdition.date.slice(0,7)+'-01');calAnchor=crisisEdition.date;
 if(state.crisis.region&&!crisisGeos.includes(state.crisis.region))setCrisisCountry('');
 saved.clear();briefKey='risk-monitor.crisis.brief.'+crisisEdition.date;reportKey=briefKey+'.report';
 Object.assign(reportDraft,{title:'Crisis Management Brief',summary:null,notes:{},adjustments:{},threat:true,sources:true,events:false});
 try{for(const id of JSON.parse(localStorage.getItem(briefKey)||'[]'))if(signals.some(x=>x.id===id))saved.add(id);const draft=JSON.parse(localStorage.getItem(reportKey)||'null');if(draft)Object.assign(reportDraft,draft);}catch{}
}


/* ----- settings drawer (gear icon) ----- */
const settingsDialog=document.getElementById('settings-drawer');
const settingsButton=document.getElementById('open-settings');
function paintGear(){const dot=settingsButton&&settingsButton.querySelector('.gear-dot');if(dot)dot.hidden=!(DATA_SOURCE.issues||[]).length;}
function settingsPanel(msg,bad,pending){
 const issues=pending||DATA_SOURCE.issues||[];
 const count=(n,w)=>n+' '+w+(n===1?'':'s');
 const ap=crisisEdition.approval||{};
 const rows=[
  ['Signals',count(signals.length,'row')+' in this edition'+(previousSignals.length?' · '+previousSignals.length+' in earlier editions':'')],
  ['Editions',count(crisisEdition.editions.length,'edition')+' · showing '+crisisEdition.label],
  ['Events',count(crisisEdition.events.length,'active event')+' · '+crisisEdition.retired.filter(x=>/^E/.test(x.id)).length+' retired'],
  ['Bank incidents',count(crisisEdition.victims.length,'active incident')+' · '+crisisEdition.retired.filter(x=>!/^E/.test(x.id)).length+' retired'],
  ['Markets',count(crisisEdition.markets.length,'market')],
  ['Intelligence',count(Object.values(intelligence).flat().length,'card')+' · '+count(geopoliticsBriefs.length,'geopolitics brief')],
  ['News',DB.news.length+' supervisory · '+DB.resolutionNews.length+' resolution · '+ssmTopics.reduce((n,t)=>n+t[1].length,0)+' SSM priority items'],
  ['Radar',count(radar.length,'item')+' · '+radarEvents.length+' calendar '+(radarEvents.length===1?'entry':'entries')]
 ];
 settingsDialog.innerHTML='<div class="row"><h2 id="settings-title">Settings</h2><form method="dialog"><button aria-label="Close settings">×</button></form></div>'+
  (msg?'<p class="set-msg'+(bad?' bad':'')+'" role="status">'+esc(msg)+'</p>':'')+
  '<section class="set-sec"><div class="eyebrow">Showing</div><h3>'+esc(DATA_SOURCE.name||'Built-in data')+'</h3><p class="meta">'+'Saved inside this page'+(DATA_SOURCE.at?' · '+esc(stamp(DATA_SOURCE.at)):'')+'</p>'+
  '<p>Crisis edition <b>'+esc(crisisEdition.label)+'</b> · '+esc(crisisEdition.window)+' · <span class="status '+(ap.status==='approved'?'green':'amber')+'"><span class="dot"></span>'+esc(ap.status==='approved'?'Approved'+(ap.approved_by?' by '+ap.approved_by:''):'Draft · pending approval')+'</span></p></section>'+
  (typeof RM_HAS_WORKSHOP==='undefined'?'':  '<section class="set-sec"><h3>Workshop</h3><p>News selection, topics and publishing are all done in the Workshop, inside this file. Use Microsoft Edge or Google Chrome: the first time you save, the browser asks which file to save into. Choose this one.</p>'+
  '<p><a class="action" href="'+esc(location.pathname)+'?workspace#workshop">Open the Workshop</a></p></section>')+
  '<section class="set-sec"><h3>Checks <span class="meta">('+issues.length+')</span></h3>'+
  (issues.length?'<ul class="set-checks">'+issues.slice(0,200).map(i=>'<li'+(i.fatal?' class="red"':'')+'><b>'+esc([i.sheet,i.row?'row '+i.row:'',i.col].filter(Boolean).join(' · '))+'</b> '+esc(i.msg)+(i.fatal?' <b>(not loaded)</b>':'')+'</li>').join('')+'</ul>'+(issues.length>200?'<p class="meta">Showing the first 200.</p>':'')
   :'<p class="meta">No problems found. Every row passed the checks.</p>')+'</section>'+
  '<section class="set-sec"><h3>What is loaded</h3><table class="set-table"><tbody>'+rows.map(([k,v])=>'<tr><th scope="row">'+esc(k)+'</th><td>'+esc(v)+'</td></tr>').join('')+'</tbody></table></section>'+
  (typeof RM_HAS_WORKSHOP==='undefined'?'':  '<section class="set-sec"><h3>How to publish a new edition</h3><ol class="set-steps"><li>Open the Workshop (the tools icon next to this gear).</li><li>Bring in new news under <b>Excel</b> → <b>Paste from Excel</b>.</li><li>In each area (Front page, Crisis, S&amp;R News, Radar): review <b>New updates</b> (add to dashboard or bin) and <b>Existing material</b> (keep or archive); tick what goes in the report; tag topics; check <b>Preview</b>.</li><li>Press <b>Publish</b>. The file saves itself; share this one file.</li></ol></section>');
 if(!settingsDialog.open)settingsDialog.showModal();
 settingsButton.setAttribute('aria-expanded','true');
}
settingsButton.addEventListener('click',()=>settingsPanel());
settingsDialog.addEventListener('close',()=>{settingsButton.setAttribute('aria-expanded','false');settingsButton.focus();});

/* ----- research library: the workbook's library sheets, in the shape the research pages read ----- */
function researchFromDB(){
 const L=DB.library||{},rows=k=>L[k]||[],n=v=>v===''||v==null||isNaN(Number(v))?null:Number(v),yes=v=>/^true$/i.test(String(v||''));
 const pair=v=>{const t=String(v||''),i=t.indexOf(' | ');return i<0?null:[t.slice(0,i),t.slice(i+3)];};
 const INSTR={'Level 1 law':'law','RTS / ITS / delegated act':'l2','EBA guidelines':'gl','ECB guide':'guide','Consultation':'cp','Opinion / response':'op','Policy / communication':'pol','Supervisory publication':'sp','Basel standard':'std'};
 const STAGES=['Consultation or proposal','Negotiation','Political agreement','Adopted or final','Applies'];
 const RES={'Supervisor won':'ecb','Bank won':'bank','Mixed':'part','Withdrawn':'disc','Pending':'pend','Not stated':'unk'};
 const srep=rows('srep'),kv=Object.fromEntries(srep.filter(r=>r.key).flatMap(r=>[[r.key,n(r.value)],...(r.prev?[[r.key+'Prev',n(r.prev)]]:[])]));
 const sources=srep.filter(r=>r.section==='Sources').map(r=>[r.value,r.note]);
 const hist=name=>{const h=rows('p2rHist').find(r=>r.name===name)||{};return ['2024','2025','2026','2027'].map(y=>n(h['y'+y]));};
 const cats=[...new Set([...rows('regs'),...rows('regDates')].map(r=>r.category).filter(Boolean))];
 const people=rows('people');
 return {
  baseline:rows('log').map(x=>({id:Number(x.id)||x.id,date:x.date||'',region:x.region||'',category:x.category||'',sub_category:x.sub||'',entity:x.entity||'',headline:x.headline||'',crisis:x.crisis||'',
   severity:x.severity||'',source:x.source||'',url:x.url||'',verified:x.verified||'',...(x.checkUrl?{check:[x.checkLabel||'Source check',x.checkUrl,x.checkNote||'']}:{}),
   evidence:/^yes/i.test(x.verified||'')?'Pack marked verified':'Needs review'})),
  providers:rows('providers').map(x=>({n:x.name||'',hq:x.hq||'',c:x.category||'',sv:x.services||'',cl:x.clients||'',dora:x.dora||'',uk:x.uk||'',inc:x.incidents||'',cn:x.note||'',u:x.url||''})),
  regulations:rows('regs').map(x=>({c:x.category||'',t:INSTR[x.instrument]||x.instrument||'',d:x.date||'',b:x.authority||'',i:n(x.impact),h:n(x.horizon),s:Math.max(0,STAGES.indexOf(x.stage)),
   ti:x.title||'',ref:x.ref||'',x:x.summary||'',so:x.soWhat||'',nx:x.next||'',u:x.url||'',...(yes(x.review)?{v:1}:{}),...(pair(x.official)?{official:pair(x.official)}:{})})),
  categories:Object.fromEntries(cats.map(c=>[c,c])),
  dates:rows('regDates').map(x=>[x.date||'',x.title||'',x.ref||'',x.category||'']),
  capital:{asOf:(srep.find(r=>r.key==='asOf')||{}).value||'',
   srep:Object.fromEntries(Object.entries(kv).filter(([k])=>!k.includes('.')&&k!=='asOf')),
   abor:Object.fromEntries(Object.entries(kv).filter(([k])=>k.startsWith('abor.')&&!k.endsWith('Prev')).map(([k,v])=>[k.slice(5),v])),
   banks:rows('capital').map(b=>({id:b.id,name:b.name,sub:b.sub||'',me:yes(b.me),cet1:n(b.cet1),cet1Src:b.cet1Src||'',req27:n(b.req27),req26:n(b.req26),tcr27:n(b.tcr27),
    parts:Object.fromEntries(['p1','p2r','ccb','sys','ccyb','oth'].map(k=>[k,n(b[k])]).filter(([,v])=>v!=null)),p2r:hist(b.name),target:b.target||'',conf:b.conf||'',
    src:String(b.sources||'').split(/\r?\n/).map(l=>{const p=pair(l.trim());return p?sources.findIndex(s=>s[1]===p[1])+1:0;}).filter(Boolean)})),
   otherP2R:rows('p2rHist').filter(r=>r.group==='Other peer').map(r=>({name:r.name,p2r:hist(r.name)})),
   cases:rows('cases').map(c=>({d:c.date||'',c:c.case||'',p:c.parties||'',t:c.question||'',o:c.outcome||'',w:RES[c.result]||'unk',peer:yes(c.peer)})),
   sources},
  offices:rows('orgs').map(o=>{const ps=people.filter(p=>p.org===o.org),top=ps.length?ps[0].tier:'';
   return {name:o.org,url:o.url||'',people:ps.filter(p=>p.tier===top).map(p=>({name:p.name,role:p.role||'',line:p.since||''})),units:ps.filter(p=>p.tier!==top).map(p=>[p.unit||p.role,p.name])};})
 };
}
