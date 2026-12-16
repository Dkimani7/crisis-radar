/* ===================== Calendar: every dated item in one calendar, opened from the calendar icon in the header (16 Dec 2026) =====================
   The Crisis, S&R News and Regulatory Radar calendars already share one component (Month · Week · Day · Schedule); this page
   feeds that component with the dates of all three. Each date carries its section's colour (the All Signals colours). A date
   that two sections list, such as a consultation close shown by S&R News and by the Radar, is shown once with both colours.
   An item archived, hidden or deleted in All Signals leaves this page exactly as it leaves its section's calendar.
   The Crisis Management copy opens its own Crisis calendar from the same icon. No file or network code. */
const GC_SEC={crisis:{label:'Crisis Management',short:'Crisis'},news:{label:'S&R News',short:'S&R News'},radar:{label:'Regulatory Radar',short:'Radar'}};
const GC_AREA={crisis:'#crisis/calendar',news:'#news/calendar',radar:'#radar/calendar'};
const gcState={sec:''};
const gcSecs=()=>RM_SCOPE==='crisis'?['crisis']:['crisis','news','radar'];
// a page of its own, reached from the header icon rather than a text tab: known to the router, left out of the main navigation
if(RM_SCOPE!=='crisis')Object.defineProperty(labels,'calendar',{value:'Calendar',enumerable:false,configurable:true,writable:true});
// colour hook used by the calendar component (month cells, week boxes, day panel, schedule rows); empty outside this page
function calSecClass(e){const s=e&&e.gcSecs;return s&&s.length?' gc-dot gc-'+s[0]+(s[1]?' gc2-'+s[1]:'')+(s[2]?' gc3-'+s[2]:''):'';}
const gcKey=id=>{const k=ctlKeyOf(id);return typeof ctlCanon==='function'?ctlCanon(k):k;};
function gcEvents(){
 let R;try{R=ctlRules();}catch(x){R=new Map();}
 const secs=gcSecs(),lists=[];
 const shown=(e,sec)=>{try{return !ctlHidden(R.get(e.gcKey),GC_AREA[sec]);}catch(x){return true;}};
 if(secs.includes('crisis'))lists.push(['crisis',crisisScheduleEvents().map(e=>({...e,gcKey:gcKey(e.id)}))]);
 if(secs.includes('news')&&typeof srCalendarAllEvents==='function')lists.push(['news',srCalendarAllEvents().map(e=>({...e,gcKey:gcKey(e.id)}))]);   // registers the srcal- ids
 if(secs.includes('radar')&&typeof radarCalList==='function'){let n=0;
  lists.push(['radar',radarCalList(radar||[],radarEvents||[]).map(o=>{const id='gcal-r'+(++n);SR_CAL.set(id,o);return {id,recordKind:'event',recordStatus:'active',...o,gcKey:gcKey(id)};})]);}
 const out=[];
 const same=(p,e)=>calSame(p,e)||(!p.date&&!e.date&&String(p.dateLabel||'')===String(e.dateLabel||'')&&String(p.title).trim().toLowerCase()===String(e.title).trim().toLowerCase());   // an undated entry ("Q2 2027") listed twice
 lists.forEach(([sec,l])=>l.filter(e=>shown(e,sec)).forEach(e=>{const dup=out.find(p=>same(p,e));
  if(!dup){out.push({...e,gcSecs:[sec]});return;}
  if(!dup.gcSecs.includes(sec))dup.gcSecs.push(sec);
  if(dup.gcSecs[0]!=='crisis'){if(String(e.text||'').length>String(dup.text||'').length)dup.text=e.text;
   dup.sources=[...(dup.sources||[]),...(e.sources||[])].filter((d,i,a)=>a.findIndex(z=>(z||[])[1]===(d||[])[1])===i);}}));
 const yr=String(crisisEdition.date||'').slice(0,4);   // dates of the edition's year read "16 Dec", as in the Crisis calendar
 out.forEach(e=>{e.place=[e.gcSecs.map(s=>GC_SEC[s].short).join(' · '),e.place].filter(Boolean).join(' · ');
  if(calendarDate(e)&&e.dateLabel===displayDate(e.date)&&e.date.startsWith(yr))e.dateLabel=e.dateLabel.replace(new RegExp(' '+yr+'$'),'');
  if(/^(gcal|srcal)-/.test(e.id))SR_CAL.set(e.id,{title:e.title,text:e.text,date:e.date,dateLabel:e.dateLabel,place:e.place,source:e.source,sources:e.sources||[],gcKey:e.gcKey});});
 return out.sort((a,b)=>{const ap=calendarPast(a),bp=calendarPast(b);if(ap!==bp)return Number(ap)-Number(bp);
  return ap?calendarDate(b).localeCompare(calendarDate(a)):(calendarDate(a)||'9999').localeCompare(calendarDate(b)||'9999');});
}
function gcPage(){
 const all=gcEvents(),secs=gcSecs(),sec=secs.includes(gcState.sec)?gcState.sec:'',list=sec?all.filter(e=>e.gcSecs.includes(sec)):all;
 const count=s=>all.filter(e=>e.gcSecs.includes(s)).length;
 const chips=secs.length>1?'<span class="lib-mode gc-chips" role="group" aria-label="Sections">'+[['','All sections',all.length],...secs.map(s=>[s,GC_SEC[s].short,count(s)])].map(([k,l,c])=>
  '<button type="button" class="pill gc-chip'+(k?' gc-'+k:'')+(sec===k?' active':'')+'" aria-pressed="'+(sec===k)+'" data-gc-sec="'+k+'">'+(k?'<i aria-hidden="true"></i>':'')+esc(l)+'<small>'+c+'</small></button>').join('')+'</span>':'';
 const keep=crisisScheduleEvents;crisisScheduleEvents=()=>list;let cal='';
 try{cal=crisisCalendar();}finally{crisisScheduleEvents=keep;}
 cal=cal.replace(/<button class="calendar-ics"[\s\S]*?<\/button>/,'').replace(/<h2>[^<]*calendar<\/h2>/,()=>'<h2>'+esc(sec?GC_SEC[sec].label:'All sections')+'</h2>')
  .replace(/<div class="crisis-calendar-tools">[\s\S]*?<div class="toolbar">/,m=>m+chips);
 return '<div class="gc-page"><div class="edition"><span>Calendar</span><span>'+esc(crisisEdition.label)+' · '+esc(editionState())+'</span></div>'+
  '<div class="titlebar"><div><h1>Calendar</h1><p>Every dated item in this file in one calendar, from '+secs.map(s=>GC_SEC[s].label).join(', ').replace(/, ([^,]+)$/,' and $1')+'. Each date carries its section’s colour; items set aside in All Signals are not shown.</p></div></div>'+
  '<div class="section">'+cal+'</div></div>';
}
const workspaceGC=workspace;
workspace=function(key){return key==='calendar'?gcPage():workspaceGC(key);};
document.addEventListener('click',e=>{const b=e.target.closest('[data-gc-sec]');if(!b)return;e.preventDefault();
 gcState.sec=b.dataset.gcSec||'';render();document.querySelector('[data-gc-sec="'+gcState.sec+'"]')?.focus({preventScroll:true});});
// the header icon: the Calendar page, or in the Crisis Management copy its Crisis calendar; dark while that page is open
(function(){const a=document.getElementById('open-calendar');if(a&&RM_SCOPE==='crisis')a.setAttribute('href','#crisis/calendar');})();
const gcRenderBase=render;
render=function(){gcRenderBase.apply(this,arguments);const a=document.getElementById('open-calendar');if(!a)return;
 if(activeRoute.split('?')[0]===a.getAttribute('href'))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');};
