/* ===================== All Signals: one place that controls every item in this file (16 Dec 2026) =====================
   Top-level All Signals (next to Regulatory Radar) lists every item: Crisis signals, earlier signals, bank incidents, calendar
   events, the research log, S&R News and Regulatory Radar items. Flow shows where each one goes (Front Page, Crisis Management,
   S&R News, Regulatory Radar); Preview shows what each section holds, page by page. Every change is made here: edit the headline,
   summary, severity or topics; take an item off one page or a whole section; put it on the Front Page; send it to another section
   (or move it); archive or delete it (with a reason); bring it back. The All Signals page inside Crisis Management, S&R News and
   Regulatory Radar has the same controls for that section's own items only, and cannot reach another section.
   Every page reads the same rules: archive, delete and edits apply to the data before any page is built; "off this page" or
   "off this section" applies while that page is built, so lists and counts agree.
   Saving: in the Workshop (?workspace) rules go into the file (sheet "Signal controls"; Crisis topics also into "Topics"), so the
   copies made from it follow them. A reader copy keeps them in this browser (localStorage). No file or network access here.
   This replaces the Organiser (its saved choices are read and carried over). */
const CTL_SHEET='Signal controls',CTL_H=['Key','Title','Signal','Section','Action','Comment','Hidden from','Hidden from sections','Kept only in','Front page','Edits','Sent to','Topics','Date'];
const CTL_LS='risk-monitor.signals',CTL_TLS='risk-monitor.signals.topics',CTL_OLD_SHEET='Organiser',CTL_OLD_LS='risk-monitor.organiser';
const CTL_ACT={archive:'Archived',hide:'Hidden',bin:'Deleted'};
const AS_SEC={front:{label:'Front Page',short:'Front Page'},crisis:{label:'Crisis Management',short:'Crisis'},news:{label:'S&R News',short:'S&R News'},radar:{label:'Regulatory Radar',short:'Radar'}};
const asSecs=()=>RM_SCOPE==='crisis'?['front','crisis']:['front','crisis','news','radar'];
const CTL_KIND={signal:'Crisis signal',earlier:'Earlier Crisis signal',incident:'Bank incident',event:'Calendar event',log:'Research log',news:'S&R · Supervision',resolution:'S&R · Resolution',radar:'Radar milestone',recovery:'S&R · Recovery',radarevent:'Radar event',brief:'Briefing item',case:'Wargames case',item:'Item'};
const CTL_SEVS=['Critical','High','Watch','Low'];
const CTL_INC=['In focus','Santander','Peers','Third party','Other','ALL'];
let ctlWriteBook=null,ctlWriteTopic=null,ctlWriteCriteria=null,ctlCritMem=null,ctlCritCache=null,ctlRaw=null,ctlMem=null,ctlTopicMem=null,ctlCache=null,ctlTopicCache=null,ctlIx=null,ctlTermCache=null,ctlScanning=false,ctlBooted=false;
let ctlScanCache={};const ctlRouteText={},ctlNavText={},ctlNavRank={},asTitles=new Map();let asTitleIx=null;
const ctlList=v=>Array.isArray(v)?v.map(x=>String(x).trim()).filter(Boolean):String(v??'').split('|').map(x=>x.trim()).filter(Boolean);
const ctlNormT=t=>String(t||'').toLowerCase().replace(/[^a-z0-9à-ÿ$€£]+/g,' ').trim().slice(0,90);
const ctlToday=()=>new Date().toISOString().slice(0,10);
const ctlJSON=v=>{try{return v?JSON.parse(v):null;}catch(e){return null;}};
const ctlFileMode=()=>!!ctlWriteBook||(typeof RM_EDITOR_LIVE!=='undefined'&&!!RM_EDITOR_LIVE);   // the Workshop: rules come from the file only

/* ---------- rules ---------- */
/* topic status: active, retired, rejected, or proposed (an AI draft that feeds nothing until the desk approves it). Anything unexpected counts as proposed. */
const ctlTopicSt=v=>{v=String(v||'').trim().toLowerCase();return !v||v==='active'?'active':v==='retired'||v==='rejected'?v:'proposed';};
const ctlTopicLive=t=>!!t&&ctlTopicSt(t.status)==='active';
function ctlRule(r){r=r||{};let ed=r.ed&&typeof r.ed==='object'&&!Array.isArray(r.ed)?Object.fromEntries(Object.entries(r.ed).filter(([,v])=>v!==undefined&&v!==null&&v!==''&&!(Array.isArray(v)&&!v.length))):null;
 if(ed&&!Object.keys(ed).length)ed=null;const a=String(r.a||'').trim().toLowerCase();
 return {t:String(r.t||''),sig:String(r.sig||''),sec:String(r.sec||''),a:CTL_ACT[a]?a:'',c:String(r.c||''),off:ctlList(r.off),offSec:ctlList(r.offSec),only:ctlList(r.only),
  front:['on','off'].includes(r.front)?r.front:'',ed,to:(Array.isArray(r.to)?r.to:[]).filter(x=>x&&AS_SEC[x.sec]).map(x=>({sec:x.sec,...(x.stream?{stream:x.stream}:{}),...(x.topic?{topic:x.topic}:{})})),
  tp:ctlList(r.tp),d:String(r.d||''),desk:!!r.desk};}
const ctlIdle=r=>!r.a&&!r.off.length&&!r.offSec.length&&!r.only.length&&!r.front&&!r.ed&&!r.to.length&&!r.tp.length;
function ctlBook(){const m=new Map(),tp=[];if(typeof RM_BOOK==='undefined'||!RM_BOOK||typeof rmRecords!=='function')return {m,tp};
 rmRecords(RM_BOOK,CTL_OLD_SHEET).forEach(r=>{const k=String(r.Key||'').trim();if(!k)return;const only=String(r['Kept only in']||'').trim();   // the Organiser's choices carry over
  m.set(k,ctlRule({t:r.Title,sig:r.Signal,a:r.Action,c:r.Comment,off:r['Hidden from'],only:only?[only]:[],d:rmAsDate(r.Date)||r.Date,desk:true}));});
 rmRecords(RM_BOOK,CTL_SHEET).forEach(r=>{const k=String(r.Key||'').trim();if(!k)return;
  if(k.startsWith('criteria:'))return;   // severity criteria: read by ctlCriteria
  if(k.startsWith('topic:')){const e=ctlJSON(r.Edits)||{};tp.push({sec:String(r.Section||'').trim(),name:String(r.Title||'').trim(),parent:String(r.Signal||'').trim(),terms:ctlList(r.Comment),status:ctlTopicSt(r.Action),description:String(e.description||''),why:String(e.why||''),by:String(e.by||''),d:rmAsDate(r.Date)||String(r.Date||''),desk:true});return;}
  m.set(k,ctlRule({t:r.Title,sig:r.Signal,sec:r.Section,a:r.Action,c:r.Comment,off:r['Hidden from'],offSec:r['Hidden from sections'],only:r['Kept only in'],front:String(r['Front page']||'').trim().toLowerCase(),
   ed:ctlJSON(r.Edits),to:ctlJSON(r['Sent to'])||[],tp:r.Topics,d:rmAsDate(r.Date)||r.Date,desk:true}));});
 return {m,tp};}
function ctlLocal(){if(ctlMem)return ctlMem;try{const s=localStorage.getItem(CTL_LS);if(s)return JSON.parse(s)||{};
  const o=JSON.parse(localStorage.getItem(CTL_OLD_LS)||'{}')||{},m={};Object.entries(o).forEach(([k,v])=>{m[k]=!v||v.clear?{clear:true}:{...v,only:v.only?[v.only]:[]};});return m;}catch(e){return {};}}
function ctlLocalTopics(){if(ctlTopicMem)return ctlTopicMem;try{const t=JSON.parse(localStorage.getItem(CTL_TLS)||'[]');return Array.isArray(t)?t:[];}catch(e){return [];}}
function ctlRules(){if(ctlCache)return ctlCache;const {m}=ctlBook();
 if(!ctlFileMode())Object.entries(ctlLocal()).forEach(([k,v])=>{if(!v||v.clear)m.delete(k);else m.set(k,ctlRule({...v,desk:false}));});
 [...m].forEach(([k,r])=>{if(ctlIdle(r))m.delete(k);});
 const own=new Set(m.keys());ctlAliasBase().forEach((c,a)=>{if(!own.has(a)&&m.has(c))m.set(a,m.get(c));});   // a copy follows its item
 m._own=own;return ctlCache=m;}
function ctlTopicList(){if(ctlTopicCache)return ctlTopicCache;const out=ctlBook().tp.slice();
 if(!ctlFileMode())ctlLocalTopics().forEach(t=>{if(!t||!t.name||!AS_SEC[t.sec])return;const i=out.findIndex(x=>x.sec===t.sec&&x.name.toLowerCase()===String(t.name).toLowerCase());const v={sec:t.sec,name:String(t.name),parent:String(t.parent||''),terms:ctlList(t.terms),description:String(t.description||''),why:String(t.why||''),by:String(t.by||''),status:ctlTopicSt(t.status),d:t.d||'',desk:false};if(i>=0)out[i]=v;else out.push(v);});
 return ctlTopicCache=out.filter(t=>t.name&&AS_SEC[t.sec]&&t.sec!=='front');}
function ctlInvalidate(){ctlCritCache=null;asRowMemo={};ctlAl=null;ctlUrlIx=null;ctlCache=null;ctlTopicCache=null;ctlTermCache=null;ctlIx=null;ctlScanCache={};asTitleIx=null;}
async function ctlSave(key,rule){
 let r=rule?ctlRule(rule):null;if(r){r.d=ctlToday();if(ctlIdle(r))r=null;}ctlInvalidate();
 if(ctlWriteBook){await ctlWriteBook(key,r);ctlInvalidate();return 'Saved into the file. Copies made from it follow this change.';}
 const loc={...ctlLocal()},inBook=ctlBook().m.has(key);
 if(r){const {desk,...keep}=r;loc[key]=keep;}else if(inBook)loc[key]={clear:true};else delete loc[key];
 try{localStorage.setItem(CTL_LS,JSON.stringify(loc));localStorage.removeItem(CTL_OLD_LS);ctlMem=null;return 'Saved in this browser.';}
 catch(e){ctlMem=loc;return 'This browser does not allow saving: the change lasts until the page is closed.';}}
async function ctlSaveTopic(t,action){ctlInvalidate();
 if(ctlWriteTopic){await ctlWriteTopic(t,action);ctlInvalidate();return 'Saved into the file.';}
 const list=ctlLocalTopics().filter(x=>!(x.sec===t.sec&&String(x.name).toLowerCase()===t.name.toLowerCase()));
 list.push({sec:t.sec,name:t.name,parent:t.parent||'',terms:t.terms||[],description:t.description||'',status:action==='retire'?'retired':action==='reject'?'rejected':'active',d:ctlToday()});
 try{localStorage.setItem(CTL_TLS,JSON.stringify(list));ctlTopicMem=null;return 'Saved in this browser.';}catch(e){ctlTopicMem=list;return 'This browser does not allow saving: the topic lasts until the page is closed.';}}

/* ---------- items: one key per item, whichever page shows it ---------- */
/* S&R Recovery items and Radar events have no ID in the workbook: they are keyed by headline, so a saved choice stays with its
   item when rows are added or reordered. A Radar calendar line made from a Radar item is that item. */
const ctlSlug=t=>ctlNormT(t).slice(0,60);const ctlRevT=new Map();
function ctlRecRows(){try{return typeof RM_BOOK!=='undefined'&&RM_BOOK&&typeof rmRecords==='function'?rmRecords(RM_BOOK,'Recovery items'):[];}catch(e){return [];}}
const ctlRecX=r=>({title:String(r.Title||'').trim(),text:String(r.Detail||''),date:rmAsDate(r.Date)||String(r.Date||''),source:String(r.Source||r.Authority||''),url:String(r.URL||''),topic:String(r.Topic||'')});
function ctlCalKey(id){const o=typeof SR_CAL!=='undefined'&&SR_CAL.get?SR_CAL.get(id):null;if(!o)return id;if(o.gcKey)return o.gcKey;const t=String(o.title||''),m=t.match(/^(?:Consultation closes|Applies|Planned consultation): (.+)$/);
 if(m){const x=(((ctlRaw||DB).radar)||[]).find(r=>r.title===m[1]);if(x)return String(x.id);}
 const sl=ctlSlug(t);if(ctlRevT.has(sl))return ctlRevT.get(sl);return (((ctlRaw||DB).radarEvents)||[]).some(e=>ctlSlug(e.title)===sl)?'rev:'+sl:id;}
function ctlKeyOf(id){id=String(id??'');if(id.startsWith('as-'))return id.slice(3);if(id.startsWith('supervisory-'))return id.slice(12);
 if(/^rec-\d+$/.test(id)){const r=ctlRecRows()[+id.slice(4)];return r&&String(r.Title||'').trim()?'rec:'+ctlSlug(r.Title):id;}
 if(/^(rcal|srcal|gcal)-r?\d+$/.test(id))return ctlCalKey(id);
 if(id.startsWith('resolution-')&&!(((ctlRaw||DB).resolutionNews)||[]).some(x=>x.id===id))return id.slice(11);return id;}
const ctlWgId=o=>o.open||(/^a:\d+$/.test(o.key)?'A'+o.key.slice(2):/^[sv]:/.test(o.key)?o.key.slice(2):o.key);
function ctlItemsAll(R){const out=[],seen=new Set(),add=(key,kind,sec,x)=>{key=String(key);if(!key||seen.has(key))return;seen.add(key);out.push({key,kind,sec,x});};
 (R.signals||[]).forEach(s=>add(s.id,'signal','crisis',s));(R.previousSignals||[]).forEach(s=>add(s.id,'earlier','crisis',s));
 ((R.crisisEdition||{}).victims||[]).forEach(v=>add(v.id,'incident','crisis',v));((R.crisisEdition||{}).events||[]).forEach(e=>add(e.id,'event','crisis',e));
 ((R.crisisEdition||{}).retired||[]).forEach(x=>{if(x&&x.id)add(x.id,/^E/.test(x.id)||x.recordKind==='event'?'event':'incident','crisis',x);});   // past events stay on the calendar
 (((R.library||{}).log)||[]).forEach(l=>add('A'+l.id,'log','crisis',l));
 if(RM_SCOPE!=='crisis'){(R.news||[]).forEach(n=>add(n.id,'news','news',n));(R.resolutionNews||[]).forEach(n=>add(n.id,'resolution','news',n));(R.radar||[]).forEach(x=>add(x.id,'radar','radar',x));
  ctlRecRows().forEach(r=>{const x=ctlRecX(r);if(x.title)add('rec:'+ctlSlug(x.title),'recovery','news',x);});
  (R.radarEvents||[]).forEach(e=>{if(e&&e.title)add('rev:'+ctlSlug(e.title),'radarevent','radar',e);});}
 return out;}
/* one story, one item: a research-log row that copies another item (the S&R News item made from it, the same headline, or the one
   item with the same source link, as Crisis All Signals already does) is not listed on its own. It follows that item: set it aside,
   take it off a page or edit it there, and the copy does the same wherever the research log shows it. A copy that has its own
   saved choice (from the Organiser) stays listed so that choice can be undone. */
