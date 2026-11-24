/* ===== Risk Monitor data layer =====
   All content comes from the data block embedded in this page (#rm-db), built from the Excel workbook.
   The gear icon opens the settings drawer: upload a workbook (checked row by row), see what is loaded,
   download the data as Excel, save a copy of the page with the data built in. No server, no libraries, no AI. */
const RM_STORE='risk-monitor.data.v2';
const DB_EMBEDDED=(()=>{try{return JSON.parse(document.getElementById('rm-db').textContent);}catch(e){return null;}})();
let DB,DATA_SOURCE;
(function pickData(){
 const meta=(DB_EMBEDDED&&DB_EMBEDDED._meta)||{};
 let s=null;try{s=JSON.parse(localStorage.getItem(RM_STORE)||'null');}catch(e){}
 if(s&&s.db&&s.db.crisisEdition&&(!meta.updated_at||new Date(s.at)>new Date(meta.updated_at))){DB=s.db;DATA_SOURCE={kind:'upload',name:s.name,at:s.at,issues:s.issues||[]};}
 else{DB=DB_EMBEDDED;DATA_SOURCE={kind:'embedded',name:meta.source||'Built-in data',at:meta.updated_at,issues:meta.issues||[]};}
})();
const PRISTINE='<!doctype html>\n'+document.documentElement.outerHTML;
function editionState(){return (crisisEdition.approval||{}).status==='approved'?'Approved edition':'Draft edition';}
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
 if(typeof buildResearchRows==='function'){researchPack=researchFromDB();researchRows=buildResearchRows();researchRecords=new Map(Object.values(researchRows).flat().map(row=>[row.id,row]));}
 crisisCalendarMonth=new Date(crisisEdition.date.slice(0,7)+'-01');calAnchor=crisisEdition.date;
 if(state.crisis.region&&!crisisGeos.includes(state.crisis.region))setCrisisCountry('');
 saved.clear();briefKey='risk-monitor.crisis.brief.'+crisisEdition.date;reportKey=briefKey+'.report';
 Object.assign(reportDraft,{title:'Crisis Management Brief',summary:null,notes:{},adjustments:{},threat:true,sources:true,events:false});
 try{for(const id of JSON.parse(localStorage.getItem(briefKey)||'[]'))if(signals.some(x=>x.id===id))saved.add(id);const draft=JSON.parse(localStorage.getItem(reportKey)||'null');if(draft)Object.assign(reportDraft,draft);}catch{}
}

