/* ===== Frozen filter bar: one component on every list view =====
   Row 1 (only while frozen): the workspace's view switcher.  Next: the view's own tabs, filters and search, one line each.
   Last: active filters as removable chips, the result count and "Clear". On phones the drop-downs and search fold
   behind a "Filters" button. The bar's height is published as --sfb-h so calendar headers freeze just below it. */
let sfbOpen=false;
function stickyFilters(label,controls){
 const k=page();
 const views=k==='radar'?radarNavigation():'';   // Crisis Management has its own docked tab bar
 return '<div class="sticky-filter-bar'+(sfbOpen?' sfb-open':'')+'" role="group" aria-label="'+esc(label)+'">'+
  (views?'<div class="sfb-views">'+views+'</div>':'')+controls+'<div class="sfb-status" data-sfb-status>'+sfbStatus()+'</div></div>';
}
function sfbChips(){
 const k=page(),out=[];
 if(k==='crisis'){
  const f=state.crisis,list=crisisView()==='breakdown'&&!crisisTopic()&&f.tab!=='Edition history',signalsTab=list&&!Object.hasOwn(crisisLists,f.tab);
  if(f.region)out.push(['region',f.region]);
  if(signalsTab&&f.tab!=='All signals')out.push(['tab',f.tab]);
  if(signalsTab&&f.level)out.push(['level',f.level==='priority'?'High or Critical':f.level]);
  if(list&&f.query)out.push(['query','“'+f.query+'”']);
 }else if(k==='news'||k==='radar'){
  const f=state[k];
  if(f.region)out.push(['region',f.region]);
  if(k==='radar'&&!calendarView()&&f.tab!=='All milestones')out.push(['tab',f.tab]);
  if(f.query)out.push(['query','“'+f.query+'”']);
 }
 return out;
}
function sfbCount(){
 const k=page();
 if(k==='crisis'&&crisisView()==='breakdown'&&!crisisTopic()&&state.crisis.tab!=='Edition history'||k==='news'&&state.news.tab!=='SSM priorities'||k==='radar'&&!calendarView()){try{const n=hits(k).length;return n+' item'+(n===1?'':'s');}catch(e){}}
 return '';
}
function sfbStatus(){
 const chips=sfbChips(),n=sfbCount(),openable=true;
 return (n?'<span class="sfb-count">'+esc(n)+'</span>':'')+
  chips.map(([field,label])=>'<button class="sfb-chip" data-sfb-clear="'+field+'" aria-label="Remove filter '+esc(label)+'">'+esc(label)+' <span aria-hidden="true">×</span></button>').join('')+
  (chips.length>1?'<button class="sfb-clear" data-sfb-clear="all">Clear all</button>':'')+
  (openable?'<button class="sfb-toggle" data-sfb-toggle aria-expanded="'+sfbOpen+'">Filters'+(chips.length?' ('+chips.length+')':'')+'</button>':'');
}
function sfbClear(field){
 const k=page(),f=state[k];
 const one=x=>{
  if(x==='region'){if(k==='crisis')setCrisisCountry('');else f.region='';}
  else if(x==='tab')f.tab=k==='radar'?'All milestones':'All signals';
  else if(x==='level')f.level='';
  else if(x==='query')f.query='';
 };
 if(field==='all')sfbChips().forEach(([x])=>one(x));else one(field);
 render();
}
function sfbLayout(){
 const bar=document.querySelector('.sticky-filter-bar');
 if(!bar){document.documentElement.style.setProperty('--sfb-h','0px');return;}
 const top=parseFloat(getComputedStyle(bar).top)||0,stuck=bar.getBoundingClientRect().top<=top+1&&window.scrollY>0;   // top: below a docked tab bar
 if(bar.classList.contains('is-stuck')!==stuck)bar.classList.toggle('is-stuck',stuck);
 document.documentElement.style.setProperty('--sfb-h',(stuck?top+bar.offsetHeight:0)+'px');
}
let sfbTick=false;
window.addEventListener('scroll',()=>{if(!sfbTick){sfbTick=true;requestAnimationFrame(()=>{sfbTick=false;sfbLayout();});}},{passive:true});
window.addEventListener('resize',sfbLayout);
document.addEventListener('click',e=>{
 const c=e.target.closest('[data-sfb-clear]');if(c){e.preventDefault();sfbClear(c.dataset.sfbClear);return;}
 const t=e.target.closest('[data-sfb-toggle]');if(t){sfbOpen=!sfbOpen;const bar=t.closest('.sticky-filter-bar');bar.classList.toggle('sfb-open',sfbOpen);t.setAttribute('aria-expanded',sfbOpen);sfbLayout();return;}
});
// typing in a search box updates the list in place; keep the chips and count in step
document.addEventListener('input',e=>{if(!e.target.matches('[data-filter]'))return;const s=document.querySelector('[data-sfb-status]');if(s)s.innerHTML=sfbStatus();});