const ctlAlW=new WeakMap();let ctlAl=null;
function ctlAliasBase(R){R=R||ctlRaw||DB;if(ctlAlW.has(R))return ctlAlW.get(R);const m=new Map(),full=ctlItemsAll(R),url=new Map(),tit=new Map(),nLog=new Map(),keys=new Set(full.map(it=>it.key));
 full.forEach(it=>{if(it.kind==='log'&&it.x.url)nLog.set(it.x.url,(nLog.get(it.x.url)||0)+1);});
 full.forEach(it=>{if(it.kind==='log')return;const f=ctlFields(it,it.x),u=(f.sources[0]||[])[1],t=ctlNormT(f.title);if(u&&!url.has(u))url.set(u,it.key);if(t&&!tit.has(t))tit.set(t,it.key);});
 full.forEach(it=>{if(it.kind!=='log')return;const n=it.key.slice(1),x=it.x,t=ctlNormT(x.headline);
  const to=keys.has('pack-'+n)?'pack-'+n:t&&tit.has(t)?tit.get(t):x.url&&nLog.get(x.url)===1&&url.has(x.url)?url.get(x.url):'';if(to)m.set(it.key,to);});
 ctlAlW.set(R,m);return m;}
function ctlAliases(){if(ctlAl)return ctlAl;const own=ctlRules()._own||new Set();return ctlAl=new Map([...ctlAliasBase()].filter(([a])=>!own.has(a)));}
const ctlCanon=k=>(k&&ctlAliases().get(k))||k;
function ctlItemsFrom(R){const al=ctlAliases();return ctlItemsAll(R).filter(it=>!al.has(it.key));}
function ctlIndex(){if(ctlIx)return ctlIx;return ctlIx=new Map(ctlItemsFrom(ctlRaw||DB).map(it=>[it.key,it]));}
const ctlKnown=id=>{const k=ctlKeyOf(id);return ctlIndex().has(k)||ctlAliases().has(k);};
const ctlTopicParent=n=>{const t=[...ctlTopicList(),...((ctlRaw||DB).topics||[]).map(x=>({...x,sec:'crisis'}))].find(x=>x.sec==='crisis'&&String(x.name).toLowerCase()===String(n).toLowerCase());return t?t.parent:'';};
const ctlAreaOK=a=>executiveRiskTypes.includes(a)||a==='Countries'||a==='Peers';
function ctlEdited(it,r){const x=it.x;if(!r||(!r.ed&&!r.tp.length))return x;const e=r.ed||{},o={...x};
 if(it.kind==='signal'||it.kind==='earlier'){if(e.title){o.title=e.title;o.shortTitle=e.title;}if(e.text)o.text=e.text;if(CTL_SEVS.includes(e.level))o.level=e.level;
  if(Array.isArray(e.areas)&&e.areas.filter(ctlAreaOK).length)o.areas=e.areas.filter(ctlAreaOK);
  if(r.tp.length){o.deskTopics=[...new Set([...(o.deskTopics||[]),...r.tp])];o.areas=[...new Set([...(o.areas||[]),...r.tp.map(ctlTopicParent).filter(ctlAreaOK)])];}}
 else if(it.kind==='log'){if(e.title)o.headline=e.title;if(e.text)o.crisis=e.text;if(e.level)o.severity=e.level==='Watch'?'Medium':e.level==='Critical'?'High':e.level;}
 else if(it.kind==='radarevent'){if(e.title)o.title=e.title;if(e.text)o.detail=e.text;}
 else{if(e.title)o.title=e.title;if(e.text)o.text=e.text;if((it.kind==='news'||it.kind==='resolution')&&e.stream)o.stream=e.stream;}
 if(e.title||e.text||e.level)o.ctlEdited=true;return o;}
function ctlFields(it,x){let title='',text='',sev='',date='',dateText='',src='',place='',sources=[];
 switch(it.kind){
  case 'signal':case 'earlier':title=x.shortTitle||x.title;text=x.text;sev=x.level||'';date=String(x.published||'').slice(0,10);src=x.source;place=(x.geos||[])[0]||x.place||'';sources=x.sources||[];break;
  case 'incident':title=[x.title,x.type].filter(Boolean).join(' · ');text=x.text;date=String(x.date||'').slice(0,10);src=x.source;place=x.place;sources=x.sources||[];break;
  case 'event':title=x.title;text=x.text;date=/^\d{4}-\d{2}-\d{2}/.test(x.date||'')?x.date.slice(0,10):'';dateText=x.dateLabel||x.date||'';src=x.source;place=x.place;sources=x.sources||[];break;
  case 'recovery':title=x.title;text=x.text;date=/^\d{4}-\d{2}-\d{2}/.test(x.date||'')?x.date.slice(0,10):'';dateText=x.date;src=x.source;place=x.topic;sources=x.url?[[x.source||'Source',x.url]]:[];break;
  case 'radarevent':title=x.title;text=x.detail||x.kind||'';date=/^\d{4}-\d{2}-\d{2}$/.test(x.order||'')?x.order:'';dateText=x.when||'';src=(x.document||[])[0]||'';place=x.kind||'';sources=x.document&&x.document[1]?[x.document]:[];break;
  case 'log':title=x.headline;text=x.crisis;sev=x.severity==='Medium'?'Watch':x.severity||'';date=String(x.date||'').slice(0,10);src=x.source;place=x.region;sources=x.url?[[x.source||'Source',x.url]]:[];break;
  case 'news':case 'resolution':title=x.title;text=x.text;date=secIso(x.date);dateText=x.date;src=x.authority;place=x.place;sources=x.sources||[];break;
  case 'radar':title=x.title;text=x.text;date=[x.close,x.final,x.apply,x.start].map(secIso).find(Boolean)||secIso(x.planned)||'';dateText=x.planned||'';src=x.authority;place=x.place;sources=x.documents||[];break;}
 return {title:String(title||it.key),text:String(text||''),sev,date:/^\d{4}-\d{2}-\d{2}$/.test(date||'')?date:'',dateText:String(dateText||''),src:String(src||''),place:String(place||''),sources:(sources||[]).filter(s=>Array.isArray(s)&&s[1])};}

/* topics: the established ones, the monitored topics (Crisis), and desk topics for S&R News and Regulatory Radar */
const AS_TOPIC_BASE={news:['Banking Supervision','Resolution'],radar:['Supervisory','Resolution']};
const asParents=sec=>sec==='crisis'?[...executiveRiskTypes,santanderTopic,'Countries','Peers']:AS_TOPIC_BASE[sec]||[];
function ctlTermTopics(sec){ctlTermCache=ctlTermCache||{};if(ctlTermCache[sec])return ctlTermCache[sec];
 const list=sec==='crisis'?(DB.topics||[]).filter(ctlTopicLive):ctlTopicList().filter(t=>t.sec===sec&&ctlTopicLive(t));
 return ctlTermCache[sec]=list.map(t=>[t.name,typeof monTermRe==='function'?monTermRe(t):null]);}
function ctlTopicsOf(it,x,r){const t=new Set(),f=[x.title,x.shortTitle,x.headline,x.text,x.crisis,x.entity,x.authority,x.place].filter(Boolean).join(' ');
 if(it.kind==='signal'||it.kind==='earlier'){try{sigRisks({kind:'edition',src:{...x,areas:x.areas||[]}}).forEach(v=>t.add(v));}catch(e){}(x.deskTopics||[]).forEach(v=>t.add(v));}
 else if(it.kind==='log'){const m=ARCH_RISK[x.category];if(m)t.add(m);}
 else if(it.kind==='incident')t.add('Bank incidents');else if(it.kind==='event')t.add('Events calendar');
 else if(it.kind==='news'||it.kind==='resolution')t.add((x.stream||(it.kind==='resolution'?'resolution':'supervisory'))==='resolution'?'Resolution':'Banking Supervision');
 else if(it.kind==='recovery')t.add('Banking Supervision');   // recovery planning is supervised (BRRD recovery plans)
 else if(it.kind==='radarevent')t.add(x.topic==='resolution'?'Resolution':'Supervisory');
 else if(it.kind==='radar')t.add((((ctlRaw||DB).radarClassification||{})[x.id]||{}).topic==='resolution'||(r&&r.ed&&r.ed.rtopic==='resolution')?'Resolution':'Supervisory');
 ((r&&r.tp)||[]).forEach(v=>t.add(v));
 ctlTermTopics(it.sec).forEach(([n,re])=>{if(re&&re.test(f))t.add(n);});
 return [...t];}
function ctlView(it,R){R=R||ctlRules();const r=R.get(it.key)||null,x=ctlEdited(it,r),f=ctlFields(it,x);
 return {...it,x,r,...f,sevG:{Critical:'High',High:'High',Watch:'Watch',Medium:'Watch',Low:'Low'}[f.sev]||'',topics:ctlTopicsOf(it,x,r)};}
function asTitleIndex(){if(asTitleIx)return asTitleIx;const m=new Map(),put=(t,k)=>{t=ctlNormT(t);if(t&&!m.has(t))m.set(t,k);};   // a row without an ID is matched to its item by headline
 [...signals,...(typeof previousSignals!=='undefined'?previousSignals:[])].forEach(s=>[s.title,s.shortTitle,s.displayTitle].forEach(t=>put(t,ctlKeyOf(s.id))));
 ctlIndex().forEach(it=>{const x=it.x;[x.title,x.shortTitle,x.headline,it.kind==='incident'?[x.title,x.type].filter(Boolean).join(' · '):''].forEach(t=>put(t,it.key));});return asTitleIx=m;}
function asInfo(k){const it=ctlIndex().get(k);if(it)return ctlView(it);
 const base={key:k,x:null,r:ctlRules().get(k)||null,text:'',sev:'',sevG:'',date:'',dateText:'',src:'',place:'',sources:[],topics:[]};
 if(k.startsWith('t:'))return {...base,kind:'brief',sec:'crisis',title:asTitles.get(k)||k.slice(2)};
 let o=null;ctlScanning=true;try{o=wgIncidents().find(x=>ctlWgId(x)===k);}catch(e){}finally{ctlScanning=false;}
 if(o)return {...base,kind:'case',sec:'crisis',title:o.title||k,text:o.text||'',date:/^\d{4}-\d{2}-\d{2}/.test(o.date||'')?o.date.slice(0,10):'',src:o.source||''};
 return {...base,kind:'item',sec:'crisis',title:asTitles.get(k)||k};}

/* ---------- the data every page reads: set-aside items out, edits in, Front Page leads, items sent to another section ---------- */
function ctlInject(C,it,x,t){const f=ctlFields(it,x),id='as-'+it.key,docs=f.sources.length?f.sources:[[f.src||'All Signals','#signals']];
 if(t.sec===it.sec)return;
 if(t.sec==='news'){   // a copy in the S&R data itself, which every S&R page and S&R All Signals read
  const n={id,stream:t.stream==='resolution'?'resolution':'supervisory',authority:f.src||'Desk selection',place:f.place,type:'Desk selection',date:f.date?displayDate(f.date):f.dateText,title:f.title,text:f.text,sources:docs,ctlFrom:it.key};
  (n.stream==='resolution'?C.resolutionNews:C.news).push(n);return;}
 if(t.sec==='radar'){
  C.radar.push({id,place:f.place,authority:f.src||'Desk selection',title:f.title,start:'',close:'',final:'',apply:'',planned:'',text:f.text,url:docs[0][1],change:'',scope:'',assessment:'',documents:docs,ws:'Accepted',board:true,live:true,ctlFrom:it.key});
  C.radarClassification[id]={topic:t.topic==='resolution'?'resolution':'supervisory',label:'Desk selection from '+AS_SEC[it.sec].label};return;}
 if(t.sec==='crisis'){const ce=C.crisisEdition||{},d=f.date||ce.date||ctlToday();
  C.signals.push({id,title:f.title,shortTitle:f.title,text:f.text,level:CTL_SEVS.includes(f.sev)?f.sev:'Watch',source:f.src||'Desk selection',date:shortDate(d),type:'Desk selection',areas:[ctlAreaOK(t.topic)?t.topic:executiveRiskTypes[0]],
   geos:[],place:f.place,stage:'',reason:'',sources:docs,tags:[],relevance:'',published:d+'T09:00:00Z',santanderCountries:[],theme:'',entity:[],role:'',peerGroup:[],thirdParties:[],edition_date:ce.date,
   board:true,assessment:'',ws:'Accepted',pdf:false,direct:false,peerView:'',peers:[],deskTopics:[],ctlFrom:it.key});}}
function ctlBuild(raw){
 const R=ctlRules(),T=ctlTopicList().filter(t=>t.sec==='crisis'),tk=n=>String(n||'').toLowerCase(),have=new Set((raw.topics||[]).map(t=>tk(t.name))),dec=new Map(T.map(t=>[tk(t.name),t]));
 const addT=T.filter(t=>t.status==='active'&&!have.has(tk(t.name))),pend=(raw.topics||[]).some(t=>!['active','retired'].includes(ctlTopicSt(t.status)));
 if(!R.size&&!T.length&&!pend)return raw;
 // a topic in the file feeds the pages only when active; a proposed one waits for the desk’s approval (P10), a rejected one is a record only
 const topicOf=t=>{const st=ctlTopicSt(t.status),d=dec.get(tk(t.name));
  if(st==='proposed'||st==='rejected')return d&&d.status==='active'?{...t,status:'active',terms:(d.terms||[]).length?d.terms:t.terms||[],description:d.description||t.description||''}:null;
  if(d&&(d.status==='retired'||d.status==='rejected'))return {...t,status:'retired'};
  return d&&d.status==='active'?{...t,status:'active'}:{...t,status:st};};
 const gone=k=>{const r=R.get(String(k));return !!(r&&r.a);},ed=(key,kind,x)=>ctlEdited({key,kind,x},R.get(key));
 const C={...raw,_ctlRaw:raw},ce=raw.crisisEdition||{};
 C.signals=(raw.signals||[]).filter(s=>!gone(s.id)).map(s=>ed(s.id,'signal',s));C.previousSignals=(raw.previousSignals||[]).filter(s=>!gone(s.id)).map(s=>ed(s.id,'earlier',s));
 C.crisisEdition={...ce,victims:(ce.victims||[]).filter(v=>!gone(v.id)).map(v=>ed(v.id,'incident',v)),events:(ce.events||[]).filter(e=>!gone(e.id)).map(e=>ed(e.id,'event',e)),
  retired:(ce.retired||[]).filter(x=>!gone(x.id)).map(x=>ed(x.id,/^E/.test(x.id)||x.recordKind==='event'?'event':'incident',x))};
 C.library=raw.library?{...raw.library,log:(raw.library.log||[]).filter(l=>!gone('A'+l.id)).map(l=>ed('A'+l.id,'log',l))}:raw.library;
 const nv=[...(raw.news||[]).map(x=>({key:x.id,kind:'news',x})),...(raw.resolutionNews||[]).map(x=>({key:x.id,kind:'resolution',x}))].filter(it=>!gone(it.key)).map(it=>({it,x:ctlEdited(it,R.get(it.key))}));
 const stream=o=>o.x.stream||(o.it.kind==='resolution'?'resolution':'supervisory');   // an edit can move an item between Banking Supervision and Resolution
 C.news=nv.filter(o=>stream(o)!=='resolution').map(o=>o.x);C.resolutionNews=nv.filter(o=>stream(o)==='resolution').map(o=>o.x);
 C.radar=(raw.radar||[]).filter(x=>!gone(x.id)).map(x=>ed(x.id,'radar',x));
 C.radarClassification={...(raw.radarClassification||{})};
 ctlRevT.clear();C.radarEvents=(raw.radarEvents||[]).filter(e=>!gone('rev:'+ctlSlug(e.title))).map(e=>{const k='rev:'+ctlSlug(e.title),r=R.get(k);if(!r||!r.ed)return e;const o=ctlEdited({key:k,kind:'radarevent',x:e},r);if(o.title!==e.title)ctlRevT.set(ctlSlug(o.title),k);return o;});
 (raw.radar||[]).forEach(x=>{const r=R.get(x.id);if(r&&r.ed&&r.ed.rtopic&&C.radarClassification[x.id])C.radarClassification[x.id]={...C.radarClassification[x.id],topic:r.ed.rtopic};});
 const st=raw.settings||{};C.settings={...st,news_from_signals:(st.news_from_signals||[]).filter(id=>!gone(id)),resolution_from_radar:(st.resolution_from_radar||[]).filter(id=>!gone(id))};
 C.frontDates=(raw.frontDates||[]).filter(f=>!f.record||!gone(ctlKeyOf(f.record)));
 C.topics=[...(raw.topics||[]).map(topicOf).filter(Boolean),...addT.map(t=>({name:t.name,parent:t.parent,description:t.description||'',status:'active',terms:t.terms||[],section:'',briefing:'',ctl:true}))];
 let maxF=Math.max(0,...C.signals.map(s=>+s.frontOrder||0));
 C.signals=C.signals.map(s=>{const r=R.get(s.id);if(!r||!r.front)return s;const o={...s};if(r.front==='off')delete o.frontOrder;else if(!o.frontOrder)o.frontOrder=++maxF;return o;});
 const all=new Map(ctlItemsFrom(raw).map(it=>[it.key,it]));
 R.forEach((r,k)=>{if(r.a||!r.to.length)return;const it=all.get(k);if(!it)return;const x=ctlEdited(it,r);r.to.forEach(t=>{try{ctlInject(C,it,x,t);}catch(e){}});});
 return C;}
