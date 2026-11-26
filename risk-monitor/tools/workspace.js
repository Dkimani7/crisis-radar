/* ===== Risk Monitor workspace: part of index.html, but dormant unless the page is opened through "Start Risk Monitor" =====
   (served from this computer, 127.0.0.1, with the live workbook). Opened as a file or from email, the page is read-only.
   All Signals becomes the desk's workspace: decide what is relevant, tick Dashboard and PDF, edit headlines, topics and notes,
   bin with a reason, archive, preview the dashboard and the report, and publish. Every change is saved straight into
   Risk-Monitor-Data.xlsx by the local helper. The main pages keep showing the last publication until you publish. */
const RM_EDITOR_LIVE=!!(RM_EMBED&&RM_EMBED.meta&&RM_EMBED.meta.editor)&&/^https?:$/.test(location.protocol)&&['127.0.0.1','localhost'].includes(location.hostname);
const DB_PUBLISHED=DB;
const wsState={tab:'workspace',open:'',preview:false,status:'',show:'all',topic:'All'};
const WS_COLS={'Dashboard':['board',v=>v==='TRUE'],'PDF Report':['pdf',v=>v==='TRUE'],'PDF Order':['pdfOrder',v=>v===''?undefined:Number(v)],'Workspace Status':['ws',v=>v||'New'],
 'Desk Note':['deskNote',v=>v],'Desk Topics':['deskTopics',v=>String(v||'').split(/\s*\|\s*/).filter(Boolean)],'Desk Assessment':['assessment',v=>v],'Short Headline':['shortTitle',v=>v],
 'Severity':['level',v=>v],'Risk Type':['areas',v=>String(v||'').split(/\s*\|\s*/).filter(Boolean)],'Front Page':['frontOrder',v=>v===''?undefined:Number(v)]};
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