/* keep the frozen bar measured after every render */
const renderPage=render;
render=function(){renderPage();const ft=document.getElementById('footer');if(ft)ft.textContent=DB.settings.footer||'';paintGear();requestAnimationFrame(sfbLayout);};

/* ===== Colour: one colour per crisis risk, used on tiles, tabs, chips and intelligence pages; severity edges; news types ===== */
const RISK_COL={'Geopolitics':'#2F6FB0','Reputational & conduct':'#A23B72','Cyber, Fraud & AI-related risks':'#6B4FA0','Third parties':'#C25E00','Operational':'#0E7C86','Physical & Environmental':'#2E7D32','Santander specific':'#C8102E','Countries':'#357266','Peers':'#5A6270','Bank incidents':'#8F0A1E','Events calendar':'#178272'};
const NEWS_COL={'Speech':'#2F6FB0','Workshop':'#0E7C86','Press conference':'#A23B72','Guidance':'#C25E00','Publication':'#6B4FA0','Consultation':'#178272','Planned consultation':'#7654a7','Supervisory priorities':'#2F6FB0'};
function decorate(){
 const main=document.getElementById('main');if(!main)return;
 main.querySelectorAll('.crisis-topic').forEach(t=>{const n=(t.querySelector('h3')||{}).textContent;if(n&&RISK_COL[n.trim()])t.style.setProperty('--rc',RISK_COL[n.trim()]);});
 main.querySelectorAll('[data-tab]').forEach(b=>{const c=RISK_COL[b.dataset.tab]||NEWS_COL[b.dataset.tab];if(c){b.style.setProperty('--rc',c);b.classList.add('risk-pill');}});
 main.querySelectorAll('.record').forEach(r=>{
  const id=(r.querySelector('[data-save]')||{dataset:{}}).dataset.save,s=id&&signals.find(x=>x.id===id),h=r.querySelector('h3');
  if(s&&h&&!r.querySelector('.risk-chips')){const ts=riskTypes(s);if(ts.length)h.insertAdjacentHTML('beforebegin','<div class="risk-chips">'+ts.map(t=>'<span style="--rc:'+RISK_COL[t]+'">'+esc(t)+'</span>').join('')+'</div>');}
  const eb=r.querySelector('.eyebrow'),ty=eb&&eb.textContent.trim();if(ty&&NEWS_COL[ty]){r.style.setProperty('--nc',NEWS_COL[ty]);r.classList.add('news-record');}
 });
 const topic=crisisTopic&&crisisTopic();main.style.setProperty('--topic',RISK_COL[topic]||'#357266');main.classList.toggle('topic-page',!!(topic&&RISK_COL[topic]));
}
document.addEventListener('input',e=>{if(e.target.matches('[data-filter]'))decorate();});
const renderNoColour=render;
render=function(){renderNoColour();decorate();};
