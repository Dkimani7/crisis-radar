/* ===== Risk Monitor workspace: part of this same file. Open it with "Open the workspace" in the gear menu (adds ?workspace).
   All Signals becomes the desk's workspace: decide what is relevant, tick Dashboard and PDF, edit headlines, topics and notes,
   bin with a reason, archive, preview the dashboard and the report, and publish. Changes are written back into this HTML file
   (Microsoft Edge or Google Chrome ask once which file to save into). Until then they are kept in this browser.
   The main pages keep showing the last publication until you publish. */
const DB_PUBLISHED=DB._ctlRaw||DB;   // the file's own data, before All Signals choices are applied to the pages
const wsState={tab:'workspace',open:'',preview:false,status:'',show:'all',topic:'All'};
const WS_COLS={'Dashboard':['board',v=>v==='TRUE'],'PDF Report':['pdf',v=>v==='TRUE'],'PDF Order':['pdfOrder',v=>v===''?undefined:Number(v)],'Workspace Status':['ws',v=>v||'New'],
 'Desk Note':['deskNote',v=>v],'Desk Topics':['deskTopics',v=>String(v||'').split(/\s*\|\s*/).filter(Boolean)],'Desk Assessment':['assessment',v=>v],'Short Headline':['shortTitle',v=>v],
 'Severity':['level',v=>v],'Risk Type':['areas',v=>String(v||'').split(/\s*\|\s*/).filter(Boolean)],'Front Page':['frontOrder',v=>v===''?undefined:Number(v)],'Incident Group':['incidentGroup',v=>v||undefined],'Incident Nature':['incidentNature',v=>v||undefined],'Incident Tags':['incidentTags',v=>String(v||'').split(/\s*\|\s*/).filter(Boolean)]};
const wsKey=s=>s.edition_date+'|'+s.id;
const wsAll=()=>DB_PUBLISHED.workspace||[];
const wsLatest=rows=>{const m=new Map();rows.forEach(s=>{const k=s.id,o=m.get(k);if(!o||String(s.edition_date)>String(o.edition_date))m.set(k,s);});return [...m.values()];};
const wsLive=()=>wsLatest(wsAll().filter(s=>s.ws!=='Bin'&&s.ws!=='Archive'));
const wsPublished=()=>new Set((DB_PUBLISHED.signals||[]).map(s=>s.id));
const wsReasons=s=>[...(['Critical','High'].includes(s.level)?[s.level]:[]),...(s.direct?['Names '+((s.entity&&s.entity[0])||'Santander')]:[]),...((s.peers||[]).length?['Peer: '+s.peers.slice(0,2).join(', ')]:[])];
const wsSuggested=s=>s.ws==='New'&&!s.board&&wsReasons(s).length>0;
const wsFront=()=>wsDraft().filter(s=>s.frontOrder).sort((a,b)=>a.frontOrder-b.frontOrder);
const wsDraft=()=>wsLive().filter(s=>s.board);
const wsDraftPdf=()=>wsDraft().filter(s=>s.pdf).sort((a,b)=>(a.pdfOrder??999)-(b.pdfOrder??999));
const wsRow=k=>wsAll().find(s=>wsKey(s)===k);
const wkRoute=()=>/^#workshop/.test(activeRoute);

/* ----- saving: changes go into the rows this file carries (RM_BOOK), then into the file itself ----- */
const WS_SIGNAL_COLS=['Dashboard','PDF Report','PDF Order','Workspace Status','Desk Note','Desk Topics','Desk Assessment','Short Headline','Front Page'];
const wsTruthy=v=>v===true||['true','yes','y','1','x'].includes(String(v??'').trim().toLowerCase());
function wsHead(rows,needed=[]){const h=rows.length?rows[0].map(x=>String(x).trim()):[];needed.forEach(n=>{if(!h.includes(n))h.push(n);});if(rows.length)rows[0]=h;return h;}
const wsGet=(r,h,n)=>{const i=h.indexOf(n);return i>=0?(r[i]??''):'';};
const wsPut=(r,i,v)=>{while(r.length<=i)r.push('');r[i]=v;};
function wsApplyChanges(book,changes){
 const rows=book.Signals,h=wsHead(rows,[...WS_SIGNAL_COLS,...changes.flatMap(c=>Object.keys(c.set||{}))]),eds=rmEditionDates(book),latest=eds[eds.length-1]||'';let n=0;
 changes.forEach(c=>{const r=rows.slice(1).find(r=>String(wsGet(r,h,'Signal ID')).trim()===String(c.id).trim()&&(rmAsDate(wsGet(r,h,'Edition Date'))||latest)===c.edition);
  if(r){Object.entries(c.set||{}).forEach(([k,v])=>wsPut(r,h.indexOf(k),v));n++;}});
 return n;
}
let wsSaving=Promise.resolve();
async function wsSave(list){   // list: [[row, {Column: value}], …]
 wsApplyChanges(RM_BOOK,list.map(([s,set])=>({edition:s.edition_date,id:s.id,set})));
 list.forEach(([s,set])=>Object.entries(set).forEach(([col,v])=>{const m=WS_COLS[col];if(m)s[m[0]]=m[1](v);}));
 await wsCommit();
 render();
}
/* ----- the file: this page saves its rows back into itself (File System Access in Edge and Chrome) ----- */
const WS_FILE=decodeURIComponent(location.pathname.split('/').pop()||'Risk Monitor.html');
let wsHandleCache=null,wsLastText='';
const RM_HAS_WORKSHOP=true;
function wsIdb(mode,fn){return new Promise((res,rej)=>{const o=indexedDB.open('risk-monitor',1);o.onupgradeneeded=()=>o.result.createObjectStore('kv');
 o.onerror=()=>rej(o.error);o.onsuccess=()=>{try{const t=o.result.transaction('kv',mode),r=fn(t.objectStore('kv'));t.oncomplete=()=>res(r&&r.result);t.onerror=()=>rej(t.error);}catch(e){rej(e);}};});}
async function wsStoredHandle(){if(wsHandleCache)return wsHandleCache;try{wsHandleCache=await wsIdb('readonly',st=>st.get('file'))||null;}catch(e){}return wsHandleCache;}
async function wsConnect(){   // asks which file to save into: the one that is open
 if(!window.showOpenFilePicker)throw Error('This browser cannot save into the file. Open the file in Microsoft Edge or Google Chrome.');
 const [h]=await window.showOpenFilePicker({multiple:false,types:[{description:'Risk Monitor page',accept:{'text/html':['.html','.htm']}}]});
 if(h.name!==WS_FILE&&!confirm('You chose "'+h.name+'", but the page open is "'+WS_FILE+'". Save into "'+h.name+'" anyway?'))throw Error('No file chosen.');
 wsHandleCache=h;try{await wsIdb('readwrite',st=>st.put(h,'file'));}catch(e){}
 return h;
}
async function wsWritable(h){
 if(h.queryPermission&&await h.queryPermission({mode:'readwrite'})==='granted')return true;
 return h.requestPermission?await h.requestPermission({mode:'readwrite'})==='granted':true;
}
const WS_DB_TAG=/(<script id="rm-db" type="application\/json">)[\s\S]*?(<\/script>)/;
async function wsWriteFile(connect){
 let h=await wsStoredHandle();
 if(!h){if(!connect)return false;h=await wsConnect();}
 if(!await wsWritable(h))return false;
 const text=await(await h.getFile()).text();
 if(!WS_DB_TAG.test(text))throw Error('"'+h.name+'" is not the Risk Monitor page. Use “Save to file” and choose the Risk Monitor file you have open.');
 const meta={...RM_META,saved_at:new Date().toISOString()};delete meta.editor;
 const data=JSON.stringify({book:RM_BOOK,meta}).replace(/</g,'\\u003c');
 const out=text.replace(WS_DB_TAG,(m,a,b)=>a+data+b);const w=await h.createWritable();await w.write(out);await w.close();wsLastText=out;
 RM_META.saved_at=meta.saved_at;try{localStorage.removeItem('risk-monitor.unsaved');}catch(e){}
 wsState.unsaved=false;return true;
}
function wsKeepInBrowser(){try{localStorage.setItem('risk-monitor.unsaved',JSON.stringify({at:new Date().toISOString(),book:RM_BOOK}));return true;}catch(e){return false;}}
async function wsCommit(connect=false){   // after every change: keep a copy in the browser, then write the file if it is connected
 wsState.unsaved=true;const kept=wsKeepInBrowser();
 wsState.status='Saving…';wsPaintStatus();
 const run=async()=>{try{
   if(await wsWriteFile(connect)){wsState.status='Saved into '+WS_FILE;return true;}
   wsState.status=kept?'Kept in this browser · not yet in the file. Use “Save to file”.':'Not saved: this browser could not keep the change. Use “Save to file”.';return false;
  }catch(err){wsState.status=(err&&err.name==='AbortError')?'Not saved to the file (no file chosen). The change is kept in this browser.':'Not saved: '+(err.message||err);return false;}};
 const r=wsSaving.then(run);wsSaving=r.catch(()=>{});return r;
}
function wsPaintStatus(){document.querySelectorAll('#ws-status').forEach(el=>{el.textContent=wsState.status;el.className='ws-status'+(/^Not saved/.test(wsState.status)?' bad':'');});const b=document.getElementById('ws-bar');if(b)b.classList.toggle('unsaved',!!wsState.unsaved);}