/* ----- saving: every change goes to the workbook through the local helper ----- */
async function wsPost(path,body){
 const r=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json','X-Risk-Monitor':'editor'},body:JSON.stringify(body)});
 let j={};try{j=await r.json();}catch(e){}
 if(!r.ok||j.error||j.ok===false)throw Error(j.error||j.message||('The helper answered '+r.status));
 return j;
}
async function wsSave(list){   // list: [[row, {Column: value}], …]
 wsState.status='Saving…';wsPaintStatus();
 try{
  await wsPost('/api/save',{changes:list.map(([s,set])=>({edition:s.edition_date,id:s.id,set}))});
  list.forEach(([s,set])=>Object.entries(set).forEach(([col,v])=>{const m=WS_COLS[col];if(m)s[m[0]]=m[1](v);}));
  wsState.status='Saved to Risk-Monitor-Data.xlsx';
 }catch(err){wsState.status='Not saved: '+err.message;}
 render();
}
function wsPaintStatus(){const el=document.getElementById('ws-status');if(el){el.textContent=wsState.status;el.className='ws-status'+(/^Not saved/.test(wsState.status)?' bad':'');}}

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
  '<label>PDF order<input name="PDF Order" type="number" min="1" value="'+esc(s.pdfOrder??'')+'"></label>'+
  '<label class="wide">Desk assessment (So what)<textarea name="Desk Assessment" rows="2">'+esc(s.assessment||'')+'</textarea></label>'+
  '<label class="wide">Desk note <small>(printed under the item in the PDF)</small><textarea name="Desk Note" rows="2">'+esc(s.deskNote||'')+'</textarea></label>'+
  '</div><div class="toolbar"><button class="action" type="submit">Save changes</button><button class="ws-btn" type="button" data-ws-edit="'+esc(k)+'">Close</button></div></form>';
}
function wsTabs(){
 const n=st=>wsLatest(wsAll().filter(s=>s.ws===st)).length;
 return '<nav class="ws-tabs" aria-label="Workspace">'+[['workspace','Workspace',wsLive().length],['current','Current publication',(DB_PUBLISHED.signals||[]).length],['topics','Topics',wsTopics().filter(t=>t.status!=='retired').length],['bin','Bin',n('Bin')],['archive','Archive',n('Archive')],['publications','Publications',(DB_PUBLISHED.publications||[]).length],['research','Research archive',libRows('log').length]]
  .map(([id,l,c])=>'<button data-ws-tab="'+id+'" aria-current="'+(wsState.tab===id?'page':'false')+'">'+l+' <small>'+c+'</small></button>').join('')+'</nav>';
}
function wsHeader(){
 const live=wsLive(),draft=wsDraft(),pdf=wsDraftPdf(),pub=lastPublication(),sug=live.filter(wsSuggested).length,fresh=live.filter(s=>s.ws==='New').length;
 const missed=live.filter(s=>!s.board&&['Critical','High'].includes(s.level)).length;
 return '<section class="panel ws-head"><div><div class="eyebrow">Workspace · '+esc(crisisEdition.label)+'</div><h2>'+draft.length+' on the dashboard · '+pdf.length+' in the PDF</h2>'+
  '<p class="meta">'+live.length+' items in the workspace · '+fresh+' new'+(sug?' · <b>'+sug+' suggested</b>':'')+(missed?' · '+missed+' High items not on the dashboard':'')+' · Last published: '+(pub?esc(stampText(pub.at)+' by '+pub.by):'never')+'</p>'+
  '<p id="ws-status" class="ws-status">'+esc(wsState.status||'Every change is saved to Risk-Monitor-Data.xlsx. The main pages change only when you publish.')+'</p></div>'+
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
  const topics=['All',...executiveRiskTypes,santanderTopic,'Countries','Peers',...wsTopics().filter(t=>t.status!=='retired').map(t=>t.name)];
  const live=wsLive(),tcount=t=>{const r=live.filter(s=>wsInTopic(s,t));return r.filter(s=>s.board).length+'/'+r.length;};
  const topicBar='<div class="toolbar subnav ws-topics" role="group" aria-label="Topic">'+topics.map(t=>'<button class="pill'+(wsState.topic===t?' active':'')+'" data-ws-topic="'+esc(t)+'" title="On the dashboard / in the workspace">'+esc(t==='All'?'All topics':t)+' <small>'+tcount(t)+'</small></button>').join('')+'</div>';
  const show=topicBar+'<div class="toolbar ws-show" role="group" aria-label="Show">'+[['all','All'],['new','New'],['sug','Suggested'],['dash','On dashboard'],['off','Not on dashboard']].map(([v,l])=>'<button class="pill'+(wsState.show===v?' active':'')+'" data-ws-show="'+v+'">'+l+'</button>').join('')+'<span class="ws-bulk"><button class="ws-btn" data-ws-bulk-tag>Tag all shown…</button><button class="ws-btn" data-ws-bulk="on">Tick all shown</button><button class="ws-btn ghost" data-ws-bulk="off">Untick all shown</button></span></div>';
  const all=wsListRows(wsLive()),rows=all.filter(x=>!libState.sev||x.severity===libState.sev);wsState.count=rows.length;
  body=wsHeader()+'<div class="section">'+stickyFilters('Workspace filters',show+search)+wsSigList(rows,'Workspace',all)+'</div>';
 }else if(tab==='bin'||tab==='archive'){
  const st=tab==='bin'?'Bin':'Archive',all=wsListRows(wsLatest(wsAll().filter(s=>s.ws===st))),rows=all.filter(x=>!libState.sev||x.severity===libState.sev);wsState.count=rows.length;
  body='<section class="panel ws-note"><p>'+(tab==='bin'?'Items judged not relevant, with the reason. They stay in the workbook so the desk can learn from them; Restore brings one back.':'Items kept for the record and taken out of the workspace. Restore brings one back.')+'</p></section><div class="section">'+stickyFilters(st+' filters',search)+wsSigList(rows,st,all)+'</div>';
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
 if(wsState.open&&page()==='crisis'){const s=wsRow(wsState.open);if(s){const marker='data-sig-open="'+esc(s.id)+'" data-kind="edition">';const i=html.indexOf(marker);if(i>=0){const end=html.indexOf('</article>',i)+10;html=html.slice(0,end)+wsEditor(s)+html.slice(end);}}}
 return html;
};
const libLogViewReader=libLogView;
if(RM_EDITOR_LIVE)libLogView=function(){return RM_EDITOR_LIVE&&wsState.tab!=='research'?workspaceView():(RM_EDITOR_LIVE?wsTabs():'')+libLogViewReader();};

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
  'Desk Topics':fd.getAll('deskTopic').join(' | '),'PDF Order':fd.get('PDF Order'),'Desk Assessment':fd.get('Desk Assessment').trim(),'Desk Note':fd.get('Desk Note').trim()};
 set['Risk Type']=wsWithParents(set['Risk Type'].split(' | '),fd.getAll('deskTopic')).join(' | ');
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
 if(t.dataset.wsPreview==='pdf'){previewReport(wsDraftPdf(),{preview:true});return;}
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
function wsExitPreview(){applyDB(DB_PUBLISHED,{...DATA_SOURCE});wsState.preview=false;document.body.classList.remove('ws-previewing');navigate('#crisis/signals');render();}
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
async function wsDoPublish(btn){
 const by=document.getElementById('ws-pub-by').value.trim(),d=document.getElementById('ws-pub-date').value,tm=document.getElementById('ws-pub-time').value,msg=document.getElementById('ws-pub-msg');
 if(!by||!d||!tm){msg.textContent='Enter who is publishing, and the date and time.';msg.className='ws-status bad';return;}
 try{localStorage.setItem('risk-monitor.publisher',by);}catch(e){}
 btn.disabled=true;msg.textContent='Publishing…';msg.className='ws-status';
 try{const j=await wsPost('/api/publish',{by,at:d+' '+tm,note:document.getElementById('ws-pub-note').value.trim(),summary:document.getElementById('ws-pub-summary').value,headline:document.getElementById('ws-pub-headline').value});
  msg.textContent='Published: '+j.dashboard+' on the dashboard, '+j.pdf+' in the PDF. index.html is rebuilt. Reloading…';setTimeout(()=>location.reload(),900);}
 catch(err){msg.textContent='Not published: '+err.message;msg.className='ws-status bad';btn.disabled=false;}
}

