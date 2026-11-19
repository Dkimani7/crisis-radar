/* ===== Frozen filter bar: one component on every list view =====
   Row 1 (only while frozen): the workspace's view switcher.  Next: the view's own tabs, filters and search, one line each.
   Last: active filters as removable chips, the result count and "Clear". On phones the drop-downs and search fold
   behind a "Filters" button. The bar's height is published as --sfb-h so calendar headers freeze just below it. */
let sfbOpen=false;
function stickyFilters(label,controls){
 const k=page();
 const views=k==='crisis'?crisisNavigation():k==='radar'?radarNavigation():'';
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
  if(crisisView()==='calendar'){if(crisisCalendarGroup)out.push(['calgroup',crisisCalendarGroup]);if(calendarPriority!=='all')out.push(['calpriority','High or Critical']);if(calendarCore)out.push(['calcore','Core markets only']);}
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
 if(k==='crisis'&&crisisView()==='calendar'){const n=crisisScheduleEvents().length;return n+' event'+(n===1?'':'s');}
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
  else if(x==='calgroup')crisisCalendarGroup='';
  else if(x==='calpriority')calendarPriority='all';
  else if(x==='calcore')calendarCore=false;
 };
 if(field==='all')sfbChips().forEach(([x])=>one(x));else one(field);
 render();
}
function sfbLayout(){
 const bar=document.querySelector('.sticky-filter-bar');
 if(!bar){document.documentElement.style.setProperty('--sfb-h','0px');return;}
 const stuck=bar.getBoundingClientRect().top<=1&&window.scrollY>0;
 if(bar.classList.contains('is-stuck')!==stuck)bar.classList.toggle('is-stuck',stuck);
 document.documentElement.style.setProperty('--sfb-h',(stuck?bar.offsetHeight:0)+'px');
}
let sfbTick=false;
window.addEventListener('scroll',()=>{if(!sfbTick){sfbTick=true;requestAnimationFrame(()=>{sfbTick=false;sfbLayout();});}},{passive:true});
window.addEventListener('resize',sfbLayout);
document.addEventListener('click',e=>{
 const c=e.target.closest('[data-sfb-clear]');if(c){e.preventDefault();sfbClear(c.dataset.sfbClear);return;}
 const t=e.target.closest('[data-sfb-toggle]');if(t){sfbOpen=!sfbOpen;const bar=t.closest('.sticky-filter-bar');bar.classList.toggle('sfb-open',sfbOpen);t.setAttribute('aria-expanded',sfbOpen);sfbLayout();return;}
 const m=e.target.closest('[data-map-market]');if(m){e.preventDefault();setCrisisCountry(m.dataset.mapMarket);navigate(exposureEntityRoute('Countries',m.dataset.mapMarket));return;}
});
// typing in a search box updates the list in place; keep the chips and count in step
document.addEventListener('input',e=>{if(!e.target.matches('[data-filter]'))return;const s=document.querySelector('[data-sfb-status]');if(s)s.innerHTML=sfbStatus();});

