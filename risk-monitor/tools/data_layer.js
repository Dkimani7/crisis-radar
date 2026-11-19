/* ===== Risk Monitor data layer =====
   All content comes from the data block embedded in this page (#rm-db), which is built from the Excel workbook.
   The gear icon opens a panel to upload a new workbook, check it, download the current data as Excel,
   or save a copy of this page with the data built in. No server and no AI are involved. */
const RM_STORE='risk-monitor.data.v1';
const RM_LIBS={XLSX:'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js',jspdf:'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'};
const DB_EMBEDDED=(()=>{try{return JSON.parse(document.getElementById('rm-db').textContent);}catch(e){return null;}})();
let DB,DATA_SOURCE;
(function pickData(){
 const embAt=DB_EMBEDDED&&DB_EMBEDDED._meta?DB_EMBEDDED._meta.updated_at:null;
 let s=null;try{s=JSON.parse(localStorage.getItem(RM_STORE)||'null');}catch(e){}
 if(s&&s.db&&s.db.crisisEdition&&(!embAt||new Date(s.at)>new Date(embAt))){DB=s.db;DATA_SOURCE={kind:'upload',name:s.name,at:s.at,issues:s.issues||[]};}
 else{DB=DB_EMBEDDED;DATA_SOURCE={kind:'embedded',name:(DB_EMBEDDED&&DB_EMBEDDED._meta&&DB_EMBEDDED._meta.source)||'Built-in data',at:embAt,issues:(DB_EMBEDDED&&DB_EMBEDDED._meta&&DB_EMBEDDED._meta.issues)||[]};}
})();
const PRISTINE='<!doctype html>\n'+document.documentElement.outerHTML;
let ROUTE=location.hash&&location.hash!=='#'?location.hash:'#home';
const route=()=>ROUTE;
const SEV_RANK={Critical:0,High:1,Watch:2,Low:3};
function sevRank(level){return Object.hasOwn(SEV_RANK,level)?SEV_RANK[level]:9;}
function marketOf(x){return x.santanderCountries&&x.santanderCountries.length?x.santanderCountries:(x.geos||[]);}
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
function nextRadarClose(){
 const open=DB.radar.filter(x=>/^\d{4}-\d{2}-\d{2}$/.test(x.close||'')&&x.close>=DB.settings.radar_edition).sort((a,b)=>a.close.localeCompare(b.close))[0];
 if(!open)return 'No open consultation';
 const f=(DB.frontDates||[]).find(x=>x.record===open.id);
 return esc(shortDate(open.close)+' · '+(f?f.title:open.title));
}
function madridParts(d){return Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Madrid',day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZoneName:'short'}).formatToParts(d).map(p=>[p.type,p.value]));}
function stamp(iso){if(!iso)return '';const d=new Date(iso);if(isNaN(d))return String(iso);const p=madridParts(d);return p.day+' '+p.month+' '+p.year+', '+p.hour+':'+p.minute+' '+p.timeZoneName;}
function printedLabel(){return 'Printed '+stamp(new Date().toISOString());}
addEventListener('beforeprint',()=>document.querySelectorAll('[data-printed]').forEach(x=>x.textContent=printedLabel()));

/* apply a new data set without reloading the page */
function applyDB(db,source){
 DB=db;DATA_SOURCE=source;
 edition=DB.settings.news_edition;crisisEdition=DB.crisisEdition;signals=DB.signals;previousSignals=DB.previousSignals;radar=DB.radar;radarEdition=DB.settings.radar_edition;
 crisisAudiences=DB.crisisAudiences;euroAreaPlaces=new Set(DB.euroAreaPlaces);radarClassification=DB.radarClassification;radarEvents=DB.radarEvents;executiveBrief=DB.executiveBrief;
 peerNames=DB.peerNames;peerSignals=DB.peerSignals;executiveTopics=DB.executiveTopics;intelligence=DB.intelligence;geopoliticsBriefs=DB.geopoliticsBriefs;geopoliticsContext=DB.geopoliticsContext;
 archiveBriefs=DB.archiveBriefs;scheduleLabels=DB.scheduleLabels;additionalScheduleTopics=DB.additionalScheduleTopics;
 news=newsList();events=frontEvents();derive();
 briefKey='risk-monitor.crisis.brief.'+crisisEdition.date;reportKey=briefKey+'.report';
 saved.clear();try{for(const id of JSON.parse(localStorage.getItem(briefKey)||'[]'))if(signals.some(x=>x.id===id))saved.add(id);}catch{}
 state.crisis.region='';state.crisis.executiveCountry='';state.news.region='';state.radar.region='';
}

/* libraries: inlined in the offline build, otherwise loaded on first use */
function ensureLib(name){
 if(name==='XLSX'&&window.XLSX)return Promise.resolve();
 if(name==='jspdf'&&window.jspdf)return Promise.resolve();
 return new Promise((ok,fail)=>{const s=document.createElement('script');s.src=RM_LIBS[name];s.onload=()=>ok();s.onerror=()=>fail(new Error('could not load the '+name+' library (are you offline? use index-offline.html)'));document.head.append(s);});
}
function download(name,blob){const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);}