function download(name,blob){const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);}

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
  '<section class="set-sec"><div class="eyebrow">Showing</div><h3>'+esc(DATA_SOURCE.name||'Built-in data')+'</h3><p class="meta">'+(DATA_SOURCE.kind==='upload'?'Uploaded to this browser':'Saved inside this page')+(DATA_SOURCE.at?' · '+esc(stamp(DATA_SOURCE.at)):'')+'</p>'+
  '<p>Crisis edition <b>'+esc(crisisEdition.label)+'</b> · '+esc(crisisEdition.window)+' · <span class="status '+(ap.status==='approved'?'green':'amber')+'"><span class="dot"></span>'+esc(ap.status==='approved'?'Approved'+(ap.approved_by?' by '+ap.approved_by:''):'Draft · pending approval')+'</span></p></section>'+
  '<section class="set-sec"><h3>Upload Excel</h3><div class="drop" data-drop><p>Drop the workbook here, or</p><label class="workbook-upload">Choose Excel file<input type="file" accept=".xlsx" id="edition-workbook"></label><p class="meta">The page reads every sheet, checks every row and lists any problems below. Nothing leaves this computer.</p></div></section>'+
  '<section class="set-sec"><h3>Checks <span class="meta">('+issues.length+')</span></h3>'+
  (issues.length?'<ul class="set-checks">'+issues.slice(0,200).map(i=>'<li'+(i.fatal?' class="red"':'')+'><b>'+esc([i.sheet,i.row?'row '+i.row:'',i.col].filter(Boolean).join(' · '))+'</b> '+esc(i.msg)+(i.fatal?' <b>(not loaded)</b>':'')+'</li>').join('')+'</ul>'+(issues.length>200?'<p class="meta">Showing the first 200.</p>':'')
   :'<p class="meta">No problems found. Every row passed the checks.</p>')+'</section>'+
  '<section class="set-sec"><h3>What is loaded</h3><table class="set-table"><tbody>'+rows.map(([k,v])=>'<tr><th scope="row">'+esc(k)+'</th><td>'+esc(v)+'</td></tr>').join('')+'</tbody></table></section>'+
  '<section class="set-sec"><h3>Actions</h3><div class="set-actions">'+
   '<button data-xlsx-download><b>Download data as Excel</b><span class="meta">Every sheet, frozen header rows, and a README sheet explaining each column.</span></button>'+
   '<button data-save-page><b>Save page with this data</b><span class="meta">A copy of this page that opens with the current data built in. Share that file.</span></button>'+
   (DATA_SOURCE.kind==='upload'?'<button data-use-embedded><b>Use the data built into this page</b><span class="meta">Forget the uploaded workbook in this browser.</span></button>':'')+
  '</div></section>'+
  '<section class="set-sec"><h3>How to publish a new edition</h3><ol class="set-steps"><li>Download data as Excel (or open your saved workbook).</li><li>In <b>Editions</b>, add a row with the new edition date, summaries and approval.</li><li>In <b>Signals</b>, add one row per story with that edition date. Keep the Signal ID when a story continues.</li><li>Update <b>Events</b>, <b>Bank incidents</b>, <b>News</b> and the other sheets; set Record Status to retired for items that are over.</li><li>Save, upload here, and fix anything listed under Checks.</li><li>Save page with this data, and share that file.</li></ol></section>';
 if(!settingsDialog.open)settingsDialog.showModal();
 settingsButton.setAttribute('aria-expanded','true');
}
async function loadWorkbookFile(file){
 if(!file)return;
 settingsPanel('Reading '+file.name+' …');
 try{
  if(!/\.xlsx$/i.test(file.name)||file.size>12*1024*1024)throw Error('choose an .xlsx file under 12 MB');
  const {db,issues}=RMX.fromSheets(await RMX.readXlsx(await file.arrayBuffer()));
  if(issues.some(i=>i.fatal)){settingsPanel(file.name+' was not loaded. Fix the problems marked "not loaded", save, and upload again.',true,issues);return;}
  const at=new Date().toISOString();
  applyDB(db,{kind:'upload',name:file.name,at,issues});
  try{localStorage.setItem(RM_STORE,JSON.stringify({db,name:file.name,at,issues}));}catch(e){}
  render();
  settingsPanel('Loaded '+file.name+': '+signals.length+' signals in the '+crisisEdition.label+' edition'+(issues.length?', with '+issues.length+' check'+(issues.length===1?'':'s')+' to review below.':'. Every row passed the checks.'));
 }catch(err){settingsPanel('Could not read '+file.name+': '+err.message,true);}
}
function downloadWorkbook(){download('Risk-Monitor-Data_'+crisisEdition.date+'.xlsx',new Blob([RMX.writeXlsx(RMX.toSheets(DB))],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));}
function savePage(){
 const data={...DB,_meta:{updated_at:new Date().toISOString(),source:DATA_SOURCE.name,issues:DATA_SOURCE.issues||[]}};
 const json=JSON.stringify(data).replace(/</g,'\\u003c');
 download('risk-monitor_'+crisisEdition.date+'.html',new Blob([PRISTINE.replace(/(<script id="rm-db" type="application\/json">)[\s\S]*?(<\/script>)/,(m,a,b)=>a+json+b)],{type:'text/html'}));
 settingsPanel('Saved risk-monitor_'+crisisEdition.date+'.html with the current data built in.');
}
function useEmbedded(){
 try{localStorage.removeItem(RM_STORE);}catch(e){}
 const meta=DB_EMBEDDED._meta||{};
 applyDB(DB_EMBEDDED,{kind:'embedded',name:meta.source||'Built-in data',at:meta.updated_at,issues:meta.issues||[]});
 render();settingsPanel('Now showing the data built into this page.');
}
settingsButton.addEventListener('click',()=>settingsPanel());
settingsDialog.addEventListener('close',()=>{settingsButton.setAttribute('aria-expanded','false');settingsButton.focus();});
settingsDialog.addEventListener('click',e=>{
 const t=e.target.closest('[data-xlsx-download],[data-save-page],[data-use-embedded]');if(!t)return;
 if(t.hasAttribute('data-xlsx-download'))downloadWorkbook();else if(t.hasAttribute('data-save-page'))savePage();else useEmbedded();
});
settingsDialog.addEventListener('change',e=>{if(e.target.id==='edition-workbook'){loadWorkbookFile(e.target.files[0]);}});
settingsDialog.addEventListener('dragover',e=>{const d=e.target.closest('[data-drop]');if(d){e.preventDefault();d.classList.add('over');}});
settingsDialog.addEventListener('dragleave',e=>{const d=e.target.closest('[data-drop]');if(d)d.classList.remove('over');});
settingsDialog.addEventListener('drop',e=>{const d=e.target.closest('[data-drop]');if(!d)return;e.preventDefault();d.classList.remove('over');loadWorkbookFile(e.dataTransfer.files[0]);});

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