/* ===== Calendar: colours by group, times, multi-day spans, side-panel detail, core markets ===== */
let calendarCore=false;
const CAL_COL={'Elections':'#2F6FB0','War milestones':'#8F0A1E','Negotiation & agreement deadlines':'#6B4FA0','Labour & union actions':'#C25E00','Budgets & fiscal dates':'#1E8A4C','Court & regulatory hearings':'#5A5A5A','Central banks & rates':'#0E7C86'};
const CAL_EXTRA=['#9C4A1A','#3B5BA9','#7A7A00','#A23B72'];
function calColor(g){if(CAL_COL[g])return CAL_COL[g];const gs=calendarGroups().filter(Boolean);return CAL_EXTRA[Math.max(0,gs.indexOf(g))%CAL_EXTRA.length];}
const placesOf=x=>String(x.place||'').split(/\s*[·|,]\s*/).filter(Boolean);
const isCoreEvent=x=>placesOf(x).some(p=>crisisEdition.markets.some(m=>m.label===p));
const crisisScheduleEventsAll=crisisScheduleEvents;
crisisScheduleEvents=function(){return crisisScheduleEventsAll().filter(x=>!calendarCore||isCoreEvent(x));};
crisisMonth=function(events){
 const y=crisisCalendarMonth.getUTCFullYear(),mo=crisisCalendarMonth.getUTCMonth();
 const title=new Intl.DateTimeFormat('en-GB',{month:'long',year:'numeric',timeZone:'UTC'}).format(crisisCalendarMonth);
 const first=new Date(Date.UTC(y,mo,1)),lead=(first.getUTCDay()+6)%7,start=new Date(Date.UTC(y,mo,1-lead));
 const days=Array.from({length:42},(_,i)=>new Date(start.getTime()+i*864e5).toISOString().slice(0,10));
 const weeks=days[35].slice(5,7)===String(mo+1).padStart(2,'0')?6:5;
 const cell=date=>{
  const out=Number(date.slice(5,7))!==mo+1,today=date===crisisEdition.date,dow=new Date(date+'T12:00:00Z').getUTCDay();
  const entries=events.filter(x=>calendarDate(x)&&x.date<=date&&(x.endDate||x.date)>=date).sort((a,b)=>(a.time||'99').localeCompare(b.time||'99'));
  return '<div class="month-day'+(today?' month-today':'')+(out?' month-out':'')+'"><strong>'+Number(date.slice(8))+(today?' <span class="today-tag">Today</span>':'')+'</strong>'+
   entries.map(x=>{const cont=x.date<date&&dow!==1&&!date.endsWith('-01');return '<button data-open="'+esc(x.id)+'" style="--c:'+calColor(calendarTopic(x))+'" title="'+esc(scheduleCopy(x)[0])+'"'+(cont?' class="cont"':'')+'>'+(cont?'↳ ':'')+(x.time&&!cont?'<b>'+esc(x.time)+'</b> ':'')+esc(scheduleCopy(x)[0])+'</button>';}).join('')+'</div>';
 };
 const tbc=events.filter(x=>!calendarDate(x));
 return '<div class="row"><button data-calendar-page="-1" aria-label="Previous month">←</button><h3>'+esc(title)+'</h3><button data-calendar-page="1" aria-label="Next month">→</button></div>'+
  '<div class="tablebox"><div class="calendar-month">'+['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(x=>'<strong>'+x+'</strong>').join('')+days.slice(0,weeks*7).map(cell).join('')+'</div></div>'+
  (tbc.length?'<section class="section"><h3>Date to be confirmed</h3><ul class="items">'+tbc.map(x=>'<li><button data-open="'+esc(x.id)+'" style="--c:'+calColor(calendarTopic(x))+'" class="tbc-item"><i class="cal-dot" style="--c:'+calColor(calendarTopic(x))+'"></i>'+esc(scheduleCopy(x)[0])+(x.dateLabel?' <small>'+esc(x.dateLabel)+'</small>':'')+'</button></li>').join('')+'</ul></section>':'');
};
// events and bank incidents open in the side panel, like the market and peer briefs
const openRecordCentered=openRecord;
openRecord=function(id){openRecordCentered(id);if(/^(E|BV)\d/.test(id)&&dialog.open)dialog.classList.add('exposure-drawer');};
document.addEventListener('change',e=>{if(e.target.matches('[data-calendar-core]')){calendarCore=e.target.checked;render();}});

/* ===== Santander Markets map: one pin per market, sized by signals, coloured by status ===== */
const WORLD=/*WORLDMAP*/null;
function marketMap(data){
 if(!WORLD)return '';
 const col={red:'#a92424',amber:'#c27c00',green:'#0b6b50'};
 const pins=data.filter(d=>WORLD.pts[d.label]).map(d=>{const rows=marketSignals(d.label);const r=rows.some(x=>x.level==='Critical')?'red':rows.some(x=>x.level==='High'||x.boardMaterial)?'amber':'green';return {...d,n:rows.length,r};});
 const sel=state.crisis.region;
 return '<figure class="market-map"><svg viewBox="'+WORLD.vb.join(' ')+'" role="img" aria-label="Map of Santander markets with signal counts"><g fill="#dcdcd6">'+WORLD.dots.map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="1.6"/>').join('')+'</g>'+
  pins.sort((a,b)=>a.n-b.n).map(p=>{const [x,y]=WORLD.pts[p.label],rad=p.n?6+Math.min(p.n,9)*.8:3.5,on=sel===p.label;
   return '<a href="'+esc(exposureEntityRoute('Countries',p.label))+'" data-map-market="'+esc(p.label)+'" class="map-pin"><title>'+esc(p.label)+' · '+p.n+' signal'+(p.n===1?'':'s')+' · '+p.r+'</title>'+
    (p.n?'<circle cx="'+x+'" cy="'+y+'" r="'+(rad*1.9)+'" fill="'+col[p.r]+'" opacity=".15"/><circle cx="'+x+'" cy="'+y+'" r="'+rad+'" fill="'+col[p.r]+'" stroke="'+(on?'#18191b':'#fff')+'" stroke-width="'+(on?2:1.2)+'"/><text x="'+x+'" y="'+(y+3)+'" text-anchor="middle" font-size="8.5" font-weight="700" fill="#fff" font-family="Inter,sans-serif">'+p.n+'</text>'
     :'<circle cx="'+x+'" cy="'+y+'" r="'+rad+'" fill="#fff" stroke="'+col[p.r]+'" stroke-width="1.4"/>')+'</a>';}).join('')+
  '</svg><figcaption class="meta">Pins show signals per Santander market this edition (Red: any Critical · Amber: any High · Green: otherwise). Select a pin to open that market and keep it as the country filter.</figcaption></figure>';
}

/* keep the frozen bar measured after every render */
const renderPage=render;
render=function(){renderPage();const ft=document.getElementById('footer');if(ft)ft.textContent=DB.settings.footer||'';paintGear();requestAnimationFrame(sfbLayout);};

/* ===== Calendar: Day and Week views (Month and Schedule exist) ===== */
let calAnchor=crisisEdition.date;
const addDays=(iso,n)=>new Date(Date.parse(iso+'T12:00:00Z')+n*864e5).toISOString().slice(0,10);
const longDate=iso=>new Intl.DateTimeFormat('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(iso+'T12:00:00Z'));
const weekStart=iso=>addDays(iso,-((new Date(iso+'T12:00:00Z').getUTCDay()+6)%7));
const onDay=(x,d)=>calendarDate(x)&&x.date<=d&&(x.endDate||x.date)>=d;
const byTime=(a,b)=>(a.time||'99').localeCompare(b.time||'99');
function calHeader(title,unit){
 return '<div class="row cal-head"><button data-cal-step="-1" aria-label="Previous '+unit+'">←</button><h3>'+title+'</h3><span class="cal-head-r"><button data-cal-today>'+(calAnchor===crisisEdition.date?'Edition day':'Back to edition day')+'</button><button data-cal-step="1" aria-label="Next '+unit+'">→</button></span></div>';
}
function calCard(x,d,big){
 const cont=x.date<d,[title,brief]=scheduleCopy(x),sig=x.related&&signals.find(s=>s.id===x.related);
 return '<article class="cal-card'+(cont?' cont':'')+(big?' big':'')+'" style="--c:'+calColor(calendarTopic(x))+'">'+
  '<div class="cal-card-top"><span class="cal-when">'+(x.time?esc(x.time)+' <small>Madrid</small>':cont?'Continues':'All day')+'</span><span class="cal-group"><i class="cal-dot"></i>'+esc(calendarTopic(x))+'</span></div>'+
  '<button class="cal-title" data-open="'+esc(x.id)+'">'+(cont?'↳ ':'')+esc(title)+'</button>'+
  (big&&brief?'<p>'+esc(brief)+'</p>':'')+'<div class="meta">'+esc(x.place||'')+(x.endDate&&x.endDate!==x.date?' · until '+esc(displayDate(x.endDate)):'')+'</div>'+
  (big&&sig?'<p class="cal-sig">'+status(sig.level)+' <button data-open="'+esc(sig.id)+'">Linked signal: '+esc(sig.title)+'</button></p>':'')+'</article>';
}
function crisisWeek(events){
 const s=weekStart(calAnchor),days=Array.from({length:7},(_,i)=>addDays(s,i));
 const title='Week of '+displayDate(days[0]).replace(/ \d{4}$/,'')+' – '+displayDate(days[6]);
 return calHeader(title,'week')+'<div class="cal-week">'+days.map(d=>{const evs=events.filter(x=>onDay(x,d)).sort(byTime),today=d===crisisEdition.date;
  return '<section class="cal-col'+(today?' cal-today':'')+'"><button class="cal-col-head" data-cal-day="'+d+'" title="Open this day"><b>'+new Intl.DateTimeFormat('en-GB',{weekday:'short',timeZone:'UTC'}).format(new Date(d+'T12:00:00Z'))+'</b> '+Number(d.slice(8))+(today?' <span class="today-tag">Today</span>':'')+'</button>'+
   (evs.length?evs.map(x=>calCard(x,d,false)).join(''):'<p class="meta cal-empty">No events</p>')+'</section>';}).join('')+'</div>';
}
function crisisDay(events){
 const d=calAnchor,evs=events.filter(x=>onDay(x,d)).sort(byTime);
 const next=events.filter(x=>calendarDate(x)&&x.date>d).sort((a,b)=>a.date.localeCompare(b.date))[0];
 const prev=events.filter(x=>calendarDate(x)&&(x.endDate||x.date)<d).sort((a,b)=>(b.endDate||b.date).localeCompare(a.endDate||a.date))[0];
 return calHeader(esc(longDate(d))+(d===crisisEdition.date?' <span class="today-tag">Today</span>':''),'day')+
  '<div class="cal-day">'+(evs.length?evs.map(x=>calCard(x,d,true)).join(''):'<p class="cal-empty-day">Nothing scheduled on this day.</p>')+'</div>'+
  '<div class="cal-jumps">'+(prev?'<button data-cal-day="'+esc(prev.endDate||prev.date)+'">← Previous event · '+esc(displayDate(prev.date))+' · '+esc(scheduleCopy(prev)[0])+'</button>':'')+
  (next?'<button data-cal-day="'+esc(next.date)+'">Next event · '+esc(displayDate(next.date))+' · '+esc(scheduleCopy(next)[0])+' →</button>':'')+'</div>';
}
document.addEventListener('click',e=>{
 const st=e.target.closest('[data-cal-step]');
 if(st){calAnchor=addDays(calAnchor,Number(st.dataset.calStep)*(crisisCalendarMode==='week'?7:1));render();return;}
 if(e.target.closest('[data-cal-today]')){calAnchor=crisisEdition.date;crisisCalendarMonth=new Date(crisisEdition.date.slice(0,7)+'-01');render();return;}
 const dd=e.target.closest('[data-cal-day]');if(dd){calAnchor=dd.dataset.calDay;crisisCalendarMode='day';render();return;}
},true);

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