/* ----- the workspace list ----- */
function wsActions(x){
 const s=x.src,k=wsKey(s);
 if(s.ws==='Bin'||s.ws==='Archive')return '<button class="ws-btn" data-ws-restore="'+esc(k)+'">Restore</button>';
 return '<label class="ws-tick" title="Dashboard: feeds the Executive view, topics, Incidents, Map and front page"><input type="checkbox" data-ws-tick="board" data-key="'+esc(k)+'"'+(s.board?' checked':'')+'><span>Dashboard</span></label>'+
  '<label class="ws-tick pdf" title="PDF: goes into the report"><input type="checkbox" data-ws-tick="pdf" data-key="'+esc(k)+'"'+(s.pdf?' checked':'')+'><span>PDF</span></label>'+
  '<button class="ws-btn'+(s.frontOrder&&s.board?' on':'')+'" data-ws-front="'+esc(k)+'" title="Lead story on the front page">'+(s.frontOrder&&s.board?'★ Front':'☆ Front')+'</button>'+
  '<button class="ws-btn" data-ws-tag="'+esc(k)+'" title="Tag with desk topics">Tag'+((s.deskTopics||[]).length?' ('+s.deskTopics.length+')':'')+'</button>'+
  '<button class="ws-btn" data-ws-edit="'+esc(k)+'" aria-expanded="'+(wsState.open===k)+'">Edit</button>'+
  '<button class="ws-btn ghost" data-ws-bin="'+esc(k)+'" title="Not relevant: move to the bin with a note">Bin</button>'+
  (wsPublished().has(s.id)||s.ws==='Accepted'?'<button class="ws-btn ghost" data-ws-archive="'+esc(k)+'" title="Keep for the record, out of the workspace">Archive</button>':'');
}
function wsChips(x){
 const s=x.src,pub=wsPublished().has(s.id);
 return (s.ws==='New'?'<span class="ws-chip new">New</span>':'')+(wsSuggested(s)?'<span class="ws-chip sug">Suggested · '+esc(wsReasons(s).join(' · '))+'</span>':'')+(s.frontOrder&&s.board?'<span class="ws-chip front">Front #'+esc(s.frontOrder)+'</span>':'')+(pub?'<span class="ws-chip live">Live</span>':'')+
  (s.ws==='Bin'&&s.deskNote?'<span class="ws-chip note">Why binned: '+esc(s.deskNote)+'</span>':'')+(s.pdf&&s.pdfOrder?'<span class="ws-chip">PDF #'+esc(s.pdfOrder)+'</span>':'');
}
function wsEditor(s){
 const k=wsKey(s),risk=(s.areas||[]).filter(a=>executiveRiskTypes.includes(a)),lens=(s.areas||[]).filter(a=>!executiveRiskTypes.includes(a));
 const all=[...new Set(wsAll().flatMap(r=>r.deskTopics||[]))].sort();
 return '<form class="ws-edit" data-ws-form="'+esc(k)+'"><div class="ws-grid">'+
  '<label>Short headline<input name="Short Headline" value="'+esc(s.shortTitle||'')+'" placeholder="'+esc(s.title)+'"></label>'+
  '<label>Severity<select name="Severity">'+severityOrder.map(l=>'<option'+(s.level===l?' selected':'')+'>'+l+'</option>').join('')+'</select></label>'+
  '<label>Main topic<select name="primary">'+executiveRiskTypes.map(t=>'<option'+(risk[0]===t?' selected':'')+'>'+esc(t)+'</option>').join('')+'</select></label>'+
  '<fieldset><legend>Also linked to</legend>'+[...executiveRiskTypes,'Countries','Peers'].map(t=>'<label class="ws-check"><input type="checkbox" name="linked" value="'+esc(t)+'"'+((risk.slice(1).includes(t)||lens.includes(t))?' checked':'')+'> '+esc(t)+'</label>').join('')+'</fieldset>'+
  '<fieldset class="wide ws-topic-pick"><legend>Desk topics <small>(from the Topics list; manage them in the Topics tab)</small></legend>'+wsTopicChecklist(s.deskTopics||[])+'</fieldset>'+
  '<label class="ws-check wide"><input type="checkbox" name="front"'+(s.frontOrder&&s.board?' checked':'')+'> Lead story on the front page <small>(order them in the Front page area)</small></label>'+
  '<label>PDF order<input name="PDF Order" type="number" min="1" value="'+esc(s.pdfOrder??'')+'"></label>'+
  '<fieldset class="wide ws-incident"><legend>Incidents page</legend><div class="ws-grid"><label>Is it an incident?<select name="Incident Group">'+[['','Not an incident'],['Santander','Santander'],['Peers','Peers'],['Third party','Third party'],['Other','Other']].map(([v,l])=>'<option value="'+v+'"'+((s.incidentGroup||'')===v?' selected':'')+'>'+l+'</option>').join('')+'</select></label>'+
  '<label>Nature<input name="Incident Nature" list="ws-natures" value="'+esc(s.incidentNature||'')+'" placeholder="e.g. Customer-facing service disruption"><datalist id="ws-natures">'+[...new Set(wsAll().map(x=>x.incidentNature).filter(Boolean))].sort().map(n=>'<option value="'+esc(n)+'">').join('')+'</datalist></label>'+
  '<label class="wide">Incident tags <small>(separate with |)</small><input name="Incident Tags" value="'+esc((s.incidentTags||[]).join(' | '))+'" placeholder="e.g. Outage | Payments"></label></div></fieldset>'+
  '<label class="wide">Desk assessment (So what)<textarea name="Desk Assessment" rows="2">'+esc(s.assessment||'')+'</textarea></label>'+
  '<label class="wide">Desk note <small>(printed under the item in the PDF)</small><textarea name="Desk Note" rows="2">'+esc(s.deskNote||'')+'</textarea></label>'+
  '</div><div class="toolbar"><button class="action" type="submit">Save changes</button><button class="ws-btn" type="button" data-ws-edit="'+esc(k)+'">Close</button></div></form>';
}
function wsTabs(){
 const n=st=>wsLatest(wsAll().filter(s=>s.ws===st)).length;
 return '<nav class="ws-tabs" aria-label="Workspace">'+[['workspace','Workspace',wsLive().length],['current','Current publication',(DB_PUBLISHED.signals||[]).length],['topics','Topics',wsTopics().filter(wsTLive).length],['excel','Excel',''],['bin','Bin',n('Bin')],['archive','Archive',n('Archive')],['publications','Publications',(DB_PUBLISHED.publications||[]).length],['research','Research archive',libRows('log').length]]
  .map(([id,l,c])=>'<button data-ws-tab="'+id+'" aria-current="'+(wsState.tab===id?'page':'false')+'">'+l+' <small>'+c+'</small></button>').join('')+'</nav>';
}
function wsHeader(){
 const live=wsLive(),draft=wsDraft(),pdf=wsDraftPdf(),pub=lastPublication(),sug=live.filter(wsSuggested).length,fresh=live.filter(s=>s.ws==='New').length;
 const missed=live.filter(s=>!s.board&&['Critical','High'].includes(s.level)).length;
 return '<section class="panel ws-head"><div><div class="eyebrow">Workspace · '+esc(crisisEdition.label)+'</div><h2>'+draft.length+' on the dashboard · '+pdf.length+' in the PDF</h2>'+
  '<p class="meta">'+live.length+' items in the workspace · '+fresh+' new'+(sug?' · <b>'+sug+' suggested</b>':'')+(missed?' · '+missed+' High items not on the dashboard':'')+' · Last published: '+(pub?esc(stampText(pub.at)+' by '+pub.by):'never')+'</p>'+
  '<p id="ws-status" class="ws-status">'+esc(wsState.status||'Every change is saved into this file. The main pages change only when you publish.')+'</p></div>'+
  wsFrontPanel()+'<div class="ws-head-actions">'+'<button class="ws-btn" data-ws-diff>What changes ('+wsDiff().count+')</button>'+(sug?'<button class="ws-btn" data-ws-accept>Tick '+sug+' suggested</button>':'')+'<button class="ws-btn" data-ws-preview="dashboard">Preview dashboard</button><button class="ws-btn" data-ws-preview="pdf">Preview PDF</button><button class="action" data-ws-publish>Publish…</button></div></section>';
}
function wsListRows(rows){
 const f=libState,q=f.q.trim().toLowerCase();
 return rows.filter(s=>wsInTopic(s,wsState.topic)&&(!q||[s.title,s.shortTitle,s.text,s.source,(s.geos||[]).join(' '),(s.deskTopics||[]).join(' ')].join(' ').toLowerCase().includes(q))
  &&(wsState.show==='all'||(wsState.show==='new'&&s.ws==='New')||(wsState.show==='dash'&&s.board)||(wsState.show==='off'&&!s.board)||(wsState.show==='sug'&&wsSuggested(s))))
  .map(s=>({kind:'edition',src:s,id:s.id,date:String(s.published||'').slice(0,10),category:'This edition',severity:ED_SEV[s.level]||'Low',regions:s.geos||[],verified:'Yes'}));
}
function workspaceView(){
 const tab=wsState.tab;let body='';wsState.count=0;
 const search='<div class="toolbar"><input type="search" placeholder="Search the workspace…" aria-label="Search the workspace" data-lib-q value="'+esc(libState.q)+'"></div>';
 if(tab==='workspace'){
  const topics=['All',...executiveRiskTypes,santanderTopic,'Countries','Peers',...wsTopics().filter(wsTLive).map(t=>t.name)];
  const live=wsLive(),tcount=t=>{const r=live.filter(s=>wsInTopic(s,t));return r.filter(s=>s.board).length+'/'+r.length;};
  const topicBar='<div class="toolbar subnav ws-topics" role="group" aria-label="Topic">'+topics.map(t=>'<button class="pill'+(wsState.topic===t?' active':'')+'" data-ws-topic="'+esc(t)+'" title="On the dashboard / in the workspace">'+esc(t==='All'?'All topics':t)+' <small>'+tcount(t)+'</small></button>').join('')+'</div>';
  const show=topicBar+'<div class="toolbar ws-show" role="group" aria-label="Show">'+[['all','All'],['new','New'],['sug','Suggested'],['dash','On dashboard'],['off','Not on dashboard']].map(([v,l])=>'<button class="pill'+(wsState.show===v?' active':'')+'" data-ws-show="'+v+'">'+l+'</button>').join('')+'<span class="ws-bulk"><button class="ws-btn" data-ws-bulk-tag>Tag all shown…</button><button class="ws-btn" data-ws-bulk="on">Tick all shown</button><button class="ws-btn ghost" data-ws-bulk="off">Untick all shown</button></span></div>';
  const all=wsListRows(wsLive()),rows=all.filter(x=>!libState.sev||x.severity===libState.sev);wsState.count=rows.length;
  body=wsHeader()+'<div class="section">'+stickyFilters('Workspace filters',show+search)+wsSigList(rows,'Workspace',all)+'</div>';
 }else if(tab==='bin'||tab==='archive'){
  const st=tab==='bin'?'Bin':'Archive',all=wsListRows(wsLatest(wsAll().filter(s=>s.ws===st))),rows=all.filter(x=>!libState.sev||x.severity===libState.sev);wsState.count=rows.length;
  body='<section class="panel ws-note"><p>'+(tab==='bin'?'Items judged not relevant, with the reason. They stay in the workbook so the desk can learn from them; Restore brings one back.':'Items kept for the record and taken out of the workspace. Restore brings one back.')+'</p></section><div class="section">'+stickyFilters(st+' filters',search)+wsSigList(rows,st,all)+'</div>';
 }else if(tab==='excel'){
  body=wsExcelView();
 }else if(tab==='topics'){
  body=wsTopicsView();
 }else if(tab==='current'){
  body=wsCurrentView();
 }else if(tab==='publications'){
  const pubs=(DB_PUBLISHED.publications||[]).slice().reverse(),have=new Set(wsState.versions||[]);
  body='<section class="panel"><h2>Publications</h2><p class="meta">Every publication is kept. View one to see the site exactly as it was published; Restore as draft puts its selection back into the workspace (Dashboard, PDF, report order, front page) so you can adjust and republish.</p>'+
   (pubs.length?'<ol class="ws-pubs">'+pubs.map((p,i)=>{const v=wsVersionName(p.at);return '<li'+(i===0?' class="current"':'')+'><div><b>'+esc(stampText(p.at))+'</b> · '+esc(p.by||'')+(i===0?' <span class="ws-chip live">Current</span>':'')+'</div><div class="meta">Edition '+esc(p.edition||'')+' · '+p.dashboard.length+' on the dashboard · '+p.pdf.length+' in the PDF</div>'+(p.note?'<p>'+esc(p.note)+'</p>':'')+
    (have.has(v)?'<div class="toolbar"><button class="ws-btn" data-ws-view="'+v+'">View this publication</button>'+(i>0?'<button class="ws-btn" data-ws-restore-version="'+v+'">Restore as draft</button>':'')+'</div>':'<p class="meta">No saved copy of this publication.</p>')+'</li>';}).join('')+'</ol>':'<p>Nothing published yet.</p>')+'</section>';
 }
 return wsTabs()+body;
}
function wsSigList(rows,title,all){return sigListHTML(rows,title,wsActions,wsChips,all).replace(/<article class="sig-row/g,'<article class="sig-row ws-row');}
/* the edit panel opens under its row */
const sigListBase=sigListHTML;
if(RM_EDITOR_LIVE)sigListHTML=function(hits,title,actions,extra,baseRows){
 let html=sigListBase(hits,title,actions,extra,baseRows);
 if(wsState.open&&wkRoute()){const s=wsRow(wsState.open);if(s){const marker='data-sig-open="'+esc(s.id)+'" data-kind="edition">';const i=html.indexOf(marker);if(i>=0){const end=html.indexOf('</article>',i)+10;html=html.slice(0,end)+wsEditor(s)+html.slice(end);}}}
 return html;
};
const libLogViewReader=libLogView;

/* ----- actions ----- */
document.addEventListener('change',e=>{
 const t=e.target.closest('[data-ws-tick]');if(!t)return;
 const s=wsRow(t.dataset.key);if(!s)return;const on=t.checked;
 if(t.dataset.wsTick==='board')wsSave([[s,on?{'Dashboard':'TRUE'}:{'Dashboard':'FALSE','PDF Report':'FALSE'}]]);
 else wsSave([[s,on?{'PDF Report':'TRUE','Dashboard':'TRUE',...(s.pdfOrder?{}:{'PDF Order':String(wsDraftPdf().length+1)})}:{'PDF Report':'FALSE'}]]);
});
document.addEventListener('submit',e=>{
 const f=e.target.closest('[data-ws-form]');if(!f)return;e.preventDefault();
 const s=wsRow(f.dataset.wsForm);if(!s)return;const fd=new FormData(f);
 const linked=fd.getAll('linked'),primary=fd.get('primary');
 const set={'Short Headline':fd.get('Short Headline').trim(),'Severity':fd.get('Severity'),'Risk Type':[primary,...linked.filter(t=>t!==primary)].join(' | '),
  'Desk Topics':fd.getAll('deskTopic').join(' | '),'PDF Order':fd.get('PDF Order'),'Desk Assessment':fd.get('Desk Assessment').trim(),'Desk Note':fd.get('Desk Note').trim(),'Incident Group':fd.get('Incident Group')||'','Incident Nature':fd.get('Incident Group')?(fd.get('Incident Nature').trim()||'Incident'):'','Incident Tags':fd.get('Incident Group')?fd.get('Incident Tags').trim():''};
 set['Risk Type']=wsWithParents(set['Risk Type'].split(' | '),fd.getAll('deskTopic')).join(' | ');
 const front=fd.get('front')==='on';if(front&&!(s.frontOrder&&s.board)){set['Front Page']=String(wsFront().length+1);set['Dashboard']='TRUE';}else if(!front&&s.frontOrder)set['Front Page']='';
 wsState.open='';wsSave([[s,set]]);
});
document.addEventListener('click',e=>{
 const t=e.target.closest('[data-ws-tab],[data-ws-edit],[data-ws-bin],[data-ws-archive],[data-ws-restore],[data-ws-accept],[data-ws-preview],[data-ws-publish],[data-ws-show],[data-ws-exit],[data-ws-confirm-bin],[data-ws-do-publish]');if(!t)return;
 e.preventDefault();e.stopPropagation();
 if(t.dataset.wsTab){wsState.tab=t.dataset.wsTab;wsState.open='';render();return;}
 if(t.dataset.wsShow){wsState.show=t.dataset.wsShow;render();return;}
 if(t.dataset.wsEdit!==undefined){wsState.open=wsState.open===t.dataset.wsEdit?'':t.dataset.wsEdit;render();return;}
 if(t.dataset.wsBin){const s=wsRow(t.dataset.wsBin);
  show('Move to the bin','<p><b>'+esc(s.shortTitle||s.title)+'</b></p><label class="ws-field">Why is this not relevant? <small>(kept with the item so the desk learns from it)</small><textarea id="ws-bin-note" rows="3" required>'+esc(s.deskNote||'')+'</textarea></label><div class="toolbar"><button class="action" data-ws-confirm-bin="'+esc(t.dataset.wsBin)+'">Move to the bin</button></div>');return;}
 if(t.dataset.wsConfirmBin){const note=(document.getElementById('ws-bin-note').value||'').trim();if(!note){document.getElementById('ws-bin-note').focus();return;}
  const s=wsRow(t.dataset.wsConfirmBin);dialog.close();wsSave([[s,{'Workspace Status':'Bin','Desk Note':note,'Dashboard':'FALSE','PDF Report':'FALSE'}]]);return;}
 if(t.dataset.wsArchive){const s=wsRow(t.dataset.wsArchive);wsSave([[s,{'Workspace Status':'Archive','Dashboard':'FALSE','PDF Report':'FALSE'}]]);return;}
 if(t.dataset.wsRestore){const s=wsRow(t.dataset.wsRestore);wsSave([[s,{'Workspace Status':'Accepted'}]]);return;}
 if(t.hasAttribute('data-ws-accept')){wsSave(wsLive().filter(wsSuggested).map(s=>[s,{'Dashboard':'TRUE'}]));return;}
 if(t.dataset.wsPreview==='pdf'){previewReport(wsDraftPdf().concat(...['news','radar'].map(k=>wkLiveSec(k).filter(x=>x.board&&x.pdfDraft).map(x=>({...x,_sec:k})))),{preview:true});return;}
 if(t.dataset.wsPreview==='dashboard'){wsEnterPreview();return;}
 if(t.hasAttribute('data-ws-exit')){wsExitPreview();return;}
 if(t.hasAttribute('data-ws-publish')){wsPublishDialog();return;}
 if(t.hasAttribute('data-ws-do-publish')){wsDoPublish(t);return;}
},true);

/* ----- preview: the whole site as it would look once published ----- */
function wsEnterPreview(){
 const draft=wsDraft().map(s=>({...s}));
 const crisisAudiences=Object.fromEntries(draft.map(s=>[s.id,[!!s.direct,!!s.peerView]])),peerSignals=Object.fromEntries(draft.map(s=>[s.id,s.peers||[]]));
 applyDB({...DB_PUBLISHED,signals:draft,crisisAudiences,peerSignals},{...DATA_SOURCE});
 wsState.preview=true;document.body.classList.add('ws-previewing');navigate('#crisis');render();window.scrollTo(0,0);
}
function wsExitPreview(){applyDB(DB_PUBLISHED,{...DATA_SOURCE});wsState.preview=false;document.body.classList.remove('ws-previewing');navigate('#workshop');render();}
const editionStatePublished=editionState;
if(RM_EDITOR_LIVE)editionState=function(){return wsState.preview==='version'?'Publication of '+stampText((wsState.viewing||{})['Published At'])+' · '+((wsState.viewing||{})['Published By']||''):wsState.preview?'Preview of the draft · not published':editionStatePublished();};

/* ----- publish ----- */
function wsPublishDialog(){
 const now=new Date(),pad=n=>String(n).padStart(2,'0'),draft=wsDraft(),pdf=wsDraftPdf();
 const missed=wsLive().filter(s=>!s.board&&['Critical','High'].includes(s.level));
 let who='';try{who=localStorage.getItem('risk-monitor.publisher')||'';}catch(e){}
 show('Publish the edition','<p>'+draft.length+' items go on the dashboard and '+pdf.length+' into the PDF. The main pages, the front page and the report will show this selection, stamped with the name, date and time below.</p>'+
  '<details class="ws-diff-box" open><summary>What changes · '+wsDiff().count+'</summary>'+wsDiffHTML()+'</details>'+(missed.length?'<p class="ws-warn">'+missed.length+' High or Critical item'+(missed.length>1?'s are':' is')+' not on the dashboard: '+missed.slice(0,4).map(s=>esc(s.shortTitle||s.title)).join('; ')+(missed.length>4?' …':'')+'</p>':'')+
  '<div class="ws-grid"><label>Published by<input id="ws-pub-by" value="'+esc(who)+'" placeholder="Your name" required></label><label>Date<input id="ws-pub-date" type="date" value="'+now.getFullYear()+'-'+pad(now.getMonth()+1)+'-'+pad(now.getDate())+'"></label>'+
  '<label>Time<input id="ws-pub-time" type="time" value="'+pad(now.getHours())+':'+pad(now.getMinutes())+'"></label>'+
  '<label class="wide">Front-page headline<input id="ws-pub-headline" value="'+esc(DB_PUBLISHED.settings.front_headline||(wsFront()[0]?(wsFront()[0].shortTitle||wsFront()[0].title):''))+'"></label>'+
  '<label class="wide">Executive summary<textarea id="ws-pub-summary" rows="3">'+esc(executiveBrief||'')+'</textarea></label><label class="wide">Note for the record <small>(optional)</small><textarea id="ws-pub-note" rows="2"></textarea></label></div>'+
  '<div class="toolbar"><button class="ws-btn" data-ws-preview="dashboard">Preview dashboard</button><button class="ws-btn" data-ws-preview="pdf">Preview PDF</button><button class="action" data-ws-do-publish>Publish</button></div><p id="ws-pub-msg" class="ws-status"></p>');
}
function wsPublishBook(book,by,at,note,summary,headline){   // freeze the dashboard selection as the published edition, log it, stamp the edition
 const rows=book.Signals,h=wsHead(rows,WS_SIGNAL_COLS),st=r=>String(wsGet(r,h,'Workspace Status')).trim();
 const eds=rmEditionDates(book),latest=eds[eds.length-1]||'';
 const live=rows.slice(1).filter(r=>!['Bin','Archive'].includes(st(r)));
 // one row per signal: the latest edition of it, as in the workspace
 const byId=new Map();live.forEach(r=>{const id=String(wsGet(r,h,'Signal ID')),o=byId.get(id),d=rmAsDate(wsGet(r,h,'Edition Date'))||latest;if(!o||d>(rmAsDate(wsGet(o,h,'Edition Date'))||latest))byId.set(id,r);});
 const chosen=[...byId.values()].filter(r=>wsTruthy(wsGet(r,h,'Dashboard')));
 if(!chosen.length)throw Error('Nothing is ticked for the dashboard, so there is nothing to publish.');
 chosen.forEach(r=>{if(['','New'].includes(st(r)))wsPut(r,h.indexOf('Workspace Status'),'Accepted');});
 const num=(r,c)=>{const v=String(wsGet(r,h,c)).trim();return /^-?\d+(\.\d+)?$/.test(v)?Number(v):9999;};
 const pdf=chosen.filter(r=>wsTruthy(wsGet(r,h,'PDF Report'))).sort((a,b)=>num(a,'PDF Order')-num(b,'PDF Order'));
 const front=chosen.filter(r=>num(r,'Front Page')<9999).sort((a,b)=>num(a,'Front Page')-num(b,'Front Page'));
 book['Published edition']=[h.slice(),...chosen.map(r=>h.map((_,i)=>r[i]??''))];
 const E=book.Editions,eh=wsHead(E,['Approval Status','Approved By','Approved At (UTC)','Covers IDs','Executive Brief']),ids=list=>list.map(r=>String(wsGet(r,h,'Signal ID'))).join(' | ');
 E.slice(1).forEach(r=>{if(rmAsDate(wsGet(r,eh,'Edition Date'))!==latest)return;
  wsPut(r,eh.indexOf('Approval Status'),'approved');wsPut(r,eh.indexOf('Approved By'),by);wsPut(r,eh.indexOf('Approved At (UTC)'),new Date().toISOString().slice(0,19)+'Z');wsPut(r,eh.indexOf('Covers IDs'),ids(chosen));
  if(String(summary||'').trim())wsPut(r,eh.indexOf('Executive Brief'),String(summary).trim());});
 const L=(book.Publications&&book.Publications.length)?book.Publications:[['Published At','Published By','Note','Edition Date','Dashboard IDs','PDF IDs']],lh=wsHead(L,['Front IDs']);
 const row=[];[['Published At',at],['Published By',by],['Note',note||''],['Edition Date',latest],['Dashboard IDs',ids(chosen)],['PDF IDs',ids(pdf)],['Front IDs',ids(front)]].forEach(([c,v])=>wsPut(row,lh.indexOf(c),v));
 L.push(row);book.Publications=L;
 if(headline!=null){const S=(book.Settings&&book.Settings.length)?book.Settings:[['Key','Value','What it does']],sh=wsHead(S);
  let r=S.slice(1).find(r=>String(wsGet(r,sh,'Key'))==='front_headline');if(!r){r=['front_headline'];S.push(r);}wsPut(r,sh.indexOf('Value'),String(headline).trim());book.Settings=S;}
 return {dashboard:chosen.length,pdf:pdf.length,edition:latest};
}
async function wsDoPublish(btn){
 const by=document.getElementById('ws-pub-by').value.trim(),d=document.getElementById('ws-pub-date').value,tm=document.getElementById('ws-pub-time').value,msg=document.getElementById('ws-pub-msg');
 if(!by||!d||!tm){msg.textContent='Enter who is publishing, and the date and time.';msg.className='ws-status bad';return;}
 try{localStorage.setItem('risk-monitor.publisher',by);}catch(e){}
 btn.disabled=true;msg.textContent='Publishing…';msg.className='ws-status';
 const before=JSON.stringify(RM_BOOK);
 try{const j=wsPublishBook(RM_BOOK,by,d+' '+tm,document.getElementById('ws-pub-note').value.trim(),document.getElementById('ws-pub-summary').value,document.getElementById('ws-pub-headline').value);
  wsKeepInBrowser();
  if(!await wsWriteFile(true)){wsRevert(before);throw Error('the file was not saved, so nothing was published. Allow saving when the browser asks.');}
  const dl=wkDownloadReader(wsLastText),dl2=dl?wkDownloadReader(wsLastText,'crisis'):'';
  msg.textContent='Published: '+j.dashboard+' on the dashboard, '+j.pdf+' in the PDF, saved into '+WS_FILE+'.'+(dl?' Two dashboards are in your downloads to share: “'+dl+'” (consolidated)'+(dl2?' and “'+dl2+'” (Crisis Management only)':'')+'.':'')+' Reloading…';setTimeout(()=>location.reload(),dl?2600:900);}
 catch(err){if(JSON.stringify(RM_BOOK)!==before)wsRevert(before);msg.textContent='Not published: '+((err&&err.name==='AbortError')?'no file was chosen.':err.message);msg.className='ws-status bad';btn.disabled=false;}
}
function wsRevert(json){const b=JSON.parse(json);Object.keys(RM_BOOK).forEach(k=>delete RM_BOOK[k]);Object.assign(RM_BOOK,b);wsKeepInBrowser();}

/* ----- frame: editor banner, preview banner ----- */
const renderEditor=render;
if(RM_EDITOR_LIVE)render=function(){renderEditor();
 let bar=document.getElementById('ws-bar');if(!bar){bar=document.createElement('div');bar.id='ws-bar';document.body.prepend(bar);}
 bar.innerHTML=wsState.preview==='version'?'<b>Viewing the publication of '+esc(stampText((wsState.viewing||{})['Published At']))+'</b> · '+esc((wsState.viewing||{})['Published By']||'')+' <button data-ws-exit>Back to the workspace</button>'
  :wsState.preview?'<b>Preview of the draft</b> · '+wsDraft().length+' on the dashboard · '+wsDiff().count+' changes · not published <button data-ws-diff>What changes</button><button data-ws-exit>Back to the workspace</button><button data-ws-publish>Publish…</button>'
  :'<b>Workshop</b> · changes save into '+esc(WS_FILE)+(RM_UNSAVED&&wsState.unsaved!==false?' · <b>changes from '+esc(stampText(String(RM_UNSAVED.at).replace('T',' ').slice(0,16)))+' restored from this browser</b>':'')+
   ' <a href="#workshop">Open the Workshop</a><button data-ws-savefile>Save to file</button>'+(RM_UNSAVED&&wsState.unsaved!==false?'<button data-ws-discard>Discard unsaved changes</button>':'')+'<a href="'+esc(location.pathname)+'#crisis">Close the Workshop</a>';
 bar.className=wsState.preview?'preview':wsState.unsaved?'unsaved':'';
};

/* the filter bar counts what the workspace shows */
const sfbCountReader=sfbCount;
if(RM_EDITOR_LIVE)sfbCount=function(){if(wkRoute()){const n=wsState.count||0;return n+' item'+(n===1?'':'s');}return sfbCountReader();};


/* ===== Front page: lead stories picked in the workspace, in order ===== */
function wsFrontPanel(){
 const f=wsFront();
 return '<div class="ws-front"><div class="eyebrow">Front page lead stories</div>'+(f.length?'<ol>'+f.map((s,i)=>'<li><span>'+esc(s.shortTitle||s.title)+'</span><span class="ws-front-btns"><button class="ws-mini" data-ws-front-move="'+esc(wsKey(s))+'" data-dir="-1"'+(i===0?' disabled':'')+' aria-label="Move up">↑</button><button class="ws-mini" data-ws-front-move="'+esc(wsKey(s))+'" data-dir="1"'+(i===f.length-1?' disabled':'')+' aria-label="Move down">↓</button><button class="ws-mini" data-ws-front="'+esc(wsKey(s))+'" aria-label="Remove from the front page">×</button></span></li>').join('')+'</ol>':'<p class="meta">None picked: use ☆ Front on a row. The front page shows them in this order.</p>')+'</div>';
}
function wsFrontToggle(s){
 const f=wsFront();
 if(s.frontOrder&&s.board){const rest=f.filter(x=>x!==s);wsSave([[s,{'Front Page':''}],...rest.map((x,i)=>[x,{'Front Page':String(i+1)}])]);}
 else wsSave([[s,{'Front Page':String(f.length+1),'Dashboard':'TRUE'}]]);
}
function wsFrontMove(s,dir){const f=wsFront(),i=f.indexOf(s),j=i+dir;if(i<0||j<0||j>=f.length)return;[f[i],f[j]]=[f[j],f[i]];wsSave(f.map((x,k)=>[x,{'Front Page':String(k+1)}]));}

/* ===== What changes since the current publication ===== */
function wsDiff(){
 const pub=new Map((DB_PUBLISHED.signals||[]).map(s=>[s.id,s])),draft=new Map(wsDraft().map(s=>[s.id,s]));
 const added=[...draft.values()].filter(s=>!pub.has(s.id)),removed=[...pub.values()].filter(s=>!draft.has(s.id)),changed=[];
 const prim=s=>(s.areas||[]).find(a=>executiveRiskTypes.includes(a))||'';
 draft.forEach((d,id)=>{const p=pub.get(id);if(!p)return;const c=[];
  if(p.level!==d.level)c.push('severity '+p.level+' → '+d.level);
  if(prim(p)!==prim(d))c.push('topic '+(prim(p)||'—')+' → '+(prim(d)||'—'));
  if((p.shortTitle||p.title)!==(d.shortTitle||d.title))c.push('headline edited');
  if((p.assessment||'')!==(d.assessment||''))c.push('assessment edited');
  if(!!p.pdf!==!!d.pdf)c.push(d.pdf?'added to the PDF':'taken out of the PDF');else if(d.pdf&&(p.pdfOrder||0)!==(d.pdfOrder||0))c.push('PDF order '+(p.pdfOrder||'—')+' → '+(d.pdfOrder||'—'));
  if((p.frontOrder||0)!==(d.frontOrder||0))c.push(d.frontOrder?(p.frontOrder?'front page #'+p.frontOrder+' → #'+d.frontOrder:'now a front-page lead (#'+d.frontOrder+')'):'no longer a front-page lead');
  if(((p.deskTopics||[]).join('|'))!==((d.deskTopics||[]).join('|')))c.push('desk topics: '+((d.deskTopics||[]).join(', ')||'none'));
  if(c.length)changed.push([d,c]);});
 return {added,removed,changed,count:added.length+removed.length+changed.length};
}
function wsDiffHTML(){
 const d=wsDiff(),li=s=>'<li><b>'+esc(s.level)+'</b> · '+esc(s.shortTitle||s.title)+'</li>';
 if(!d.count)return '<p class="meta">No changes since the current publication.</p>';
 return '<div class="ws-diff">'+(d.added.length?'<h4 class="add">Added to the dashboard · '+d.added.length+'</h4><ul>'+d.added.map(li).join('')+'</ul>':'')+
  (d.removed.length?'<h4 class="rem">Taken off the dashboard · '+d.removed.length+'</h4><ul>'+d.removed.map(li).join('')+'</ul>':'')+
  (d.changed.length?'<h4>Changed · '+d.changed.length+'</h4><ul>'+d.changed.map(([s,c])=>'<li>'+esc(s.shortTitle||s.title)+' <span class="meta">— '+esc(c.join('; '))+'</span></li>').join('')+'</ul>':'')+'</div>';
}

/* ===== Current publication: exactly what readers see ===== */
function wsCurrentView(){
 const pub=lastPublication(),rows=(DB_PUBLISHED.signals||[]).map(s=>({kind:'edition',src:s,id:s.id,date:String(s.published||'').slice(0,10),category:'This edition',severity:ED_SEV[s.level]||'Low',regions:s.geos||[],verified:'Yes'}));
 wsState.count=rows.length;
 const marks=x=>(x.src.pdf?'<span class="sig-mark">In report'+(x.src.pdfOrder?' #'+esc(x.src.pdfOrder):'')+'</span>':'')+(x.src.frontOrder?'<span class="sig-mark front">Front #'+esc(x.src.frontOrder)+'</span>':'');
 return '<section class="panel ws-head ws-current"><div><div class="eyebrow">Current publication</div><h2>'+(pub?esc(stampText(pub.at))+' · '+esc(pub.by||''):'Not published yet')+'</h2><p class="meta">'+rows.length+' on the dashboard · '+pdfItems().length+' in the PDF · edition '+esc(crisisEdition.label)+(pub&&pub.note?' · '+esc(pub.note):'')+'</p></div>'+
  '<div class="ws-head-actions"><a class="ws-btn" href="'+esc(location.pathname)+'#crisis" target="_blank" rel="noopener">Open the published page ↗</a><button class="ws-btn" data-ws-preview="published-pdf">The published PDF</button><button class="action" data-ws-tab="workspace">Edit as draft</button></div></section>'+
  '<div class="section">'+sigListHTML(rows,'Published · what readers see',marks,null,rows)+'</div>';
}

/* ===== Versions: view a past publication, or restore its selection as the draft ===== */
const wsVersionName=at=>String(at||'').replace(/[^0-9]/g,'').slice(0,12);
function wsLoadVersions(){wsState.versions=(DB_PUBLISHED.publications||[]).map(p=>wsVersionName(p.at));}
// a past publication, rebuilt from the Publications log: its dashboard, report order and front page, with the items as they now read
async function wsFetchVersion(name){
 const L=RM_BOOK.Publications||[],lh=L.length?L[0].map(x=>String(x).trim()):[],row=L.slice(1).find(r=>wsVersionName(wsGet(r,lh,'Published At'))===name);
 if(!row)throw Error('No record of that publication.');
 const ids=c=>String(wsGet(row,lh,c)).split('|').map(x=>x.trim()).filter(Boolean),dash=ids('Dashboard IDs'),pdf=ids('PDF IDs'),front=ids('Front IDs'),upTo=rmAsDate(wsGet(row,lh,'Edition Date'));
 const sig=RM_BOOK.Signals,h=wsHead(sig,WS_SIGNAL_COLS),pick=new Map();
 sig.slice(1).forEach(r=>{const id=String(wsGet(r,h,'Signal ID')),d=rmAsDate(wsGet(r,h,'Edition Date'));if(!dash.includes(id)||(upTo&&d>upTo))return;const o=pick.get(id);if(!o||d>rmAsDate(wsGet(o,h,'Edition Date')))pick.set(id,r);});
 const set=(r,c,v)=>{r=r.slice();while(r.length<h.length)r.push('');r[h.indexOf(c)]=v;return r;};
 const rows=[...pick.values()].map(r=>{let x=set(r,'Dashboard','TRUE');x=set(x,'PDF Report',pdf.includes(String(wsGet(r,h,'Signal ID')))?'TRUE':'FALSE');const id=String(wsGet(r,h,'Signal ID'));
  x=set(x,'PDF Order',pdf.includes(id)?String(pdf.indexOf(id)+1):'');return set(x,'Front Page',front.includes(id)?String(front.indexOf(id)+1):'');});
 const book={...RM_BOOK,'Published edition':[h.slice(),...rows],Publications:[L[0],...L.slice(1,L.indexOf(row)+1)]};
 return {book:rmReaderBook(book),publication:Object.fromEntries(lh.map((k,i)=>[k,row[i]??'']))};
}
async function wsViewVersion(name){
 try{const v=await wsFetchVersion(name);const {db}=RMX.fromSheets(v.book);applyDB({...db,library:DB_PUBLISHED.library},{...DATA_SOURCE});
  wsState.preview='version';wsState.viewing=v.publication||{};document.body.classList.add('ws-previewing');navigate('#crisis');render();window.scrollTo(0,0);}
 catch(err){wsState.status='Could not open that publication: '+err.message;render();}
}
async function wsRestoreVersion(name){
 try{const v=await wsFetchVersion(name);const {db}=RMX.fromSheets(v.book);const byId=new Map(db.signals.map(s=>[s.id,s]));
  const list=wsLive().map(s=>{const o=byId.get(s.id);return [s,o?{'Dashboard':'TRUE','PDF Report':o.pdf?'TRUE':'FALSE','PDF Order':o.pdfOrder?String(o.pdfOrder):'','Front Page':o.frontOrder?String(o.frontOrder):''}:{'Dashboard':'FALSE','PDF Report':'FALSE','Front Page':''}];});
  dialog.close();wsState.tab='workspace';await wsSave(list);wsState.status='Restored the selection of the '+stampText((v.publication||{})['Published At'])+' publication as the draft. Review, then publish.';render();}
 catch(err){wsState.status='Could not restore: '+err.message;render();}
}

document.addEventListener('click',e=>{
 const t=e.target.closest('[data-ws-front],[data-ws-front-move],[data-ws-diff],[data-ws-view],[data-ws-restore-version],[data-ws-confirm-restore],[data-ws-preview="published-pdf"]');if(!t)return;
 e.preventDefault();e.stopPropagation();
 if(t.dataset.wsFront){const s=wsRow(t.dataset.wsFront);if(s)wsFrontToggle(s);return;}
 if(t.dataset.wsFrontMove){const s=wsRow(t.dataset.wsFrontMove);if(s)wsFrontMove(s,Number(t.dataset.dir));return;}
 if(t.hasAttribute('data-ws-diff')){show('What changes at the next publication',wsDiffHTML());return;}
 if(t.dataset.wsView){wsViewVersion(t.dataset.wsView);return;}
 if(t.dataset.wsRestoreVersion){show('Restore as draft','<p>This replaces the current Dashboard, PDF, report order and front-page picks in the workspace with the selection of that publication. Headlines, notes and topics stay as they are now. Nothing is published until you publish.</p><div class="toolbar"><button class="action" data-ws-confirm-restore="'+esc(t.dataset.wsRestoreVersion)+'">Restore as draft</button></div>');return;}
 if(t.dataset.wsConfirmRestore){wsRestoreVersion(t.dataset.wsConfirmRestore);return;}
 if(t.dataset.wsPreview==='published-pdf'){previewReport(pdfItems());return;}
},true);
if(RM_EDITOR_LIVE)wsLoadVersions();

/* ===== Topics: select across the ribbon topics and the desk's own topics ===== */
function wsInTopic(s,t){
 if(!t||t==='All')return true;
 if(executiveRiskTypes.includes(t))return (s.areas||[]).includes(t);
 if(t===santanderTopic)return !!s.direct;
 if(t==='Countries')return (s.areas||[]).includes('Countries')||(s.santanderCountries||[]).length>0;
 if(t==='Peers')return (s.areas||[]).includes('Peers')||(s.peers||[]).length>0;
 return (s.deskTopics||[]).includes(t);
}
document.addEventListener('click',e=>{
 const t=e.target.closest('[data-ws-topic],[data-ws-bulk]');if(!t)return;e.preventDefault();e.stopPropagation();
 if(t.dataset.wsTopic){wsState.topic=t.dataset.wsTopic;wsState.open='';render();return;}
 const rows=wsListRows(wsLive()).filter(x=>!libState.sev||x.severity===libState.sev).map(x=>x.src);
 if(t.dataset.wsBulk==='on'){const todo=rows.filter(s=>!s.board);if(todo.length)wsSave(todo.map(s=>[s,{'Dashboard':'TRUE'}]));}
 else{const todo=rows.filter(s=>s.board);if(todo.length&&confirmBulk(todo.length))wsSave(todo.map(s=>[s,{'Dashboard':'FALSE','PDF Report':'FALSE','Front Page':''}]));}
},true);
function confirmBulk(n){return n<=3||window.confirm('Take '+n+' items off the dashboard (and out of the PDF)?');}

/* ===== Topics: desk topics within the established taxonomy (Topics sheet). Created, renamed, retired here; no code. ===== */
const WS_PARENTS=[...executiveRiskTypes,santanderTopic,'Countries','Peers'];
const wsTopics=()=>DB_PUBLISHED.topics||(DB_PUBLISHED.topics=[]);
const wsTSt=t=>{const v=String((t&&t.status)||'').trim().toLowerCase();return !v||v==='active'?'active':v==='retired'||v==='rejected'?v:'proposed';};   // proposed = an AI draft awaiting approval
const wsTLive=t=>wsTSt(t)==='active';
const wsTopicParent=n=>(wsTopics().find(t=>t.name===n)||{}).parent;
function wsWithParents(areas,desk){   // tagging a desk topic also links the item to its parent topic in the ribbon
 const out=[...areas.filter(Boolean)];
 desk.forEach(n=>{const p=wsTopicParent(n);if(p&&p!==santanderTopic&&!out.includes(p))out.push(p);});
 return out;
}
function wsTopicChecklist(selected,name='deskTopic'){
 const active=wsTopics().filter(t=>wsTLive(t)||(wsTSt(t)==='retired'&&selected.includes(t.name)));
 if(!active.length)return '<p class="meta">No desk topics yet. Create them in the Topics tab.</p>';
 return WS_PARENTS.filter(p=>active.some(t=>t.parent===p)).map(p=>'<div class="ws-tgroup"><b>'+esc(p)+'</b>'+active.filter(t=>t.parent===p).map(t=>'<label class="ws-check"><input type="checkbox" name="'+name+'" value="'+esc(t.name)+'"'+(selected.includes(t.name)?' checked':'')+'> '+esc(t.name)+(t.status==='retired'?' <small>(retired)</small>':'')+'</label>').join('')+'</div>').join('');
}
function wsPropRow(x){const pr=wsTSt(x)==='proposed';   // an AI draft: shown with its reason and what it would collect, until the desk decides
 return '<li class="ws-prop'+(pr?'':' retired')+'"><div><b>'+esc(x.name)+'</b> <span class="ws-chip">'+(pr?'Proposed · awaiting approval':'Rejected')+'</span>'+(x.proposedBy?' <span class="meta">· '+esc(x.proposedBy)+'</span>':'')+
  (x.description?'<div class="meta">'+esc(x.description)+'</div>':'')+(x.why?'<div class="meta">Why proposed: '+esc(x.why)+'</div>':'')+((x.terms||[]).length?'<div class="meta">Search terms: '+esc(x.terms.join(' | '))+'</div>':'')+
  '<div class="meta">'+(typeof monRetrieve==='function'?monRetrieve(x).length:0)+' items in this file match it · it feeds no page until approved</div></div>'+
  '<span class="ws-tactions"><button class="ws-btn" data-ws-topic-items="'+esc(x.name)+'">Show items</button><button class="ws-btn" data-ws-topic-act="approve" data-name="'+esc(x.name)+'">Approve</button>'+(pr?'<button class="ws-btn ghost" data-ws-topic-act="reject" data-name="'+esc(x.name)+'">Reject</button>':'')+'</span></li>';}
function wsTopicsView(){
 const live=wsLive(),count=n=>live.filter(s=>(s.deskTopics||[]).includes(n)).length,t=wsTopics();
 const form='<form class="panel ws-topic-new" data-ws-topic-form><h2>New topic</h2><p class="meta">Desk topics group related signals. Each one sits under an established topic, and tagging an item with it also links the item to that topic.</p><div class="ws-grid">'+
  '<label>Name<input name="name" maxlength="60" required placeholder="e.g. Hormuz shipping"></label><label>Sits under<select name="parent" required><option value="">Choose…</option>'+WS_PARENTS.map(p=>'<option>'+esc(p)+'</option>').join('')+'</select></label>'+
  '<label class="wide">Description <small>(what belongs here)</small><input name="description"></label>'+
  '<label class="wide">Search terms <small>(words or phrases that retrieve items, separated by | ; any language)</small><input name="terms" placeholder="e.g. Redsys | Bizum | pasarela de pago"></label>'+
  '<label>Section <small>(on its Key topics page; optional)</small><input name="section" maxlength="60" placeholder="Monitored topics"></label>'+
  '<label>Part of briefing <small>(optional, e.g. Middle East conflict)</small><input name="briefing" maxlength="80" list="ws-briefings"></label>'+wsBriefingList()+'</div><div class="toolbar"><button class="action" type="submit">Create topic</button></div></form>';
 const groups=WS_PARENTS.map(p=>{const rows=t.filter(x=>x.parent===p);
  return '<section class="ws-tparent"><h3>'+esc(p)+' <small>'+rows.filter(wsTLive).length+'</small></h3>'+(rows.length?'<ul>'+rows.map(x=>wsTSt(x)==='proposed'||wsTSt(x)==='rejected'?wsPropRow(x):'<li class="'+(x.status==='retired'?'retired':'')+'"><div><b>'+esc(x.name)+'</b>'+(x.status==='retired'?' <span class="ws-chip">Retired</span>':'')+' <span class="meta">· '+count(x.name)+' item'+(count(x.name)===1?'':'s')+'</span>'+(x.description?'<div class="meta">'+esc(x.description)+'</div>':'')+((x.terms||[]).length?'<div class="meta">Search terms: '+esc(x.terms.join(' | '))+'</div>':'')+'<div class="meta">'+(typeof monRetrieve==='function'?monRetrieve(x).length:0)+' items retrieved'+(x.section?' · section: '+esc(x.section):'')+'</div></div>'+
   '<span class="ws-tactions"><button class="ws-btn" data-ws-topic-items="'+esc(x.name)+'">Show items</button><button class="ws-btn" data-ws-topic-extract="'+esc(x.name)+'">HTML extract</button><button class="ws-btn" data-ws-topic-edit="'+esc(x.name)+'">Rename / move</button>'+(x.status==='retired'?'<button class="ws-btn" data-ws-topic-act="restore" data-name="'+esc(x.name)+'">Restore</button>':'<button class="ws-btn ghost" data-ws-topic-act="retire" data-name="'+esc(x.name)+'">Retire</button>')+'</span></li>').join('')+'</ul>':'<p class="meta">No desk topics here yet.</p>')+'</section>';}).join('');
 return '<p id="ws-status" class="ws-status'+(/^Not saved/.test(wsState.status||'')?' bad':'')+'">'+esc(wsState.status||'Topics are saved into this file (Topics sheet).')+'</p>'+form+'<section class="panel"><div class="sectionhead"><h2>Topics</h2><button class="ws-btn" data-ws-topic-extract="*">HTML extract · all active topics</button></div><p class="meta">The established topics stay fixed. Desk topics are listed under the topic they belong to. Retired topics stay on past items but can no longer be picked.</p>'+groups+'</section>';
}
const wsTerms=v=>String(v||'').split(/\s*[|\n]\s*/).map(x=>x.trim()).filter(Boolean).slice(0,30);
function wsEditTopics(book,req){   // create, rename, describe, retire or restore a desk topic; topics always sit under an established topic
 const H=['Topic','Parent Topic','Description','Status','Search Terms','Section','Part of Briefing','Proposed By','Why Proposed'],rows=(book.Topics&&book.Topics.length)?book.Topics:[H.slice()],h=wsHead(rows,H);
 const name=String(req.name||'').trim(),find=n=>rows.slice(1).find(r=>String(wsGet(r,h,'Topic')).trim().toLowerCase()===n.toLowerCase());
 if(req.action==='add'||req.action==='edit'){
  const parent=String(req.parent||'').trim(),desc=String(req.description||'').trim(),old=req.action==='edit'?String(req.old||'').trim():'';
  const terms=wsTerms(req.terms).join(' | '),section=String(req.section||'').trim().slice(0,60),briefing=String(req.briefing||'').trim().slice(0,80);
  if(!name||name.length>60)throw Error('Give the topic a name (up to 60 characters).');
  if(WS_PARENTS.some(t=>t.toLowerCase()===name.toLowerCase()))throw Error('"'+name+'" is already an established topic. Pick it directly, or give the desk topic a more specific name.');
  if(!WS_PARENTS.includes(parent))throw Error('Choose where the topic sits: one of '+WS_PARENTS.join(', ')+'.');
  if(find(name)&&(req.action==='add'||name.toLowerCase()!==old.toLowerCase()))throw Error('There is already a topic called "'+name+'".');
  if(req.action==='add'){const r=[];[['Topic',name],['Parent Topic',parent],['Description',desc],['Status','active'],['Search Terms',terms],['Section',section],['Part of Briefing',briefing]].forEach(([c,v])=>wsPut(r,h.indexOf(c),v));rows.push(r);}
  else{const r=find(old);if(!r)throw Error('That topic no longer exists.');[['Topic',name],['Parent Topic',parent],['Description',desc],['Search Terms',terms],['Section',section],['Part of Briefing',briefing]].forEach(([c,v])=>wsPut(r,h.indexOf(c),v));
   if(old!==name){const sig=book.Signals,sh=wsHead(sig,['Desk Topics']),i=sh.indexOf('Desk Topics');
    sig.slice(1).forEach(r=>{const t=String(wsGet(r,sh,'Desk Topics')).split('|').map(x=>x.trim()).filter(Boolean);if(t.includes(old))wsPut(r,i,t.map(x=>x===old?name:x).join(' | '));});}}
 }else if(req.action==='retire'||req.action==='restore'){const r=find(name);if(!r)throw Error('That topic no longer exists.');wsPut(r,h.indexOf('Status'),req.action==='retire'?'retired':'active');}
 else if(req.action==='approve'||req.action==='reject'){const r=find(name);if(!r)throw Error('That topic no longer exists.');   // the desk's decision on an AI-proposed topic
  if(req.action==='approve'){if(!WS_PARENTS.includes(String(wsGet(r,h,'Parent Topic')).trim()))throw Error('The proposed topic has no valid parent topic.');if(req.terms!==undefined&&wsTerms(req.terms).length)wsPut(r,h.indexOf('Search Terms'),wsTerms(req.terms).join(' | '));}
  wsPut(r,h.indexOf('Status'),req.action==='approve'?'active':'rejected');}
 else throw Error('Unknown topic action.');
 book.Topics=rows;
}
async function wsTopicCall(req,after){
 try{wsEditTopics(RM_BOOK,req);after();await wsCommit();}catch(err){wsState.status='Not saved: '+err.message;}
 if(dialog.open)dialog.close();render();
}
document.addEventListener('submit',e=>{
 const f=e.target.closest('[data-ws-topic-form],[data-ws-topic-edit-form],[data-ws-tag-form],[data-ws-bulk-tag-form]');if(!f)return;e.preventDefault();
 const fd=new FormData(f);
 if(f.hasAttribute('data-ws-topic-form')){const req={action:'add',name:fd.get('name').trim(),parent:fd.get('parent'),description:fd.get('description').trim(),terms:fd.get('terms'),section:(fd.get('section')||'').trim(),briefing:(fd.get('briefing')||'').trim()};
  wsTopicCall(req,()=>wsTopics().push({name:req.name,parent:req.parent,description:req.description,status:'active',terms:wsTerms(req.terms),section:req.section,briefing:req.briefing}));return;}
 if(f.hasAttribute('data-ws-topic-edit-form')){const old=f.dataset.wsTopicEditForm,req={action:'edit',old,name:fd.get('name').trim(),parent:fd.get('parent'),description:fd.get('description').trim(),terms:fd.get('terms'),section:(fd.get('section')||'').trim(),briefing:(fd.get('briefing')||'').trim()};
  wsTopicCall(req,()=>{const t=wsTopics().find(x=>x.name===old);Object.assign(t,{name:req.name,parent:req.parent,description:req.description,terms:wsTerms(req.terms),section:req.section,briefing:req.briefing});
   if(old!==req.name)wsAll().forEach(s=>{if((s.deskTopics||[]).includes(old))s.deskTopics=s.deskTopics.map(x=>x===old?req.name:x);});});return;}
 if(f.hasAttribute('data-ws-tag-form')){const s=wsRow(f.dataset.wsTagForm),desk=fd.getAll('deskTopic');dialog.close();
  wsSave([[s,{'Desk Topics':desk.join(' | '),'Risk Type':wsWithParents(s.areas||[],desk).join(' | ')}]]);return;}
 if(f.hasAttribute('data-ws-bulk-tag-form')){const n=fd.get('topic');if(!n)return;dialog.close();
  const rows=wsListRows(wsLive()).filter(x=>!libState.sev||x.severity===libState.sev).map(x=>x.src).filter(s=>!(s.deskTopics||[]).includes(n));
  if(rows.length)wsSave(rows.map(s=>{const desk=[...(s.deskTopics||[]),n];return [s,{'Desk Topics':desk.join(' | '),'Risk Type':wsWithParents(s.areas||[],desk).join(' | ')}];}));return;}
},true);
document.addEventListener('click',e=>{
 const t=e.target.closest('[data-ws-tag],[data-ws-bulk-tag],[data-ws-topic-edit],[data-ws-topic-act],[data-ws-topic-items],[data-ws-topic-extract]');if(!t)return;e.preventDefault();e.stopPropagation();
 if(t.dataset.wsTopicExtract){const all=t.dataset.wsTopicExtract==='*',ts=all?wsTopics().filter(wsTLive):wsTopics().filter(x=>x.name===t.dataset.wsTopicExtract);
  if(!ts.length){wsState.status='No active topics to extract.';render();return;}
  const name=wkSaveAs('Topic extract - '+(all?'all topics':ts[0].name.replace(/[\\/:*?"<>|]/g,'-'))+' - '+String(crisisEdition.date||new Date().toISOString().slice(0,10))+'.html',wsTopicExtractHTML(ts),'text/html;charset=utf-8');
  wsState.status='Downloaded '+name+'.';render();return;}
 if(t.dataset.wsTag){const s=wsRow(t.dataset.wsTag);
  show('Tag with desk topics','<p><b>'+esc(s.shortTitle||s.title)+'</b></p><form data-ws-tag-form="'+esc(t.dataset.wsTag)+'"><div class="ws-topic-pick">'+wsTopicChecklist(s.deskTopics||[])+'</div><p class="meta">Each topic also links the item to the established topic it sits under. Need a new one? Create it in the Topics tab.</p><div class="toolbar"><button class="action" type="submit">Save tags</button></div></form>');return;}
 if(t.hasAttribute('data-ws-bulk-tag')){const active=wsTopics().filter(wsTLive);
  show('Tag all shown items','<form data-ws-bulk-tag-form><p>Adds one desk topic to the '+(wsState.count||0)+' items shown now.</p><label class="ws-field">Topic<select name="topic" required><option value="">Choose…</option>'+WS_PARENTS.filter(p=>active.some(x=>x.parent===p)).map(p=>'<optgroup label="'+esc(p)+'">'+active.filter(x=>x.parent===p).map(x=>'<option>'+esc(x.name)+'</option>').join('')+'</optgroup>').join('')+'</select></label><div class="toolbar"><button class="action" type="submit">Tag them</button></div></form>');return;}
 if(t.dataset.wsTopicEdit){const x=wsTopics().find(y=>y.name===t.dataset.wsTopicEdit);
  show('Rename or move a topic','<form data-ws-topic-edit-form="'+esc(x.name)+'"><div class="ws-grid"><label>Name<input name="name" maxlength="60" required value="'+esc(x.name)+'"></label><label>Sits under<select name="parent">'+WS_PARENTS.map(p=>'<option'+(p===x.parent?' selected':'')+'>'+esc(p)+'</option>').join('')+'</select></label><label class="wide">Description<input name="description" value="'+esc(x.description||'')+'"></label><label class="wide">Search terms <small>(separated by |)</small><input name="terms" value="'+esc((x.terms||[]).join(' | '))+'"></label><label>Section<input name="section" maxlength="60" value="'+esc(x.section||'')+'"></label><label>Part of briefing<input name="briefing" maxlength="80" list="ws-briefings" value="'+esc(x.briefing||'')+'"></label>'+wsBriefingList()+'</div><p class="meta">Renaming updates every item tagged with this topic.</p><div class="toolbar"><button class="action" type="submit">Save</button></div></form>');return;}
 if(t.dataset.wsTopicAct){const name=t.dataset.name,act=t.dataset.wsTopicAct;wsTopicCall({action:act,name},()=>{wsTopics().find(x=>x.name===name).status=act==='retire'?'retired':act==='reject'?'rejected':'active';if(typeof ctlInvalidate==='function')ctlInvalidate();});return;}
 if(t.dataset.wsTopicItems){wsState.tab='workspace';wsState.topic=t.dataset.wsTopicItems;render();return;}
},true);


/* ===== Excel: copy any sheet out to Excel, or paste rows from Excel in. Plain text through the clipboard: no files. ===== */
const wsCell=v=>{v=v==null?'':String(v);return /[\t\n\r"]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v;};
const wsToTSV=rows=>rows.map(r=>r.map(wsCell).join('\t')).join('\r\n');
function wsParseTSV(text){   // Excel's clipboard text: tabs between cells, quotes around cells with line breaks
 const rows=[];let row=[],cell='',q=false;text=String(text).replace(/\r\n?/g,'\n');
 for(let i=0;i<text.length;i++){const c=text[i];
  if(q){if(c==='"'){if(text[i+1]==='"'){cell+='"';i++;}else q=false;}else cell+=c;continue;}
  if(c==='"'&&cell==='')q=true;else if(c==='\t'){row.push(cell);cell='';}else if(c==='\n'){row.push(cell);rows.push(row);row=[];cell='';}else cell+=c;}
 if(cell!==''||row.length){row.push(cell);rows.push(row);}
 return rows.filter(r=>r.some(x=>String(x).trim()!==''));
}
const wsIsoDate=v=>{const s=String(v).trim(),m=/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})$/.exec(s);return m?m[3]+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0'):s;};   // 19/11/2026 → 2026-11-19 (day first)
const wsSheets=()=>Object.keys(RM_BOOK).filter(n=>Array.isArray(RM_BOOK[n]));
function wsExcelView(){
 const opts=wsSheets().map(n=>'<option'+(n==='Signals'?' selected':'')+'>'+esc(n)+'</option>').join('');
 return '<p id="ws-status" class="ws-status'+(/^Not saved/.test(wsState.status||'')?' bad':'')+'">'+esc(wsState.status||'Excel is for bringing rows in and taking them out. The data itself lives in this file.')+'</p>'+
  '<section class="panel ws-excel"><h2>Paste from Excel</h2><p class="meta">In Excel, select the rows <b>including the header row</b>, copy, and paste below. Columns are matched by their header, so order does not matter. Dates like 19/11/2026 are read day first.</p>'+
  '<form data-ws-paste-form><div class="ws-grid"><label>Into sheet<select name="sheet">'+opts+'</select></label><label>How<select name="mode"><option value="add">Add these rows (new news)</option><option value="replace">Replace the whole sheet</option></select></label>'+
  '<label class="wide">Rows<textarea name="rows" rows="8" placeholder="Paste here (Ctrl+V)" spellcheck="false"></textarea></label></div><div class="toolbar"><button class="action" type="submit">Bring in</button></div></form></section>'+
  '<section class="panel ws-excel"><h2>Copy to Excel</h2><p class="meta">Copies a sheet to the clipboard. In Excel, click cell A1 of an empty sheet and paste.</p><ul class="ws-sheets">'+
  wsSheets().map(n=>'<li><span><b>'+esc(n)+'</b> <span class="meta">· '+Math.max(0,RM_BOOK[n].length-1)+' rows</span></span><button class="ws-btn" data-ws-copy-sheet="'+esc(n)+'">Copy</button></li>').join('')+'</ul></section>';
}
function wsPasteRows(sheet,mode,text){
 const rows=wsParseTSV(text);if(rows.length<2)throw Error('Paste the header row and at least one row below it.');
 const head=rows[0].map(x=>String(x).trim()),cur=RM_BOOK[sheet]||[],ch=cur.length?cur[0].map(x=>String(x).trim()):[];
 const known=head.filter(h=>ch.includes(h));
 if(ch.length&&known.length<Math.min(2,ch.length))throw Error('The header row does not match the '+sheet+' sheet. Its columns are: '+ch.slice(0,8).join(', ')+(ch.length>8?' …':'')+'.');
 const clean=(h,v)=>/date/i.test(h)?wsIsoDate(v):(/^(TRUE|FALSE)$/i.test(String(v).trim())?String(v).trim().toUpperCase():v);
 if(mode==='replace'||!ch.length){RM_BOOK[sheet]=[head,...rows.slice(1).map(r=>head.map((h,i)=>clean(h,r[i]??'')))];return {n:rows.length-1,ignored:[]};}
 const h=wsHead(cur),ignored=head.filter(k=>k&&!h.includes(k));   // only the sheet's own columns; others are named, not added
 rows.slice(1).forEach(r=>{const out=h.map(()=>'');head.forEach((k,i)=>{if(k&&h.includes(k))out[h.indexOf(k)]=clean(k,r[i]??'');});cur.push(out);});
 if(sheet==='Signals'){   // new news: a new edition date gets its Editions row; new items start in the workspace as New
  const sh=wsHead(cur,['Workspace Status']),eds=new Set(rmEditionDates(RM_BOOK)),E=RM_BOOK.Editions,eh=E&&E.length?wsHead(E):null;
  cur.slice(cur.length-(rows.length-1)).forEach(r=>{if(!String(wsGet(r,sh,'Workspace Status')).trim())wsPut(r,sh.indexOf('Workspace Status'),'New');
   const d=rmAsDate(wsGet(r,sh,'Edition Date'));if(d&&eh&&!eds.has(d)){const e=eh.map(()=>'');e[eh.indexOf('Edition Date')]=d;E.push(e);eds.add(d);}});
 }
 return {n:rows.length-1,ignored};
}
document.addEventListener('submit',async e=>{
 const f=e.target.closest('[data-ws-paste-form]');if(!f)return;e.preventDefault();
 const fd=new FormData(f),sheet=fd.get('sheet'),mode=fd.get('mode'),before=JSON.stringify(RM_BOOK);
 try{const r=wsPasteRows(sheet,mode,fd.get('rows'));
  const {issues}=RMX.fromSheets(RM_BOOK);const fatal=(issues||[]).filter(i=>i.fatal&&i.sheet===sheet);
  if(fatal.length){wsRevert(before);throw Error(fatal.slice(0,3).map(i=>(i.row?'row '+i.row+': ':'')+i.msg).join(' · '));}
  const ok=await wsCommit(true);
  wsState.status=(mode==='replace'?'Replaced '+sheet+' with ':'Added ')+r.n+' row'+(r.n===1?'':'s')+(mode==='replace'?'':' to '+sheet)+'. '+(r.ignored.length?'Columns not in '+sheet+', left out: '+r.ignored.join(', ')+'. ':'')+(ok?'Saved into '+WS_FILE+'. Reloading…':wsState.status);
  render();if(ok)setTimeout(()=>location.reload(),700);
 }catch(err){wsState.status='Not saved: '+err.message;render();}
},true);
async function wsCopyText(t){try{await navigator.clipboard.writeText(t);return true;}catch(e){const a=document.createElement('textarea');a.value=t;a.style.position='fixed';a.style.opacity='0';document.body.append(a);a.select();let ok=false;try{ok=document.execCommand('copy');}catch(x){}a.remove();return ok;}}
document.addEventListener('click',async e=>{
 const t=e.target.closest('[data-ws-copy-sheet],[data-ws-savefile],[data-ws-discard]');if(!t)return;e.preventDefault();e.stopPropagation();
 if(t.dataset.wsCopySheet){const n=t.dataset.wsCopySheet;wsState.status=await wsCopyText(wsToTSV(RM_BOOK[n]))?'Copied '+n+' ('+(RM_BOOK[n].length-1)+' rows). Paste it into Excel at cell A1.':'Not saved: the browser did not allow copying.';render();return;}
 if(t.hasAttribute('data-ws-savefile')){await wsCommit(true);render();return;}
 if(t.hasAttribute('data-ws-discard')){if(!confirm('Discard the changes kept in this browser and go back to what is saved in the file?'))return;try{localStorage.removeItem('risk-monitor.unsaved');}catch(x){}location.reload();return;}
},true);
window.addEventListener('beforeunload',e=>{if(RM_EDITOR_LIVE&&wsState.unsaved){e.preventDefault();e.returnValue='';}});
if(RM_UNSAVED)wsState.unsaved=true;


/* ===================== WORKSHOP =====================
   The one place that decides what goes into the page (Dashboard) and into the report, for every area:
   Front page · Crisis Management · S&R News · Regulatory Radar. Each area has New updates (add to dashboard or bin) and
   Existing material (keep or archive), with Select all / Clear all. All Signals in each section only displays what is published. */
const WK_AREAS=[['front','Front page'],['crisis','Crisis Management'],['news','S&R News'],['radar','Regulatory Radar'],['all','All']];
const wkState={area:'crisis',queue:'all',tool:'',sel:new Set()};
// ----- header icon, next to the gear (everyone sees it; it opens the Workshop in editing mode) -----
(function(){const g=document.getElementById('open-settings');if(!g||document.getElementById('open-workshop'))return;
 const b=document.createElement('button');b.type='button';b.id='open-workshop';b.className='settings-gear workshop-icon';b.setAttribute('aria-label','Workshop');b.title='Workshop: choose what goes into the page and the report';
 b.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3.5 17.5a1.8 1.8 0 0 0 2.5 2.5l5.8-5.8a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.3-.2-.2-2.3z"/></svg>';
 g.before(b);
 b.addEventListener('click',()=>{if(RM_EDITOR_LIVE)navigate('#workshop');else location.href=location.pathname+'?workspace#workshop';});})();
// ----- items of S&R News and Radar (rows of the News and Radar sheets) -----
const wkSecAll=k=>k==='news'?(DB_PUBLISHED.newsAll||[]):(DB_PUBLISHED.radarAll||[]);
const wkSheet=k=>k==='news'?'News':'Radar';
const wkLiveSec=k=>wkSecAll(k).filter(x=>x.ws!=='Bin'&&x.ws!=='Archive');
const wkQueue=(rows,q)=>rows.filter(x=>q==='new'?x.ws==='New':q==='in'?!!x.board:q==='out'?!x.board:true).sort((a,b)=>(b.ws==='New')-(a.ws==='New'));
function wkApplySheet(book,sheet,id,set){const rows=book[sheet];if(!rows)return 0;const h=wsHead(rows,Object.keys(set));
 const r=rows.slice(1).find(r=>String(wsGet(r,h,'ID')).trim()===String(id).trim());if(!r)return 0;Object.entries(set).forEach(([k,v])=>wsPut(r,h.indexOf(k),v));return 1;}
const WK_SEC_COLS={'Dashboard':['board',v=>v==='TRUE'],'PDF Report':['pdfDraft',v=>v==='TRUE'],'Workspace Status':['ws',v=>v],'Desk Note':['deskNote',v=>v]};
async function wkSaveSec(k,list){   // list: [[item,{Column:value}],…]
 list.forEach(([x,set])=>{wkApplySheet(RM_BOOK,wkSheet(k),x.id,set);Object.entries(set).forEach(([c,v])=>{const m=WK_SEC_COLS[c];if(m)x[m[0]]=m[1](v);});});
 await wsCommit();render();
}
// one key per item across areas: sig:<edition>|<id>, news:<id>, radar:<id>
const wkKey=(area,x)=>area==='crisis'?'sig:'+wsKey(x):area+':'+x.id;
function wkItem(key){const i=key.indexOf(':'),a=key.slice(0,i),id=key.slice(i+1);return a==='sig'?{area:'crisis',x:wsRow(id)}:{area:a,x:wkSecAll(a).find(x=>String(x.id)===id)};}
function wkDo(keys,action,note){   // the queue actions, on one item or a selection
 const by={crisis:[],news:[],radar:[]};
 keys.map(wkItem).filter(o=>o.x).forEach(({area,x})=>{
  if(action==='include')action='add';if(action==='exclude')action='unkeep';
  const set=action==='add'?{'Dashboard':'TRUE','Workspace Status':'Accepted'}:action==='keep'?{'Dashboard':'TRUE','Workspace Status':'Accepted'}:action==='unkeep'?{'Dashboard':'FALSE','PDF Report':'FALSE'}
   :action==='bin'?{'Workspace Status':'Bin','Dashboard':'FALSE','PDF Report':'FALSE',...(note?{'Desk Note':note}:{})}:action==='archive'?{'Workspace Status':'Archive','Dashboard':'FALSE','PDF Report':'FALSE'}
   :action==='report'?{'PDF Report':'TRUE','Dashboard':'TRUE','Workspace Status':'Accepted',...(area==='crisis'&&!x.pdfOrder?{'PDF Order':String(wsDraftPdf().length+1)}:{})}:action==='unreport'?{'PDF Report':'FALSE'}:action==='restore'?{'Workspace Status':'Accepted'}:null;
  if(set)by[area].push([x,set]);});
 wkState.sel.clear();
 const jobs=[];if(by.crisis.length)jobs.push(wsSave(by.crisis));if(by.news.length)jobs.push(wkSaveSec('news',by.news));if(by.radar.length)jobs.push(wkSaveSec('radar',by.radar));
 if(!jobs.length)render();return Promise.all(jobs);
}
// ----- rows -----
function wkPick(key){return '<label class="wk-pick" title="Select"><input type="checkbox" data-wk-sel="'+esc(key)+'"'+(wkState.sel.has(key)?' checked':'')+'><span class="sr-only">Select</span></label>';}
function wkButtons(area,x,key){   // the three choices: Include · Bin · Archive; Report as a tick; More for Crisis edits
 if(x.ws==='Bin'||x.ws==='Archive')return '<button class="ws-btn" data-wk-act="restore" data-key="'+esc(key)+'">Bring back</button>';
 const rep=area==='crisis'?x.pdf:x.pdfDraft,k=esc(key);
 return '<span class="wk-choice" role="group" aria-label="Decision"><button class="wk-inc'+(x.board?' on':'')+'" data-wk-act="'+(x.board?'exclude':'include')+'" data-key="'+k+'" aria-pressed="'+!!x.board+'" title="On the page at the next publication">'+(x.board?'✓ Included':'Include')+'</button>'+
  '<button class="wk-bin" data-wk-act="bin" data-key="'+k+'" title="Not relevant: bin it with a comment">Bin</button><button class="wk-arc" data-wk-act="archive" data-key="'+k+'" title="Off the page, still searchable">Archive</button></span>'+
  '<label class="wk-rep" title="Include in the report"><input type="checkbox" data-wk-report="'+k+'"'+(rep?' checked':'')+'> Report</label>'+
  (area==='crisis'?'<button class="ws-btn ghost" data-ws-edit="'+esc(wsKey(x))+'" aria-expanded="'+(wsState.open===wsKey(x))+'" title="Headline, topics, front page, assessment">More</button>':'');
}
wsActions=function(x){return wkPick(wkKey('crisis',x.src))+wkButtons('crisis',x.src,wkKey('crisis',x.src));};
function wkSecList(area,rows,title){
 const label=x=>area==='news'?(x.type||'Update'):radarStage(x);
 return '<section class="panel sig-panel"><div class="sectionhead"><h2>'+esc(title)+'</h2><span class="meta">'+rows.length+'</span></div>'+(rows.length?'<div class="sig-list">'+rows.map(x=>{const key=wkKey(area,x);
  return '<article class="sig-row sev-low sec-row ws-row" data-sec-open="'+esc(x.id)+'"><div class="sig-sev"><i></i>'+esc(String(label(x)).toUpperCase())+'</div><div class="sig-main"><h3>'+esc(x.title)+'</h3><div class="sig-chips">'+
   (x.ws==='New'?'<span class="ws-chip new">New</span>':'')+(x.live?'<span class="ws-chip live">Live</span>':'')+(area==='news'?'<span class="sig-chip">'+esc(x.stream==='resolution'?'Resolution':'Supervisory')+'</span>':'')+(x.place?'<span class="sig-chip">'+esc(x.place)+'</span>':'')+
   (x.ws==='Bin'&&x.deskNote?'<span class="ws-chip note">Why binned: '+esc(x.deskNote)+'</span>':'')+'</div></div><div class="sig-src">'+esc(x.authority||'')+'</div><div class="sig-date">'+esc(x.date||x.close||x.planned||'')+'</div>'+
   '<div class="sig-actions">'+wkPick(key)+wkButtons(area,x,key)+'<button class="sig-more" data-open="'+esc(x.id)+'">Read more →</button></div></article>';}).join('')+'</div>':'<p class="meta">Nothing here.</p>')+'</section>';
}
function wkRowsFor(area,q){
 if(area==='crisis')return wkQueue(wsLive(),q);
 const t=libState.q.trim().toLowerCase();
 return wkQueue(wkLiveSec(area),q).filter(x=>!t||[x.title,x.text,x.authority,x.place,x.type].join(' ').toLowerCase().includes(t));
}
function wkKeysShown(){const a=wkState.area,q=wkState.queue,out=[];
 (a==='all'?['crisis','news','radar']:[a]).forEach(ar=>{if(ar==='front')return;
  const rows=ar==='crisis'?wsListRows(wkRowsFor('crisis',q)).filter(x=>!libState.sev||x.severity===libState.sev).map(x=>x.src):wkRowsFor(ar,q);rows.forEach(x=>out.push(wkKey(ar,x)));});
 return out;}
function wkBulkBar(){
 const n=wkState.sel.size;
 return '<div class="wk-bulk"><button class="ws-btn" data-wk-all>Select all</button><button class="ws-btn ghost" data-wk-none>Clear all</button><span class="meta">'+n+' selected</span>'+
  '<button class="ws-btn primary" data-wk-bulk="include"'+(n?'':' disabled')+'>Include</button><button class="ws-btn" data-wk-bulk="bin"'+(n?'':' disabled')+'>Bin</button><button class="ws-btn" data-wk-bulk="archive"'+(n?'':' disabled')+'>Archive</button>'+
  '<button class="ws-btn" data-wk-bulk="report"'+(n?'':' disabled')+'>Add to report</button></div>';
}
function wkCount(area,q){return area==='front'?wsFront().length:area==='all'?['crisis','news','radar'].reduce((n,a)=>n+wkRowsFor(a,q).length,0):wkRowsFor(area,q).length;}
function wkHead(){
 const d=wsDraft().length,nb=wkLiveSec('news').filter(x=>x.board).length,rb=wkLiveSec('radar').filter(x=>x.board).length;
 const rep=wsDraftPdf().length+wkLiveSec('news').filter(x=>x.pdfDraft).length+wkLiveSec('radar').filter(x=>x.pdfDraft).length,pub=lastPublication();
 const fresh=['crisis','news','radar'].reduce((n,a)=>n+wkRowsFor(a,'new').length,0);
 return '<section class="panel ws-head wk-head"><div><div class="eyebrow">Workshop · next publication</div><h2>'+d+' Crisis · '+nb+' S&amp;R News · '+rb+' Radar on the page · '+rep+' in the report</h2>'+
  '<p class="meta">'+fresh+' new update'+(fresh===1?'':'s')+' to review · Last published: '+(pub?esc(stampText(pub.at)+' by '+pub.by):'never')+'</p>'+
  '<p id="ws-status" class="ws-status">'+esc(wsState.status||'Every change is saved into this file. The page and the report change only when you publish.')+'</p></div>'+
  '<div class="ws-head-actions"><button class="ws-btn" data-ws-diff>What changes ('+wsDiff().count+')</button><button class="ws-btn" data-ws-preview="dashboard">Preview the page</button><button class="ws-btn" data-ws-preview="pdf">Preview the report</button><button class="action" data-ws-publish>Publish…</button><button class="ws-btn" data-wk-reader title="The consolidated published page to share: no Workshop, no drafts">Download Risk Monitor</button><button class="ws-btn" data-wk-reader="crisis" title="The Crisis Management pages only, to share: no Workshop, no drafts">Download Crisis Management</button></div></section>';
}
function wkFrontView(){
 const S=(RM_BOOK['Front page']||[]),h=S.length?S[0].map(x=>String(x).trim()):[],rows=S.slice(1).map((r,i)=>({i:i+1,date:rmAsDate(wsGet(r,h,'Date'))||String(wsGet(r,h,'Date')),kind:wsGet(r,h,'Kind'),title:wsGet(r,h,'Title'),area:wsGet(r,h,'Opens'),record:wsGet(r,h,'Record ID')})).filter(r=>r.title);
 const head=String((DB_PUBLISHED.settings||{}).front_headline||'');
 return '<section class="panel wk-front"><h2>Front page headline</h2><form data-wk-headline class="toolbar"><input name="h" value="'+esc(head)+'" placeholder="Leave blank to use the first lead story" style="flex:1;min-width:260px"><button class="action" type="submit">Save headline</button></form></section>'+
  '<section class="panel">'+wsFrontPanel()+'<p class="meta">Pick lead stories with ☆ Front in Crisis Management. Use ↑ ↓ to order them; the front page shows them in this order.</p></section>'+
  '<section class="panel wk-coming"><h2>Coming up and the checkpoint</h2><p class="meta">The dated items on the front page. The nearest crisis checkpoint becomes the dark card.</p><ul class="ws-sheets">'+
  rows.map(r=>'<li><span><b>'+esc(r.date)+'</b> · '+esc(r.kind)+' · '+esc(r.title)+'</span><button class="ws-btn ghost" data-wk-front-del="'+r.i+'">Remove</button></li>').join('')+'</ul>'+
  '<form data-wk-front-add class="ws-grid"><label>Date<input type="date" name="Date" required></label><label>Kind<input name="Kind" placeholder="Crisis checkpoint or Consultation closes" required></label><label class="wide">Title<input name="Title" required></label><label>Opens<select name="Opens"><option>crisis</option><option>radar</option></select></label><label>Record ID <small>(optional)</small><input name="Record ID"></label><div class="toolbar wide"><button class="action" type="submit">Add date</button></div></form></section>';
}
function workshopView(){
 if(!RM_EDITOR_LIVE)return '<section class="panel"><h1>Workshop</h1><p>The Workshop opens this same file in editing mode.</p><p><a class="action" href="'+esc(location.pathname)+'?workspace#workshop">Open the Workshop</a></p></section>';
 const a=wkState.area,q=wkState.queue,tool=wkState.tool;wsState.count=0;
 const areas='<nav class="wk-areas" aria-label="Workshop area">'+WK_AREAS.map(([k,l])=>'<button data-wk-area="'+k+'" aria-current="'+(a===k?'page':'false')+'">'+esc(l)+(k!=='front'?' <small>'+wkCount(k,'new')+' new</small>':'')+'</button>').join('')+'</nav>';
 const tools=[['','Review'],['ref','Reference pages'],['topics','Topics'],['excel','Excel'],['archive','Archive'],['publications','Publications'],['current','Current publication']];
 const tabs='<nav class="ws-tabs" aria-label="Workshop tools">'+tools.map(([k,l])=>'<button data-wk-tool="'+k+'" aria-current="'+(tool===k?'page':'false')+'">'+l+'</button>').join('')+'</nav>';
 let body='';
 if(tool==='ref')body=wkRefView();
 else if(tool){wsState.tab=tool==='archive'?'archive':tool;body=workspaceView().replace(/^<nav class="ws-tabs"[\s\S]*?<\/nav>/,'');
  if(tool==='archive'){const sec=['news','radar'].map(k=>{const r=wkSecAll(k).filter(x=>x.ws==='Archive');return r.length?wkSecList(k,r,(k==='news'?'S&R News':'Radar')+' · Archive'):'';}).join('');body+=sec;}}
 else if(a==='front')body=wkFrontView();
 else{
  const queue='<div class="toolbar wk-queue" role="group" aria-label="Show">'+[['all','All'],['new','New'],['in','Included'],['out','Not included']].map(([k,l])=>'<button class="pill'+(q===k?' active':'')+'" data-wk-queue="'+k+'">'+l+' <small>'+wkCount(a,k)+'</small></button>').join('')+
   '<p class="meta wk-hint">For each item: <b>Include</b> it on the page, <b>Bin</b> it (not relevant), or <b>Archive</b> it (off the page, still searchable). Tick <b>Report</b> for the PDF.</p></div>';
  const search='<div class="toolbar"><input type="search" placeholder="Search…" aria-label="Search the Workshop" data-lib-q value="'+esc(libState.q)+'"></div>';
  const parts=(a==='all'?['crisis','news','radar']:[a]).map(ar=>{
   if(ar==='crisis'){wsState.show='all';const topics=['All',...executiveRiskTypes,santanderTopic,'Countries','Peers',...wsTopics().filter(wsTLive).map(t=>t.name)];
    const src=wkRowsFor('crisis',q),tbar='<div class="toolbar subnav ws-topics" role="group" aria-label="Key topics">'+topics.map(t=>'<button class="pill'+(wsState.topic===t?' active':'')+'" data-ws-topic="'+esc(t)+'">'+esc(t==='All'?'All key topics':t)+' <small>'+src.filter(s=>wsInTopic(s,t)).length+'</small></button>').join('')+'</div>';
    const all=wsListRows(src),rows=all.filter(x=>!libState.sev||x.severity===libState.sev);wsState.count+=rows.length;
    return (a==='all'?'<h2 class="wk-sec-title">Crisis Management</h2>':'')+tbar+wsSigList(rows,'Crisis Management',all);}
   const rows=wkRowsFor(ar,q);wsState.count+=rows.length;
   return wkSecList(ar,rows,(ar==='news'?'S&R News':'Regulatory Radar'));}).join('');
  body='<div class="section">'+stickyFilters('Workshop filters',queue+wkBulkBar()+search)+parts+'</div>';
 }
 return '<div class="edition"><span>Workshop</span><span>'+esc(editionState())+'</span></div><div class="titlebar"><div><h1>Workshop</h1><p>Choose what goes into the page and into the report, for every area. All Signals in each section shows what is published.</p></div></div>'+
  areas+wkHead()+tabs+body;
}
// ----- route: #workshop draws the Workshop in place of a page -----
const renderWk=render;
render=function(){
 if(!wkRoute())return renderWk();
 document.body.dataset.page='workshop';document.body.classList.remove('printing-brief');
 document.getElementById('nav').innerHTML=Object.entries(labels).map(([k,v])=>'<a href="#'+k+'">'+v+'</a>').join('');
 document.getElementById('main').innerHTML=workshopView();
 const w=document.getElementById('open-workshop');if(w)w.setAttribute('aria-current','page');
 if(RM_EDITOR_LIVE){let bar=document.getElementById('ws-bar');if(!bar){renderWk();document.getElementById('main').innerHTML=workshopView();}}
};
// ----- events -----
document.addEventListener('change',e=>{const r=e.target.closest('[data-wk-report]');if(r){wkDo([r.dataset.wkReport],r.checked?'report':'unreport');return;}});
document.addEventListener('change',e=>{const t=e.target.closest('[data-wk-sel]');if(!t)return;t.checked?wkState.sel.add(t.dataset.wkSel):wkState.sel.delete(t.dataset.wkSel);
 const b=document.querySelector('.wk-bulk');if(b)b.outerHTML=wkBulkBar();},true);
document.addEventListener('click',e=>{
 const t=e.target.closest('[data-wk-area],[data-wk-queue],[data-wk-tool],[data-wk-act],[data-wk-all],[data-wk-none],[data-wk-bulk],[data-wk-front-del],[data-wk-confirm-bin]');if(!t)return;e.preventDefault();e.stopPropagation();
 if(t.dataset.wkArea){wkState.area=t.dataset.wkArea;wkState.sel.clear();render();return;}
 if(t.dataset.wkQueue){wkState.queue=t.dataset.wkQueue;wkState.sel.clear();render();return;}
 if(t.dataset.wkTool!==undefined){wkState.tool=t.dataset.wkTool;render();return;}
 if(t.hasAttribute('data-wk-all')){wkKeysShown().forEach(k=>wkState.sel.add(k));render();return;}
 if(t.hasAttribute('data-wk-none')){wkState.sel.clear();render();return;}
 const keys=t.dataset.wkAct?[t.dataset.key]:t.dataset.wkBulk?[...wkState.sel]:null,act=t.dataset.wkAct||t.dataset.wkBulk;
 if(keys&&act==='bin'){show('Move to the bin','<p>'+keys.length+' item'+(keys.length===1?'':'s')+'</p><label class="ws-field">Why is this not relevant? <small>(kept with the item; it helps future news searches)</small><textarea id="wk-bin-note" rows="3"></textarea></label><div class="toolbar"><button class="action" data-wk-confirm-bin="'+esc(keys.join('\n'))+'">Move to the bin</button></div>');return;}
 if(t.dataset.wkConfirmBin){const note=document.getElementById('wk-bin-note').value.trim();if(!note){document.getElementById('wk-bin-note').focus();return;}dialog.close();wkDo(t.dataset.wkConfirmBin.split('\n'),'bin',note);return;}
 if(keys){wkDo(keys,act);return;}
 if(t.dataset.wkFrontDel){const S=RM_BOOK['Front page'];S.splice(Number(t.dataset.wkFrontDel),1);wsCommit().then(()=>{wsState.status+=' Front page dates take effect at the next publication.';render();});return;}
},true);
document.addEventListener('submit',e=>{
 const f=e.target.closest('[data-wk-headline],[data-wk-front-add]');if(!f)return;e.preventDefault();const fd=new FormData(f);
 if(f.hasAttribute('data-wk-headline')){const S=(RM_BOOK.Settings&&RM_BOOK.Settings.length)?RM_BOOK.Settings:[['Key','Value','What it does']],sh=wsHead(S);let r=S.slice(1).find(r=>String(wsGet(r,sh,'Key'))==='front_headline');if(!r){r=['front_headline'];S.push(r);}
  wsPut(r,sh.indexOf('Value'),String(fd.get('h')).trim());RM_BOOK.Settings=S;DB_PUBLISHED.settings.front_headline=String(fd.get('h')).trim();wsCommit().then(render);return;}
 const S=(RM_BOOK['Front page']&&RM_BOOK['Front page'].length)?RM_BOOK['Front page']:[['Date','Kind','Title','Opens','Record ID']],h=wsHead(S,['Date','Kind','Title','Opens','Record ID']),row=h.map(()=>'');
 ['Date','Kind','Title','Opens','Record ID'].forEach(c=>row[h.indexOf(c)]=String(fd.get(c)||'').trim());S.push(row);RM_BOOK['Front page']=S;wsCommit().then(render);
},true);
// ----- publish: S&R News and Radar are frozen with the rest -----
const wsPublishBookCore=wsPublishBook;
wsPublishBook=function(book,...args){
 const info=wsPublishBookCore(book,...args);
 ['news','radar'].forEach(k=>wkSecAll(k).forEach(x=>{const on=x.board&&x.ws!=='Bin'&&x.ws!=='Archive';
  if(on&&x.ws==='New')x.ws='Accepted';
  wkApplySheet(book,wkSheet(k),x.id,{'Dashboard':x.board?'TRUE':'FALSE','PDF Report':x.pdfDraft?'TRUE':'FALSE','Workspace Status':x.ws,'Published':on?(x.pdfDraft?'PDF':'TRUE'):'FALSE'});}));
 return info;
};
// ----- preview: the draft of every area -----
const wsEnterPreviewCore=wsEnterPreview;
wsEnterPreview=function(){
 wsEnterPreviewCore();
 const on=x=>x.board&&x.ws!=='Bin'&&x.ws!=='Archive',mark=x=>({...x,live:true,pdfLive:x.pdfDraft});
 applyDB({...DB,news:wkSecAll('news').filter(x=>on(x)&&x.stream!=='resolution').map(mark),resolutionNews:wkSecAll('news').filter(x=>on(x)&&x.stream==='resolution').map(mark),radar:wkSecAll('radar').filter(on).map(mark)},{...DATA_SOURCE});render();
};


/* ===== Bin, under Settings: everything binned in any area, with its comment. Bring back to the page or the report;
   copy the bin with comments for Excel to sharpen future news searches. ===== */
function wkBinItems(){
 return wsLatest(wsAll().filter(s=>s.ws==='Bin')).map(x=>({area:'crisis',areaLabel:'Crisis Management',x,key:wkKey('crisis',x),title:x.shortTitle||x.title,src:x.source,date:String(x.published||'').slice(0,10)}))
  .concat(...['news','radar'].map(k=>wkSecAll(k).filter(x=>x.ws==='Bin').map(x=>({area:k,areaLabel:k==='news'?'S&R News':'Regulatory Radar',x,key:wkKey(k,x),title:x.title,src:x.authority,date:x.date||x.close||''}))));
}
function wkBinSection(){
 const items=wkBinItems();
 if(!RM_EDITOR_LIVE)return '<section class="set-sec"><h3>Bin <span class="meta">('+items.length+')</span></h3><p class="meta">Items judged not relevant, with the reason. Manage them from the Workshop.</p><p><a class="link" href="'+esc(location.pathname)+'?workspace#workshop">Open the Workshop →</a></p></section>';
 return '<section class="set-sec wk-binbox"><h3>Bin <span class="meta">('+items.length+')</span></h3><p class="meta">Items judged not relevant, with the reason. Bring one back to the page or straight into the report; edit the comment so future news searches improve.</p>'+
  (items.length?'<div class="toolbar"><button class="ws-btn" data-wk-bin-csv>Download bin with comments (CSV)</button><button class="ws-btn" data-wk-bin-copy>Copy for Excel</button></div><ul class="wk-bin-list">'+items.map(i=>'<li><div><span class="meta">'+esc(i.areaLabel)+(i.date?' · '+esc(i.date):'')+(i.src?' · '+esc(i.src):'')+'</span><b>'+esc(i.title)+'</b></div>'+
   '<form data-wk-bin-note="'+esc(i.key)+'" class="wk-bin-note"><input name="note" value="'+esc(i.x.deskNote||'')+'" placeholder="Comment"><button class="ws-btn" type="submit">Save comment</button></form>'+
   '<div class="toolbar"><button class="ws-btn primary" data-wk-bin-back="'+esc(i.key)+'" data-to="page">Back to the page</button><button class="ws-btn" data-wk-bin-back="'+esc(i.key)+'" data-to="report">Back into the report</button></div></li>').join('')+'</ul>':'<p>The bin is empty.</p>')+'</section>';
}
const settingsPanelCore=settingsPanel;
settingsPanel=function(...a){settingsPanelCore(...a);const h=settingsDialog.querySelector('.set-sec');if(h)h.insertAdjacentHTML('afterend',wkBinSection());else settingsDialog.insertAdjacentHTML('beforeend',wkBinSection());};
const wkRefreshSettings=()=>{if(settingsDialog.open)settingsPanel(wsState.status,/^Not saved/.test(wsState.status||''));};
document.addEventListener('click',async e=>{
 const t=e.target.closest('[data-wk-bin-back],[data-wk-bin-copy]');if(!t)return;e.preventDefault();e.stopPropagation();
 if(t.hasAttribute('data-wk-bin-copy')){const rows=[['Area','Date','Title','Source','Comment'],...wkBinItems().map(i=>[i.areaLabel,i.date,i.title,i.src||'',i.x.deskNote||''])];
  wsState.status=await wsCopyText(wsToTSV(rows))?'Copied '+(rows.length-1)+' binned items with comments. Paste into Excel at cell A1.':'Not saved: the browser did not allow copying.';wkRefreshSettings();return;}
 await wkDo([t.dataset.wkBinBack],t.dataset.to==='report'?'report':'add');wkRefreshSettings();
},true);
document.addEventListener('submit',async e=>{const f=e.target.closest('[data-wk-bin-note]');if(!f)return;e.preventDefault();
 const {area,x}=wkItem(f.dataset.wkBinNote),note=new FormData(f).get('note').trim();if(!x)return;
 if(area==='crisis')await wsSave([[x,{'Desk Note':note}]]);else await wkSaveSec(area,[[x,{'Desk Note':note}]]);wkRefreshSettings();},true);


/* ===== Reader copy: on Publish, a clean page to share is downloaded. Same page and published content, without the Workshop
   (this script is left out), without drafts, the bin or unpublished items, and with no editing code at all. ===== */
const WK_SCRIPT=/<script id="rm-workshop">[\s\S]*?<\/script>/;
function wkReaderBook(){
 const book=rmReaderBook(RM_BOOK);
 ['News','Radar'].forEach(n=>{const rows=book[n];if(!rows||!rows.length)return;const h=rows[0].map(x=>String(x).trim()),ip=h.indexOf('Published'),iw=h.indexOf('Workspace Status');
  book[n]=[rows[0],...rows.slice(1).filter(r=>{const p=ip<0?'':String(r[ip]??'').trim().toUpperCase(),w=iw<0?'':String(r[iw]??'').trim();
   return p==='TRUE'||p==='PDF'||w==='Archive'||(p===''&&!['New','Bin'].includes(w));})];});
 // monitored topics: the active ones travel with the reader copy (they are rows on the Key topics pages); retired, proposed and rejected ones stay here
 if(book.Topics&&book.Topics.length){const h=book.Topics[0].map(x=>String(x).trim()),i=h.indexOf('Status');book.Topics=[book.Topics[0],...book.Topics.slice(1).filter(r=>i<0||wsTLive({status:r[i]}))];}
 // proposed and rejected topics (AI drafts and the desk's refusals) stay in the desk's file
 if(book[CTL_SHEET]&&book[CTL_SHEET].length){const h=book[CTL_SHEET][0].map(x=>String(x).trim()),ik=h.indexOf('Key'),ia=h.indexOf('Action');book[CTL_SHEET]=[book[CTL_SHEET][0],...book[CTL_SHEET].slice(1).filter(r=>!String(r[ik]??'').startsWith('topic:')||['','retired'].includes(String(r[ia]??'').trim().toLowerCase()))];}
 return book;
}
function wkReaderHTML(text,scope){
 if(!text||!WS_DB_TAG.test(text)||!WK_SCRIPT.test(text))return '';
 const pub=(RM_BOOK.Publications||[]).slice(-1)[0]||[],meta={...RM_META,reader:true,copy_made:new Date().toISOString()};delete meta.editor;if(scope)meta.scope=scope;else delete meta.scope;
 const data=JSON.stringify({book:wkReaderBook(),meta}).replace(/</g,'\\u003c');
 return text.replace(WS_DB_TAG,(m,a,b)=>a+data+b).replace(WK_SCRIPT,'');
}
function wkSaveAs(name,content,type){
 const blob=new Blob([content],{type}),url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),4000);return name;
}
function wkReaderName(){const p=lastPublication(),m=/^(\d{4}-\d{2}-\d{2})(?:[ T](\d{1,2}):(\d{2}))?/.exec(String((p&&p.at)||''));
 return 'Risk Monitor '+(m?m[1]+(m[2]?' '+m[2].padStart(2,'0')+'h'+m[3]:''):new Date().toISOString().slice(0,10))+'.html';}
function wkDownloadReader(text,scope){const html=wkReaderHTML(text,scope);if(!html)return '';
 const pub=(RM_BOOK.Publications||[]),h=pub.length?pub[0].map(String):[],last=pub.length>1?pub[pub.length-1]:null,at=last?String(last[h.indexOf('Published At')]||''):'';
 const m=/^(\d{4}-\d{2}-\d{2})(?:[ T](\d{1,2}):(\d{2}))?/.exec(at);
 return wkSaveAs((scope==='crisis'?'Crisis Management ':'Risk Monitor ')+(m?m[1]+(m[2]?' '+m[2].padStart(2,'0')+'h'+m[3]:''):new Date().toISOString().slice(0,10))+'.html',html,'text/html;charset=utf-8');}
// download the reader copy of the current publication again at any time (from the saved file)
document.addEventListener('click',async e=>{const t=e.target.closest('[data-wk-reader],[data-wk-bin-csv]');if(!t)return;e.preventDefault();e.stopPropagation();
 if(t.hasAttribute('data-wk-bin-csv')){const cell=v=>{v=v==null?'':String(v);return /[",\n\r]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v;};
  const rows=[['Area','Date','Title','Source','Comment'],...wkBinItems().map(i=>[i.areaLabel,i.date,i.title,i.src||'',i.x.deskNote||''])];
  wkSaveAs('Risk Monitor - Bin.csv','﻿'+rows.map(r=>r.map(cell).join(',')).join('\r\n'),'text/csv;charset=utf-8');return;}
 try{let text=wsLastText;if(!text){const h=await wsStoredHandle()||await wsConnect();if(await wsWritable(h))text=await(await h.getFile()).text();}
  if(wsState.unsaved)wsState.status='Note: the reader copy shows the last publication; unsaved and unpublished changes are not in it. ';
  const scope=t.getAttribute('data-wk-reader')||'',name=wkDownloadReader(text,scope);wsState.status=(wsState.status&&/^Note/.test(wsState.status)?wsState.status:'')+(name?'Downloaded “'+name+'”: the published page to share, without the Workshop.':'Not saved: could not read the file to make the reader copy.');}
 catch(err){wsState.status='Not saved: '+((err&&err.name==='AbortError')?'no file was chosen.':err.message);}
 render();},true);


/* ===== Reference pages: the tables behind Capital, Decisions, Organigrams, SSM priorities, the Radar watchlist and calendar,
   Crisis events, bank incidents and the supplier register. Edited like a spreadsheet: change a cell, add or remove a row. ===== */
const WK_REF={front:[['Coming up and checkpoint dates','Front page']],
 crisis:[['Calendar events','Events'],['Bank incidents','Bank incidents'],['Supplier register (third parties)','Third parties'],['Wargame incidents','Wargame incidents'],['Wargame topic summaries','Wargame topics']],
 news:[['Capital · SREP 2026','SREP 2026'],['Capital · peer capital stack','Peer capital'],['Capital · P2R history','P2R history'],['ABOR Review (decisions under challenge)','Court cases'],['Organigrams · supervisors','Supervisors'],['Organigrams · notes','Supervisor notes'],['SSM priorities','SSM priorities'],['SRB · resolved banks','Resolved banks'],['EDIS milestones','EDIS milestones'],['Recovery items','Recovery items'],['Resolution tools applied','Resolution tools applied'],['Resolution authorities · BdE and FROB','Resolution authority items'],['MREL and TLAC','MREL and TLAC'],['MREL and TLAC · peers','MREL peers']],
 radar:[['Regulatory watchlist','Regulatory watchlist'],['Watchlist dates','Watchlist dates'],['Radar calendar','Radar events']]};
const wkRefState={sheet:'',q:'',limit:40};
function wkRefList(){const a=wkState.area;return a==='all'?[].concat(...Object.values(WK_REF)):(WK_REF[a]||[]);}
function wkRefView(){
 const list=wkRefList();if(!list.some(([,n])=>n===wkRefState.sheet))wkRefState.sheet=(list[0]||[])[1]||'';
 const pick='<div class="toolbar subnav" role="group" aria-label="Table">'+list.map(([l,n])=>'<button class="pill'+(wkRefState.sheet===n?' active':'')+'" data-wk-ref="'+esc(n)+'">'+esc(l)+' <small>'+Math.max(0,(RM_BOOK[n]||[]).length-1)+'</small></button>').join('')+'</div>';
 const S=RM_BOOK[wkRefState.sheet];
 if(!S||!S.length)return '<p id="ws-status" class="ws-status">'+esc(wsState.status||'')+'</p>'+pick+'<p class="meta">This table is empty.</p>';
 const head=S[0],q=wkRefState.q.trim().toLowerCase(),idx=S.slice(1).map((r,i)=>i+1).filter(i=>!q||S[i].join(' ').toLowerCase().includes(q));
 const cell=(ri,ci,v)=>{v=v==null?'':String(v);const long=v.length>70||v.includes('\n');
  return '<td>'+(long?'<textarea data-wk-cell="'+ri+','+ci+'" rows="2">'+esc(v)+'</textarea>':'<input data-wk-cell="'+ri+','+ci+'" value="'+esc(v)+'">')+'</td>';};
 return '<p id="ws-status" class="ws-status">'+esc(wsState.status||'Edits save into this file. The pages show them after the next publication (and in the reader copy).')+'</p>'+pick+
  '<div class="toolbar"><input type="search" placeholder="Search this table…" data-wk-ref-q value="'+esc(wkRefState.q)+'" style="flex:1;min-width:220px"><button class="ws-btn primary" data-wk-ref-add>+ Add a row</button></div>'+
  '<div class="wk-grid-wrap"><table class="wk-grid"><thead><tr><th></th>'+head.map(h=>'<th>'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+
  idx.slice(0,wkRefState.limit).map(ri=>'<tr><td><button class="ws-mini" data-wk-ref-del="'+ri+'" title="Remove this row" aria-label="Remove row">×</button></td>'+head.map((_,ci)=>cell(ri,ci,S[ri][ci])).join('')+'</tr>').join('')+'</tbody></table></div>'+
  (idx.length>wkRefState.limit?'<p><button class="action" data-wk-ref-more>Show more ('+(idx.length-wkRefState.limit)+')</button></p>':'')+'<p class="meta">'+idx.length+' row'+(idx.length===1?'':'s')+'</p>';
}
let wkRefTimer=0;
document.addEventListener('change',e=>{const t=e.target.closest('[data-wk-cell]');if(!t)return;
 const [ri,ci]=t.dataset.wkCell.split(',').map(Number),S=RM_BOOK[wkRefState.sheet];if(!S||!S[ri])return;
 while(S[ri].length<=ci)S[ri].push('');S[ri][ci]=/^-?\d+(\.\d+)?$/.test(t.value.trim())&&typeof S[ri][ci]==='number'?Number(t.value):t.value;
 clearTimeout(wkRefTimer);wkRefTimer=setTimeout(()=>wsCommit().then(wsPaintStatus),300);},true);
document.addEventListener('input',e=>{const t=e.target.closest('[data-wk-ref-q]');if(!t)return;wkRefState.q=t.value;clearTimeout(wkRefState._t);
 wkRefState._t=setTimeout(()=>{render();const i=document.querySelector('[data-wk-ref-q]');if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length);}},250);});
document.addEventListener('click',e=>{const t=e.target.closest('[data-wk-ref],[data-wk-ref-add],[data-wk-ref-del],[data-wk-ref-more]');if(!t)return;e.preventDefault();e.stopPropagation();
 if(t.dataset.wkRef){wkRefState.sheet=t.dataset.wkRef;wkRefState.q='';wkRefState.limit=40;render();return;}
 if(t.hasAttribute('data-wk-ref-more')){wkRefState.limit+=40;render();return;}
 const S=RM_BOOK[wkRefState.sheet];if(!S)return;
 if(t.hasAttribute('data-wk-ref-add')){S.splice(1,0,S[0].map(()=>''));wkRefState.q='';wsCommit().then(()=>{render();const c=document.querySelector('[data-wk-cell="1,0"]');if(c)c.focus();});return;}
 const ri=Number(t.dataset.wkRefDel);if(!confirm('Remove this row from '+wkRefState.sheet+'?'))return;S.splice(ri,1);wsCommit().then(render);
},true);

/* the page drew itself before this code loaded: draw again with the workspace */
if(RM_EDITOR_LIVE)render();

/* ===== Wargames archive / hide / bin from the Workshop page: saved into the file ("Wargame curation" sheet), so published copies leave them out ===== */
if(typeof wgCurWriteBook!=='undefined'&&RM_EDITOR_LIVE)wgCurWriteBook=async function(key,a,comment,title,today){
 const H=WG_CUR_H,rows=(RM_BOOK[WG_CUR_SHEET]&&RM_BOOK[WG_CUR_SHEET].length)?RM_BOOK[WG_CUR_SHEET]:[H.slice()],h=wsHead(rows,H);
 const r=rows.slice(1).find(r=>String(wsGet(r,h,'Key'))===key);
 if(!a){if(r)rows.splice(rows.indexOf(r),1);}
 else if(r){[['Action',a],['Comment',comment||''],['Date',today],['Title',title||wsGet(r,h,'Title')]].forEach(([c,v])=>wsPut(r,h.indexOf(c),v));}
 else{const n=h.map(()=>'');[['Key',key],['Action',a],['Comment',comment||''],['Date',today],['Title',title||'']].forEach(([c,v])=>n[h.indexOf(c)]=v);rows.push(n);}
 RM_BOOK[WG_CUR_SHEET]=rows;await wsCommit();
};

/* ===== Topic extract: a plain HTML file for one monitored topic or all of them. It holds text and links only: no script, no
   images, no styles from outside, so it opens anywhere and passes content filters. Same retrieval as the Key topics rows. ===== */
function wsTopicExtractHTML(ts){
 const e=v=>String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const safeUrl=u=>/^https?:\/\//i.test(String(u||''))?String(u):'';
 const rel=label=>{const i=String(label).indexOf(' · '),r=typeof meReliability==='function'?meReliability(i<0?label:label.slice(0,i)):null;return r?r[0]:'';};
 const made=new Date(),stamp=made.toISOString().slice(0,16).replace('T',' ')+' UTC';
 const css='body{font:15px/1.5 Arial,Helvetica,sans-serif;color:#18191b;max-width:980px;margin:32px auto;padding:0 20px}h1{font-size:28px;margin:0 0 4px}h2{font-size:21px;margin:34px 0 4px;padding-top:16px;border-top:2px solid #18191b}'+
  '.meta{color:#575a62;font-size:13px}table{width:100%;border-collapse:collapse;margin-top:12px}th,td{text-align:left;vertical-align:top;padding:8px 8px;border-bottom:1px solid #dedfdf;font-size:13px}th{font-size:11px;text-transform:uppercase;letter-spacing:.06em;color:#575a62}'+
  '.k{font-weight:700;color:#24508f;white-space:nowrap}.w{color:#575a62;white-space:nowrap}a{color:#12594e}.r{display:inline-block;border:1px solid #bbb;border-radius:9px;padding:0 5px;font-size:11px;margin-left:4px}dl{display:grid;grid-template-columns:150px 1fr;gap:4px 12px;margin:10px 0}dt{color:#575a62}dd{margin:0}'+
  '@media print{h2{break-before:page}}';
 const sec=t=>{const items=monRetrieve(t),tagged=items.filter(o=>o.why==='Tagged').length,kinds={};items.forEach(o=>{kinds[o.kind]=(kinds[o.kind]||0)+1;});
  return '<section><h2>'+e(t.name)+'</h2><p class="meta">'+e(t.parent)+(t.section?' · '+e(t.section):'')+(t.briefing?' · part of '+e(t.briefing):'')+'</p><dl>'+
   (t.description?'<dt>What it covers</dt><dd>'+e(t.description)+'</dd>':'')+'<dt>Search terms</dt><dd>'+e((t.terms||[]).join(' | ')||'None (tagged items only)')+'</dd>'+
   '<dt>Retrieved</dt><dd>'+items.length+' items: '+e(Object.entries(kinds).map(([k,n])=>n+' '+k.toLowerCase()).join(', ')||'none')+' ('+tagged+' tagged by the desk)</dd>'+
   (items[0]&&items[0].iso?'<dt>Latest</dt><dd>'+e(items[0].iso)+' · '+e(items[0].title)+'</dd>':'')+'</dl>'+
   (items.length?'<table><thead><tr><th>Date</th><th>Record</th><th>Item</th><th>Sources</th><th>Matched on</th></tr></thead><tbody>'+items.map(o=>'<tr><td class="w">'+e(o.iso||o.date||'Undated')+'</td><td><span class="k">'+e(o.kind)+'</span>'+(o.level?'<br>'+e(o.level):'')+(o.id?'<br><span class="meta">'+e(o.id)+'</span>':'')+'</td>'+
    '<td><b>'+e(o.title)+'</b>'+(o.text?'<br>'+e(String(o.text).slice(0,420))+(String(o.text).length>420?'…':''):'')+(o.verified&&!/^yes/i.test(o.verified)?'<br><span class="meta">Unverified: '+e(o.verified)+'</span>':'')+'</td>'+
    '<td>'+(o.sources&&o.sources.length?o.sources:[[o.source,o.url]]).filter((s,i,all)=>s&&(s[0]||s[1])&&all.findIndex(x=>x&&x[1]===s[1]&&x[0]===s[0])===i).slice(0,4).map(([l,u])=>{const href=safeUrl(u);return (href?'<a href="'+e(href)+'">'+e(l||href)+'</a>':e(l))+(rel(l)?'<span class="r">'+e(rel(l))+'</span>':'');}).join('<br>')+'</td><td class="w">'+e(o.why)+'</td></tr>').join('')+'</tbody></table>':'<p>Nothing in the file matches this topic yet.</p>')+'</section>';};
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
  '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'">'+
  '<title>Topic extract · '+e(ts.length===1?ts[0].name:'All monitored topics')+'</title><style>'+css+'</style></head><body>'+
  '<h1>'+e(ts.length===1?ts[0].name:'Monitored topics')+'</h1><p class="meta">Risk Monitor · topic extract · edition '+e(crisisEdition.label||crisisEdition.date||'')+' · reporting window '+e(crisisEdition.window||'')+' · made '+e(stamp)+'</p>'+
  '<p class="meta">Items come from this Risk Monitor file: tagged by the desk or containing a search term, across this edition, earlier editions, the research log, bank incidents and the calendar. Newest first. Source ratings: A official record · B established news outlet · C secondary or specialist · D unverified.</p>'+
  (ts.length>1?'<p><b>Topics:</b> '+ts.map(t=>e(t.name)).join(' · ')+'</p>':'')+ts.map(sec).join('')+'</body></html>';
}

/* ===== All Signals from the Workshop page: every choice is saved into the file (sheet "Signal controls"), so copies made from
   it follow them. Crisis topics also go into the Topics sheet, where the Workshop's Topics tab lists them. ===== */
if(typeof ctlWriteBook!=='undefined'&&RM_EDITOR_LIVE){
 const ctlSheet=()=>{const rows=(RM_BOOK[CTL_SHEET]&&RM_BOOK[CTL_SHEET].length)?RM_BOOK[CTL_SHEET]:[CTL_H.slice()];return {rows,h:wsHead(rows,CTL_H)};};
 const ctlPut=(key,vals)=>{const {rows,h}=ctlSheet(),r=rows.slice(1).find(x=>String(wsGet(x,h,'Key'))===key);
  if(!vals){if(r)rows.splice(rows.indexOf(r),1);}else{const row=r||h.map(()=>'');Object.entries(vals).forEach(([c,v])=>wsPut(row,h.indexOf(c),v));if(!r)rows.push(row);}RM_BOOK[CTL_SHEET]=rows;};
 ctlWriteBook=async function(key,r){
  const old=RM_BOOK[CTL_OLD_SHEET];if(old&&old.length>1){const oh=wsHead(old,[]),i=old.slice(1).findIndex(x=>String(wsGet(x,oh,'Key'))===key);if(i>=0)old.splice(i+1,1);}   // an Organiser choice moves to the new sheet
  ctlPut(key,r?{Key:key,Title:r.t,Signal:r.sig,Section:r.sec,Action:r.a,Comment:r.c,'Hidden from':r.off.join(' | '),'Hidden from sections':r.offSec.join(' | '),'Kept only in':r.only.join(' | '),
   'Front page':r.front,Edits:r.ed?JSON.stringify(r.ed):'','Sent to':r.to.length?JSON.stringify(r.to):'',Topics:r.tp.join(' | '),Date:r.d}:null);
  await wsCommit();};
 ctlWriteTopic=async function(t,action){
  if(t.sec==='crisis'){const rows=RM_BOOK.Topics||[],h=rows.length?rows[0].map(x=>String(x).trim()):[],have=rows.slice(1).some(x=>String(wsGet(x,h,'Topic')).trim().toLowerCase()===t.name.toLowerCase());
   if(action==='add'&&!have){wsEditTopics(RM_BOOK,{action:'add',name:t.name,parent:t.parent,description:t.description||'',terms:(t.terms||[]).join(' | ')});if(!wsTopics().some(x=>x.name===t.name))wsTopics().push({name:t.name,parent:t.parent,description:t.description||'',status:'active',terms:t.terms||[],section:'',briefing:''});}
   else if(have&&action!=='add'){const a=['retire','approve','reject'].includes(action)?action:'restore';wsEditTopics(RM_BOOK,{action:a,name:t.name,...(a==='approve'?{terms:(t.terms||[]).join(' | ')}:{})});
    const x=wsTopics().find(x=>x.name===t.name);if(x){x.status=a==='retire'?'retired':a==='reject'?'rejected':'active';if(a==='approve'&&(t.terms||[]).length)x.terms=t.terms.slice();}}}
  ctlPut('topic:'+t.sec+':'+t.name,{Key:'topic:'+t.sec+':'+t.name,Title:t.name,Signal:t.parent||'',Section:t.sec,Action:action==='retire'?'retired':action==='reject'?'rejected':'',Comment:(t.terms||[]).join(' | '),Edits:t.description?JSON.stringify({description:t.description}):'',Date:new Date().toISOString().slice(0,10)});
  await wsCommit();};
 // severity criteria (what qualifies an item for each level): one row per level; no row means the default wording
 if(typeof ctlWriteCriteria!=='undefined')ctlWriteCriteria=async function(level,text){
  ctlPut('criteria:'+level,text?{Key:'criteria:'+level,Title:level+' criteria',Signal:'Severity criteria',Section:'',Action:'',Comment:text,Date:new Date().toISOString().slice(0,10)}:null);await wsCommit();};
 ctlInvalidate();
}

// the briefings a monitored topic can belong to (Key topics rows), offered as suggestions
function wsBriefingList(){let t=[];try{t=[...new Set(executiveRiskTypes.flatMap(x=>(intelligenceBriefs(x)||[]).map(b=>b.title||b.headline||String(b.content||'').match(/<h3[^>]*>([^<]+)/)?.[1]||'')).filter(Boolean))];}catch(e){}
 return '<datalist id="ws-briefings">'+t.map(x=>'<option value="'+esc(x)+'">').join('')+'</datalist>';}
