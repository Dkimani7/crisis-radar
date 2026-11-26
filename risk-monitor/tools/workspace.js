/* ===== Risk Monitor workspace (editor.html only; opened by "Start Risk Monitor", served from this computer) =====
   All Signals becomes the desk's workspace: decide what is relevant, tick Dashboard and PDF, edit headlines, topics and notes,
   bin with a reason, archive, preview the dashboard and the report, and publish. Every change is saved straight into
   Risk-Monitor-Data.xlsx by the local helper. The main pages keep showing the last publication until you publish. */
const RM_EDITOR_LIVE=!!(RM_EMBED&&RM_EMBED.meta&&RM_EMBED.meta.editor);
const DB_PUBLISHED=DB;
const wsState={tab:'workspace',open:'',preview:false,status:'',show:'all'};
const WS_COLS={'Dashboard':['board',v=>v==='TRUE'],'PDF Report':['pdf',v=>v==='TRUE'],'PDF Order':['pdfOrder',v=>v===''?undefined:Number(v)],'Workspace Status':['ws',v=>v||'New'],
 'Desk Note':['deskNote',v=>v],'Desk Topics':['deskTopics',v=>String(v||'').split(/\s*\|\s*/).filter(Boolean)],'Desk Assessment':['assessment',v=>v],'Short Headline':['shortTitle',v=>v],
 'Severity':['level',v=>v],'Risk Type':['areas',v=>String(v||'').split(/\s*\|\s*/).filter(Boolean)]};