/* ----- frame: editor banner, preview banner ----- */
const renderEditor=render;
if(RM_EDITOR_LIVE)render=function(){renderEditor();
 let bar=document.getElementById('ws-bar');if(!bar){bar=document.createElement('div');bar.id='ws-bar';document.body.prepend(bar);}
 bar.innerHTML=!RM_EDITOR_LIVE?'<b>This editor only works through “Start Risk Monitor”.</b> Close this file and double-click Start Risk Monitor in the same folder.'
  :wsState.preview==='version'?'<b>Viewing the publication of '+esc(stampText((wsState.viewing||{})['Published At']))+'</b> · '+esc((wsState.viewing||{})['Published By']||'')+' <button data-ws-exit>Back to the workspace</button>'
  :wsState.preview?'<b>Preview of the draft</b> · '+wsDraft().length+' on the dashboard · '+wsDiff().count+' changes · not published <button data-ws-diff>What changes</button><button data-ws-exit>Back to the workspace</button><button data-ws-publish>Publish…</button>'
  :'<b>Workspace editor</b> · this computer only · changes save to Risk-Monitor-Data.xlsx <a href="#crisis/signals" data-crisis-topic="All signals">Open the workspace</a>';
 bar.className=wsState.preview?'preview':RM_EDITOR_LIVE?'':'bad';
};

/* the filter bar counts what the workspace shows */
const sfbCountReader=sfbCount;
if(RM_EDITOR_LIVE)sfbCount=function(){if(libView()==='log'&&wsState.tab!=='research'){const n=wsState.count||0;return n+' item'+(n===1?'':'s');}return sfbCountReader();};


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
  '<div class="ws-head-actions"><a class="ws-btn" href="/index.html" target="_blank" rel="noopener">Open the published page ↗</a><button class="ws-btn" data-ws-preview="published-pdf">The published PDF</button><button class="action" data-ws-tab="workspace">Edit as draft</button></div></section>'+
  '<div class="section">'+sigListHTML(rows,'Published · what readers see',marks,null,rows)+'</div>';
}