const ctlApplyBase=applyDB;
applyDB=function(db,source){const raw=db&&db._ctlRaw?db._ctlRaw:db;ctlRaw=raw;ctlInvalidate();let C=raw;try{C=ctlBuild(raw);}catch(e){C=raw;}return ctlApplyBase.call(this,C,source);};
function ctlReapply(){const m=typeof crisisCalendarMonth!=='undefined'?crisisCalendarMonth:null,a=typeof calAnchor!=='undefined'?calAnchor:null;
 applyDB(ctlRaw||DB,DATA_SOURCE);if(m)crisisCalendarMonth=m;if(a)calAnchor=a;}

/* ---------- pages and sections ---------- */
function ctlSecOf(area){area=String(area||'');return area==='#home'?'front':area.startsWith('wg:')||area.startsWith('#crisis')?'crisis':area.startsWith('#news')?'news':area.startsWith('#radar')?'radar':'';}
const ctlKT=()=>(typeof executiveRiskTypes!=='undefined'?executiveRiskTypes:[]).filter(()=>typeof topicRoute==='function');
const AS_MANAGE=/^#(signals|crisis\/signals|news\/signals|radar\/signals)$/;
function ctlAreaId(route){route=String(route||'');const b=route.split('?')[0];
 if(AS_MANAGE.test(b))return '';
 if(b==='#home')return '#home';
 if(b==='#crisis/wargames')return 'wg:'+(wgView.topic||'cyber');
 if(b==='#crisis/incidents'){const g=new URLSearchParams(route.split('?')[1]||'').get('group')||'In focus';return '#crisis/incidents?group='+encodeURIComponent(g);}
 return /^#(crisis|news|radar)(\/|$)/.test(b)?b:'';}
function ctlAreaLabel(id){id=String(id||'');
 if(id==='#home')return 'Front Page';
 if(id.startsWith('wg:')){const k=id.slice(3);return 'Wargames › '+((typeof WG2_SHORT!=='undefined'&&WG2_SHORT[k])||k);}
 if(id.startsWith('#crisis/incidents?group=')){const g=decodeURIComponent(id.split('=')[1]);return 'Incidents › '+(g==='ALL'?'All':g);}
 if(id.startsWith('#crisis/intelligence/')){const t=ctlKT().find(t=>topicRoute(t)===id);return 'Key topics › '+(t||decodeURIComponent(id.split('/').pop()));}
 if(id==='#crisis')return 'Executive view';if(id==='#crisis/calendar')return 'Calendar';
 return ctlNavText[id]||ctlRouteText[id]||id.replace(/^#/,'').split('/').map(s=>s.replace(/-/g,' ')).join(' › ');}   // S&R News and Radar: the page's own navigation, level by level
const ctlSecHome=sec=>({front:'#home',crisis:'#crisis',news:'#news',radar:'#radar'})[sec];
function ctlHidden(r,area){if(!r)return false;if(r.a)return true;const s=ctlSecOf(area);if(!s)return false;
 if(r.offSec.includes(s)||r.off.includes(area))return true;const only=r.only.filter(o=>ctlSecOf(o)===s);return only.length>0&&!only.includes(area);}
function ctlHiddenSet(area){const H=new Set();ctlRules().forEach((r,k)=>{if(ctlHidden(r,area))H.add(k);});return H;}

/* the items on a page: rows, cards and list lines; each knows its item */
const AS_SEL='p.front-lead,tr.kt-sr,article.sig-row,article.incident-brief,article.record,article.brief-card,article.geo-news-row,article.ph-item,article.radar-record,li.wg-line:not(.wg-th),.mon-list>li,a.tile[data-open]';
const asIsItem=el=>{try{return el.matches(AS_SEL)||(el.tagName==='LI'&&!!el.querySelector(':scope>.crisis-event-row,:scope>.gcp-body'));}catch(e){return el.matches(AS_SEL);}};
function asItems(root){root.querySelectorAll('a.front-more[href^="#crisis/incident/"]').forEach(a=>{const p=a.closest('p');if(p)p.classList.add('front-lead');});   // Front Page lead stories: one paragraph each
 const set=new Set(root.querySelectorAll(AS_SEL));
 root.querySelectorAll('.crisis-event-row,.gcp-body').forEach(x=>{const li=x.parentElement;if(li&&li.tagName==='LI')set.add(li);});
 root.querySelectorAll('li [data-open],li[data-open],li [data-kt-goto]').forEach(b=>{const li=b.closest('li');if(li&&!li.closest('nav')&&ctlKnown(b.dataset.open||b.dataset.ktGoto))set.add(li);});
 return [...set].filter(el=>{if(el.closest('.as-page'))return false;for(let a=el.parentElement;a;a=a.parentElement){if(a.tagName==='DIALOG'||set.has(a)||asIsItem(a))return false;}return true;});}
function asIdOf(el){return ctlCanon(asIdOfRaw(el));}
function asIdOfRaw(el){const q=s=>el.matches(s)?el:el.querySelector(s);let x;
 if(el.dataset.asKey)return el.dataset.asKey;
 if((x=el.querySelector('a.front-more[href^="#crisis/incident/"]')))return x.getAttribute('href').split('/').pop();
 if((x=q('[data-sig-open]')))return ctlKeyOf(x.dataset.sigOpen);
 if((x=q('[data-sec-open]')))return ctlKeyOf(x.dataset.secOpen);
 if((x=q('[data-ph]')))return 'p:'+x.dataset.ph;
 if((x=q('[data-wg-pop]'))){const k=x.dataset.wgPop;return /^a:\d+$/.test(k)?'A'+k.slice(2):/^[sv]:/.test(k)?k.slice(2):k;}
 if((x=q('a[href^="#crisis/incident/"]')))return x.getAttribute('href').split('/').pop();
 if((x=q('[data-kt-goto]')))return ctlKeyOf(x.dataset.ktGoto);
 if((x=q('[data-open]')))return ctlKeyOf(x.dataset.open);
 if((x=q('[data-sec-detail]')))return ctlKeyOf(x.dataset.secDetail);
 const h=el.querySelector('h3,h4,b,strong'),txt=h?h.textContent.trim():'',k=ctlNormT(txt);if(!k)return '';
 const id=asTitleIndex().get(k)||'t:'+k.slice(0,60);if(!asTitles.has(id))asTitles.set(id,txt);return id;}
// S&R Recovery items: archived ones leave the page, edits show there
if(typeof recItems==='function'){const recItemsAS=recItems;recItems=function(){const R=ctlRules();return recItemsAS().map(o=>{const k='rec:'+ctlSlug(o.head),r=R.get(k);if(!r)return o;if(r.a)return null;const e=r.ed||{};return {...o,head:e.title||o.head,detail:e.text||o.detail};}).filter(Boolean);};}
// monitored-topic lines carry their item, so the research log and incidents are found there too
if(typeof monItemHTML==='function'){const monItemAS=monItemHTML;monItemHTML=function(o){const h=monItemAS(o),k=o.kind==='Research log'?'A'+o.id:String(o.id||'');return k?h.replace(/^<li>/,'<li data-as-key="'+esc(k)+'">'):h;};}

/* where each item appears: every page of a section is built off-screen, without the page-level choices */
function ctlScan(sec){const c=ctlScanCache[sec];if(c&&Date.now()-c.at<120000)return c.m;
 const m=new Map(),add=(k,a)=>{if(!k||!a)return;if(!m.has(k))m.set(k,new Set());m.get(k).add(a);};
 const save={route:activeRoute,topic:wgView.topic,news:{...state.news},sr:typeof srState!=='undefined'?{...srState}:null,kvf:KT_VIEW_FORCE,cal:typeof crisisCalendarMode!=='undefined'?crisisCalendarMode:null};let kt=null;try{kt=localStorage.getItem(KT_LAST);}catch(e){}
 const at=(r,kv)=>{activeRoute=r;KT_VIEW_FORCE=kv||'';if(save.cal!==null)crisisCalendarMode=/calendar/.test(r)?'schedule':save.cal;   // a calendar is read in its Schedule view: every dated entry, not one month
 const k=page(),tp=document.createElement('template');tp.innerHTML=k==='home'?home():workspace(k);return tp.content;};
 ctlScanning=true;
 try{
  if(sec==='front')asItems(at('#home')).forEach(el=>add(asIdOf(el),'#home'));
  if(sec==='crisis'){const routes=['#crisis',...ctlKT().map(t=>topicRoute(t)),...CTL_INC.map(g=>'#crisis/incidents?group='+encodeURIComponent(g)),'#crisis/calendar'];
   for(const r of routes)for(const kv of r.startsWith('#crisis/intelligence/')?['summary','intel','news']:['']){try{asItems(at(r,kv)).forEach(el=>add(asIdOf(el),ctlAreaId(r)));}catch(e){}}
   try{wgIncidents().forEach(o=>{const id=ctlWgId(o);(o.t2||[]).forEach(x=>add(id,'wg:'+x.split('›')[0]));if((o.t2||[]).length&&typeof wgMoney==='function'&&wgMoney(o))add(id,'wg:fin');});}catch(e){}}
  if(sec==='news'||sec==='radar'){const start='#'+sec,seen=new Set([start]),q=[start];
   while(q.length&&seen.size<80){const r=q.shift();let root;try{root=at(r);}catch(e){continue;}
    asItems(root).forEach(el=>add(asIdOf(el),ctlAreaId(r)));
    const nav=[];let rank=0;root.querySelectorAll('nav a[aria-current]').forEach(a=>{const t=a.textContent.trim();if(!t||nav[nav.length-1]===t)return;nav.push(t);rank=rank*100+[...a.parentElement.querySelectorAll('a')].indexOf(a);});
    if(nav.length){ctlNavText[r]=nav.join(' › ');ctlNavRank[r]=rank*Math.pow(100,3-Math.min(3,nav.length));}   // pages are listed in the order of their navigation
    root.querySelectorAll('a[href^="'+start+'"]').forEach(a=>{const h=a.getAttribute('href').split('?')[0];if(!/^#(news|radar)(\/[a-z0-9\/-]*)?$/.test(h)||AS_MANAGE.test(h)||seen.has(h))return;if(!ctlRouteText[h])ctlRouteText[h]=a.textContent.trim().slice(0,40);seen.add(h);q.push(h);});}}
 }finally{ctlScanning=false;if(save.cal!==null)crisisCalendarMode=save.cal;activeRoute=save.route;wgView.topic=save.topic;Object.assign(state.news,save.news);if(save.sr)Object.assign(srState,save.sr);KT_VIEW_FORCE=save.kvf;try{if(kt!=null)localStorage.setItem(KT_LAST,kt);}catch(e){}}
 ctlScanCache[sec]={at:Date.now(),m};return m;}
// which sections an item feeds, and whether it is shown there
function asFeeds(v){const s=new Set(),R=ctlRaw||DB,st=R.settings||{};if(v.sec)s.add(v.sec);
 if(v.kind==='signal'&&(st.news_from_signals||[]).includes(v.key))s.add('news');if(v.kind==='radar'&&(st.resolution_from_radar||[]).includes(v.key))s.add('news');
 ((v.r&&v.r.to)||[]).forEach(t=>s.add(t.sec));
 if(v.r&&v.r.front==='on')s.add('front');else if(v.kind==='signal'&&(v.x||{}).frontOrder&&!(v.r&&v.r.front==='off'))s.add('front');else if(ctlScan('front').has(v.key))s.add('front');
 asSecs().forEach(x=>{if(x!=='front'&&!s.has(x)&&ctlScan(x).has(v.key))s.add(x);});   // e.g. an S&R item whose research-log copy shows on a Crisis page
 return s;}
/* on or off a section, the same from every view (Flow lane, Manage panel, section pages):
   a section the item belongs to is switched off and on again; a section it is not in is added (Front Page: as a lead story;
   another section: a copy, as with Send) and withdrawn again. Adding is done from the main All Signals only. */
function asAddTo(v,s){const tp=v.topics||[];
 if(s==='news')return {sec:'news',stream:tp.includes('Resolution')?'resolution':'supervisory'};
 if(s==='radar')return {sec:'radar',topic:tp.includes('Resolution')?'resolution':'supervisory'};
 if(s==='crisis')return {sec:'crisis',topic:executiveRiskTypes.find(t=>tp.includes(t))||executiveRiskTypes[0]};return null;}
const asCanAdd=(v,s)=>s==='front'?v.kind==='signal':s!==v.sec&&!!v.x&&asSecs().includes(s);
const asCanAddFrom=(scope,v,s)=>asCanAdd(v,s)&&(!scope||(s==='front'&&asSecOK(scope,s)));
function asNat(v,s){const r=v.r||{to:[],front:''};if(s===v.sec)return true;   // in that section without any addition made here
 if(s==='front'){const raw=(ctlIndex().get(v.key)||{}).x||{};return !!raw.frontOrder||(r.front!=='on'&&ctlScan('front').has(v.key));}
 if(s==='news'&&v.kind==='signal'&&((((ctlRaw||DB).settings||{}).news_from_signals)||[]).includes(v.key))return true;
 return !(r.to||[]).some(t=>t.sec===s)&&ctlScan(s).has(v.key);}
function asSetSec(r,v,s,want){const nat=asNat(v,s);   // judged on the choice as it was before this change
 if(want){r.offSec=r.offSec.filter(x=>x!==s);if(s==='front'&&r.front==='off')r.front='';
  if(!nat){if(s==='front'){if(v.kind==='signal')r.front='on';}else if(!r.to.some(t=>t.sec===s)){const t=asAddTo(v,s);if(t)r.to.push(t);}}return;}
 const had=s!=='front'&&r.to.some(t=>t.sec===s);if(s==='front'){if(r.front==='on')r.front='';}else r.to=r.to.filter(t=>t.sec!==s);
 if(nat&&!r.offSec.includes(s))r.offSec.push(s);
 if(had&&!r.to.length)r.offSec=r.offSec.filter(x=>x!==v.sec);}   // a moved item whose last copy is withdrawn goes home
function asSecToggle(key,s,want,scope){if(!asSecOK(scope,s))return;
 ctlChange(key,(r,info)=>{if(r.a)return false;const v={...info,feeds:asFeeds(info)};
  if(!v.feeds.has(s)&&want&&!asCanAddFrom(scope,v,s))return false;asSetSec(r,v,s,want);});}
function asLane(v,s,feeds){if(!feeds.has(s))return 'na';const r=v.r;if(r&&(r.a||r.offSec.includes(s)))return 'off';if(s==='front'&&r&&r.front==='off'&&!ctlScan('front').has(v.key))return 'na';return 'on';}

/* ---------- every page: the choices apply while the page is built, then a last check on what is shown ---------- */
const ctlWgBase=wgIncidents;
wgIncidents=function(){const all=ctlWgBase();if(ctlScanning)return all;const R=ctlRules();if(!R.size)return all;
 return all.filter(o=>{const r=R.get(ctlWgId(o));if(!r)return true;if(r.a||r.offSec.includes('crisis'))return false;
  if(o.t2)o.t2=o.t2.filter(x=>!ctlHidden(r,'wg:'+x.split('›')[0]));o.orgNoFin=ctlHidden(r,'wg:fin');o.orgFin=!o.orgNoFin&&r.only.includes('wg:fin');return true;});};
function ctlSwap(H){const keep=x=>!H.has(ctlKeyOf(x.id));
 const sv={signals,previousSignals,crisisEdition,crisisLists,news,resolutionNews,radar,events,db:{signals:DB.signals,previousSignals:DB.previousSignals,crisisEdition:DB.crisisEdition,news:DB.news,resolutionNews:DB.resolutionNews,radar:DB.radar,library:DB.library}};
 signals=signals.filter(keep);previousSignals=previousSignals.filter(keep);
 crisisEdition={...crisisEdition,victims:(crisisEdition.victims||[]).filter(keep),events:(crisisEdition.events||[]).filter(keep),retired:(crisisEdition.retired||[]).filter(keep)};
 crisisLists={...crisisLists,'Events calendar':crisisEdition.events,'Bank incidents':crisisEdition.victims};
 news=news.filter(keep);resolutionNews=resolutionNews.filter(keep);radar=radar.filter(keep);events=(events||[]).filter(e=>!H.has(ctlKeyOf(e[5])));
 Object.assign(DB,{signals,previousSignals,crisisEdition,news:(DB.news||[]).filter(keep),resolutionNews:(DB.resolutionNews||[]).filter(keep),radar:(DB.radar||[]).filter(keep),
  library:DB.library?{...DB.library,log:(DB.library.log||[]).filter(x=>!H.has('A'+x.id))}:DB.library});
 return ()=>{signals=sv.signals;previousSignals=sv.previousSignals;crisisEdition=sv.crisisEdition;crisisLists=sv.crisisLists;news=sv.news;resolutionNews=sv.resolutionNews;radar=sv.radar;events=sv.events;Object.assign(DB,sv.db);};}
function ctlDom(area){const main=document.getElementById('main');if(!main||!area)return;const R=ctlRules(),sec=ctlSecOf(area),T=(sec==='news'||sec==='radar')?ctlTopicList().filter(t=>t.sec===sec&&ctlTopicLive(t)):[];
 if(!R.size&&!T.length)return;
 asItems(main).forEach(el=>{const k=asIdOf(el);if(!k)return;el.dataset.asKey=k;
  if(!area.startsWith('wg:')&&ctlHidden(R.get(k),area)){const row=el.closest('details.kt-item');el.remove();if(row&&!row.querySelector(AS_SEL+',.geopolitics-brief,.ph-split,.mon-list'))row.remove();return;}
  if(T.length&&!el.querySelector('.as-tchip')){const it=ctlIndex().get(k);if(!it)return;const v=ctlView(it,R),tp=v.topics.filter(n=>T.some(t=>t.name===n));if(!tp.length)return;
   const at=el.querySelector('.sig-chips');const html=tp.map(n=>'<span class="as-tchip">'+esc(n)+'</span>').join('');if(at)at.insertAdjacentHTML('beforeend',html);else{const h=el.querySelector('h3,b,strong');if(h)h.insertAdjacentHTML('afterend',' '+html);}}});}
const ctlRenderBase=render;
render=function(){
 if(!ctlBooted){ctlBooted=true;try{ctlRaw=DB._ctlRaw||DB;if(ctlBuild(ctlRaw)!==ctlRaw)ctlReapply();}catch(e){}}
 asRowMemo={};const area=ctlScanning?'':ctlAreaId(activeRoute);let undo=null;
 if(area){const H=ctlHiddenSet(area);if(H.size)undo=ctlSwap(H);}
 try{ctlRenderBase.apply(this,arguments);}finally{if(undo)undo();}
 try{ctlDom(area);}catch(e){}
 try{asSevTitles(document.getElementById('main'));}catch(e){}
 try{asDecorate();}catch(e){}};

/* ===================== All Signals pages ===================== */
const asState={view:'flow',limit:60,open:'',edit:'',pv:'front',area:{},msg:'',scope:''};
/* filters: one set per page (the main All Signals and each section's), kept while moving between its views. Each view shows every
   filter it applies (none is applied unseen), and "Clear filters" turns them all off. Kept in memory only, for this visit. */
const AS_F0=()=>({sec:'',status:'',topic:'',sev:'',q:''}),asFs={};
const asF=scope=>asFs[scope||'']||(asFs[scope||'']=AS_F0());
const AS_FV={flow:['sec','status','topic','sev','q'],preview:['topic','sev','q'],place:['topic','sev','q'],aside:['sec','topic','sev','q']};
const asFUse=(scope,view)=>AS_FV[view]||AS_FV.flow;
function asMatch(v,scope,view){const f=asF(scope),use=asFUse(scope,view),q=use.includes('q')?String(f.q||'').trim().toLowerCase():'';
 return (!use.includes('sec')||!f.sec||(v.feeds||new Set([v.sec])).has(f.sec))&&(!use.includes('topic')||!f.topic||(v.topics||[]).includes(f.topic))&&(!use.includes('sev')||!f.sev||v.sevG===f.sev)
  &&(!q||[v.title,v.text,v.src,v.place,v.key,(v.topics||[]).join(' ')].join(' ').toLowerCase().includes(q));}
const asFOn=(scope,view)=>asFUse(scope,view).filter(k=>asF(scope)[k]).length;
// a section's List (its own lists) and its All Signals views share the search, severity and Key topic
function asCarry(s,from,to){const f=asF(s);if(!!from===!!to)return;
 if(s==='crisis'&&typeof libState!=='undefined'){if(to){f.q=libState.q||'';f.sev={High:'High',Medium:'Watch',Low:'Low'}[libState.sev]||'';if(libState.risk)f.topic=libState.risk;}
  else{libState.q=f.q;libState.sev={High:'High',Watch:'Medium',Low:'Low'}[f.sev]||'';libState.risk=SIG_RISKS().includes(f.topic)?f.topic:'';}}
 else if(typeof secState!=='undefined'&&secState[s]){if(to)f.q=secState[s].q||'';else secState[s].q=f.q;}}
const asView={crisis:'',news:'',radar:''};   // a section's All Signals: '' (its lists) · 'place' (what each page holds) · 'aside' (archived and deleted)
const asSecOK=(scope,s)=>!scope||s===scope||(scope==='crisis'&&s==='front'&&RM_SCOPE==='crisis');
let asRowMemo={};
function asRows(scope){if(asRowMemo[scope])return asRowMemo[scope];const R=ctlRules(),out=[];ctlIndex().forEach(it=>{const v=ctlView(it,R);v.feeds=asFeeds(v);if(scope&&!v.feeds.has(scope))return;out.push(v);});return asRowMemo[scope]=out;}
const asStatus=v=>v.r&&v.r.a?'aside':v.r?'changed':'live';
function asFilter(rows,scope){const f=asF(scope);
 return rows.filter(v=>(f.status?asStatus(v)===f.status:asStatus(v)!=='aside')&&asMatch(v,scope,'flow'))
  .sort((a,b)=>(a.sevG==='High'?0:1)-(b.sevG==='High'?0:1)||String(b.date).localeCompare(String(a.date)));}
const asDate=v=>v.date?displayDate(v.date).replace(/ 2026$/,''):(v.dateText||'');
const asSevClass=v=>({High:'high',Watch:'watch',Low:'low'})[v.sevG]||'low';
const asSevText=v=>(v.sev||({incident:'Incident',event:'Event',news:'Update',resolution:'Update',radar:'Milestone',recovery:'Recovery',radarevent:'Event',brief:'Brief',case:'Case'})[v.kind]||'—').toUpperCase();
function asNow(v){const r=v.r;if(!r)return 'Shown everywhere it applies.';
 if(r.a)return CTL_ACT[r.a]+(r.d?' on '+displayDate(r.d):'')+(r.c?' · reason: '+r.c:'')+'. Off every page.';
 const bits=[];if(r.offSec.length)bits.push('Off '+r.offSec.map(s=>AS_SEC[s]?AS_SEC[s].label:s).join(', '));if(r.off.length)bits.push('off '+r.off.length+' page'+(r.off.length===1?'':'s'));
 if(r.only.length)bits.push('kept only in '+r.only.map(ctlAreaLabel).join(', '));if(r.front)bits.push(r.front==='on'?'lead story on the Front Page':'not a Front Page lead');
 if(r.ed)bits.push('edited');if(r.to.length)bits.push('sent to '+r.to.map(asToLabel).join(', '));if(r.tp.length)bits.push('topics: '+r.tp.join(', '));
 const s=bits.join(' · ');return s.charAt(0).toUpperCase()+s.slice(1)+'.';}
function asToLabel(t){if(t.sec==='news')return 'S&R News › '+(t.stream==='resolution'?'Resolution':'Banking Supervision');if(t.sec==='radar')return 'Regulatory Radar › '+(t.topic==='resolution'?'Resolution':'Supervisory');return 'Crisis Management › '+(t.topic||'');}
function asChips(v){const r=v.r,c=[];if(!r)return '';
 if(r.a)c.push('<span class="as-chip as-chip-aside">'+esc(CTL_ACT[r.a])+'</span>');
 if(r.ed)c.push('<span class="as-chip">Edited</span>');if(r.off.length||r.only.length||r.offSec.length)c.push('<span class="as-chip">Off some pages</span>');
 if(r.to.length)c.push('<span class="as-chip">Sent to '+esc(r.to.map(t=>AS_SEC[t.sec].short).join(', '))+'</span>');if(r.front==='on')c.push('<span class="as-chip as-chip-front">Front Page lead</span>');
 return c.join('');}

// KPI tiles: the same four as the Crisis All Signals, for the scope in view
function asStats(scope){const rows=asRows(scope),live=rows.filter(v=>asStatus(v)!=='aside'),aside=rows.filter(v=>asStatus(v)==='aside');
 const stat=(n,l,sub,act)=>'<button class="hl-stat"'+act+(/data-as-scope/.test(act)?'':' data-as-scope="'+esc(scope)+'"')+'><span class="num">'+n+'</span><span class="lbl">'+esc(l)+'</span>'+(sub?'<small>'+esc(sub)+'</small>':'')+'</button>';
 const by=s=>live.filter(v=>v.sec===s).length,high=live.filter(v=>v.sevG==='High').length;
 const front=live.filter(v=>asLane(v,'front',v.feeds)==='on').length,inbound=live.filter(v=>v.sec!==scope).length,rep=live.filter(v=>v.x&&v.x.pdfLive).length;
 const first=scope?stat(live.length,'Items in '+AS_SEC[scope].label,scope==='crisis'?by('crisis')+' Crisis items':'Live items, newest first',' data-as-stat="all"')
  :stat(live.length,'Items in this file',asSecs().filter(s=>s!=='front').map(s=>AS_SEC[s].short+' '+by(s)).join(' · '),' data-as-stat="all"');
 const second=scope==='news'||scope==='radar'?stat(rep,'In the report','Ticked for the published PDF',' data-as-stat="all"'):stat(high,'High or Critical',live.length?Math.round(high/live.length*100)+'% of items':'',' data-as-stat="high"');
 const third=scope==='news'||scope==='radar'?stat(inbound,'From other sections','Sent in from Crisis or another section',' data-as-stat="all"'):stat(front,'On the Front Page','Lead stories and front-page items',' data-as-stat="front"');
 return '<div class="hl-stats as-stats">'+first+second+third+stat(aside.length,'Set aside','Archived or deleted · can be brought back',' data-as-stat="aside" data-as-scope="'+esc(scope)+'"')+'</div>';}

// Flow: source → signal → where it goes
function asFlowRow(v,scope){const feeds=v.feeds||asFeeds(v);
 const lanes=asSecs().map(s=>{const st=asLane(v,s,feeds),aside=!!(v.r&&v.r.a),can=!aside&&asSecOK(scope,s)&&(st!=='na'||asCanAddFrom(scope,v,s));
  const tip=st==='on'?'Shown in '+AS_SEC[s].label+(can?' · select to take it off':''):st==='off'?'Taken off '+AS_SEC[s].label+(can?' · select to show it again':''):can?'Not in '+AS_SEC[s].label+' · select to add it'+(s==='front'?' as a lead story':' ('+asToLabel(asAddTo(v,s))+')'):'Not part of '+AS_SEC[s].label;
  return '<button type="button" class="as-lane as-'+s+' is-'+st+(st==='na'&&can?' can-add':'')+'" data-as-lane="'+s+'" data-key="'+esc(v.key)+'" data-as-scope="'+esc(scope)+'"'+(can?'':' disabled')+' aria-pressed="'+(st==='on')+'" title="'+esc(tip)+'">'+(st==='na'&&can?'+ ':'')+esc(AS_SEC[s].short)+'</button>';}).join('');
 return '<article class="sig-row as-row sev-'+asSevClass(v)+(v.r&&v.r.a?' as-is-aside':'')+'" data-as-row="'+esc(v.key)+'">'+
  '<div class="as-src"><div class="sig-sev"><i></i>'+esc(asSevText(v))+'</div><span>'+esc(v.src||'—')+'</span><small>'+esc(asDate(v))+'</small></div>'+
  '<div class="sig-main"><h3>'+esc(v.title)+'</h3><div class="sig-chips"><span class="sig-chip">'+esc(CTL_KIND[v.kind]||'Item')+'</span>'+v.topics.slice(0,3).map(t=>'<span class="sig-chip">'+esc(t)+'</span>').join('')+asChips(v)+'</div></div>'+
  '<div class="as-lanes" role="group" aria-label="Where it goes">'+lanes+'</div>'+
  '<div class="sig-actions"><button type="button" class="sig-more" data-as-manage="'+esc(v.key)+'" data-as-scope="'+esc(scope)+'" aria-expanded="'+(asState.open===v.key)+'">Manage</button></div></article>'+
  (asState.open===v.key&&asState.scope===scope?asPanel(v,scope):'');}
function asFlow(scope){const rows=asFilter(asRows(scope),scope),f=asState;
 return '<section class="panel sig-panel as-flow"><div class="sectionhead"><h2>Flow</h2><span class="meta">'+rows.length+' item'+(rows.length===1?'':'s')+' · High and Critical first, then newest</span></div>'+
  '<div class="as-flow-head" aria-hidden="true"><span>Source</span><span>Signal</span><span>Where it goes</span><span></span></div>'+
  (rows.length?'<div class="sig-list">'+rows.slice(0,f.limit).map(v=>asFlowRow(v,scope)).join('')+'</div>'+(rows.length>f.limit?'<p><button class="action" data-as-more>Show '+Math.min(60,rows.length-f.limit)+' more of '+(rows.length-f.limit)+'</button></p>':''):'<p class="meta">Nothing matches these filters.</p>')+'</section>';}

// Preview: what each section holds, page by page, with Edit · Take off this page · Archive
const asAreaRank=a=>{const s=ctlSecOf(a);if(s==='crisis'){if(a==='#crisis')return 0;if(a.startsWith('#crisis/intelligence/'))return 1;if(a.startsWith('#crisis/incidents'))return 2+Math.max(0,CTL_INC.indexOf(decodeURIComponent(a.split('=')[1]||'')))/10;if(a==='#crisis/calendar')return 3;return 4;}return ctlNavRank[a]??9e9;};
function asPlaceRow(v,area,hidden,scope){const can=asSecOK(scope,ctlSecOf(area)),own=!scope||v.sec===scope,data=!!v.x;
 const act=hidden?'<button type="button" class="ws-btn" data-as-put="'+esc(v.key)+'" data-area="'+esc(area)+'" data-as-scope="'+esc(scope)+'"'+(can?'':' disabled')+'>Put back</button>'
  :(data&&own?'<button type="button" class="ws-btn" data-as-manage="'+esc(v.key)+'" data-as-scope="'+esc(scope)+'" data-as-edit-open="1">Edit</button>':'')+
   '<button type="button" class="ws-btn" data-as-rm="'+esc(v.key)+'" data-area="'+esc(area)+'" data-as-scope="'+esc(scope)+'"'+(can?'':' disabled')+'>Take off this page</button>'+
   (own?'<button type="button" class="ws-btn ghost" data-as-key="'+esc(v.key)+'" data-as-act="archive" data-as-scope="'+esc(scope)+'">Archive</button>':'');
 return '<article class="sig-row as-prow sev-'+asSevClass(v)+(hidden?' as-is-off':'')+'" data-as-row="'+esc(v.key)+'"><div class="sig-sev"><i></i>'+esc(asSevText(v))+'</div>'+
  '<div class="sig-main"><h3>'+esc(v.title)+'</h3><div class="sig-chips"><span class="sig-chip">'+esc(CTL_KIND[v.kind]||'Item')+'</span>'+(v.topics||[]).slice(0,2).map(t=>'<span class="sig-chip">'+esc(t)+'</span>').join('')+asChips(v)+'</div></div>'+
  '<div class="sig-src">'+esc(v.src||'')+'</div><div class="sig-date">'+esc(asDate(v))+'</div><div class="sig-actions">'+act+'</div></article>'+
  (asState.open===v.key&&asState.scope===scope&&asState.area[scope||'main']===area?asPanel(v,scope):'');}
function asPreview(scope){const sec=scope||asState.pv,R=ctlRules(),scan=ctlScan(sec),by=new Map();
 scan.forEach((areas,k)=>areas.forEach(a=>{if(!by.has(a))by.set(a,[]);by.get(a).push(k);}));
 const order=[...by.keys()],areas=order.slice().sort((a,b)=>asAreaRank(a)-asAreaRank(b)||order.indexOf(a)-order.indexOf(b));
 const slot=scope||'main',cur=areas.includes(asState.area[slot])?asState.area[slot]:areas[0];asState.area[slot]=cur;
 const fon=asFOn(scope,'preview')>0,memo=new Map(),info=k=>{if(memo.has(k))return memo.get(k);const v=asInfo(k);v.feeds=v.x?asFeeds(v):new Set([v.sec]);memo.set(k,v);return v;},ok=k=>!fon||asMatch(info(k),scope,'preview');
 const liveN=a=>(by.get(a)||[]).filter(k=>!ctlHidden(R.get(k),a)&&ok(k)).length;
 const nav=scope?'':'<nav class="radar-navigation crisis-navigation as-pv-nav" aria-label="Sections">'+asSecs().map(s=>'<a href="#signals" data-as-pv="'+s+'" class="as-pv-'+s+'"'+(s===sec?' aria-current="page"':'')+'>'+esc(AS_SEC[s].label)+'</a>').join('')+'</nav>';
 const groups=[];areas.forEach(a=>{const p=ctlAreaLabel(a).split(' › '),g=p.length>1?p[0]:'',l=p.length>1?p.slice(1).join(' › '):p[0];let G=groups.find(x=>x.g===g);if(!G)groups.push(G={g,items:[]});G.items.push([a,l]);});   // pages grouped under their heading
 const pill=([a,l])=>'<button type="button" class="pill'+(a===cur?' active':'')+'" data-as-area="'+esc(a)+'" data-as-slot="'+slot+'" aria-pressed="'+(a===cur)+'">'+esc(l)+' <small>'+liveN(a)+'</small></button>';
 groups.sort((a,b)=>(a.g?1:0)-(b.g?1:0));
 const pills=areas.length>1?'<div class="as-areas as-'+sec+'" role="group" aria-label="Pages in '+esc(AS_SEC[sec].label)+'">'+groups.map(G=>'<span class="as-ghead">'+esc(G.g||AS_SEC[sec].short)+'</span><span class="as-agroup">'+G.items.map(pill).join('')+'</span>').join('')+'</div>':'';
 if(!cur)return nav+'<section class="panel sig-panel"><p class="meta">Nothing from this section is on a page yet.</p></section>';
 const keys=(by.get(cur)||[]).filter(ok);
 const live=keys.filter(k=>!ctlHidden(R.get(k),cur)).map(info).sort((a,b)=>(a.sevG==='High'?0:1)-(b.sevG==='High'?0:1)||String(b.date).localeCompare(String(a.date))),off=keys.filter(k=>ctlHidden(R.get(k),cur)&&!(R.get(k)||{}).a).map(info);
 return nav+pills+'<section class="panel sig-panel as-place"><div class="sectionhead"><h2>'+esc(ctlAreaLabel(cur))+'</h2><span class="meta">'+live.length+' on this page'+(off.length?' · '+off.length+' taken off':'')+'</span></div>'+
  (live.length?'<div class="sig-list">'+live.slice(0,asState.limit).map(v=>asPlaceRow(v,cur,false,scope)).join('')+'</div>'+(live.length>asState.limit?'<p><button class="action" data-as-more>Show more</button></p>':''):'<p class="meta">'+(fon?'Nothing on this page matches these filters.':'Nothing on this page.')+'</p>')+
  (off.length?'<h3 class="as-subhead">Taken off this page</h3><div class="sig-list">'+off.map(v=>asPlaceRow(v,cur,true,scope)).join('')+'</div>':'')+'</section>';}

// Set aside: archived and deleted items, with a way back
function asAside(scope){const rows=asRows(scope).filter(v=>asStatus(v)==='aside'),R=ctlRules();
 const other=[...R].filter(([k,r])=>r.a&&!ctlIndex().has(k)&&!ctlAliases().has(k)&&(!scope||scope==='crisis')).map(([k])=>asInfo(k));
 const all=rows.concat(other).filter(v=>asMatch(v,scope,'aside')).sort((a,b)=>String((b.r||{}).d).localeCompare(String((a.r||{}).d))),fon=asFOn(scope,'aside');
 const row=v=>'<article class="sig-row as-prow as-is-aside sev-'+asSevClass(v)+'" data-as-row="'+esc(v.key)+'"><div class="sig-sev"><i></i>'+esc(CTL_ACT[(v.r||{}).a]||'Set aside').toUpperCase()+'</div>'+
  '<div class="sig-main"><h3>'+esc(v.title)+'</h3><div class="sig-chips"><span class="sig-chip">'+esc(CTL_KIND[v.kind]||'Item')+'</span>'+((v.r||{}).c?'<span class="as-chip">Reason: '+esc(v.r.c)+'</span>':'')+'</div></div>'+
  '<div class="sig-src">'+esc(v.src||'')+'</div><div class="sig-date">'+esc((v.r||{}).d?displayDate(v.r.d).replace(/ 2026$/,''):'')+'</div>'+
  '<div class="sig-actions"><button type="button" class="ws-btn primary" data-as-key="'+esc(v.key)+'" data-as-act="back" data-as-scope="'+esc(scope)+'">Bring back</button></div></article>';
 return '<section class="panel sig-panel"><div class="sectionhead"><h2>Set aside</h2><span class="meta">'+all.length+' archived or deleted · off every page</span></div>'+(all.length?'<div class="sig-list">'+all.map(row).join('')+'</div>':'<p class="meta">'+(fon?'Nothing set aside matches these filters.':'Nothing archived or deleted.')+'</p>')+'</section>';}

// the Manage panel: where it appears, Front Page, send or move, edit, archive or delete
function asTopicBoxes(v){const sec=v.sec,cur=new Set(v.topics),r=v.r||{};
 if(sec==='crisis'){const kt=v.kind==='signal'||v.kind==='earlier'?'<div class="as-tbox"><b>Key topics</b>'+[...executiveRiskTypes,'Countries','Peers'].map(t=>'<label class="ws-check"><input type="checkbox" name="areas" value="'+esc(t)+'"'+((v.x.areas||[]).includes(t)?' checked':'')+'> '+esc(t)+'</label>').join('')+'</div>':'';
  const mon=[...(DB.topics||[]).filter(ctlTopicLive).map(t=>t.name)];
  const own=new Set(v.kind==='signal'||v.kind==='earlier'?(((ctlIndex().get(v.key)||{}).x||{}).deskTopics||[]):[]);
  return kt+(mon.length?'<div class="as-tbox"><b>Monitored topics</b>'+mon.map(n=>'<label class="ws-check"'+(own.has(n)?' title="Tagged in the workbook"':'')+'><input type="checkbox" name="tp" value="'+esc(n)+'"'+((r.tp||[]).includes(n)||own.has(n)?' checked':'')+(own.has(n)?' disabled':'')+'> '+esc(n)+'</label>').join('')+'</div>':'');}
 const base=AS_TOPIC_BASE[sec]||[],cur0=sec==='news'?((v.x.stream||(v.kind==='resolution'?'resolution':'supervisory'))==='resolution'?'resolution':'supervisory'):(cur.has('Resolution')?'resolution':'supervisory');
 const name=sec==='news'?'stream':'rtopic',desk=ctlTopicList().filter(t=>t.sec===sec&&ctlTopicLive(t));
 return '<div class="as-tbox"><b>'+(sec==='news'?'Stream':'Topic')+'</b>'+base.map((b,i)=>{const val=i===0?'supervisory':'resolution';return '<label class="ws-check"><input type="radio" name="'+name+'" value="'+val+'"'+(cur0===val?' checked':'')+'> '+esc(b)+'</label>';}).join('')+'</div>'+
  (desk.length?'<div class="as-tbox"><b>Desk topics</b>'+desk.map(t=>'<label class="ws-check"><input type="checkbox" name="tp" value="'+esc(t.name)+'"'+(cur.has(t.name)?' checked':'')+'> '+esc(t.name)+'</label>').join('')+'</div>':'');}
function asSendOptions(v){const o=[];if(v.sec!=='news')o.push(['news|supervisory','S&R News › Banking Supervision'],['news|resolution','S&R News › Resolution']);
 if(v.sec!=='radar')o.push(['radar|supervisory','Regulatory Radar › Supervisory'],['radar|resolution','Regulatory Radar › Resolution']);
 if(v.sec!=='crisis')executiveRiskTypes.forEach(t=>o.push(['crisis|'+t,'Crisis Management › '+t]));
 return o.filter(([val])=>asSecs().includes(val.split('|')[0]));}
// the same story kept as a different record (an incident, a calendar date): listed so it can be managed too; research-log copies follow on their own
let ctlUrlIx=null;
function ctlSame(v,scope){if(!ctlUrlIx){ctlUrlIx=new Map();ctlIndex().forEach(it=>{const u=(ctlFields(it,it.x).sources[0]||[])[1];if(!u)return;if(!ctlUrlIx.has(u))ctlUrlIx.set(u,[]);ctlUrlIx.get(u).push(it.key);});}
 const u=(v.sources[0]||[])[1],rel=u?(ctlUrlIx.get(u)||[]).filter(k=>k!==v.key):[],cp=[...ctlAliases()].filter(([,c])=>c===v.key).length;
 return (rel.length?'<p class="as-p-same"><b>Same story, kept as:</b> '+rel.slice(0,4).map(k=>{const w=asInfo(k),l=esc(CTL_KIND[w.kind]||'Item')+' · '+esc(String(w.title).slice(0,70));return scope?'<span>'+l+'</span>':'<button type="button" class="link" data-as-find="'+esc(k)+'">'+l+'</button>';}).join(' · ')+'</p>':'')+
  (cp?'<p class="meta">'+(cp===1?'Its research-log copy follows':'Its '+cp+' research-log copies follow')+' every change made here.</p>':'');}
function asPanel(v,scope){const r=v.r||ctlRule({}),feeds=v.feeds||asFeeds(v),own=!scope||v.sec===scope,data=!!v.x,key=esc(v.key),sc=esc(scope);
 const secs=asSecs().filter(s=>asSecOK(scope,s)&&(feeds.has(s)||s===v.sec||asCanAddFrom(scope,v,s)));   // every section it is in, and those it can be added to
 const where=secs.map(s=>{const st=asLane(v,s,feeds),off=st==='off',na=st==='na',areas=na?[]:[...(ctlScan(s).get(v.key)||[])].sort((a,b)=>asAreaRank(a)-asAreaRank(b));
  const kt=s==='crisis'&&!na&&!off&&!r.a&&data&&own&&(v.kind==='signal'||v.kind==='earlier')?executiveRiskTypes.filter(t=>!areas.includes(topicRoute(t))):[];
  const box=a=>'<label><input type="checkbox" data-as-page="'+esc(a)+'" data-key="'+key+'" data-as-scope="'+sc+'"'+(ctlHidden({...r,a:'',offSec:[]},a)?'':' checked')+(off||r.a?' disabled':'')+'> '+esc(ctlAreaLabel(a))+'</label>';
  const add=t=>'<label class="as-p-add"><input type="checkbox" data-as-addkt="'+esc(t)+'" data-key="'+key+'" data-as-scope="'+sc+'"> '+esc(ctlAreaLabel(topicRoute(t)))+'</label>';
  return '<fieldset class="as-p-sec as-'+s+(na?' is-na':'')+'"><legend><label><input type="checkbox" data-as-sec="'+s+'" data-key="'+key+'" data-as-scope="'+sc+'"'+(st==='on'?' checked':'')+(r.a?' disabled':'')+'> '+esc(AS_SEC[s].label)+'</label></legend>'+
   (na?'<p class="meta">Not in this section. Tick to add it'+(s==='front'?' as a lead story':': '+esc(asToLabel(asAddTo(v,s))))+'.</p>'
   :(areas.length||kt.length?'<div class="as-p-areas">'+areas.map(box).join('')+(kt.length?'<span class="as-p-addh">Add to</span>'+kt.map(add).join(''):'')+
    (areas.length>1&&!off&&!r.a?'<button type="button" class="link" data-as-only="'+esc(s)+'" data-key="'+key+'" data-as-scope="'+sc+'">Keep it on one page only…</button>':'')+'</div>'
    :'<p class="meta">'+(off?'Off this whole section. Tick it to show it again.':'Listed in this section’s All Signals; no other page shows it today.')+'</p>'))+'</fieldset>';}).join('');
 const frontOK=v.kind==='signal'&&(!scope||(scope==='crisis'&&RM_SCOPE==='crisis'))&&!r.a,baseLead=!!((ctlIndex().get(v.key)||{}).x||{}).frontOrder,lead=r.front==='on'||(baseLead&&r.front!=='off');
 const front=frontOK?'<label class="ws-check as-p-front"><input type="checkbox" data-as-front data-key="'+key+'" data-as-scope="'+sc+'"'+(lead?' checked':'')+'> Lead story on the Front Page</label>':'';
 const send=!scope&&data&&!r.a?'<form class="as-p-send" data-as-send="'+key+'"><b>Send to another section</b><div class="toolbar"><select name="to" aria-label="Send to">'+asSendOptions(v).map(([val,l])=>'<option value="'+esc(val)+'">'+esc(l)+'</option>').join('')+'</select>'+
  '<label class="ws-check"><input type="checkbox" name="move"> Take it out of '+esc(AS_SEC[v.sec].label)+' (move)</label><button type="submit" class="ws-btn">Send</button></div>'+
  (r.to.length?'<ul class="as-p-sent">'+r.to.map((t,i)=>'<li>'+esc(asToLabel(t))+' <button type="button" class="link" data-as-withdraw="'+i+'" data-key="'+key+'">Withdraw</button></li>').join('')+'</ul>':'')+'</form>':'';
 const lvl=v.kind==='signal'||v.kind==='earlier'?CTL_SEVS:v.kind==='log'?['High','Watch','Low']:null;
 const edit=data&&own&&!r.a?'<form class="as-p-edit" data-as-edit="'+key+'" data-as-scope="'+sc+'"><b>Edit</b><div class="ws-grid">'+
  '<label class="wide">Headline<input name="title" maxlength="200" value="'+esc(v.title)+'"></label><label class="wide">Summary<textarea name="text" rows="3" maxlength="1500">'+esc(v.text)+'</textarea></label>'+
  (lvl?'<label>Severity<select name="level">'+lvl.map(l=>'<option'+(l===v.sev?' selected':'')+'>'+l+'</option>').join('')+'</select>'+(ctlCritOf(v.sev)?'<small class="as-crit-note"><b>'+esc(CTL_SEV_ALIAS[v.sev]||v.sev)+'</b>: '+esc(ctlCritOf(v.sev))+' <button type="button" class="link" data-as-crit="">Severity criteria</button></small>':'')+'</label>':'')+'</div>'+asTopicBoxes(v)+
  '<div class="toolbar"><button type="submit" class="ws-btn primary">Save changes</button>'+(r.ed||r.tp.length?'<button type="button" class="ws-btn ghost" data-as-undo="'+key+'" data-as-scope="'+sc+'">Undo edits</button>':'')+'</div></form>'
  :(data&&!own?'<p class="meta">Edits to this item are made where it comes from: '+esc(AS_SEC[v.sec].label)+'.</p>':'');
 const aside=r.a?'<div class="toolbar"><button type="button" class="ws-btn primary" data-as-key="'+key+'" data-as-act="back" data-as-scope="'+sc+'">Bring back</button></div>'
  :own?'<div class="toolbar as-p-aside"><button type="button" class="ws-btn" data-as-key="'+key+'" data-as-act="archive" data-as-scope="'+sc+'">Archive</button><form class="as-p-bin" data-as-bin="'+key+'" data-as-scope="'+sc+'"><input name="c" maxlength="200" placeholder="Reason, e.g. duplicate, not relevant, rumour" aria-label="Reason for deleting"><button type="submit" class="ws-btn">Delete</button></form></div>':'';
 const where2=ctlFileMode()?'Saved into the file; copies made from it follow.':'Saved in this browser'+(r.desk?'; this choice came with the file.':'.');
 return '<div class="as-panel" data-as-panel="'+key+'"><div class="as-p-head"><span class="as-kind">'+esc(CTL_KIND[v.kind]||'Item')+(/^t:/.test(v.key)?'':' · '+esc(v.key))+'</span><p class="as-p-now"><b>Now:</b> '+esc(asNow(v))+'</p>'+
  (asState.msg?'<p class="set-msg" role="status">'+esc(asState.msg)+'</p>':'')+(data?'<button type="button" class="link" data-as-open="'+key+'">Open the item →</button>':'')+(data?ctlSame(v,scope):'')+'</div>'+
  '<div class="as-p-grid"><div><b class="as-p-h">Where it appears</b>'+(where||'<p class="meta">Not on a page in this section.</p>')+front+send+'</div><div>'+edit+'</div></div>'+
  '<div class="as-p-foot">'+aside+'<span class="meta">'+esc(where2)+'</span></div></div>';}

// the top-level page
function asToolbar(scope,view){view=view||'flow';const f=asF(scope),use=asFUse(scope,view);
 const sel=(fld,lbl,opts)=>{if(!opts.some(([v])=>v===f[fld]))f[fld]='';return '<select aria-label="'+lbl+'" data-as-f="'+fld+'">'+opts.map(([v,t])=>'<option value="'+esc(v)+'"'+(f[fld]===v?' selected':'')+'>'+esc(t)+'</option>').join('')+'</select>';};
 const topics=[...new Set((scope?[scope]:asSecs().filter(s=>s!=='front')).flatMap(s=>s==='crisis'?[...SIG_RISKS(),'Bank incidents','Events calendar',...(DB.topics||[]).filter(ctlTopicLive).map(t=>t.name)]:[...(AS_TOPIC_BASE[s]||[]),...ctlTopicList().filter(t=>t.sec===s&&ctlTopicLive(t)).map(t=>t.name)]))];
 const parts=[use.includes('sec')?sel('sec',scope?'Front Page':'Section',scope?[['','All items'],['front','On the Front Page']]:[['','All sections'],...asSecs().map(s=>[s,AS_SEC[s].label])]):'',
  use.includes('status')?sel('status','Status',[['','Live'],['changed','Changed'],['aside','Set aside']]):'',sel('topic','Topic',[['','All topics'],...topics.map(t=>[t,t])]),
  sel('sev','Severity',[['','All severities'],['High','High or Critical'],['Watch','Watch or Medium'],['Low','Low']]),
  '<input type="search" placeholder="Search headline, source, topic…" aria-label="Search All Signals" data-as-q value="'+esc(f.q)+'">'].join('');
 const n=asFOn(scope,view);
 return '<div class="toolbar as-filters" data-as-scope="'+esc(scope)+'">'+parts+(n?'<button type="button" class="pill as-clear" data-as-clear>Clear filters <small>'+n+' on</small></button>':'')+'</div>';}
// AI-proposed topics awaiting approval: one line at the top of every All Signals view, in the sections the page controls
function asPropBand(scope){const pr=asProposals(scope?[scope]:asSecs().filter(s=>s!=='front'));
 return asWordBand(scope)+(pr.length?'<button type="button" class="as-prop-band" data-as-topic-new="'+esc(scope)+'"><b>'+pr.length+' proposed topic'+(pr.length===1?'':'s')+' awaiting approval</b><span>'+esc(pr.slice(0,3).map(t=>t.name).join(' · ')+(pr.length>3?' · …':''))+'</span><small>AI first draft · feeds no page until approved</small></button>':'');}
// the edition's written wording (Front Page headline, executive brief, key messages, section summaries) is approved prose, not an item:
// when the desk later takes off or re-rates an item that approval covered, a note says so on the All Signals pages that reach it
function asWordGap(scope){const ap=(typeof crisisEdition!=='undefined'&&crisisEdition.approval)||{},ids=Array.isArray(ap.covers_ids)?ap.covers_ids:[];
 if(!ids.length||(scope&&scope!=='crisis'))return [];const R=ctlRules(),secs=scope?['crisis']:['front','crisis'],out=[];
 ids.forEach(id=>{const r=R.get(String(id));if(!r)return;let what='';
  if(r.a)what=CTL_ACT[r.a];else if(secs.some(x=>r.offSec.includes(x)))what='Off '+secs.filter(x=>r.offSec.includes(x)).map(x=>AS_SEC[x].label).join(' and ');
  else if(!scope&&r.front==='off')what='Off the Front Page lead';else if(r.ed&&r.ed.level)what='Re-rated '+r.ed.level;
  if(what)out.push({id:String(id),what,title:(asInfo(String(id))||{}).title||String(id)});});
 return out;}
function asWordBand(scope){const g=asWordGap(scope);if(!g.length)return '';const ap=crisisEdition.approval||{},iso=String(ap.approved_at||'').slice(0,10),d=/^\d{4}-\d\d-\d\d$/.test(iso)?shortDate(iso)+' '+iso.slice(0,4):'';
 return '<div class="as-word-band" role="note"><b>Approved wording predates '+g.length+' desk change'+(g.length===1?'':'s')+'</b>'+
  '<span>'+esc(g.slice(0,4).map(x=>x.title+' ('+x.what+')').join(' · ')+(g.length>4?' · …':''))+'</span>'+
  '<small>The headline, executive brief and summaries were approved'+(ap.approved_by?' by '+esc(ap.approved_by):'')+(d?' on '+esc(String(d)):'')+' with these items in scope. That wording stays until the next refresh or a Workshop edit.</small></div>';}
function asMain(){const v=asState.view;
 const views='<div class="toolbar subnav" role="group" aria-label="All Signals views"><span class="lib-mode" role="group" aria-label="View">'+[['flow','Flow'],['preview','Preview'],['aside','Set aside']].map(([k,l])=>'<button type="button" class="pill'+(v===k?' active':'')+'" aria-pressed="'+(v===k)+'" data-as-view="'+k+'">'+l+'</button>').join('')+'</span>'+
  '<button type="button" class="pill as-newtopic" data-as-topic-new="">+ New topic</button>'+asCritBtn()+'</div>';
 const body=v==='preview'?asPreview(''):v==='aside'?asAside(''):asFlow('');const band=asPropBand('');
 return '<div class="as-page"><div class="edition"><span>All Signals</span><span>'+esc(crisisEdition.label)+' · '+esc(editionState())+'</span></div>'+
  '<div class="titlebar"><div><h1>All Signals</h1><p>Every item in this file, where it comes from and where it goes. A change made here shows on every page at once.</p></div></div>'+
  '<div class="section">'+band+stickyFilters('All Signals filters',views+asToolbar('',v))+asStats('')+body+'</div></div>';}
if(RM_SCOPE!=='crisis')labels.signals='All Signals';
const workspaceAS=workspace;
workspace=function(key){if(key==='signals')return asMain();return workspaceAS(key);};

/* ---------- the All Signals page of each section: the same controls, for that section's items only ---------- */
function asScopeBody(sec){return asStats(sec)+(asView[sec]==='place'?asPreview(sec):asView[sec]==='aside'?asAside(sec):asView[sec]==='flow'?asFlow(sec):'');}
const asScopePills=sec=>[['flow','Flow'],['place','Placement'],['aside','Set aside']].map(([k,l])=>'<button type="button" class="pill'+(asView[sec]===k?' active':'')+'" aria-pressed="'+(asView[sec]===k)+'" data-as-sview="'+sec+':'+k+'">'+l+'</button>').join('');
if(typeof libLogView==='function'){const libLogViewAS=libLogView;
 libLogView=function(){
  if(!asView.crisis)return libLogViewAS().replace(/(<span class="lib-mode"[^>]*>(?:(?!<\/span>)[\s\S])*)<\/span>/,(m,a)=>a+asScopePills('crisis')+'</span><button type="button" class="pill as-newtopic" data-as-topic-new="crisis">+ New topic</button>'+asCritBtn()+'').replace('<div class="section"><div class="sticky-filter-bar"',()=>'<div class="section">'+asPropBand('crisis')+'<div class="sticky-filter-bar"');
  const modes='<div class="toolbar subnav" role="group" aria-label="Signal views"><span class="lib-mode" role="group" aria-label="View">'+[['overview','High-level'],['detail','Detailed']].map(([m,l])=>'<button class="pill" aria-pressed="false" data-lib-set="mode" data-value="'+m+'">'+l+'</button>').join('')+asScopePills('crisis')+'</span><button type="button" class="pill as-newtopic" data-as-topic-new="crisis">+ New topic</button>'+asCritBtn()+'</div>';
  return '<div class="section as-scope">'+asPropBand('crisis')+stickyFilters('All Signals filters',modes+asToolbar('crisis',asView.crisis))+asScopeBody('crisis')+'</div>';};}
if(typeof secSignalsPage==='function'){const secSignalsAS=secSignalsPage;
 secSignalsPage=function(key){const bar='<div class="toolbar subnav as-sbar" role="group" aria-label="All Signals views"><span class="lib-mode" role="group" aria-label="View"><button type="button" class="pill'+(asView[key]?'':' active')+'" aria-pressed="'+!asView[key]+'" data-as-sview="'+key+':">List</button>'+asScopePills(key)+'</span><button type="button" class="pill as-newtopic" data-as-topic-new="'+key+'">+ New topic</button>'+asCritBtn()+'</div>';
  const h=secSignalsAS(key);
  if(!asView[key])return h.replace('<section class="panel sig-panel">',()=>asPropBand(key)+bar+asStats(key)+'<section class="panel sig-panel">');
  const i=h.indexOf('<div class="section">');return (i>0?h.slice(0,i):'')+'<div class="section as-scope">'+asPropBand(key)+bar+asToolbar(key,asView[key])+asScopeBody(key)+'</div>';};}
// rows of a section's own lists get Manage, with the panel below the row
function asDecorate(){const main=document.getElementById('main');if(!main)return;const b=activeRoute.split('?')[0],sec=({'#crisis/signals':'crisis','#news/signals':'news','#radar/signals':'radar'})[b];
 if(!sec||asView[sec])return;const R=ctlRules();
 main.querySelectorAll('article.sig-row[data-sig-open],article.sig-row[data-sec-open]').forEach(el=>{const k=ctlKeyOf(el.dataset.sigOpen||el.dataset.secOpen),it=ctlIndex().get(k);if(!it)return;
  const act=el.querySelector('.sig-actions');if(act&&!act.querySelector('[data-as-manage]'))act.insertAdjacentHTML('beforeend','<button type="button" class="sig-more" data-as-manage="'+esc(k)+'" data-as-scope="'+sec+'" aria-expanded="'+(asState.open===k&&asState.scope===sec)+'">Manage</button>');
  const r=R.get(k);if(r){const c=el.querySelector('.sig-chips');if(c&&!c.querySelector('.as-chip'))c.insertAdjacentHTML('beforeend',asChips({r}));}
  if(asState.open===k&&asState.scope===sec&&!main.querySelector('[data-as-panel="'+CSS.escape(k)+'"]')){const v=ctlView(it,R);v.feeds=asFeeds(v);el.insertAdjacentHTML('afterend',asPanel(v,sec));}});}

/* ---------- severity criteria: what qualifies an item for each level. Data, not code: edited in All Signals (Severity criteria),
   saved in the file (sheet "Signal controls", rows criteria:<level>) or in this browser. The AI refresh applies the same wording
   when it sets Severity (POLICY §4a). The level names stay fixed: the workbook checks them on every row. ---------- */
const CTL_CLS='risk-monitor.signals.criteria';
const CTL_CRIT0={
 Critical:'An actual event now disrupting Santander or a system it depends on (payments, cards, cloud, a critical provider), a confirmed breach of Santander customer data, or a shock with an immediate, quantified effect on Santander capital, liquidity or operations.',
 High:'A confirmed incident at a peer, provider or market infrastructure that can reach Santander; a material escalation in a Santander market (war, sanctions, election result, rating action); or a supervisory, legal or political action that names Santander.',
 Watch:'A development still unfolding: a credible threat, claim or forecast not yet confirmed, a dated decision or deadline, or an incident outside Santander’s chain that shows a pattern. Research-log items rated Medium sit here.',
 Low:'Context: background, statistics, routine or resolved items with no expected effect on Santander.'};
const CTL_SEV_ALIAS={Medium:'Watch'};
function ctlCritBook(){const m={};if(typeof RM_BOOK==='undefined'||!RM_BOOK||typeof rmRecords!=='function')return m;
 try{rmRecords(RM_BOOK,CTL_SHEET).forEach(r=>{const k=String(r.Key||'').trim(),l=k.slice(9);if(!k.startsWith('criteria:')||!CTL_SEVS.includes(l))return;const t=String(r.Comment||'').trim();if(t)m[l]={text:t.slice(0,600),d:rmAsDate(r.Date)||String(r.Date||'')};});}catch(e){}
 return m;}
function ctlCritLocal(){if(ctlCritMem)return ctlCritMem;try{const o=JSON.parse(localStorage.getItem(CTL_CLS)||'{}');return o&&typeof o==='object'&&!Array.isArray(o)?o:{};}catch(e){return {};}}
function ctlCriteria(){if(ctlCritCache)return ctlCritCache;const b=ctlCritBook(),l=ctlFileMode()?{}:ctlCritLocal();
 return ctlCritCache=Object.fromEntries(CTL_SEVS.map(s=>{const x=l[s];
  return [s,x&&typeof x.text==='string'&&x.text.trim()?{text:x.text.trim().slice(0,600),d:String(x.d||''),where:'browser'}:b[s]?{...b[s],where:'file'}:{text:CTL_CRIT0[s],d:'',where:'default'}];}));}
const ctlCritOf=l=>{l=CTL_SEV_ALIAS[l]||l;const c=ctlCriteria()[l];return c?c.text:'';};
async function ctlSaveCriteria(level,text){if(!CTL_SEVS.includes(level))throw Error('Unknown severity level.');
 text=String(text||'').trim().replace(/\s+/g,' ').slice(0,600);const def=!text||text===CTL_CRIT0[level];ctlCritCache=null;
 if(ctlWriteCriteria){await ctlWriteCriteria(level,def?'':text);ctlCritCache=null;return 'Saved into the file.';}
 const o={...ctlCritLocal()};if(def&&!ctlCritBook()[level])delete o[level];else o[level]={text:def?CTL_CRIT0[level]:text,d:ctlToday()};
 try{localStorage.setItem(CTL_CLS,JSON.stringify(o));ctlCritMem=null;return 'Saved in this browser.';}catch(e){ctlCritMem=o;return 'This browser does not allow saving: the wording lasts until the page is closed.';}}
// a severity label anywhere on a page carries its criteria as a tooltip
function asSevTitles(root){if(!root)return;const C=ctlCriteria();root.querySelectorAll('.status,.sig-sev,.wg-sev,.mon-lvl,.lvl').forEach(el=>{if(el.title)return;const t=String(el.textContent||'').trim();if(t.length>40)return;const w=(t.match(/^[A-Za-z]+/)||[''])[0].toLowerCase(),l=['Critical','High','Watch','Low','Medium'].find(x=>x.toLowerCase()===w);if(l){const c=C[CTL_SEV_ALIAS[l]||l];if(c)el.title=(CTL_SEV_ALIAS[l]||l)+': '+c.text;}});}
const asCritBtn=()=>'<button type="button" class="pill as-crit" data-as-crit="">Severity criteria</button>';
function asCritDialog(msg,bad){const C=ctlCriteria(),where={default:'Default wording',file:'Set in the file',browser:'Set in this browser'};
 show('Severity criteria',(msg?'<p class="set-msg'+(bad?' bad':'')+'" role="status">'+esc(msg)+'</p>':'')+
  '<p class="meta">What qualifies an item for each level. The wording is data: it is saved '+(ctlFileMode()?'into this file (sheet Signal controls)':'in this browser')+', shows with every severity label and in each item’s Manage panel, and is the rubric the AI refresh applies when it sets Severity. A change here does not re-rate items already published; an item’s own severity is changed in its Manage panel.</p>'+
  CTL_SEVS.map(l=>'<form class="as-crit-form" data-as-crit-form data-level="'+l+'"><div class="as-crit-top"><span class="as-crit-l as-crit-'+l.toLowerCase()+'">'+l+'</span><span class="meta">'+esc(where[C[l].where]+(C[l].d?' · '+C[l].d:''))+'</span></div>'+
   '<textarea name="text" rows="'+Math.max(3,Math.ceil(C[l].text.length/80)+1)+'" maxlength="600" aria-label="'+l+' criteria">'+esc(C[l].text)+'</textarea>'+
   '<div class="toolbar"><button type="submit" class="ws-btn primary">Save</button>'+(C[l].where!=='default'?'<button type="button" class="ws-btn" data-as-crit-reset="'+l+'">Default wording</button>':'')+'</div></form>').join(''));}

/* ---------- proposed topics (P10): the AI drafts new topics after a pull; each waits here for the desk's approval ---------- */
function asProposals(secs){const raw=ctlRaw||DB,T=ctlTopicList(),k=n=>String(n||'').toLowerCase(),out=[];
 const dec=(s,n)=>T.find(x=>x.sec===s&&k(x.name)===k(n));
 secs.forEach(s=>{if(!AS_SEC[s]||s==='front')return;
  if(s==='crisis')(raw.topics||[]).forEach(t=>{if(ctlTopicSt(t.status)!=='proposed')return;const d=dec('crisis',t.name);if(d&&d.status!=='proposed')return;
   out.push({sec:'crisis',name:String(t.name),parent:String(t.parent||''),terms:t.terms||[],description:String(t.description||''),why:String(t.why||''),by:String(t.proposedBy||''),src:'sheet'});});
  T.filter(t=>t.sec===s&&t.status==='proposed'&&!out.some(o=>o.sec===s&&k(o.name)===k(t.name))).forEach(t=>out.push({...t,src:'ctl'}));});
 return out;}
function asPropEvidence(t){const re=typeof monTermRe==='function'?monTermRe(t):null;if(!re)return [];
 if(t.sec==='crisis'&&typeof monRetrieve==='function'){try{return monRetrieve(t).map(o=>({title:o.title,date:o.iso||o.date||''}));}catch(e){return [];}}
 const out=[];ctlIndex().forEach(it=>{if(it.sec!==t.sec)return;const f=ctlFields(it,it.x);if(re.test(f.title+' '+f.text+' '+f.src))out.push({title:f.title,date:f.date||f.dateText});});
 return out.sort((a,b)=>String(b.date).localeCompare(String(a.date)));}
function asPropHTML(t){const ev=asPropEvidence(t),clash=[...asParents(t.sec),...SIG_RISKS(),...AS_TOPIC_BASE.news,...AS_TOPIC_BASE.radar].some(x=>x.toLowerCase()===t.name.toLowerCase());
 const where=asParents(t.sec).includes(t.parent)?t.parent:'';
 return '<li class="as-prop" data-as-prop-item data-sec="'+esc(t.sec)+'" data-name="'+esc(t.name)+'" data-parent="'+esc(where)+'" data-description="'+esc(t.description)+'">'+
  '<div class="as-prop-top"><b>'+esc(t.name)+'</b><span class="as-prop-sec as-'+esc(t.sec)+'">'+esc(AS_SEC[t.sec].label+(where?' › '+where:''))+'</span>'+(t.by?'<span class="meta">'+esc(t.by)+'</span>':'')+'</div>'+
  (t.description?'<p>'+esc(t.description)+'</p>':'')+(t.why?'<p class="as-prop-why"><b>Why proposed</b> '+esc(t.why)+'</p>':'')+
  '<label class="as-prop-terms">Search terms<input data-as-prop-terms maxlength="400" value="'+esc((t.terms||[]).join(' | '))+'"></label>'+
  '<p class="meta as-prop-ev">'+(ev.length?'Would collect '+ev.length+' item'+(ev.length===1?'':'s')+' in this file now, newest: '+ev.slice(0,3).map(o=>'“'+esc(String(o.title).slice(0,90))+'”'+(o.date?' ('+esc(/^\d{4}-\d{2}-\d{2}$/.test(o.date)?displayDate(o.date):o.date)+')':'')).join(' · '):'No item in this file matches its search terms yet.')+'</p>'+
  (clash?'<p class="set-msg bad">The name matches an established topic, so it cannot be approved as a new one.</p>':!where?'<p class="set-msg bad">Its parent topic “'+esc(t.parent)+'” is not one of this section’s topics, so it cannot be approved as drafted.</p>':'')+
  '<div class="toolbar"><button type="button" class="ws-btn primary" data-as-prop="approve"'+(clash||!where?' disabled':'')+'>Approve</button><button type="button" class="ws-btn" data-as-prop="reject">Reject</button></div></li>';}
async function asPropDecide(el,act){const li=el.closest('[data-as-prop-item]');if(!li||!['approve','reject'].includes(act))return;
 const sec=li.dataset.sec,name=li.dataset.name,scope=dialog.dataset.asTopics||'';if(!AS_SEC[sec]||(scope&&scope!==sec))return;
 const p=asProposals([sec]).find(t=>t.name===name);if(!p)return;
 const inp=li.querySelector('[data-as-prop-terms]'),terms=String(inp?inp.value:'').split(/\s*[|\n]\s*/).map(x=>x.trim()).filter(x=>x.length>=2).slice(0,30);
 if(act==='approve'&&!asParents(sec).includes(p.parent)){asTopicDialog(scope,'“'+name+'” has no valid parent topic.',true);return;}
 let m='';try{m=await ctlSaveTopic({sec,name,parent:p.parent,terms:terms.length?terms:p.terms,description:p.description},act);}catch(e){asTopicDialog(scope,'Not saved: '+(e.message||e),true);return;}
 ctlReapply();render();asTopicDialog(scope,(act==='approve'?'Approved “'+name+'”: it is now a live topic in '+AS_SEC[sec].label+'. ':'Rejected “'+name+'”: kept as a record, shown nowhere. ')+m,false);}

/* ---------- topics: add one for any section; it shows in every topic choice and on that section's pages ---------- */
function asTopicDialog(sec,msg,bad){const secs=sec?[sec]:asSecs().filter(s=>s!=='front');const s0=secs[0],pr=asProposals(secs);
 const prop=pr.length?'<section class="as-t-sec as-t-prop"><h3>Proposed · awaiting approval <span class="meta">'+pr.length+'</span></h3><p class="meta">Drafted by the AI after the latest pull. A proposed topic feeds no page, filter or tag until it is approved here; the search terms can be changed first. A rejected topic is kept as a record only.</p><ul class="as-t-list">'+pr.map(asPropHTML).join('')+'</ul></section>':'';
 const list=secs.map(s=>{const t=(s==='crisis'?[...(DB.topics||[]).map(t=>({...t,sec:'crisis'})),...ctlTopicList().filter(x=>x.sec==='crisis'&&!(DB.topics||[]).some(y=>String(y.name).toLowerCase()===x.name.toLowerCase()))]:ctlTopicList().filter(t=>t.sec===s)).filter(x=>['active','retired'].includes(ctlTopicSt(x.status)));
  return '<section class="as-t-sec"><h3>'+esc(AS_SEC[s].label)+' <span class="meta">'+t.filter(x=>x.status!=='retired').length+' desk topic'+(t.length===1?'':'s')+'</span></h3>'+(t.length?'<ul class="as-t-list">'+t.map(x=>'<li class="'+(x.status==='retired'?'retired':'')+'"><b>'+esc(x.name)+'</b> <span class="meta">'+esc([x.parent,(x.terms||[]).length?'terms: '+x.terms.join(', '):''].filter(Boolean).join(' · '))+(x.status==='retired'?' · retired':'')+'</span> '+
   '<button type="button" class="link" data-as-topic-'+(x.status==='retired'?'restore':'retire')+'="'+esc(x.name)+'" data-sec="'+s+'" data-parent="'+esc(x.parent||'')+'" data-terms="'+esc((x.terms||[]).join(' | '))+'">'+(x.status==='retired'?'Restore':'Retire')+'</button></li>').join('')+'</ul>':'<p class="meta">None yet.</p>')+'</section>';}).join('');
 const parents=secs.map(s=>'<optgroup label="'+esc(AS_SEC[s].label)+'">'+asParents(s).map(p=>'<option value="'+esc(s+'|'+p)+'">'+esc(p)+'</option>').join('')+'</optgroup>').join('');
 show('Topics',(msg?'<p class="set-msg'+(bad?' bad':'')+'" role="status">'+esc(msg)+'</p>':'')+prop+'<form class="as-t-form" data-as-topic-form><h3>New topic</h3><p class="meta">A new topic appears in every topic choice in All Signals'+(secs.includes('crisis')?', on its Key topics page (Crisis)':'')+' and as a tag on matching items in '+secs.map(s=>AS_SEC[s].label).join(', ')+'. Items match by tag or by a search term.</p>'+
  '<div class="ws-grid"><label>Name<input name="name" required maxlength="60" placeholder="e.g. Hormuz shipping"></label><label>Sits under<select name="where">'+parents+'</select><small>Section and parent topic</small></label>'+
  '<label class="wide">Search terms<input name="terms" maxlength="400" placeholder="Separated by |, e.g. Hormuz | tanker | shipping lane"></label><label class="wide">Description<input name="description" maxlength="200"></label></div>'+
  '<div class="toolbar"><button type="submit" class="ws-btn primary">Add topic</button></div></form>'+list);
 dialog.dataset.asTopics=sec||'';}
async function asTopicAdd(fd,sec){const [s,parent]=String(fd.get('where')||'').split('|'),name=String(fd.get('name')||'').trim().replace(/\s+/g,' ');
 const terms=String(fd.get('terms')||'').split(/\s*[|\n]\s*/).map(x=>x.trim()).filter(x=>x.length>=2).slice(0,30),description=String(fd.get('description')||'').trim();
 if(!AS_SEC[s]||(sec&&s!==sec))return ['Choose where the topic sits.',true];
 if(name.length<2||name.length>60)return ['Give the topic a name of 2 to 60 characters.',true];
 const clash=[...asParents(s),...SIG_RISKS(),...(AS_TOPIC_BASE.news),...(AS_TOPIC_BASE.radar)].some(t=>t.toLowerCase()===name.toLowerCase());if(clash)return ['"'+name+'" is an established topic already.',true];
 const ex=s==='crisis'?(DB.topics||[]).some(t=>t.name.toLowerCase()===name.toLowerCase()):ctlTopicList().some(t=>t.sec===s&&t.name.toLowerCase()===name.toLowerCase());if(ex)return ['There is already a topic called "'+name+'".',true];
 if(!asParents(s).includes(parent))return ['Choose where the topic sits.',true];
 try{const m=await ctlSaveTopic({sec:s,name,parent,terms,description},'add');ctlReapply();render();return ['Added "'+name+'" to '+AS_SEC[s].label+'. '+m,false];}catch(e){return ['Not saved: '+(e.message||e),true];}}

/* ---------- changes ---------- */
async function ctlChange(key,fn){const cur=ctlRules().get(key),r=ctlRule(cur||{}),info=asInfo(key);
 r.t=r.t||info.title||'';r.sig=r.sig||[CTL_KIND[info.kind]||'Item',/^t:/.test(key)?'':key].filter(Boolean).join(' ');r.sec=r.sec||info.sec||'';
 if(fn(r,info)===false)return;
 try{asState.msg=await ctlSave(key,r);}catch(e){asState.msg='Not saved: '+(e.message||e);}
 ctlReapply();render();asState.msg='';}
const asScopeOf=el=>{const s=(el.closest('[data-as-scope]')||{}).dataset;return s?s.asScope||'':'';};
const asOwn=(scope,key)=>{if(!scope)return true;const it=ctlIndex().get(key);return it?it.sec===scope:scope==='crisis';};
function asOpen(key){const it=ctlIndex().get(key);if(!it)return;if(it.kind==='log'){libLogDetail(key);return;}
 openRecord(it.key);if(!dialog.open&&it.kind==='incident')navigate('#crisis/incident/'+it.key);}
document.addEventListener('click',e=>{
 const t=e.target.closest('[data-as-view],[data-as-sview],[data-as-pv],[data-as-area],[data-as-manage],[data-as-lane],[data-as-only],[data-as-withdraw],[data-as-act],[data-as-rm],[data-as-put],[data-as-open],[data-as-undo],[data-as-topic-new],[data-as-topic-retire],[data-as-topic-restore],[data-as-prop],[data-as-crit],[data-as-crit-reset],[data-as-more],[data-as-stat],[data-as-row],[data-as-find],[data-as-clear]');
 if(!t){const m=e.target.closest('[data-lib-set="mode"]');if(m&&asView.crisis){asCarry('crisis',asView.crisis,'');asView.crisis='';}return;}
 if(t.hasAttribute('data-as-row')){if(e.target.closest('button,a,input,label,select,textarea,form,.as-panel'))return;asOpen(t.dataset.asRow);return;}
 e.preventDefault();e.stopPropagation();const scope=asScopeOf(t);
 if(t.hasAttribute('data-as-clear')){asFs[scope||'']=AS_F0();asState.limit=60;render();return;}
 if(t.dataset.asView){asState.view=t.dataset.asView;if(asState.view==='preview'&&asSecs().includes(asF('').sec))asState.pv=asF('').sec;asState.open='';asState.limit=60;render();return;}
 if(t.dataset.asSview!==undefined&&t.hasAttribute('data-as-sview')){const [s,v]=t.dataset.asSview.split(':');if(!AS_SEC[s])return;asCarry(s,asView[s],v||'');asView[s]=v||'';asState.open='';asState.limit=60;render();return;}
 if(t.dataset.asPv){asState.pv=t.dataset.asPv;if(asF('').sec)asF('').sec=asState.pv;asState.open='';asState.limit=60;render();return;}
 if(t.dataset.asArea){asState.area[t.dataset.asSlot||'main']=t.dataset.asArea;asState.open='';asState.limit=60;render();return;}
 if(t.hasAttribute('data-as-more')){asState.limit+=60;render();return;}
 if(t.hasAttribute('data-as-stat')){const k=t.dataset.asStat,sc=t.dataset.asScope;
  const go=v=>{if(sc){asCarry(sc,asView[sc],v);asView[sc]=v;}else asState.view=v;};
  if(k==='aside')go('aside');else{Object.assign(asF(sc),{status:'',sev:k==='high'?'High':'',sec:k==='front'?'front':''});go('flow');}
  asState.limit=60;render();return;}
 if(t.dataset.asManage){const k=t.dataset.asManage,same=asState.open===k&&asState.scope===scope&&!t.dataset.asEditOpen;asState.open=same?'':k;asState.scope=scope;render();
  if(!same){const p=document.querySelector('[data-as-panel="'+CSS.escape(k)+'"]');if(p){p.scrollIntoView({block:'nearest'});if(t.dataset.asEditOpen){const i=p.querySelector('.as-p-edit input[name=title]');if(i)i.focus();}}}return;}
 if(t.dataset.asOpen){asOpen(t.dataset.asOpen);return;}
 if(t.dataset.asFind){const k=t.dataset.asFind;asFs['']={...AS_F0(),q:k};Object.assign(asState,{view:'flow',open:k,scope:'',limit:60});render();const p=document.querySelector('[data-as-panel="'+CSS.escape(k)+'"]');if(p)p.scrollIntoView({block:'nearest'});return;}
 if(t.hasAttribute('data-as-topic-new')){asTopicDialog(t.dataset.asTopicNew||'');return;}
 if(t.dataset.asProp){if(!t.disabled)asPropDecide(t,t.dataset.asProp);return;}
 if(t.hasAttribute('data-as-crit')){asCritDialog();return;}
 if(t.dataset.asCritReset){const l=t.dataset.asCritReset;ctlSaveCriteria(l,'').then(m=>{ctlCritCache=null;render();asCritDialog('Default wording restored for '+l+'. '+m,false);},e=>asCritDialog('Not saved: '+(e.message||e),true));return;}
 if(t.dataset.asTopicRetire||t.dataset.asTopicRestore){const retire=!!t.dataset.asTopicRetire,name=t.dataset.asTopicRetire||t.dataset.asTopicRestore,s=t.dataset.sec;
  ctlSaveTopic({sec:s,name,parent:t.dataset.parent||'',terms:ctlList(t.dataset.terms)},retire?'retire':'restore').then(m=>{ctlReapply();render();asTopicDialog(dialog.dataset.asTopics||'',(retire?'Retired "':'Restored "')+name+'". '+m);}).catch(err=>asTopicDialog(dialog.dataset.asTopics||'','Not saved: '+(err.message||err),true));return;}
 const key=t.dataset.key||t.dataset.asKey||t.dataset.asRm||t.dataset.asPut||t.dataset.asUndo||'';if(!key)return;
 if(t.dataset.asLane){if(t.disabled)return;asSecToggle(key,t.dataset.asLane,!t.classList.contains('is-on'),scope);return;}
 if(t.dataset.asOnly){const s=t.dataset.asOnly;if(!asSecOK(scope,s))return;const box=t.closest('.as-p-sec'),on=[...box.querySelectorAll('[data-as-page]')].filter(i=>i.checked).map(i=>i.dataset.asPage);
  const pick=on[0]||[...box.querySelectorAll('[data-as-page]')][0].dataset.asPage;ctlChange(key,r=>{r.only=[...r.only.filter(o=>ctlSecOf(o)!==s),pick];r.off=r.off.filter(o=>ctlSecOf(o)!==s);});return;}
 if(t.hasAttribute('data-as-withdraw')){if(scope)return;const i=+t.dataset.asWithdraw;ctlChange(key,(r,info)=>{r.to=r.to.filter((x,j)=>j!==i);if(!r.to.length)r.offSec=r.offSec.filter(s=>s!==info.sec);});return;}
 if(t.dataset.asRm){const a=t.dataset.area;if(!asSecOK(scope,ctlSecOf(a)))return;ctlChange(key,r=>{const s=ctlSecOf(a);if(r.only.some(o=>ctlSecOf(o)===s))r.only=r.only.filter(o=>o!==a);else if(!r.off.includes(a))r.off.push(a);});return;}
 if(t.dataset.asPut){const a=t.dataset.area,s=ctlSecOf(a);if(!asSecOK(scope,s))return;const pages=[...(ctlScan(s).get(key)||[])];
  ctlChange(key,r=>{r.off=r.off.filter(x=>x!==a);if(r.only.some(o=>ctlSecOf(o)===s)&&!r.only.includes(a))r.only=r.only.filter(o=>ctlSecOf(o)!==s);
   if(r.offSec.includes(s)){r.offSec=r.offSec.filter(x=>x!==s);r.off=[...new Set([...r.off,...pages.filter(x=>x!==a)])];}});return;}
 if(t.dataset.asUndo){if(!asOwn(scope,key))return;ctlChange(key,r=>{r.ed=null;r.tp=[];});return;}
 if(t.dataset.asAct){const act=t.dataset.asAct;
  if(act==='back'){ctlChange(key,r=>{if(!asOwn(scope,key))return false;r.a='';r.c='';});return;}
  if(!asOwn(scope,key)){ctlChange(key,r=>{if(!r.offSec.includes(scope))r.offSec.push(scope);});return;}   // an item sent in from elsewhere: off this section only
  ctlChange(key,r=>{r.a=act;r.c='';});if(asState.open===key)asState.open='';return;}
},true);
document.addEventListener('change',e=>{const t=e.target;
 if(t.matches('[data-as-f]')){const f=asF(asScopeOf(t)),k=t.dataset.asF;if(!(k in f))return;f[k]=String(t.value||'').slice(0,80);asState.limit=60;render();return;}
 if(!t.matches('[data-as-sec],[data-as-page],[data-as-front],[data-as-addkt]'))return;const key=t.dataset.key,scope=asScopeOf(t);if(!key)return;
 if(t.hasAttribute('data-as-sec')){asSecToggle(key,t.dataset.asSec,t.checked,scope);return;}
 if(t.hasAttribute('data-as-addkt')){const tp=t.dataset.asAddkt;if(!executiveRiskTypes.includes(tp)||!asOwn(scope,key)||(scope&&scope!=='crisis'))return;   // a Crisis signal added to (or taken off) a Key topics page
  ctlChange(key,(r,info)=>{const raw=((ctlIndex().get(key)||{}).x||{}).areas||[],cur=((r.ed||{}).areas||raw).filter(ctlAreaOK),nx=t.checked?[...new Set([...cur,tp])]:cur.filter(a=>a!==tp);
   r.off=r.off.filter(a=>a!==topicRoute(tp));const same=nx.slice().sort().join('|')===raw.filter(ctlAreaOK).slice().sort().join('|');const ed={...(r.ed||{})};if(same)delete ed.areas;else ed.areas=nx;r.ed=Object.keys(ed).length?ed:null;});return;}
 if(t.hasAttribute('data-as-page')){const a=t.dataset.asPage,s=ctlSecOf(a);if(!asSecOK(scope,s))return;
  const kt=!t.checked&&executiveRiskTypes.find(x=>topicRoute(x)===a);
  if(kt&&(((ctlRules().get(key)||{}).ed||{}).areas||[]).includes(kt)&&!((((ctlIndex().get(key)||{}).x||{}).areas)||[]).includes(kt)){ctlChange(key,r=>{const raw=((((ctlIndex().get(key)||{}).x||{}).areas)||[]).filter(ctlAreaOK);const ed={...r.ed,areas:r.ed.areas.filter(x=>x!==kt)};if(!ed.areas.length||ed.areas.slice().sort().join('|')===raw.slice().sort().join('|'))delete ed.areas;r.ed=Object.keys(ed).length?ed:null;});return;}
  ctlChange(key,r=>{const only=r.only.filter(o=>ctlSecOf(o)===s);if(only.length){const box=t.closest('.as-p-sec'),all=[...box.querySelectorAll('[data-as-page]')].map(i=>i.dataset.asPage);r.only=r.only.filter(o=>ctlSecOf(o)!==s);r.off=[...r.off.filter(o=>ctlSecOf(o)!==s),...all.filter(x=>x!==a&&!only.includes(x))];}
   if(t.checked)r.off=r.off.filter(x=>x!==a);else if(!r.off.includes(a))r.off.push(a);});return;}
 if(t.hasAttribute('data-as-front')){if(scope&&!(scope==='crisis'&&RM_SCOPE==='crisis'))return;const base=!!((ctlIndex().get(key)||{}).x||{}).frontOrder;ctlChange(key,r=>{r.front=t.checked===base?'':t.checked?'on':'off';});return;}
},true);
document.addEventListener('input',e=>{const t=e.target.closest('[data-as-q]');if(!t)return;asF(asScopeOf(t)).q=String(t.value||'').slice(0,200);asState.limit=60;
 clearTimeout(asState._t);asState._t=setTimeout(()=>{render();const i=document.querySelector('[data-as-q]');if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length);}},250);});
document.addEventListener('submit',e=>{const f=e.target.closest('[data-as-edit],[data-as-bin],[data-as-send],[data-as-topic-form],[data-as-crit-form]');if(!f)return;e.preventDefault();e.stopPropagation();
 if(f.hasAttribute('data-as-crit-form')){const l=f.dataset.level,t=String(new FormData(f).get('text')||'').trim();if(t&&t.length<20){asCritDialog('Give '+l+' a definition of at least 20 characters.',true);return;}ctlSaveCriteria(l,t).then(m=>{ctlCritCache=null;render();asCritDialog('Saved the '+l+' criteria. '+m,false);},err=>asCritDialog('Not saved: '+(err.message||err),true));return;}
 const fd=new FormData(f),scope=asScopeOf(f);
 if(f.hasAttribute('data-as-topic-form')){const sec=dialog.dataset.asTopics||'';asTopicAdd(fd,sec).then(([m,bad])=>asTopicDialog(sec,m,bad));return;}
 if(f.hasAttribute('data-as-bin')){const key=f.dataset.asBin,c=String(fd.get('c')||'').trim().slice(0,200);
  if(!asOwn(scope,key)){ctlChange(key,r=>{if(!r.offSec.includes(scope))r.offSec.push(scope);});return;}ctlChange(key,r=>{r.a='bin';r.c=c;});asState.open='';return;}
 if(f.hasAttribute('data-as-send')){if(scope)return;const key=f.dataset.asSend,[sec,x]=String(fd.get('to')||'').split('|');if(!AS_SEC[sec])return;const move=!!fd.get('move');
  ctlChange(key,(r,info)=>{const t={sec,...(sec==='news'?{stream:x}:sec==='radar'?{topic:x}:{topic:x})};if(!r.to.some(y=>JSON.stringify(y)===JSON.stringify(t)))r.to.push(t);if(move&&!r.offSec.includes(info.sec))r.offSec.push(info.sec);});return;}
 if(f.hasAttribute('data-as-edit')){const key=f.dataset.asEdit;if(!asOwn(scope,key))return;const it=ctlIndex().get(key);if(!it)return;const base=ctlFields(it,it.x),x0=it.x;
  const ed={},title=String(fd.get('title')||'').trim().slice(0,200),text=String(fd.get('text')||'').trim().slice(0,1500),level=fd.get('level');
  if(title&&title!==base.title)ed.title=title;if(text&&text!==base.text)ed.text=text;if(level&&level!==base.sev)ed.level=level;
  if(it.kind==='signal'||it.kind==='earlier'){const areas=fd.getAll('areas').filter(ctlAreaOK);if(areas.length&&areas.slice().sort().join('|')!==(x0.areas||[]).filter(ctlAreaOK).slice().sort().join('|'))ed.areas=areas;}
  if(it.kind==='news'||it.kind==='resolution'){const s=fd.get('stream'),s0=x0.stream||(it.kind==='resolution'?'resolution':'supervisory');if(s&&s!==s0)ed.stream=s;}
  if(it.kind==='radar'){const s=fd.get('rtopic'),s0=(((ctlRaw||DB).radarClassification||{})[it.key]||{}).topic==='resolution'?'resolution':'supervisory';if(s&&s!==s0)ed.rtopic=s;}
  const own=new Set(it.kind==='signal'||it.kind==='earlier'?(x0.deskTopics||[]):[]),tp=fd.getAll('tp').filter(n=>!own.has(n));
  ctlChange(key,r=>{r.ed=Object.keys(ed).length?ed:null;r.tp=tp;});return;}
},true);

/* ---------- styles for the sections, set once ---------- */
document.body.classList.add('as-ready');