const wsKey=s=>s.edition_date+'|'+s.id;
const wsAll=()=>DB_PUBLISHED.workspace||[];
const wsLatest=rows=>{const m=new Map();rows.forEach(s=>{const k=s.id,o=m.get(k);if(!o||String(s.edition_date)>String(o.edition_date))m.set(k,s);});return [...m.values()];};
const wsLive=()=>wsLatest(wsAll().filter(s=>s.ws!=='Bin'&&s.ws!=='Archive'));
const wsPublished=()=>new Set((DB_PUBLISHED.signals||[]).map(s=>s.id));
const wsSuggested=s=>s.ws==='New'&&!s.board&&(['Critical','High'].includes(s.level)||s.direct||(s.peers||[]).length>0);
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
  '<button class="ws-btn" data-ws-edit="'+esc(k)+'" aria-expanded="'+(wsState.open===k)+'">Edit</button>'+
  '<button class="ws-btn ghost" data-ws-bin="'+esc(k)+'" title="Not relevant: move to the bin with a note">Bin</button>'+
  (wsPublished().has(s.id)||s.ws==='Accepted'?'<button class="ws-btn ghost" data-ws-archive="'+esc(k)+'" title="Keep for the record, out of the workspace">Archive</button>':'');
}
function wsChips(x){
 const s=x.src,pub=wsPublished().has(s.id);
 return (s.ws==='New'?'<span class="ws-chip new">New</span>':'')+(wsSuggested(s)?'<span class="ws-chip sug">Suggested</span>':'')+(pub?'<span class="ws-chip live">Live</span>':'')+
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
  '<label>Desk topics <small>(group related items; separate with |)</small><input name="Desk Topics" list="ws-topics" value="'+esc((s.deskTopics||[]).join(' | '))+'" placeholder="e.g. Hormuz shipping"><datalist id="ws-topics">'+all.map(t=>'<option value="'+esc(t)+'">').join('')+'</datalist></label>'+
  '<label>PDF order<input name="PDF Order" type="number" min="1" value="'+esc(s.pdfOrder??'')+'"></label>'+
  '<label class="wide">Desk assessment (So what)<textarea name="Desk Assessment" rows="2">'+esc(s.assessment||'')+'</textarea></label>'+
  '<label class="wide">Desk note <small>(printed under the item in the PDF)</small><textarea name="Desk Note" rows="2">'+esc(s.deskNote||'')+'</textarea></label>'+
  '</div><div class="toolbar"><button class="action" type="submit">Save changes</button><button class="ws-btn" type="button" data-ws-edit="'+esc(k)+'">Close</button></div></form>';
}
function wsTabs(){
 const n=st=>wsLatest(wsAll().filter(s=>s.ws===st)).length;
 return '<nav class="ws-tabs" aria-label="Workspace">'+[['workspace','Workspace',wsLive().length],['bin','Bin',n('Bin')],['archive','Archive',n('Archive')],['publications','Publications',(DB_PUBLISHED.publications||[]).length],['research','Research archive',libRows('log').length]]
  .map(([id,l,c])=>'<button data-ws-tab="'+id+'" aria-current="'+(wsState.tab===id?'page':'false')+'">'+l+' <small>'+c+'</small></button>').join('')+'</nav>';
}
function wsHeader(){
 const live=wsLive(),draft=wsDraft(),pdf=wsDraftPdf(),pub=lastPublication(),sug=live.filter(wsSuggested).length,fresh=live.filter(s=>s.ws==='New').length;
 const missed=live.filter(s=>!s.board&&['Critical','High'].includes(s.level)).length;
 return '<section class="panel ws-head"><div><div class="eyebrow">Workspace · '+esc(crisisEdition.label)+'</div><h2>'+draft.length+' on the dashboard · '+pdf.length+' in the PDF</h2>'+
  '<p class="meta">'+live.length+' items in the workspace · '+fresh+' new'+(sug?' · <b>'+sug+' suggested</b>':'')+(missed?' · '+missed+' High items not on the dashboard':'')+' · Last published: '+(pub?esc(stampText(pub.at)+' by '+pub.by):'never')+'</p>'+
  '<p id="ws-status" class="ws-status">'+esc(wsState.status||'Every change is saved to Risk-Monitor-Data.xlsx. The main pages change only when you publish.')+'</p></div>'+
  '<div class="ws-head-actions">'+(sug?'<button class="ws-btn" data-ws-accept>Tick '+sug+' suggested</button>':'')+'<button class="ws-btn" data-ws-preview="dashboard">Preview dashboard</button><button class="ws-btn" data-ws-preview="pdf">Preview PDF</button><button class="action" data-ws-publish>Publish…</button></div></section>';
}
function wsListRows(rows){
 const f=libState,q=f.q.trim().toLowerCase();
 return rows.filter(s=>(!q||[s.title,s.shortTitle,s.text,s.source,(s.geos||[]).join(' '),(s.deskTopics||[]).join(' ')].join(' ').toLowerCase().includes(q))
  &&(wsState.show==='all'||(wsState.show==='new'&&s.ws==='New')||(wsState.show==='dash'&&s.board)||(wsState.show==='off'&&!s.board)||(wsState.show==='sug'&&wsSuggested(s))))
  .map(s=>({kind:'edition',src:s,id:s.id,date:String(s.published||'').slice(0,10),category:'This edition',severity:ED_SEV[s.level]||'Low',regions:s.geos||[],verified:'Yes'}));
}
function workspaceView(){
 const tab=wsState.tab;let body='';wsState.count=0;
 const search='<div class="toolbar"><input type="search" placeholder="Search the workspace…" aria-label="Search the workspace" data-lib-q value="'+esc(libState.q)+'"></div>';
 if(tab==='workspace'){
  const show='<div class="toolbar ws-show" role="group" aria-label="Show">'+[['all','All'],['new','New'],['sug','Suggested'],['dash','On dashboard'],['off','Not on dashboard']].map(([v,l])=>'<button class="pill'+(wsState.show===v?' active':'')+'" data-ws-show="'+v+'">'+l+'</button>').join('')+'</div>';
  const all=wsListRows(wsLive()),rows=all.filter(x=>!libState.sev||x.severity===libState.sev);wsState.count=rows.length;
  body=wsHeader()+'<div class="section">'+stickyFilters('Workspace filters',show+search)+wsSigList(rows,'Workspace',all)+'</div>';
 }else if(tab==='bin'||tab==='archive'){
  const st=tab==='bin'?'Bin':'Archive',all=wsListRows(wsLatest(wsAll().filter(s=>s.ws===st))),rows=all.filter(x=>!libState.sev||x.severity===libState.sev);wsState.count=rows.length;
  body='<section class="panel ws-note"><p>'+(tab==='bin'?'Items judged not relevant, with the reason. They stay in the workbook so the desk can learn from them; Restore brings one back.':'Items kept for the record and taken out of the workspace. Restore brings one back.')+'</p></section><div class="section">'+stickyFilters(st+' filters',search)+wsSigList(rows,st,all)+'</div>';
 }else if(tab==='publications'){
  const pubs=(DB_PUBLISHED.publications||[]).slice().reverse();
  body='<section class="panel"><h2>Publications</h2>'+(pubs.length?'<ol class="ws-pubs">'+pubs.map((p,i)=>'<li'+(i===0?' class="current"':'')+'><div><b>'+esc(stampText(p.at))+'</b> · '+esc(p.by||'')+(i===0?' <span class="ws-chip live">Current</span>':'')+'</div><div class="meta">Edition '+esc(p.edition||'')+' · '+p.dashboard.length+' on the dashboard · '+p.pdf.length+' in the PDF</div>'+(p.note?'<p>'+esc(p.note)+'</p>':'')+'</li>').join('')+'</ol>':'<p>Nothing published yet.</p>')+
   '<p class="meta">To change the current publication, adjust the workspace and publish again: the new publication gets its own stamp and this list keeps both.</p></section>';
 }
 return wsTabs()+body;
}
function wsSigList(rows,title,all){return sigListHTML(rows,title,wsActions,wsChips,all).replace(/<article class="sig-row/g,'<article class="sig-row ws-row');}
/* the edit panel opens under its row */
const sigListBase=sigListHTML;
sigListHTML=function(hits,title,actions,extra,baseRows){
 let html=sigListBase(hits,title,actions,extra,baseRows);
 if(wsState.open&&page()==='crisis'){const s=wsRow(wsState.open);if(s){const marker='data-sig-open="'+esc(s.id)+'" data-kind="edition">';const i=html.indexOf(marker);if(i>=0){const end=html.indexOf('</article>',i)+10;html=html.slice(0,end)+wsEditor(s)+html.slice(end);}}}
 return html;
};
const libLogViewReader=libLogView;
libLogView=function(){return RM_EDITOR_LIVE&&wsState.tab!=='research'?workspaceView():(RM_EDITOR_LIVE?wsTabs():'')+libLogViewReader();};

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
  'Desk Topics':fd.get('Desk Topics').split(/\s*[|,]\s*/).filter(Boolean).join(' | '),'PDF Order':fd.get('PDF Order'),'Desk Assessment':fd.get('Desk Assessment').trim(),'Desk Note':fd.get('Desk Note').trim()};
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
editionState=function(){return wsState.preview?'Preview of the draft · not published':editionStatePublished();};

/* ----- publish ----- */
function wsPublishDialog(){
 const now=new Date(),pad=n=>String(n).padStart(2,'0'),draft=wsDraft(),pdf=wsDraftPdf();
 const missed=wsLive().filter(s=>!s.board&&['Critical','High'].includes(s.level));
 let who='';try{who=localStorage.getItem('risk-monitor.publisher')||'';}catch(e){}
 show('Publish the edition','<p>'+draft.length+' items go on the dashboard and '+pdf.length+' into the PDF. The main pages, the front page and the report will show this selection, stamped with the name, date and time below.</p>'+
  (missed.length?'<p class="ws-warn">'+missed.length+' High or Critical item'+(missed.length>1?'s are':' is')+' not on the dashboard: '+missed.slice(0,4).map(s=>esc(s.shortTitle||s.title)).join('; ')+(missed.length>4?' …':'')+'</p>':'')+
  '<div class="ws-grid"><label>Published by<input id="ws-pub-by" value="'+esc(who)+'" placeholder="Your name" required></label><label>Date<input id="ws-pub-date" type="date" value="'+now.getFullYear()+'-'+pad(now.getMonth()+1)+'-'+pad(now.getDate())+'"></label>'+
  '<label>Time<input id="ws-pub-time" type="time" value="'+pad(now.getHours())+':'+pad(now.getMinutes())+'"></label>'+
  '<label class="wide">Executive summary<textarea id="ws-pub-summary" rows="3">'+esc(executiveBrief||'')+'</textarea></label><label class="wide">Note for the record <small>(optional)</small><textarea id="ws-pub-note" rows="2"></textarea></label></div>'+
  '<div class="toolbar"><button class="ws-btn" data-ws-preview="dashboard">Preview dashboard</button><button class="ws-btn" data-ws-preview="pdf">Preview PDF</button><button class="action" data-ws-do-publish>Publish</button></div><p id="ws-pub-msg" class="ws-status"></p>');
}
async function wsDoPublish(btn){
 const by=document.getElementById('ws-pub-by').value.trim(),d=document.getElementById('ws-pub-date').value,tm=document.getElementById('ws-pub-time').value,msg=document.getElementById('ws-pub-msg');
 if(!by||!d||!tm){msg.textContent='Enter who is publishing, and the date and time.';msg.className='ws-status bad';return;}
 try{localStorage.setItem('risk-monitor.publisher',by);}catch(e){}
 btn.disabled=true;msg.textContent='Publishing…';msg.className='ws-status';
 try{const j=await wsPost('/api/publish',{by,at:d+' '+tm,note:document.getElementById('ws-pub-note').value.trim(),summary:document.getElementById('ws-pub-summary').value});
  msg.textContent='Published: '+j.dashboard+' on the dashboard, '+j.pdf+' in the PDF. index.html is rebuilt. Reloading…';setTimeout(()=>location.reload(),900);}
 catch(err){msg.textContent='Not published: '+err.message;msg.className='ws-status bad';btn.disabled=false;}
}

/* ----- frame: editor banner, preview banner ----- */
const renderEditor=render;
render=function(){renderEditor();
 let bar=document.getElementById('ws-bar');if(!bar){bar=document.createElement('div');bar.id='ws-bar';document.body.prepend(bar);}
 bar.innerHTML=!RM_EDITOR_LIVE?'<b>This editor only works through “Start Risk Monitor”.</b> Close this file and double-click Start Risk Monitor in the same folder.'
  :wsState.preview?'<b>Preview of the draft</b> · '+wsDraft().length+' on the dashboard · not published <button data-ws-exit>Back to the workspace</button><button data-ws-publish>Publish…</button>'
  :'<b>Workspace editor</b> · this computer only · changes save to Risk-Monitor-Data.xlsx <a href="#crisis/signals" data-crisis-topic="All signals">Open the workspace</a>';
 bar.className=wsState.preview?'preview':RM_EDITOR_LIVE?'':'bad';
};

/* the filter bar counts what the workspace shows */
const sfbCountReader=sfbCount;
sfbCount=function(){if(RM_EDITOR_LIVE&&libView()==='log'&&wsState.tab!=='research'){const n=wsState.count||0;return n+' item'+(n===1?'':'s');}return sfbCountReader();};

/* the page drew itself before this code loaded: draw again with the workspace */
render();