/* ===== Versions: view a past publication, or restore its selection as the draft ===== */
const wsVersionName=at=>String(at||'').replace(/[^0-9]/g,'').slice(0,12);
async function wsLoadVersions(){try{const r=await fetch('/api/editions');wsState.versions=await r.json();if(wsState.tab==='publications')render();}catch(e){wsState.versions=[];}}
async function wsFetchVersion(name){const r=await fetch('/api/edition?name='+encodeURIComponent(name));if(!r.ok)throw Error('No saved copy of that publication.');return r.json();}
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
const wsTopicParent=n=>(wsTopics().find(t=>t.name===n)||{}).parent;
function wsWithParents(areas,desk){   // tagging a desk topic also links the item to its parent topic in the ribbon
 const out=[...areas.filter(Boolean)];
 desk.forEach(n=>{const p=wsTopicParent(n);if(p&&p!==santanderTopic&&!out.includes(p))out.push(p);});
 return out;
}
function wsTopicChecklist(selected,name='deskTopic'){
 const active=wsTopics().filter(t=>t.status!=='retired'||selected.includes(t.name));
 if(!active.length)return '<p class="meta">No desk topics yet. Create them in the Topics tab.</p>';
 return WS_PARENTS.filter(p=>active.some(t=>t.parent===p)).map(p=>'<div class="ws-tgroup"><b>'+esc(p)+'</b>'+active.filter(t=>t.parent===p).map(t=>'<label class="ws-check"><input type="checkbox" name="'+name+'" value="'+esc(t.name)+'"'+(selected.includes(t.name)?' checked':'')+'> '+esc(t.name)+(t.status==='retired'?' <small>(retired)</small>':'')+'</label>').join('')+'</div>').join('');
}
function wsTopicsView(){
 const live=wsLive(),count=n=>live.filter(s=>(s.deskTopics||[]).includes(n)).length,t=wsTopics();
 const form='<form class="panel ws-topic-new" data-ws-topic-form><h2>New topic</h2><p class="meta">Desk topics group related signals. Each one sits under an established topic, and tagging an item with it also links the item to that topic.</p><div class="ws-grid">'+
  '<label>Name<input name="name" maxlength="60" required placeholder="e.g. Hormuz shipping"></label><label>Sits under<select name="parent" required><option value="">Choose…</option>'+WS_PARENTS.map(p=>'<option>'+esc(p)+'</option>').join('')+'</select></label>'+
  '<label class="wide">Description <small>(what belongs here)</small><input name="description"></label></div><div class="toolbar"><button class="action" type="submit">Create topic</button></div></form>';
 const groups=WS_PARENTS.map(p=>{const rows=t.filter(x=>x.parent===p);
  return '<section class="ws-tparent"><h3>'+esc(p)+' <small>'+rows.filter(x=>x.status!=='retired').length+'</small></h3>'+(rows.length?'<ul>'+rows.map(x=>'<li class="'+(x.status==='retired'?'retired':'')+'"><div><b>'+esc(x.name)+'</b>'+(x.status==='retired'?' <span class="ws-chip">Retired</span>':'')+' <span class="meta">· '+count(x.name)+' item'+(count(x.name)===1?'':'s')+'</span>'+(x.description?'<div class="meta">'+esc(x.description)+'</div>':'')+'</div>'+
   '<span class="ws-tactions"><button class="ws-btn" data-ws-topic-items="'+esc(x.name)+'">Show items</button><button class="ws-btn" data-ws-topic-edit="'+esc(x.name)+'">Rename / move</button>'+(x.status==='retired'?'<button class="ws-btn" data-ws-topic-act="restore" data-name="'+esc(x.name)+'">Restore</button>':'<button class="ws-btn ghost" data-ws-topic-act="retire" data-name="'+esc(x.name)+'">Retire</button>')+'</span></li>').join('')+'</ul>':'<p class="meta">No desk topics here yet.</p>')+'</section>';}).join('');
 return '<p id="ws-status" class="ws-status'+(/^Not saved/.test(wsState.status||'')?' bad':'')+'">'+esc(wsState.status||'Topics are saved to the Topics sheet of Risk-Monitor-Data.xlsx.')+'</p>'+form+'<section class="panel"><h2>Topics</h2><p class="meta">The established topics stay fixed. Desk topics are listed under the topic they belong to. Retired topics stay on past items but can no longer be picked.</p>'+groups+'</section>';
}
async function wsTopicCall(req,after){
 try{await wsPost('/api/topics',req);after();wsState.status='Topics saved to Risk-Monitor-Data.xlsx';}catch(err){wsState.status='Not saved: '+err.message;}
 if(dialog.open)dialog.close();render();
}
document.addEventListener('submit',e=>{
 const f=e.target.closest('[data-ws-topic-form],[data-ws-topic-edit-form],[data-ws-tag-form],[data-ws-bulk-tag-form]');if(!f)return;e.preventDefault();
 const fd=new FormData(f);
 if(f.hasAttribute('data-ws-topic-form')){const req={action:'add',name:fd.get('name').trim(),parent:fd.get('parent'),description:fd.get('description').trim()};
  wsTopicCall(req,()=>wsTopics().push({name:req.name,parent:req.parent,description:req.description,status:'active'}));return;}
 if(f.hasAttribute('data-ws-topic-edit-form')){const old=f.dataset.wsTopicEditForm,req={action:'edit',old,name:fd.get('name').trim(),parent:fd.get('parent'),description:fd.get('description').trim()};
  wsTopicCall(req,()=>{const t=wsTopics().find(x=>x.name===old);Object.assign(t,{name:req.name,parent:req.parent,description:req.description});
   if(old!==req.name)wsAll().forEach(s=>{if((s.deskTopics||[]).includes(old))s.deskTopics=s.deskTopics.map(x=>x===old?req.name:x);});});return;}
 if(f.hasAttribute('data-ws-tag-form')){const s=wsRow(f.dataset.wsTagForm),desk=fd.getAll('deskTopic');dialog.close();
  wsSave([[s,{'Desk Topics':desk.join(' | '),'Risk Type':wsWithParents(s.areas||[],desk).join(' | ')}]]);return;}
 if(f.hasAttribute('data-ws-bulk-tag-form')){const n=fd.get('topic');if(!n)return;dialog.close();
  const rows=wsListRows(wsLive()).filter(x=>!libState.sev||x.severity===libState.sev).map(x=>x.src).filter(s=>!(s.deskTopics||[]).includes(n));
  if(rows.length)wsSave(rows.map(s=>{const desk=[...(s.deskTopics||[]),n];return [s,{'Desk Topics':desk.join(' | '),'Risk Type':wsWithParents(s.areas||[],desk).join(' | ')}];}));return;}
},true);
document.addEventListener('click',e=>{
 const t=e.target.closest('[data-ws-tag],[data-ws-bulk-tag],[data-ws-topic-edit],[data-ws-topic-act],[data-ws-topic-items]');if(!t)return;e.preventDefault();e.stopPropagation();
 if(t.dataset.wsTag){const s=wsRow(t.dataset.wsTag);
  show('Tag with desk topics','<p><b>'+esc(s.shortTitle||s.title)+'</b></p><form data-ws-tag-form="'+esc(t.dataset.wsTag)+'"><div class="ws-topic-pick">'+wsTopicChecklist(s.deskTopics||[])+'</div><p class="meta">Each topic also links the item to the established topic it sits under. Need a new one? Create it in the Topics tab.</p><div class="toolbar"><button class="action" type="submit">Save tags</button></div></form>');return;}
 if(t.hasAttribute('data-ws-bulk-tag')){const active=wsTopics().filter(x=>x.status!=='retired');
  show('Tag all shown items','<form data-ws-bulk-tag-form><p>Adds one desk topic to the '+(wsState.count||0)+' items shown now.</p><label class="ws-field">Topic<select name="topic" required><option value="">Choose…</option>'+WS_PARENTS.filter(p=>active.some(x=>x.parent===p)).map(p=>'<optgroup label="'+esc(p)+'">'+active.filter(x=>x.parent===p).map(x=>'<option>'+esc(x.name)+'</option>').join('')+'</optgroup>').join('')+'</select></label><div class="toolbar"><button class="action" type="submit">Tag them</button></div></form>');return;}
 if(t.dataset.wsTopicEdit){const x=wsTopics().find(y=>y.name===t.dataset.wsTopicEdit);
  show('Rename or move a topic','<form data-ws-topic-edit-form="'+esc(x.name)+'"><div class="ws-grid"><label>Name<input name="name" maxlength="60" required value="'+esc(x.name)+'"></label><label>Sits under<select name="parent">'+WS_PARENTS.map(p=>'<option'+(p===x.parent?' selected':'')+'>'+esc(p)+'</option>').join('')+'</select></label><label class="wide">Description<input name="description" value="'+esc(x.description||'')+'"></label></div><p class="meta">Renaming updates every item tagged with this topic.</p><div class="toolbar"><button class="action" type="submit">Save</button></div></form>');return;}
 if(t.dataset.wsTopicAct){const name=t.dataset.name,act=t.dataset.wsTopicAct;wsTopicCall({action:act,name},()=>{wsTopics().find(x=>x.name===name).status=act==='retire'?'retired':'active';});return;}
 if(t.dataset.wsTopicItems){wsState.tab='workspace';wsState.topic=t.dataset.wsTopicItems;render();return;}
},true);

/* the page drew itself before this code loaded: draw again with the workspace */
if(RM_EDITOR_LIVE)render();