/* ----- the settings panel (gear icon) ----- */
function paintGear(){const dot=document.querySelector('.gear-dot');if(dot)dot.hidden=!(DATA_SOURCE.issues||[]).length;}
function settingsPanel(msg,bad,pending){
 const issues=pending||DATA_SOURCE.issues||[];
 const count=(n,w)=>n+' '+w+(n===1?'':'s');
 const prev=previousSignals.length,eds=crisisEdition.editions.length;
 const rows=[
  ['Signals',count(signals.length,'row')+' in this edition'+(prev?' · '+prev+' in earlier editions':'')],
  ['Editions',count(eds,'edition')+' · showing '+crisisEdition.label],
  ['Events',count(crisisEdition.events.length,'active event')+' · '+crisisEdition.retired.filter(x=>/^E/.test(x.id)).length+' retired'],
  ['Bank incidents',count(crisisEdition.victims.length,'active incident')+' · '+crisisEdition.retired.filter(x=>!/^E/.test(x.id)).length+' retired'],
  ['Markets',count(crisisEdition.markets.length,'market')+' · '+['red','amber','green'].map(r=>crisisEdition.markets.filter(m=>m._rag===r).length+' '+r).join(', ')],
  ['Intelligence',count(Object.values(intelligence).flat().length,'card')],
  ['Briefs',count(geopoliticsBriefs.length,'geopolitics brief')],
  ['News',count(DB.news.length,'item')+(DB.settings.news_from_signals.length?' + '+DB.settings.news_from_signals.length+' from signals':'')],
  ['Radar',count(radar.length,'item')+' · '+radarEvents.length+' calendar '+(radarEvents.length===1?'entry':'entries')]
 ];
 const ap=crisisEdition.approval||{};
 const html=
  (msg?'<p class="set-msg'+(bad?' bad':'')+'" role="status">'+esc(msg)+'</p>':'')+
  '<section class="set-sec"><div class="eyebrow">Showing</div><h3>'+esc(DATA_SOURCE.name||'Built-in data')+'</h3><p class="meta">'+(DATA_SOURCE.kind==='upload'?'Uploaded to this browser':'Saved inside this page')+(DATA_SOURCE.at?' · '+esc(stamp(DATA_SOURCE.at)):'')+'</p>'+
  '<p>Crisis edition <b>'+esc(crisisEdition.label)+'</b> · '+esc(crisisEdition.window)+' · <span class="status '+(ap.status==='approved'?'green':'amber')+'"><span class="dot"></span>'+esc(ap.status==='approved'?'Approved'+(ap.approved_by?' by '+ap.approved_by:''):'Draft · pending approval')+'</span></p></section>'+
  '<section class="set-sec"><h3>Upload Excel</h3><div class="drop" data-drop><p>Drop the workbook here, or</p><button class="action" data-xlsx-pick>Choose Excel file</button><p class="meta">The page reads every sheet, checks every row and lists any problems below. Nothing is sent anywhere: the file stays on this computer.</p></div></section>'+
  '<section class="set-sec"><h3>Checks <span class="meta">('+issues.length+')</span></h3>'+
  (issues.length?'<ul class="set-checks">'+issues.slice(0,200).map(i=>'<li'+(i.fatal?' class="red"':'')+'><b>'+esc([i.sheet,i.row?'row '+i.row:'',i.col].filter(Boolean).join(' · '))+'</b> '+esc(i.msg)+(i.fatal?' <b>(not loaded)</b>':'')+'</li>').join('')+'</ul>'+(issues.length>200?'<p class="meta">Showing the first 200.</p>':'')
   :'<p class="meta">No problems found. Every row passed the checks.</p>')+'</section>'+
  '<section class="set-sec"><h3>What is loaded</h3><table class="set-table"><tbody>'+rows.map(([k,v])=>'<tr><th scope="row">'+esc(k)+'</th><td>'+esc(v)+'</td></tr>').join('')+'</tbody></table></section>'+
  '<section class="set-sec"><h3>Actions</h3><div class="set-actions">'+
   '<button data-xlsx-download><b>Download data as Excel</b><span class="meta">The workbook to edit: every sheet, with a README sheet explaining each column.</span></button>'+
   '<button data-save-page><b>Save page with this data</b><span class="meta">A copy of this page that opens with the current data built in. Share that file.</span></button>'+
   (DATA_SOURCE.kind==='upload'?'<button data-use-embedded><b>Use the data built into this page</b><span class="meta">Forget the uploaded workbook in this browser.</span></button>':'')+
  '</div></section>'+
  '<section class="set-sec"><h3>How to publish a new edition</h3><ol class="set-steps"><li>Download data as Excel (or open your saved workbook).</li><li>In <b>Editions</b>, add a row with the new edition date, summaries and approval.</li><li>In <b>Signals</b>, add one row per story with that edition date. Keep the Signal ID when a story continues.</li><li>Update <b>Events</b>, <b>Bank incidents</b> and the other sheets; set Record Status to retired for items that are over.</li><li>Save, upload here, and fix anything listed under Checks.</li><li>Save page with this data, and share that file.</li></ol></section>';
 show('Data',html);
 dialog.classList.add('settings-drawer');
}
async function loadWorkbookFile(file){
 if(!file)return;
 settingsPanel('Reading '+file.name+' …');
 try{
  await ensureLib('XLSX');
  const wb=XLSX.read(await file.arrayBuffer(),{cellDates:true});
  const {db,issues}=RMX.fromWorkbook(wb,XLSX);
  if(issues.some(i=>i.fatal)){settingsPanel(file.name+' was not loaded. Fix the problems marked "not loaded", save, and upload again.',true,issues);return;}
  const at=new Date().toISOString();
  applyDB(db,{kind:'upload',name:file.name,at,issues});
  try{localStorage.setItem(RM_STORE,JSON.stringify({db,name:file.name,at,issues}));}catch(e){}
  render();
  settingsPanel('Loaded '+file.name+': '+signals.length+' signals in the '+crisisEdition.label+' edition'+(issues.length?', with '+issues.length+' check'+(issues.length===1?'':'s')+' to review below.':'. Every row passed the checks.'));
 }catch(err){settingsPanel('Could not read '+file.name+': '+err.message,true);}
}
async function downloadWorkbook(){
 try{await ensureLib('XLSX');XLSX.writeFile(RMX.toWorkbook(DB,XLSX),'Risk-Monitor-Data_'+crisisEdition.date+'.xlsx');}
 catch(err){settingsPanel('Could not create the workbook: '+err.message,true);}
}
function savePage(){
 const data={...DB,_meta:{updated_at:new Date().toISOString(),source:DATA_SOURCE.name,issues:DATA_SOURCE.issues||[]}};
 const json=JSON.stringify(data).replace(/</g,'\\u003c');
 const html=PRISTINE.replace(/(<script id="rm-db" type="application\/json">)[\s\S]*?(<\/script>)/,(m,a,b)=>a+json+b);
 download('risk-monitor_'+crisisEdition.date+'.html',new Blob([html],{type:'text/html'}));
 settingsPanel('Saved risk-monitor_'+crisisEdition.date+'.html with the current data built in.');
}
function useEmbedded(){
 try{localStorage.removeItem(RM_STORE);}catch(e){}
 applyDB(DB_EMBEDDED,{kind:'embedded',name:(DB_EMBEDDED._meta&&DB_EMBEDDED._meta.source)||'Built-in data',at:DB_EMBEDDED._meta&&DB_EMBEDDED._meta.updated_at,issues:(DB_EMBEDDED._meta&&DB_EMBEDDED._meta.issues)||[]});
 render();settingsPanel('Now showing the data built into this page.');
}
document.addEventListener('click',e=>{
 const t=e.target.closest('[data-settings],[data-xlsx-pick],[data-xlsx-download],[data-save-page],[data-use-embedded]');
 if(!t)return;
 if(t.hasAttribute('data-settings'))settingsPanel();
 else if(t.hasAttribute('data-xlsx-pick'))document.getElementById('xlsx-file').click();
 else if(t.hasAttribute('data-xlsx-download'))downloadWorkbook();
 else if(t.hasAttribute('data-save-page'))savePage();
 else if(t.hasAttribute('data-use-embedded'))useEmbedded();
});
document.addEventListener('change',e=>{if(e.target.id==='xlsx-file'){loadWorkbookFile(e.target.files[0]);e.target.value='';}});
document.addEventListener('dragover',e=>{const d=e.target.closest&&e.target.closest('[data-drop]');if(d){e.preventDefault();d.classList.add('over');}});
document.addEventListener('dragleave',e=>{const d=e.target.closest&&e.target.closest('[data-drop]');if(d)d.classList.remove('over');});
document.addEventListener('drop',e=>{const d=e.target.closest&&e.target.closest('[data-drop]');if(!d)return;e.preventDefault();d.classList.remove('over');loadWorkbookFile(e.dataTransfer.files[0]);});
