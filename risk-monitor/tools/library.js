/* ===== Research library: the pack's datasets, read from the workbook's library sheets =====
   Crisis Management: "2026 Signals" (#crisis/research, the 426-item log) and "Third parties" (#crisis/providers) join the tab bar.
   S&R News: Capital shows SREP 2026, the peer capital stack and P2R history; Decisions under challenge and Organigrams get
   their own layouts. Peers gains the capital tables and a results dossier. The watchlist keeps the desk's own research page. */
const LIB=()=>{const l=DB.library;return l&&Object.values(l).some(a=>a&&a.length)?l:((DB_EMBEDDED&&DB_EMBEDDED.library)||{});};
const libRows=k=>LIB()[k]||[];
const LIB_DEFAULT={cat:'All',sev:'',risk:'',board:'',ver:'',region:'',q:'',dt:'',year:'',month:'',day:'',limit:60,spGroup:'',spDes:'',spInc:'',spQ:'',caseRes:'',casePeer:'',orgQ:''};
const libState={...LIB_DEFAULT,org:'ECB',mode:'overview'};
try{const s=JSON.parse(localStorage.getItem('risk-monitor.library')||'{}');if(s.org)libState.org=s.org;}catch{}
const libSave=()=>{try{localStorage.setItem('risk-monitor.library',JSON.stringify({org:libState.org}));}catch{}};
const libNum=v=>v===''||v==null||isNaN(Number(v))?null:Number(v);
const LIB_ROUTES={'#crisis/research':'log','#crisis/providers':'suppliers','#news/capital':'capital','#news/decisions':'cases','#news/organisations':'people','#radar/monitoring':'regs'};
const allSignalsCombined=()=>activeRoute.split('?')[0]==='#crisis/signals'&&state.crisis.tab==='All signals'&&!crisisCalendarParams().get('topic');
const libRoute=()=>allSignalsCombined()?'log':LIB_ROUTES[activeRoute.split('?')[0]]||'';
const libPct=v=>v==null?'—':v.toFixed(2).replace(/\.?0+$/,'')+'%';
const libBp=v=>v==null?'—':(v>0?'+':'')+Math.round(v)+' bp';
const libDate=d=>/^\d{4}-\d{2}-\d{2}$/.test(d)?displayDate(d):d||'Undated';
const libSevTone=s=>({High:'red',Medium:'amber',Low:'green'}[s]||'');
const libVerified=v=>/^yes/i.test(v||'');
const libLink=(label,url)=>url?'<a class="link lib-src" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label||'Source')+' ↗</a>':'';
const libLines=v=>String(v||'').split(/\r?\n/).map(l=>l.trim()).filter(Boolean).map(l=>{const i=l.indexOf(' | ');return i<0?[l,'']:[l.slice(0,i),l.slice(i+3)];});
const libNorm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/\b(groupe?|groep|group|banco|bank|sa|plc|ag)\b/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const LIB_CAT_COL={'Geopolitics':'#2F6FB0','Macro/markets':'#0E7C86','Supervisory':'#5A6270','Policy':'#7A7A00','Bank disclosure':'#357266','Rating action':'#9C4A1A','Failure/Resolution':'#8F0A1E','Operational disruption':'#C25E00','Santander':'#C8102E','Cyber':'#6B4FA0','AI risk':'#3B5BA9','Fraud':'#A23B72','AML/Enforcement':'#5A5A5A','Third party':'#B5651D'};
const libCatCol=c=>LIB_CAT_COL[c]||'#5A6270';
const LIB_CAT_NOTE={'Bank disclosure':'Peer & results dossier','Rating action':'Ratings tracker','Failure/Resolution':'Failure tracker','Macro/markets':'Markets & macro','Santander':'Santander dossier','Geopolitics':'Geopolitics archive','Third party':'Third-party incidents'};

const libSevBar=rows=>{const n=rows.length||1,c=s=>rows.filter(x=>x.severity===s).length;
 return '<span class="lib-sevbar" aria-hidden="true"><i style="width:'+c('High')/n*100+'%;background:#b42318"></i><i style="width:'+c('Medium')/n*100+'%;background:#c27c00"></i><i style="width:'+c('Low')/n*100+'%;background:#8a9099"></i></span>';};

/* ---------- Crisis navigation: the desk's tabs plus the two library views ---------- */
crisisNavigation=function(){
 // the desk's five tabs; the 2026 archive sits under All Signals, the provider register under Incidents → Third party
 const v=libRoute()==='log'?'breakdown':libRoute()==='suppliers'?'incidents':crisisView();
 const current=crisisTopic()==='Countries'?'map':crisisTopic()==='Peers'||crisisIncident()?'incidents':crisisTopic()?'executive':v;
 return '<div class="crisis-nav-dock"><nav class="radar-navigation crisis-navigation" aria-label="Crisis Management views">'+
 [['executive','#crisis','Executive view'],['incidents','#crisis/incidents','Incidents'],['calendar','#crisis/calendar','Calendar'],['map','#crisis/map','Map'],['breakdown','#crisis/signals','All Signals']].map(([view,href,label])=>
 '<a href="'+href+'"'+(view==='breakdown'?' data-crisis-topic="All signals"':'')+(current===view?' aria-current="page"':'')+'>'+label+'</a>').join('')+'</nav></div>';
};

/* ---------- All Signals: this edition's desk-rated signals and the 2026 archive in one view ----------
   High-level: read-first, category tiles and a timeline (years → months → days). Detailed: the list. Year / Month / Day
   filters apply to both. Edition signals keep their record card (risk tags, Board tag, Add to report). */
const ED_SEV={Critical:'High',High:'High',Watch:'Medium',Low:'Low'};
const SEV_GROUP={High:'High',Medium:'Watch',Low:'Low'},SEV_RANK={Critical:0,High:1,Watch:2,Medium:2,Low:3};
const MONTH_NAMES=['January','February','March','April','May','June','July','August','September','October','November','December'];
function allSignalRows(){
 const ed=signals.map(s=>({kind:'edition',src:s,id:s.id,date:String(s.published||'').slice(0,10),category:'This edition',severity:ED_SEV[s.level]||'Low',
  region:(s.santanderCountries&&s.santanderCountries[0])||(s.geos||[])[0]||'',regions:s.geos||[],verified:'Yes (desk edition)',
  find:[s.title,s.text,s.reason,(s.geos||[]).join(' '),s.source,(s.peers||[]).join(' ')].join(' ').toLowerCase()}));
 const ar=libRows('log').map(x=>({kind:'archive',src:x,id:'A'+x.id,date:String(x.date||''),category:x.category,severity:x.severity,region:x.region,regions:[x.region],verified:x.verified,
  find:[x.headline,x.entity,x.region,x.crisis,x.sub,x.source,x.category].join(' ').toLowerCase()}));
 return ed.concat(ar);
}
const isoDay=d=>/^\d{4}-\d{2}-\d{2}/.test(d)?d.slice(0,10):/^\d{4}-\d{2}/.test(d)?d.slice(0,7):/^\d{4}/.test(d)?d.slice(0,4):'';
function libLogHits(skip){
 const f=libState,q=f.q.trim().toLowerCase();
 return allSignalRows().filter(x=>{const d=isoDay(x.date);
  return (skip==='cat'||f.cat==='All'||x.category===f.cat)&&(skip==='sev'||!f.sev||x.severity===f.sev)&&(!f.region||x.regions.includes(f.region))
   &&(!f.ver||(f.ver==='yes')===libVerified(x.verified))&&(!q||x.find.includes(q))&&(!f.dt||(x.kind==='edition'&&(x.src.deskTopics||[]).includes(f.dt)))
   &&(skip==='date'||((!f.year||d.slice(0,4)===f.year)&&(!f.month||d.slice(5,7)===f.month)&&(!f.day||d.slice(8,10)===f.day)));})
  .sort((a,b)=>isoDay(b.date).localeCompare(isoDay(a.date))||(a.kind==='edition'?-1:1));
}
function libDateBits(rows,depth){   // the timeline's units: years, months of a year, or days of a month
 const f=libState,key=d=>depth==='year'?d.slice(0,4):depth==='month'?d.slice(5,7):d.slice(8,10);
 const pre=depth==='year'?'':depth==='month'?f.year:f.year+'-'+f.month;
 const units=[...new Set(rows.map(x=>isoDay(x.date)).filter(d=>d.length>=(depth==='day'?10:depth==='month'?7:4)&&d.startsWith(pre)).map(key))].sort();
 if(depth==='day'){const last=new Date(Date.UTC(+f.year,+f.month,0)).getUTCDate();return Array.from({length:last},(_,i)=>String(i+1).padStart(2,'0'));}
 return units;
}
function libLogRecord(x){
 return '<article class="record lib-record" style="--cc:'+libCatCol(x.category)+'"><div><div class="meta">'+esc(libDate(x.date))+'</div><span class="lib-region">'+esc(x.region||'')+'</span></div><div>'+
  '<h3>'+esc(x.headline)+'</h3>'+(x.crisis?'<p>'+esc(x.crisis)+'</p>':'')+
  '<div class="lib-tags"><span class="status '+libSevTone(x.severity)+'"><span class="dot"></span>'+esc(x.severity||'—')+'</span><span class="lib-cat">'+esc(x.category)+'</span>'+(x.sub?'<span class="lib-sub">'+esc(x.sub)+'</span>':'')+
  (x.entity?'<strong class="lib-entity">'+esc(x.entity)+'</strong>':'')+libLink(x.source,x.url)+(x.checkUrl?libLink('Checked: '+(x.checkLabel||'source'),x.checkUrl):'')+(libVerified(x.verified)?'':'<span class="lib-unverified" title="'+esc(x.verified)+'">Unverified</span>')+'</div></div>'+
  '<div class="record-actions"><button data-lib-open="'+esc(x.id)+'">Details ↗</button></div></article>';
}
function libLogView(){
 const all=allSignalRows(),f=libState,hits=libLogHits(),base=libLogHits('cat');
 const cats=['This edition',...[...new Set(libRows('log').map(x=>x.category))].sort((a,b)=>all.filter(x=>x.category===b).length-all.filter(x=>x.category===a).length)];
 const col=c=>c==='All'?'#18191b':c==='This edition'?'#12594e':libCatCol(c);
 const tile=(c,rows)=>'<button class="tile lib-cat-tile'+(f.cat===c?' active':'')+'" style="--cc:'+col(c)+'" data-lib-set="cat" data-value="'+esc(c)+'" aria-pressed="'+(f.cat===c)+'"><span class="eyebrow">'+esc(c==='All'?'All signals':c)+'</span><span class="num">'+rows.length+'</span>'+(c==='This edition'?'<small>Desk-rated · '+esc(crisisEdition.label)+'</small>':LIB_CAT_NOTE[c]?'<small>'+esc(LIB_CAT_NOTE[c])+'</small>':'')+libSevBar(rows)+'</button>';
 // timeline: years, or the months of the chosen year, or the days of the chosen month
 const tRows=libLogHits('date').filter(x=>(!f.year||isoDay(x.date).startsWith(f.year))&&(!f.month||isoDay(x.date).slice(5,7)===f.month));
 const depth=!f.year?'year':!f.month?'month':'day',units=libDateBits(allSignalRows(),depth);
 const inUnit=(x,u)=>{const d=isoDay(x.date);return depth==='year'?d.slice(0,4)===u:depth==='month'?d.slice(0,7)===f.year+'-'+u:d.slice(0,10)===f.year+'-'+f.month+'-'+u;};
 const max=Math.max(1,...units.map(u=>tRows.filter(x=>inUnit(x,u)).length));
 const label=u=>depth==='year'?u:depth==='month'?MONTH_NAMES[+u-1].slice(0,3):String(+u);
 const field=depth==='year'?'year':depth==='month'?'month':'day',curSel=f[field];
 const timeline='<div class="lib-timeline'+(depth==='day'?' days':'')+'" role="group" aria-label="Signals by '+depth+'">'+units.map(u=>{const rows=tRows.filter(x=>inUnit(x,u)),h=c=>rows.filter(x=>x.severity===c).length/max*100;
  return '<button data-lib-date="'+field+'" data-value="'+(curSel===u?'':u)+'" aria-pressed="'+(curSel===u)+'" class="'+(curSel===u?'active':'')+'"'+(rows.length?'':' disabled')+'><span class="lib-col"><i style="height:'+h('Low')+'%;background:#8a9099"></i><i style="height:'+h('Medium')+'%;background:#c27c00"></i><i style="height:'+h('High')+'%;background:#b42318"></i></span><small>'+label(u)+(rows.length?' · '+rows.length:'')+'</small></button>';}).join('')+'</div>';
 const crumbs=[f.year&&'<button class="link" data-lib-date="year" data-value="">All years</button>',f.month&&'<button class="link" data-lib-date="month" data-value="">'+esc(f.year)+'</button>'].filter(Boolean).join(' › ');
 // filter bar: view switch, the desk's signal tabs, date and other filters
 const years=libDateBits(all,'year'),months=f.year?libDateBits(all,'month'):[],days=f.year&&f.month?libDateBits(all,'day'):[];
 const sel=(fld,lbl,opts,attr='data-lib-field')=>'<select aria-label="'+lbl+'" '+attr+'="'+fld+'">'+opts.map(([v,t])=>'<option value="'+esc(v)+'"'+(f[fld]===v?' selected':'')+'>'+esc(t)+'</option>').join('')+'</select>';
 const regions=[...new Set(all.flatMap(x=>x.regions).filter(Boolean))].sort();
 const tabs=['All signals','Board material',...executiveRiskTypes,santanderTopic,'Countries','Peers','Bank incidents','Edition history'];
 const controls='<div class="toolbar subnav" role="group" aria-label="Signal views"><span class="lib-mode" role="group" aria-label="View">'+[['overview','High-level'],['detail','Detailed']].map(([m,l])=>'<button class="pill'+(f.mode===m?' active':'')+'" aria-pressed="'+(f.mode===m)+'" data-lib-set="mode" data-value="'+m+'">'+l+'</button>').join('')+'</span>'+
  tabs.map(t=>'<button class="pill'+(t==='All signals'?' active':'')+'" aria-pressed="'+(t==='All signals')+'" data-tab="'+esc(t)+'">'+esc(t)+'</button>').join('')+'</div>'+
  '<div class="toolbar">'+sel('year','Year',[['','All years'],...years.map(y=>[y,y])],'data-lib-date')+sel('month','Month',[['',f.year?'All months':'Month'],...months.map(m=>[m,MONTH_NAMES[+m-1]])],'data-lib-date')+sel('day','Day',[['',f.month?'All days':'Day'],...days.map(d=>[d,String(+d)])],'data-lib-date')+
  sel('ver','Verification',[['','Verified and unverified'],['yes','Verified only'],['no','Unverified only']])+
  sel('region','Region',[['','All regions'],...regions.map(r=>[r,r])])+'<input type="search" placeholder="Search entity, headline, region…" aria-label="Search all signals" data-lib-q value="'+esc(f.q)+'"></div>';
 const nEd=all.filter(x=>x.kind==='edition').length,nAr=all.length-nEd,high=all.filter(x=>x.severity==='High').length,unver=all.filter(x=>!libVerified(x.verified)).length;
 const scope=[f.day&&String(+f.day),f.month&&MONTH_NAMES[+f.month-1],f.year].filter(Boolean).join(' ')||'All dates';
 const list=sigListHTML(hits,(f.cat==='All'?'All signals':f.cat)+' · '+scope,x=>x.kind==='edition'&&x.src.pdf?'<span class="sig-mark" title="In the published PDF report">In report</span>':'');
 const overview='<section class="panel lib-readfirst"><div class="eyebrow">Read first</div><p><strong>'+all.length+'</strong> signals: <strong>'+nEd+'</strong> desk-rated in the '+esc(crisisEdition.label)+' edition and <strong>'+nAr+'</strong> in the 2026 research archive. <strong>'+high+'</strong> are High or Critical; <strong>'+unver+'</strong> archive items are unverified and need checking before use. Archive severity is the pack’s High / Medium / Low.</p></section>'+
  '<div class="lib-cat-grid">'+tile('All',base)+cats.map(c=>tile(c,base.filter(x=>x.category===c))).join('')+'</div>'+
  '<div class="lib-timeline-head"><h3>'+esc(depth==='year'?'By year':depth==='month'?f.year+' by month':MONTH_NAMES[+f.month-1]+' '+f.year+' by day')+'</h3>'+(crumbs?'<span class="lib-crumbs">'+crumbs+'</span>':'')+'</div>'+timeline+
  '<p><button class="action" data-lib-set="mode" data-value="detail">Show the '+hits.length+' signals in detail →</button></p>';
 return '<div class="section">'+stickyFilters('All Signals filters',controls)+(f.mode==='detail'?list:overview)+'</div>';
}
/* the signal list: severity, headline, source, date; sorted by severity; severity pills with counts */
const sevLabel=x=>x.kind==='edition'?x.src.level:x.severity==='Medium'?'Watch':x.severity;
const sevGroup=x=>SEV_GROUP[x.severity]||'Low';
const sevRank=x=>SEV_RANK[sevLabel(x)]??4;
function sigRowHTML(x,actions,extra){
 const sev=sevLabel(x)||'—',head=x.kind==='edition'?(x.src.shortTitle||x.src.title):x.src.headline;
 const src=x.kind==='edition'?x.src.source:x.src.source,date=isoDay(x.date)?displayDate(isoDay(x.date)).replace(/ \d{4}$/,''):(x.date||'');
 const chips=x.kind==='edition'?riskTypes(x.src).slice(0,2).concat(x.src.deskTopics||[]).map(t=>'<span class="sig-chip">'+esc(t)+'</span>').join(''):'<span class="sig-chip">'+esc(x.category)+'</span>';
 return '<article class="sig-row sev-'+esc(sev.toLowerCase())+'" data-sig-open="'+esc(x.kind==='edition'?x.src.id:x.id)+'" data-kind="'+x.kind+'"><div class="sig-sev"><i></i>'+esc(sev.toUpperCase())+'</div>'+
  '<div class="sig-main"><h3>'+esc(head)+'</h3><div class="sig-chips">'+chips+(extra||'')+'</div></div><div class="sig-src">'+esc(src||'')+'</div><div class="sig-date">'+esc(date)+'</div><div class="sig-actions">'+(actions?actions(x):'')+'</div></article>';
}
function sigListHTML(hits,title,actions,extra,baseRows){
 const f=libState,groups=['High','Watch','Low'],base=baseRows||libLogHits('sev');
 const pills='<div class="sig-pills" role="group" aria-label="Severity">'+[['','All',base.length],...groups.map(g=>[g==='Watch'?'Medium':g,g,base.filter(x=>sevGroup(x)===g).length])].map(([v,l,n])=>'<button class="sig-pill'+(f.sev===v?' active':'')+'" data-lib-set="sev" data-value="'+v+'" aria-pressed="'+(f.sev===v)+'">'+l+' <small>'+n+'</small></button>').join('')+'</div>';
 const rows=hits.slice().sort((a,b)=>sevRank(a)-sevRank(b)||isoDay(b.date).localeCompare(isoDay(a.date)));
 return '<section class="panel sig-panel">'+pills+'<div class="sectionhead"><h2>'+esc(title)+'</h2><span class="meta">'+rows.length+' · sorted by severity</span></div>'+
  (rows.length?'<div class="sig-list">'+rows.slice(0,f.limit).map(x=>sigRowHTML(x,actions,extra&&extra(x))).join('')+'</div>'+(rows.length>f.limit?'<p><button class="action" data-lib-more>Show '+Math.min(60,rows.length-f.limit)+' more of '+(rows.length-f.limit)+'</button></p>':''):'<p>No signals match these filters.</p>')+'</section>';
}
document.addEventListener('click',e=>{const r=e.target.closest('[data-sig-open]');if(!r||e.target.closest('button,a,input,label,select,textarea,summary,details'))return;
 if(r.dataset.kind==='edition')openRecord(r.dataset.sigOpen);else libLogDetail(r.dataset.sigOpen);});
function libLogDetail(id){
 const x=libRows('log').find(r=>String(r.id)===String(id).replace(/^A/,''));if(!x)return;
 const rows=[['Date',libDate(x.date)],['Region',x.region],['Category',x.category],['Sub-category',x.sub],['Entity',x.entity],['Crisis or exposure',x.crisis],['Severity (pack)',x.severity],['Verification',x.verified],['Desk source check',x.checkNote],['Baseline ID',x.id]].filter(r=>r[1]);
 show(esc(x.headline),'<table class="set-table"><tbody>'+rows.map(([k,v])=>'<tr><th>'+esc(k)+'</th><td>'+esc(v)+'</td></tr>').join('')+'</tbody></table>'+(x.url?'<section class="brief-documents"><h3>Sources</h3>'+documentLink([x.source||'Source',x.url])+(x.checkUrl?documentLink([x.checkLabel||'Source check',x.checkUrl]):'')+'</section>':''));
}

/* ---------- Supplier register ---------- */
const LIB_SP_GROUPS=[['Cloud & hosting',/cloud|data cent|cdn/i],['Core banking & software',/core|software|saas|erp|crm|itsm|productivity|wealth|platform|digital/i],['Payments & market infrastructure',/payment|card|messag|p2p|csd|ccp|settlement|fmi|scheme/i],['Market data & ratings',/market data|rating|indices|credit data/i],['Cyber & identity',/cyber|identity/i],['KYC, AML & fraud',/kyc|aml|fraud/i],['IT outsourcing & BPO',/outsourc|bpo|cx|intra-group/i],['Telecoms',/telecom/i],['AI',/\bai\b/i]];
const libSpGroup=p=>(LIB_SP_GROUPS.find(([,re])=>re.test(p.category))||['Other'])[0];
const libYes=v=>/^yes/i.test(v||'');
const libInc=p=>p.incidents&&!/^none/i.test(p.incidents);
const libSantander=p=>/santander/i.test(p.clients+' '+p.note);
function libSpHits(){
 const f=libState,q=f.spQ.trim().toLowerCase();
 return libRows('providers').filter(p=>(!f.spGroup||libSpGroup(p)===f.spGroup)&&(!f.spInc||(f.spInc==='yes'?libInc(p):f.spInc==='santander'?libSantander(p):!libInc(p)))
  &&(!f.spDes||(f.spDes==='dora'?libYes(p.dora):f.spDes==='uk'?libYes(p.uk):f.spDes==='both'?libYes(p.dora)&&libYes(p.uk):!libYes(p.dora)&&!libYes(p.uk)))
  &&(!q||Object.values(p).join(' ').toLowerCase().includes(q)));
}
const libBadge=(v,label)=>libYes(v)?'<span class="lib-badge yes" title="'+esc(v)+'">'+label+'</span>':'<span class="lib-badge" title="'+esc(v||'')+'">'+esc((v||'—').replace(/\s*\(.*$/,''))+'</span>';
function libSuppliersView(){
 const all=libRows('providers'),hits=libSpHits(),f=libState;
 const kpi=(n,label,set,val,col)=>'<button class="tile lib-kpi'+(f[set]===val?' active':'')+'" style="--cc:'+col+'" data-lib-set="'+set+'" data-value="'+(f[set]===val?'':val)+'" aria-pressed="'+(f[set]===val)+'"><span class="eyebrow">'+label+'</span><span class="num">'+n+'</span></button>';
 const sel=(field,label,opts)=>'<select aria-label="'+label+'" data-lib-field="'+field+'">'+opts.map(([v,t])=>'<option value="'+esc(v)+'"'+(f[field]===v?' selected':'')+'>'+esc(t)+'</option>').join('')+'</select>';
 const controls='<div class="toolbar">'+sel('spGroup','Category',[['','All categories'],...[...LIB_SP_GROUPS.map(g=>g[0]),'Other'].map(g=>[g,g])])+
  sel('spDes','Designation',[['','Any designation'],['dora','DORA critical ICT provider'],['uk','UK critical third party'],['both','Both'],['none','Neither']])+
  sel('spInc','Incidents',[['','All providers'],['yes','2026 incident recorded'],['no','No 2026 incident'],['santander','Santander named as client']])+
  '<input type="search" placeholder="Search provider, service, bank…" aria-label="Search supplier register" data-lib-q="spQ" value="'+esc(f.spQ)+'"></div>';
 return '<div class="crisis-back"><a href="#crisis/incidents?group=Third%20party">← Third-party incidents</a></div><section class="panel lib-readfirst"><div class="eyebrow">Third-party register</div><p>Critical third parties to banks: designation under DORA and the UK regime, concentration and 2026 incidents. Designations come from the pack; check them against the '+libLink('EU DORA oversight list','https://www.eba.europa.eu/activities/direct-supervision-and-oversight/digital-operational-resilience-act/dora-oversight')+' and the '+libLink('UK critical third-party announcement','https://www.bankofengland.co.uk/news/2026/july/uk-financial-regulators-to-begin-overseeing-critical-third-parties-announced-by-hmt')+'.</p></section><div class="lib-kpis">'+kpi(all.length,'Providers','spDes','','#18191b')+kpi(all.filter(p=>libYes(p.dora)).length,'DORA critical ICT','spDes','dora','#2F6FB0')+kpi(all.filter(p=>libYes(p.uk)).length,'UK critical third party','spDes','uk','#6B4FA0')+
  kpi(all.filter(libInc).length,'2026 incident recorded','spInc','yes','#b42318')+kpi(all.filter(libSantander).length,'Santander named','spInc','santander','#C8102E')+'</div>'+
  '<div class="section">'+stickyFilters('Supplier register filters',controls)+'<section class="panel"><div class="sectionhead"><h2>Supplier register</h2><span class="meta">'+hits.length+' providers</span></div>'+
  (hits.length?'<div class="tablebox lib-table"><table><thead><tr><th>Provider</th><th>Category</th><th>Services to banks</th><th>Notable bank clients</th><th>DORA</th><th>UK CTP</th><th>2026 incidents</th><th>Concentration</th><th>Source</th></tr></thead><tbody>'+
  hits.map(p=>'<tr class="'+(libInc(p)?'lib-hot':'')+'"><td><strong>'+esc(p.name)+'</strong><div class="meta">'+esc(p.hq)+'</div></td><td><span class="lib-cat">'+esc(libSpGroup(p))+'</span><div class="meta">'+esc(p.category)+'</div></td><td>'+esc(p.services)+'</td><td>'+esc(p.clients)+'</td><td>'+libBadge(p.dora,'CTPP')+'</td><td>'+libBadge(p.uk,'CTP')+'</td><td>'+esc(p.incidents)+'</td><td>'+esc(p.note)+'</td><td>'+libLink('Link',p.url)+'</td></tr>').join('')+
  '</tbody></table></div>':'<p>No providers match these filters.</p>')+'</section></div>';
}

/* ---------- Peer capital (Peers view and Supervision) ---------- */
const LIB_PARTS=[['p1','Pillar 1 CET1','#1f3a5f'],['p2r','P2R in CET1','#C8102E'],['ccb','Conservation buffer','#8b8378'],['sys','G-SIB / O-SII','#c27c00'],['ccyb','Countercyclical','#3d7f8a'],['oth','Systemic risk / other','#bdb5a8']];
function libCapital(){
 return libRows('capital').map(b=>{const o={...b,me:/^true$/i.test(b.me)};['cet1','req27','req26','tcr27',...LIB_PARTS.map(p=>p[0])].forEach(k=>o[k]=libNum(b[k]));o.head=o.cet1!=null&&o.req27!=null?(o.cet1-o.req27)*100:null;return o;})
  .sort((a,b)=>(b.head??-1e9)-(a.head??-1e9));
}
function libCapitalPanel(only){
 const banks=libCapital().filter(b=>!only||b===only||libNorm(b.name)===libNorm(only.name));if(!banks.length)return '';
 const scale=Math.max(16,...banks.map(b=>b.cet1||0))+1,w=v=>(v/scale*100).toFixed(2)+'%';
 const asOf=(libRows('srep').find(r=>/^SREP/.test(r.section))||{}).section||'';
 const chart='<div class="lib-stack">'+banks.map(b=>{
  const parts=b.req27!=null?LIB_PARTS.filter(([k])=>b[k]).map(([k,label,col])=>'<i style="width:'+w(b[k])+';background:'+col+'" title="'+esc(label)+' '+libPct(b[k])+'"></i>').join(''):'<span class="lib-stack-na">2027 requirement not public</span>';
  return '<div class="lib-stack-row'+(b.me?' me':'')+'"><div><strong>'+esc(b.name)+'</strong><div class="meta">'+esc(b.sub)+'</div></div><div class="lib-stack-bar">'+parts+
   (b.req27!=null&&b.cet1!=null?'<span class="lib-head-line" style="left:'+w(b.req27)+';width:'+w(b.cet1-b.req27)+'"></span>':'')+(b.cet1!=null?'<span class="lib-tick" style="left:'+w(b.cet1)+'"><b>'+libPct(b.cet1)+'</b></span>':'')+'</div>'+
   '<div class="lib-head"><strong>'+(b.head!=null?Math.round(b.head)+' bp':'—')+'</strong><small>'+(b.head!=null?'headroom':esc(b.conf))+'</small></div></div>';
 }).join('')+'</div>';
 const legend='<div class="lib-legend">'+LIB_PARTS.map(([,label,col])=>'<span><i style="background:'+col+'"></i>'+esc(label)+'</span>').join('')+'<span><i class="tick"></i>CET1 ratio, latest</span><span><i class="dash"></i>Headroom to MDA trigger</span></div>';
 const table='<div class="tablebox lib-table"><table><thead><tr><th>Bank</th><th>CET1</th><th>As of</th><th>CET1 req. 2027</th><th>CET1 req. 2026</th><th>Change</th><th>Headroom</th><th>Total capital req. 2027</th><th>Management target</th><th>How sourced</th><th>Sources</th></tr></thead><tbody>'+
  banks.map(b=>'<tr class="'+(b.me?'me':'')+'"><td><strong>'+esc(b.name)+'</strong><div class="meta">'+esc(b.sub)+'</div></td><td>'+libPct(b.cet1)+'</td><td>'+esc(b.cet1Src||'')+'</td><td>'+libPct(b.req27)+'</td><td>'+libPct(b.req26)+'</td><td>'+(b.req27!=null&&b.req26!=null?libBp((b.req27-b.req26)*100):'—')+'</td><td><strong>'+(b.head!=null?Math.round(b.head)+' bp':'—')+'</strong></td><td>'+libPct(b.tcr27)+'</td><td>'+esc(b.target||'')+'</td><td>'+esc(b.conf||'')+'</td><td>'+libLines(b.sources).map(([l,u])=>libLink(l,u)).join('<br>')+'</td></tr>').join('')+'</tbody></table></div>';
 return '<section class="panel lib-capital"><div class="sectionhead"><div><h2>Peer capital: 2027 CET1 requirement vs latest CET1</h2><p class="meta">'+esc(asOf)+' · bank disclosures</p></div></div>'+
  '<p>Each bar is the CET1 requirement the bank must meet from 1 January 2027, built from its parts. The black tick is the latest reported CET1 ratio; the dotted line between them is headroom to the MDA trigger, before Pillar 2 guidance.</p>'+legend+chart+table+(only?'':libP2RTable())+'</section>';
}
function libP2RTable(only){
 const rows=libRows('p2rHist').filter(r=>!only||libNorm(r.name)===libNorm(only));if(!rows.length)return '';
 const yrs=['2024','2025','2026','2027'];
 return '<h3 class="lib-h3">P2R history, '+yrs[0]+'–'+yrs[3]+'</h3><div class="tablebox lib-table"><table><thead><tr><th>Bank</th><th>Group</th>'+yrs.map(y=>'<th>P2R '+y+'</th>').join('')+'<th>'+yrs[0]+' → latest</th></tr></thead><tbody>'+
  rows.map(r=>{const v=yrs.map(y=>libNum(r['y'+y])),last=[...v].reverse().find(x=>x!=null),d=v[0]!=null&&last!=null?(last-v[0])*100:null;
   return '<tr class="'+(r.group==='Santander'?'me':'')+'"><td><strong>'+esc(r.name)+'</strong></td><td>'+esc(r.group||'')+'</td>'+v.map((x,i)=>'<td>'+(x==null?'<span class="meta">'+(i===3?'not yet published':'—')+'</span>':libPct(x))+'</td>').join('')+'<td class="'+(d>0?'lib-up':d<0?'lib-down':'')+'">'+(d==null?'—':d===0?'unchanged':libBp(d))+'</td></tr>';}).join('')+'</tbody></table></div>';
}
const libPeerMatch=(name,x)=>{const n=libNorm(name);return !!n&&(libNorm(x.entity).includes(n)||libNorm(x.headline).includes(n));};
function libDossier(name){
 const rows=libRows('log').filter(x=>['Bank disclosure','Rating action','Failure/Resolution','Supervisory','AML/Enforcement'].includes(x.category)&&(!name||libPeerMatch(name,x)))
  .sort((a,b)=>String(b.date).localeCompare(String(a.date)));
 if(!rows.length)return name?'':'';
 const shown=name?rows:rows.filter(x=>['Bank disclosure','Rating action'].includes(x.category));
 return '<section class="panel section lib-dossier"><div class="sectionhead"><div><h2>'+(name?esc(name)+': results, ratings and supervision':'Peer & results dossier')+'</h2><p class="meta">From the 2026 Signals log · '+shown.length+' items</p></div>'+
  '<a class="link" href="#crisis/research" data-lib-goto="'+(name?'':'Bank disclosure')+'" data-q="'+esc(name||'')+'">Open in 2026 Signals →</a></div>'+
  shown.slice(0,name?40:12).map(libLogRecord).join('')+(!name&&shown.length>12?'<p class="meta">'+(shown.length-12)+' more in 2026 Signals.</p>':'')+'</section>';
}
const exposureWorkspaceBase=exposureWorkspace;
exposureWorkspace=function(topic){
 let html=exposureWorkspaceBase(topic);
 if(topic!=='Peers'||isMentionView())return html;
 const selected=selectedExposure(exposureData(topic));
 let add;
 if(selected){const bank=libCapital().find(b=>libNorm(b.name)===libNorm(selected.label));add=(bank?libCapitalPanel(bank):'')+(libP2RTable(selected.label)?'<section class="panel section">'+libP2RTable(selected.label)+'</section>':'')+libDossier(selected.label);}
 else add=libCapitalPanel()+libDossier('');
 const i=html.indexOf('data-sfb-status'),j=i<0?-1:html.indexOf('</div></div>',i);
 return j<0?html+add:html.slice(0,j+12)+add+html.slice(j+12);
};

/* ---------- S&R News: Capital, Decisions under challenge, Organigrams ---------- */
function libSrepView(){
 const rows=libRows('srep'),sections=[...new Set(rows.map(r=>r.section))].filter(s=>s!=='Sources');
 const tile=r=>{const v=libNum(r.value),p=libNum(r.prev),d=v!=null&&p!=null?v-p:null;
  return '<article class="tile lib-kpi-static"><span class="eyebrow">'+esc(r.metric)+'</span><span class="num">'+esc(r.value)+'</span>'+(r.prev?'<small class="'+(d>0?'lib-up':d<0?'lib-down':'')+'">'+(d===0?'Unchanged':(d>0?'▲ ':'▼ ')+Math.abs(Math.round(d*100)/100))+' vs '+esc(r.prev)+' last year</small>':'')+(r.note?'<small>'+esc(r.note)+'</small>':'')+'</article>';};
 const srcs=rows.filter(r=>r.section==='Sources');
 return sections.map(s=>'<section class="panel section"><h2>'+esc(s)+'</h2><div class="lib-kpis">'+rows.filter(r=>r.section===s).map(tile).join('')+'</div></section>').join('')+
  (srcs.length?'<details class="panel section"><summary><strong>Sources ('+srcs.length+')</strong></summary><ol class="lib-sources">'+srcs.map(r=>'<li>'+libLink(r.value,r.note)+'</li>').join('')+'</ol></details>':'');
}
const LIB_RES_TONE={'Supervisor won':'green','Bank won':'red','Mixed':'amber','Pending':'amber'};
function libCaseHits(){const f=libState;return libRows('cases').filter(c=>(!f.caseRes||c.result===f.caseRes)&&(!f.casePeer||/^true$/i.test(c.peer))).sort((a,b)=>String(b.date).localeCompare(String(a.date)));}
function libCasesView(){
 const all=libRows('cases'),hits=libCaseHits(),f=libState,abor=libRows('srep').filter(r=>/Board of Review/.test(r.section));
 const results=[...new Set(all.map(c=>c.result))];
 const controls='<div class="toolbar"><select aria-label="Result" data-lib-field="caseRes"><option value="">All results</option>'+results.map(r=>'<option'+(f.caseRes===r?' selected':'')+'>'+esc(r)+'</option>').join('')+'</select>'+
  '<select aria-label="Parties" data-lib-field="casePeer"><option value="">All banks</option><option value="1"'+(f.casePeer?' selected':'')+'>Santander and peers only</option></select></div>';
 return (abor.length?'<section class="panel section"><h2>'+esc(abor[0].section)+'</h2><div class="lib-kpis">'+abor.map(r=>'<article class="tile lib-kpi-static"><span class="eyebrow">'+esc(r.metric)+'</span><span class="num">'+esc(r.value)+'</span></article>').join('')+'</div></section>':'')+
  '<div class="section">'+stickyFilters('ABOR Review filters',controls)+'<section class="panel"><div class="sectionhead"><h2>ABOR Review · supervisory decisions under challenge</h2><span class="meta">'+hits.length+' cases</span></div>'+
  (hits.length?'<div class="tablebox lib-table"><table><thead><tr><th>Date</th><th>Case</th><th>Parties</th><th>Question</th><th>Outcome</th><th>Result</th></tr></thead><tbody>'+
  hits.map(c=>'<tr class="'+(/santander/i.test(c.parties)?'me':'')+'"><td>'+esc(libDate(c.date))+'</td><td><a class="link lib-src" href="https://curia.europa.eu/juris/liste.jsf?num='+encodeURIComponent(c.case)+'" target="_blank" rel="noopener noreferrer"><strong>'+esc(c.case)+'</strong> ↗</a></td><td>'+esc(c.parties)+(/^true$/i.test(c.peer)?' <span class="lib-badge yes">Peer</span>':'')+'</td><td>'+esc(c.question)+'</td><td>'+esc(c.outcome)+'</td><td><span class="status '+(LIB_RES_TONE[c.result]||'')+'"><span class="dot"></span>'+esc(c.result)+'</span></td></tr>').join('')+'</tbody></table></div>':'<p>No cases match these filters.</p>')+'</section></div>';
}
function libPeopleView(){
 const ORG_FIRST=['ECB','SRB'],orgRank=o=>{const i=ORG_FIRST.findIndex(k=>String(o.org).toUpperCase().startsWith(k));return i<0?ORG_FIRST.length:i;};
 const orgs=libRows('orgs').map((o,i)=>[o,i]).sort((a,b)=>orgRank(a[0])-orgRank(b[0])||a[1]-b[1]).map(x=>x[0]),org=orgs.find(o=>o.org===libState.org)||orgs[0];if(!org)return '<p>No supervisor data in the workbook.</p>';
 const q=libState.orgQ.trim().toLowerCase(),match=p=>!q||Object.values(p).join(' ').toLowerCase().includes(q);
 const people=libRows('people').map((p,i)=>({...p,_i:i})).filter(p=>p.org===org.org);
 const tiers=[...new Set(people.map(p=>p.tier))],top=people.filter(p=>p.tier===tiers[0]&&match(p)),rest=people.filter(p=>p.tier!==tiers[0]);
 const groups=[...new Set(rest.map(p=>p.group))];
 const card=p=>'<button class="lib-person'+(p.flag?' flagged':'')+'" data-person="'+p._i+'">'+libAvatar(p)+'<strong>'+esc(p.unit||p.role)+'</strong><span>'+esc(p.name)+(p.deputies?' · dep. '+esc(p.deputies):'')+'</span>'+(p.flag?'<em>'+esc(p.flag)+'</em>':'')+'<small>'+esc(String(p.topics||'').split(' | ').slice(0,3).join(' · '))+'</small></button>';
 const controls='<div class="toolbar subnav" role="group" aria-label="Organisation">'+orgs.map(o=>'<button class="pill '+(o.org===org.org?'active':'')+'" aria-pressed="'+(o.org===org.org)+'" data-lib-org="'+esc(o.org)+'">'+esc(o.org)+'</button>').join('')+'</div>'+
  '<div class="toolbar"><input type="search" placeholder="Search name, unit or topic…" aria-label="Search people" data-lib-q="orgQ" value="'+esc(libState.orgQ)+'"></div>';
 return '<div class="section">'+stickyFilters('Who decides filters',controls)+
  '<section class="panel lib-readfirst"><div class="eyebrow">'+esc(org.orgName||org.org)+'</div><p>'+esc(org.summary)+'</p>'+(org.url?'<p>'+libLink('Official organisation chart',org.url)+'</p>':'')+(org.watch?'<p class="lib-watch"><strong>Watch list · </strong>'+esc(org.watch)+'</p>':'')+'</section>'+
  '<section class="panel section"><h2>'+esc(tiers[0]||'')+'</h2><div class="lib-people top">'+(top.map(p=>'<button class="lib-person lead" data-person="'+p._i+'">'+libAvatar(p,true)+'<small>'+esc(p.role)+'</small><strong>'+esc(p.name)+'</strong><span>'+esc(p.since)+'</span></button>').join('')||'<p class="meta">No match.</p>')+'</div></section>'+
  groups.map(g=>{const rows=rest.filter(p=>p.group===g&&match(p));if(!rows.length)return '';return '<details class="panel section lib-group" open><summary><strong>'+esc(g||rest.find(p=>p.group===g).tier)+'</strong> <span class="meta">'+rows.length+' unit'+(rows.length>1?'s':'')+'</span></summary><div class="lib-people">'+rows.map(card).join('')+'</div></details>';}).join('')+'</div>';
}
const libAvatar=(p,big)=>{const src=typeof leadershipPhotos!=='undefined'&&leadershipPhotos[p.name];return src?'<img class="lib-avatar'+(big?' big':'')+'" src="'+esc(src)+'" alt="">':'<span class="lib-avatar initials'+(big?' big':'')+'" aria-hidden="true">'+esc(String(p.name||'').split(/\s+/).filter(w=>/^[A-ZÁÉÍÓÚÑ]/.test(w)).slice(0,2).map(w=>w[0]).join(''))+'</span>';};
function libPerson(i){
 const p=libRows('people')[i];if(!p)return;
 const rows=[['Role',p.unit?p.role||'Head of unit':p.role],['Unit',p.unit],['Portfolio',p.group],['In post',p.since],['Term',p.term],['Deputies',p.deputies],['Nationality',p.nat],['Education',p.edu],['Flag',p.flag]].filter(r=>r[1]);
 const list=(t,v)=>v?'<h3>'+t+'</h3><ul>'+String(v).split(' | ').map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'';
 show(esc(p.name),libAvatar(p,true)+'<div class="meta">'+esc(p.org)+'</div><table class="set-table"><tbody>'+rows.map(([k,v])=>'<tr><th>'+esc(k)+'</th><td>'+esc(v)+'</td></tr>').join('')+'</tbody></table>'+
  (p.why?'<h3>Why it matters</h3><p>'+esc(p.why)+'</p>':'')+list('Portfolio and topics',p.topics)+list('Career',p.career)+(p.source?'<section class="brief-documents"><h3>Source</h3>'+documentLink(['Official profile',p.source])+'</section>':''));
}
/* ---------- routing, filter bar and events ---------- */
function libCapitalPage(){
 const tiles=libRows('srep').filter(r=>/^SREP/.test(r.section));
 return (tiles.length?'<section class="panel section"><h2>'+esc(tiles[0].section)+'</h2><div class="lib-kpis">'+tiles.map(r=>{const v=libNum(r.value),p=libNum(r.prev),d=v!=null&&p!=null?v-p:null;
  return '<article class="tile lib-kpi-static"><span class="eyebrow">'+esc(r.metric)+'</span><span class="num">'+esc(r.value)+'</span>'+(r.prev?'<small class="'+(d>0?'lib-up':d<0?'lib-down':'')+'">'+(d===0?'Unchanged':(d>0?'▲ ':'▼ ')+Math.abs(Math.round(d*100)/100))+' vs '+esc(r.prev)+' last year</small>':'')+'</article>';}).join('')+'</div></section>':'')+
  libCapitalPanel()+(()=>{const srcs=libRows('srep').filter(r=>r.section==='Sources');return srcs.length?'<details class="panel section"><summary><strong>Sources ('+srcs.length+')</strong></summary><ol class="lib-sources">'+srcs.map(r=>'<li>'+libLink(r.value,r.note)+'</li>').join('')+'</ol></details>':'';})();
}
const workspaceCombined=workspace;
workspace=function(key){
 if(key==='crisis'&&activeRoute.split('?')[0]==='#crisis/research'){activeRoute='#crisis/signals';state.crisis.tab='All signals';try{history.replaceState(null,'','#crisis/signals');}catch{}}   // the archive now lives in All Signals
 if(key!=='crisis'||!allSignalsCombined())return workspaceCombined(key);
 const route=activeRoute;activeRoute='#crisis/research';   // the research route draws the same frame (title, tabs, report cart)
 try{return workspaceCombined(key);}finally{activeRoute=route;}
};
const researchWorkspaceBase=researchWorkspace;
researchWorkspace=function(key){
 if(key==='baseline')return libLogView();
 if(key==='providers')return libSuppliersView();
 if(key==='capital')return libCapitalPage();
 if(key==='decisions')return libCasesView();
 if(key==='offices')return libPeopleView();
 return researchWorkspaceBase(key);
};
const libView=libRoute;
const LIB_FIELDS={log:[['cat',v=>v!=='All'&&v],['board',v=>v&&'Board material'],['risk',v=>v],['dt',v=>v&&'Desk topic: '+v],['year',v=>v],['month',v=>v&&MONTH_NAMES[+v-1]],['day',v=>v&&'Day '+(+v)],['sev',v=>v&&({High:'High / Critical',Medium:'Medium / Watch',Low:'Low'}[v])],['ver',v=>v&&(v==='yes'?'Verified only':'Unverified only')],['region',v=>v],['q',v=>v&&'“'+v+'”']],
 suppliers:[['spGroup',v=>v],['spDes',v=>v&&({dora:'DORA critical ICT',uk:'UK critical third party',both:'Both designations',none:'No designation'}[v])],['spInc',v=>v&&({yes:'2026 incident',no:'No 2026 incident',santander:'Santander named'}[v])],['spQ',v=>v&&'“'+v+'”']],
 cases:[['caseRes',v=>v],['casePeer',v=>v&&'Santander and peers']],people:[['orgQ',v=>v&&'“'+v+'”']]};
const sfbChipsBase=sfbChips;
sfbChips=function(){const v=libView(),fs=LIB_FIELDS[v];if(!v||v==='regs')return sfbChipsBase();return (fs||[]).map(([k,fn])=>[k,fn(libState[k])]).filter(c=>c[1]).map(([k,l])=>['lib:'+k,l]);};
const sfbCountBase=sfbCount;
sfbCount=function(){const v=libView();if(!v)return sfbCountBase();
 const n=v==='log'?libLogHits().length:v==='suppliers'?libSpHits().length:v==='cases'?libCaseHits().length:null;return n==null?'':n+' item'+(n===1?'':'s');};
const sfbClearBase=sfbClear;
sfbClear=function(field){
 if(!libView()||libView()==='regs')return sfbClearBase(field);
 const one=f=>{const k=f.replace(/^lib:/,'');if(k in LIB_DEFAULT)libState[k]=LIB_DEFAULT[k];};
 if(field==='all')sfbChips().forEach(([f])=>one(f));else one(field);
 libState.limit=60;render();
};
document.addEventListener('click',e=>{
 const t=e.target.closest('[data-lib-set],[data-lib-more],[data-lib-open],[data-lib-org],[data-person],[data-lib-goto]');if(!t)return;
 if(t.dataset.libSet){libState[t.dataset.libSet]=t.dataset.value;libState.limit=60;render();return;}
 if(t.hasAttribute('data-lib-more')){libState.limit+=60;render();return;}
 if(t.dataset.libOpen){libLogDetail(t.dataset.libOpen);return;}
 if(t.dataset.libOrg){libState.org=t.dataset.libOrg;libSave();render();return;}
 if(t.dataset.person){libPerson(Number(t.dataset.person));return;}
 if(t.hasAttribute('data-lib-goto')){Object.assign(libState,LIB_DEFAULT,{cat:t.dataset.libGoto||'All',q:t.dataset.q||'',mode:'detail'});}
});
document.addEventListener('change',e=>{const s=e.target.closest('[data-lib-field]');if(!s)return;libState[s.dataset.libField]=s.value;libState.limit=60;render();});
let libTyping;
document.addEventListener('input',e=>{const s=e.target.closest('[data-lib-q]');if(!s)return;const field=s.dataset.libQ||'q';libState[field]=s.value;libState.limit=60;
 clearTimeout(libTyping);libTyping=setTimeout(()=>{const pos=s.selectionStart;render();const n=document.querySelector('[data-lib-q'+(s.dataset.libQ?'="'+field+'"':'')+']');if(n){n.focus();try{n.setSelectionRange(pos,pos);}catch{}}},180);});

/* ===== Topic briefings as cards: status and date on their own row, headline, summary, key figures, Read more ===== */
intelTopicCards=function(topic,briefs){
 const groups=[...new Set(briefs.map(b=>b.group))],groupViews=topic==='Geopolitics';
 return groups.map(group=>{
  const rows=briefs.filter(b=>b.group===group).slice().sort((a,b)=>String(b.freshness?.date||'').localeCompare(String(a.freshness?.date||'')));
  const fresh=rows.filter(r=>r.freshness?.recent).length;
  const heading=groupViews?'<a href="'+esc(briefingRoute(topic,'',group))+'">'+esc(group)+' <span aria-hidden="true">→</span></a>':esc(group);
  return '<section class="section brief-group"><div class="brief-group-head"><h3>'+heading+'</h3><span class="meta">'+rows.length+' briefing'+(rows.length>1?'s':'')+(fresh?' · <b>'+fresh+' new this edition</b>':'')+'</span></div><div class="brief-grid">'+
   rows.map(b=>{const href=esc(briefingRoute(topic,b.title)),f=b.freshness;
    const more=b.source?'<div class="brief-more-wrap">'+documentLink(b.source)+'</div>':groupViews&&b.facts?inlineIntelligence(b.facts):'<a class="brief-more" href="'+href+'" aria-label="Read more about '+esc(b.title)+'">Read more <span aria-hidden="true">→</span></a>';
    return '<article class="brief-card'+(f?.recent?' fresh':'')+'"><div class="brief-card-meta">'+(f?'<span class="brief-flag">'+esc(f.label)+'</span>'+(f.date?'<time datetime="'+esc(f.date)+'">'+esc(displayDate(f.date))+'</time>':''):'')+'</div>'+
     '<h4><a href="'+href+'">'+esc(b.title)+'</a></h4>'+(b.summary?'<p>'+esc(b.summary)+'</p>':'')+more+'</article>';}).join('')+'</div></section>';
 }).join('');
};

/* keep the current tab in view on narrow screens */
const renderTabs=render;
render=function(){renderTabs();document.querySelectorAll('nav.crisis-navigation').forEach(n=>{const a=n.querySelector('[aria-current="page"]');if(a&&n.scrollWidth>n.clientWidth)n.scrollLeft=Math.max(0,a.offsetLeft-n.clientWidth/2+a.offsetWidth/2);});};

/* ===== Incidents page: the Bank incidents sheet joins the signal-based reports ===== */
const incidentReportsBase=incidentReports;
function bankIncidentGroup(v){
 const t=String(v.title||''),n=libNorm(t);
 if(/santander/i.test(t))return 'Santander';
 if(/redsys|pix|swift|visa|mastercard|processor|provider|vendor/i.test(t+' '+(v.type||'')))return 'Third party';
 return peerNames.some(p=>{const q=libNorm(p);return q&&n.includes(q);})||peerCategory(t)!==peerCategories[3]?'Peers':'Other';
}
incidentReports=function(){
 const group=selectedIncidentGroup(),base=incidentReportsBase(),inFeed=new Set(base.map(r=>r.item.id));
 const banks=crisisEdition.victims.filter(v=>v.recordStatus!=='retired'&&!(v.related&&inFeed.has(v.related)))
  .map(v=>({item:v,classification:[bankIncidentGroup(v),[v.title],v.type||'Bank incident','']}))
  .filter(r=>group==='ALL'||r.classification[0]===group);
 const when=x=>Date.parse(x.published||x.date)||0,cur=r=>signals.includes(r.item)||String(r.item.id).startsWith('BV');
 return [...base,...banks].sort((a,b)=>Number(cur(b))-Number(cur(a))||when(b.item)-when(a.item));
};

/* ===== Board view: the Executive view, key topics and front page show the board signals (Signals → Board Material);
   All Signals keeps every signal, with a "Board material" tab and a Board tag. No board rows in the workbook → everything shows. ===== */
const boardSignals=()=>{const b=signals.filter(s=>s.board);return b.length?b:signals;};
const executiveSignalsAll=executiveSignals;
executiveSignals=function(){const keep=new Set(boardSignals());return executiveSignalsAll().filter(s=>keep.has(s));};
const matchesCrisisTopicBase=matchesCrisisTopic;
matchesCrisisTopic=function(item,topic){return topic==='Board material'?!!item.board:matchesCrisisTopicBase(item,topic);};
const decorateBoard=render;
render=function(){decorateBoard();document.querySelectorAll('#main .record').forEach(r=>{const id=(r.querySelector('[data-save]')||{dataset:{}}).dataset.save,s=id&&signals.find(x=>x.id===id);
 if(s&&s.board&&!r.querySelector('.board-tag')){const h=r.querySelector('h3');if(h)h.insertAdjacentHTML('beforebegin','<span class="board-tag" title="'+esc(s.assessment||'Board material')+'">Board</span>');}});};

/* ===== The report (Crisis Radar style): masthead, stamp, executive summary, items grouped by severity and numbered.
   Export PDF prints it (the browser's "Save as PDF" makes the file); the same sheet is the on-screen preview. ===== */
function reportSheetHTML(key,items,brief,opts={}){
 const pub=lastPublication(),edition=key==='crisis'?crisisEdition.label+' · '+crisisEdition.window:key==='radar'?'Regulatory Radar · '+radarEdition:'S&R News · '+edition;
 const stamp=opts.preview?'Preview · not yet published':pub&&key==='crisis'?'Published '+stampText(pub.at)+(pub.by?' by '+pub.by:''):'Printed '+new Intl.DateTimeFormat('en-GB',{dateStyle:'medium',timeStyle:'short',timeZone:'Europe/Madrid'}).format(new Date())+' Madrid';
 const lead=key==='crisis'?'<section class="rs-summary"><div class="rs-kicker">Executive summary</div><p>'+esc(opts.summary||(brief?reportSummary():executiveBrief)||'')+'</p><p class="rs-threat">Threat level · <b>'+esc(crisisThreat)+'</b></p></section>':'';
 const sev=x=>x._sec?'':(brief&&typeof reportLevel==='function'?reportLevel(x):x.level)||'';
 const groups=['Critical','High','Watch','Low',''];let n=0;
 const item=x=>{n++;const meta=[x.authority||x.source,x.place,isoDay(String(x.published||''))?displayDate(isoDay(String(x.published))):(x.date||x.stage||'')].filter(Boolean).join(' · ');
  const tags=[x.source||x.authority,...(x.areas?riskTypes(x).slice(0,2):[]),...(x.deskTopics||[])].filter(Boolean);
  const srcs=(x.sources||[]).concat(x.documents||[]).filter(s=>s&&s[1]);
  const note=x.deskNote||(brief&&reportDraft.notes?.[x.id]);
  return '<article class="rs-item"><div class="rs-num">'+n+'</div><div><div class="rs-tags">'+tags.map(esc).join(' · ')+'</div><h3>'+esc(x.shortTitle||x.title||'')+'</h3>'+
   '<div class="rs-meta">'+(sev(x)?'<span class="rs-sev rs-'+esc(sev(x).toLowerCase())+'">'+esc(sev(x))+'</span>':'')+esc(meta)+'</div>'+
   (x.text?'<p>'+esc(x.text)+'</p>':'')+(x.assessment||x.reason?'<p class="rs-sowhat"><b>So what</b> '+esc(x.assessment||x.reason)+'</p>':'')+
   (note?'<p class="rs-note"><b>Editor’s note</b> '+esc(note)+'</p>':'')+(srcs.length?'<p class="rs-src">'+srcs.slice(0,4).map(([l,u])=>esc(l)+' · '+esc(u)).join('<br>')+'</p>':'')+'</div></article>';};
 const core=items.filter(x=>!x._sec);
 const body=groups.map(g=>{const rows=core.filter(x=>(sev(x)||'')===g||(!g&&!groups.includes(sev(x))));if(!rows.length)return '';
  return '<section class="rs-group">'+(g?'<h2 class="rs-'+g.toLowerCase()+'">'+esc(g.toUpperCase())+' · '+rows.length+'</h2>':'')+rows.map(item).join('')+'</section>';}).join('')+
  [['news','S&amp;R NEWS'],['radar','REGULATORY RADAR']].map(([k,l])=>{const rows=items.filter(x=>x._sec===k);return rows.length?'<section class="rs-group"><h2 class="rs-sec">'+l+' · '+rows.length+'</h2>'+rows.map(item).join('')+'</section>':'';}).join('');
 return '<div class="rs-sheet"><header class="rs-mast"><div class="rs-kicker">Risk Monitor · '+esc(edition)+'</div><h1>'+esc(brief?reportTitle():key==='crisis'?'Crisis Brief':labels[key])+'</h1><div class="rs-stamp'+(opts.preview?' preview':'')+'">'+esc(stamp)+'</div></header>'+lead+(body||'<p>No items selected for the report.</p>')+
  '<footer class="rs-foot">'+esc(DB.settings.footer||'Risk Monitor')+' · '+items.length+' item'+(items.length===1?'':'s')+'</footer></div>';
}
function exportPDF(key,items=hits(key),brief=false,opts={}){
 let sheet=document.getElementById('print-sheet');if(!sheet){sheet=document.createElement('div');sheet.id='print-sheet';document.body.append(sheet);}
 sheet.innerHTML=reportSheetHTML(key,items,brief,opts);
 document.body.classList.add('print-sheet-mode');
 const done=()=>{document.body.classList.remove('print-sheet-mode');window.removeEventListener('afterprint',done);};
 window.addEventListener('afterprint',done);window.print();setTimeout(done,1000);
}
function previewReport(items,opts={}){
 show('Report preview','<div class="rs-screen">'+reportSheetHTML('crisis',items,false,opts)+'</div><div class="toolbar rs-actions"><button class="action" data-print-preview>Print / Save as PDF</button></div>');
 dialog.classList.add('report-preview-dlg');dialog._preview={items,opts};
}
document.addEventListener('click',e=>{if(!e.target.closest('[data-print-preview]'))return;const p=dialog._preview;dialog.close();if(p)exportPDF('crisis',p.items,false,p.opts);});
/* Report cart: the published PDF selection, in order */
reportCart=function(){
 const items=pdfItems();
 show('PDF report <span class="meta">('+items.length+')</span>',(items.length?'<ol class="brief-cart-list">'+items.map(x=>'<li><div><small>'+esc(x.level)+' · '+esc(x.date||'')+'</small><strong>'+esc(x.shortTitle||x.title)+'</strong></div></li>').join('')+'</ol>':'<p>No items are in the published report.</p>')+
  '<p class="meta">The report is chosen in the workspace (All Signals) and fixed when the edition is published.</p><div class="toolbar"><button class="action" data-report-preview>Preview report</button></div>');
};
document.addEventListener('click',e=>{if(e.target.closest('[data-report-preview]')){previewReport(pdfItems());}});
briefToggle=function(item){return item&&item.pdf?'<span class="sig-mark" title="In the published PDF report">In report</span>':'';};

/* ===== Calendar (.ics): the file supplied next to the page, or copy the entries. No file is generated in the browser. ===== */
function calendarText(){
 const esc2=v=>String(v||'').replace(/[\;,]/g,m=>'\\'+m).replace(/\r?\n/g,'\\n');
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Risk Monitor//Crisis schedule//EN','CALSCALE:GREGORIAN'];
 crisisScheduleEvents().filter(calendarGridDate).forEach(ev=>{const d=calendarGridDate(ev).replaceAll('-',''),end=(ev.endDate||calendarGridDate(ev));
  const next=new Date(Date.parse(end+'T12:00:00Z')+864e5).toISOString().slice(0,10).replaceAll('-','');
  lines.push('BEGIN:VEVENT','UID:'+ev.id+'-'+crisisEdition.date+'@risk-monitor','DTSTAMP:'+crisisEdition.date.replaceAll('-','')+'T000000Z','DTSTART;VALUE=DATE:'+d,'DTEND;VALUE=DATE:'+next,
   'SUMMARY:'+esc2(scheduleCopy(ev)[0]),'DESCRIPTION:'+esc2(scheduleCopy(ev)[1]),'END:VEVENT');});
 lines.push('END:VCALENDAR');return lines.join('\r\n')+'\r\n';
}
function downloadCalendar(){
 show('Add the crisis schedule to Outlook','<p>Copy the entries below, paste them into Notepad (or TextEdit), and save the file as <b>Risk Monitor.ics</b>. Opening that file adds the dated checkpoints to Outlook or another calendar.</p>'+
  '<textarea id="ics-text" readonly rows="8" style="width:100%;font:12px/1.4 ui-monospace,monospace">'+esc(calendarText())+'</textarea><p><button data-copy-ics>Copy calendar entries</button></p>');
}
document.addEventListener('click',e=>{if(!e.target.closest('[data-copy-ics]'))return;const t=document.getElementById('ics-text');t.select();
 (navigator.clipboard?navigator.clipboard.writeText(t.value):Promise.reject()).then(()=>{e.target.textContent='Copied';},()=>{try{document.execCommand('copy');e.target.textContent='Copied';}catch{}});});



/* All Signals: Year → Month → Day (changing a level clears the levels below it) */
function setLibDate(field,value){libState[field]=value;if(field==='year'){libState.month='';libState.day='';}if(field==='month')libState.day='';libState.limit=60;render();}
document.addEventListener('click',e=>{const t=e.target.closest('button[data-lib-date]');if(t){setLibDate(t.dataset.libDate,t.dataset.value);}});
document.addEventListener('change',e=>{const t=e.target.closest('select[data-lib-date]');if(t){setLibDate(t.dataset.libDate,t.value);}});

/* ===== Panels: "× Close", Escape and a click outside close the side panel and the settings drawer ===== */
document.addEventListener('click',e=>{
 const x=e.target.closest('[data-dismiss-dialog]');if(x){const d=x.closest('dialog');if(d&&d.open){e.preventDefault();e.stopPropagation();d.close();}return;}
 if(e.target.tagName==='DIALOG'&&e.target.open){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close();}
},true);

/* ===== Geopolitics on one page: summary, every briefing in full, checkpoints with flags, news by topic, edition signals ===== */
const GEO_FLAGS={...(typeof marketFlags!=='undefined'?marketFlags:{}),'United States':'🇺🇸','US':'🇺🇸','Russia':'🇷🇺','Ukraine':'🇺🇦','Iran':'🇮🇷','Israel':'🇮🇱','China':'🇨🇳','Taiwan':'🇹🇼','France':'🇫🇷','Italy':'🇮🇹','Japan':'🇯🇵','India':'🇮🇳','Saudi Arabia':'🇸🇦','Qatar':'🇶🇦','Bahrain':'🇧🇭','Venezuela':'🇻🇪','Poland':'🇵🇱','Romania':'🇷🇴','Netherlands':'🇳🇱','Belgium':'🇧🇪','Switzerland':'🇨🇭','Euro area':'🇪🇺','EU':'🇪🇺','Europe':'🇪🇺','Global':'🌐'};
const geoFlag=place=>String(place||'').split(/\s*[·,|\/]\s*/).map(p=>GEO_FLAGS[p.trim()]).filter(Boolean).slice(0,2).join(' ');
const GEO_GROUPS=['Elections','War milestones','Negotiation & agreement deadlines','Budgets & fiscal dates','Labour & union actions'];
function geopoliticsPage(){
 const topic='Geopolitics',briefs=intelligenceBriefs(topic),groups=[...new Set(briefs.map(b=>b.group))];
 const main=groups.map(g=>'<section class="geo-group"><h3>'+esc(g)+'</h3>'+briefs.filter(b=>b.group===g).map(b=>String(b.content||'').replace('<details><summary>Sources','<details open><summary>Sources')).join('')+'</section>').join('');
 const events=crisisEdition.events.filter(e=>e.recordStatus!=='retired'&&!calendarPast(e)&&GEO_GROUPS.includes(calendarTopic(e)))
  .sort((a,b)=>(calendarDate(a)||'9999').localeCompare(calendarDate(b)||'9999'));
 const side='<aside class="geo-side"><h3>Checkpoints</h3>'+(events.length?'<ul>'+events.map(e=>{const [t,brief]=scheduleCopy(e);
  return '<li><button data-open="'+esc(e.id)+'"><span class="geo-flag" aria-hidden="true">'+(geoFlag(e.place)||'•')+'</span><span><b>'+esc(t)+'</b><small>'+esc(e.dateLabel||displayDate(e.date))+' · '+esc(calendarTopic(e))+'</small><em>'+esc(brief)+'</em></span></button></li>';}).join('')+'</ul>':'<p class="meta">No upcoming checkpoints.</p>')+
  '<p><a class="link" href="'+esc(crisisCalendarRoute(topic))+'">Topic schedule →</a></p></aside>';
 const news=libRows('log').filter(x=>x.category==='Geopolitics').sort((a,b)=>String(b.date).localeCompare(String(a.date)));
 const newsList='<section class="geo-news"><div class="sectionhead"><h3>News by topic · 2026</h3><a class="link" href="#crisis/signals" data-lib-goto="Geopolitics">All '+news.length+' in All Signals →</a></div>'+
  news.slice(0,12).map(x=>'<article class="geo-news-row"><div><small>'+esc(libDate(x.date))+'</small><span class="lib-region">'+esc(x.sub||x.region)+'</span></div><div><b>'+esc(x.headline)+'</b>'+(x.crisis?'<p>'+esc(x.crisis)+'</p>':'')+'<div class="lib-tags"><span class="status '+libSevTone(x.severity)+'"><span class="dot"></span>'+esc(x.severity)+'</span>'+(x.entity?'<span class="lib-entity">'+esc(x.entity)+'</span>':'')+libLink(x.source,x.url)+(libVerified(x.verified)?'':'<span class="lib-unverified">Unverified</span>')+'</div></div></article>').join('')+'</section>';
 const sig=signals.filter(x=>riskTypes(x).includes(topic)).sort(newestSignalFirst);
 return '<section class="panel geo-page"><h2>Geopolitics intelligence</h2><p class="meta">Source check · '+esc(DB.settings.geopolitics_as_of||crisisEdition.label)+' · Reporting window '+esc(crisisEdition.window)+'</p>'+
  topicExecutiveSummary(topic,briefs)+'<div class="geo-layout"><div class="geo-main">'+main+'</div>'+side+'</div>'+newsList+
  '<section class="geo-signals"><div class="sectionhead"><h3>This edition’s geopolitics signals · '+sig.length+'</h3><a class="link" href="#crisis/signals?topic=Geopolitics" data-crisis-topic="Geopolitics">Open in All Signals →</a></div>'+(sig.length?records('crisis',sig):'<p class="meta">None this edition.</p>')+'</section></section>';
}
const crisisIntelBase=crisisIntel;
crisisIntel=function(topic){return topic==='Geopolitics'?geopoliticsPage():crisisIntelBase(topic);};

/* ===== Cyber, Fraud & AI page: the desk's case list plus every other cyber signal in the edition (none left out) ===== */
const intelligenceBriefsBase=intelligenceBriefs;
intelligenceBriefs=function(topic){
 const br=intelligenceBriefsBase(topic);if(topic!==cyberTopic||typeof cyberEditionCases==='undefined')return br;
 const covered=new Set(cyberEditionCases.map(c=>c[0]));
 return br.concat(signals.filter(s=>matchesCrisisTopic(s,topic)&&!covered.has(s.id)).sort(newestSignalFirst).map(s=>({group:'More edition signals',title:s.shortTitle||s.title,summary:s.assessment||s.reason||s.text,
  freshness:briefSignalFreshness([...signals,...previousSignals],[s.id],[]),source:(s.sources||[])[0],
  content:'<article class="tile intel-card"><h3>'+esc(s.title)+'</h3><p>'+esc(s.reason||s.text)+'</p><p>'+incidentLink(s)+'</p></article>'})));
};

/* ===== Desk topics: the groupings made in the workspace appear as tiles under Key topics ===== */
const renderDeskTopics=render;
render=function(){renderDeskTopics();
 if(activeRoute.split('?')[0]!=='#crisis'||document.querySelector('.desk-topics'))return;
 const grid=document.querySelector('#main .crisis-topic-grid');if(!grid)return;
 const map=new Map();signals.forEach(s=>(s.deskTopics||[]).forEach(t=>{if(!map.has(t))map.set(t,[]);map.get(t).push(s);}));if(!map.size)return;
 grid.insertAdjacentHTML('afterend','<section class="section desk-topics"><div class="sectionhead"><div><h2>Desk topics</h2><p class="meta">Groupings made by the desk in the workspace</p></div></div><div class="grid">'+
  [...map.entries()].sort((a,b)=>b[1].length-a[1].length).map(([t,rows])=>{const high=rows.filter(x=>['High','Critical'].includes(x.level)).length;
   return '<article class="tile crisis-topic desk-topic"><h3><a href="#crisis/signals" data-lib-desk="'+esc(t)+'">'+esc(t)+'</a></h3><p class="crisis-topic-count"><strong>'+rows.length+'</strong> <small>signal'+(rows.length===1?'':'s')+'</small></p>'+
    '<span class="meta'+(high?' red':'')+'">'+high+' High or Critical</span><ul class="desk-topic-list">'+rows.slice(0,3).map(x=>'<li>'+esc(x.shortTitle||x.title)+'</li>').join('')+'</ul><div class="crisis-topic-actions"><a href="#crisis/signals" data-lib-desk="'+esc(t)+'">View in All Signals →</a></div></article>';}).join('')+'</div></section>');
};
document.addEventListener('click',e=>{const a=e.target.closest('[data-lib-desk]');if(a){Object.assign(libState,LIB_DEFAULT,{dt:a.dataset.libDesk,mode:'detail'});}});

/* ===== All Signals in S&R News and Regulatory Radar: every published item, newest first, with Read more. Display only:
   what is published, and what goes in the report, is decided in the Workshop. ===== */
const SEC_MON={jan:'01',feb:'02',mar:'03',apr:'04',may:'05',jun:'06',jul:'07',aug:'08',sep:'09',oct:'10',nov:'11',dec:'12'};
function secIso(t){const s=String(t||'');if(/^\d{4}-\d{2}(-\d{2})?/.test(s))return s.slice(0,10);
 const m=/(\d{1,2})\s+([A-Za-z]{3})[a-z]*\.?\s+(\d{4})/.exec(s);if(m&&SEC_MON[m[2].toLowerCase()])return m[3]+'-'+SEC_MON[m[2].toLowerCase()]+'-'+m[1].padStart(2,'0');
 const y=/\b(20\d{2})\b/.exec(s);return y?y[1]:'';}
const secState={news:{q:'',year:'',month:'',day:'',kind:'',limit:60},radar:{q:'',year:'',month:'',day:'',kind:'',limit:60}};
function secRows(key){   // published items, plus archived ones (off the page, still searchable)
 const arch=key==='news'?(DB.newsAll||[]).filter(x=>x.ws==='Archive'&&!x.live):(DB.radarAll||[]).filter(x=>x.ws==='Archive'&&!x.live);
 if(key==='news')return [...(DB.news||[]).map(n=>({x:n,kind:'Supervisory'})),...(DB.resolutionNews||[]).map(n=>({x:n,kind:'Resolution'})),...arch.map(n=>({x:n,kind:'Archived'}))].map(({x,kind})=>({id:x.id,x,kind,label:x.type||'Update',date:secIso(x.date),dateText:x.date,head:x.title,src:x.authority,place:x.place,report:!!x.pdfLive}));
 return (DB.radar||[]).concat(arch.map(x=>({...x,_arch:true}))).map(x=>{if(x._arch)return {id:x.id,x,kind:'Archived',label:'Archived',date:[x.close,x.final,x.apply,x.start].map(secIso).find(Boolean)||'',dateText:x.close||'',head:x.title,src:x.authority,place:x.place,report:false};const d=[x.close,x.final,x.apply,x.start].map(secIso).find(Boolean)||secIso(x.planned);
  return {id:x.id,x,kind:radarStage(x),label:radarStage(x),date:d,dateText:x.planned||x.close||x.final||'',head:x.title,src:x.authority,place:x.place,report:!!x.pdfLive};});
}
function secHits(key,skip){const f=secState[key],q=f.q.trim().toLowerCase();
 return secRows(key).filter(r=>(skip==='kind'||!f.kind||r.kind===f.kind)&&(!q||[r.head,r.src,r.place,r.label,r.x.text].join(' ').toLowerCase().includes(q))
  &&(!f.year||r.date.slice(0,4)===f.year)&&(!f.month||r.date.slice(5,7)===f.month)&&(!f.day||r.date.slice(8,10)===f.day))
  .sort((a,b)=>b.date.localeCompare(a.date));}
function secSignalsPage(key){
 const f=secState[key],all=secRows(key),hits=secHits(key),kinds=[...new Set(all.map(r=>r.kind))];
 const years=[...new Set(all.map(r=>r.date.slice(0,4)).filter(Boolean))].sort().reverse();
 const months=f.year?[...new Set(all.filter(r=>r.date.startsWith(f.year)).map(r=>r.date.slice(5,7)).filter(Boolean))].sort():[];
 const days=f.year&&f.month?[...new Set(all.filter(r=>r.date.startsWith(f.year+'-'+f.month)).map(r=>r.date.slice(8,10)).filter(Boolean))].sort():[];
 const sel=(fld,lbl,opts)=>'<select aria-label="'+lbl+'" data-sec-field="'+fld+'">'+opts.map(([v,t])=>'<option value="'+esc(v)+'"'+(f[fld]===v?' selected':'')+'>'+esc(t)+'</option>').join('')+'</select>';
 const pills='<div class="sig-pills" role="group" aria-label="Type">'+[['','All',secHits(key,'kind').length],...kinds.map(k=>[k,k,secHits(key,'kind').filter(r=>r.kind===k).length])].map(([v,l,n])=>'<button class="sig-pill'+(f.kind===v?' active':'')+'" data-sec-set="kind" data-value="'+esc(v)+'" aria-pressed="'+(f.kind===v)+'">'+esc(l)+' <small>'+n+'</small></button>').join('')+'</div>';
 const controls='<div class="toolbar">'+sel('year','Year',[['','All years'],...years.map(y=>[y,y])])+sel('month','Month',[['',f.year?'All months':'Month'],...months.map(m=>[m,MONTH_NAMES[+m-1]])])+sel('day','Day',[['',f.month?'All days':'Day'],...days.map(d=>[d,String(+d)])])+
  '<input type="search" placeholder="Search headline, authority, place…" aria-label="Search all signals" data-sec-q value="'+esc(f.q)+'"></div>';
 const row=r=>'<article class="sig-row sev-low sec-row" data-sec-open="'+esc(r.id)+'"><div class="sig-sev"><i></i>'+esc(String(r.label).toUpperCase())+'</div><div class="sig-main"><h3>'+esc(r.head)+'</h3><div class="sig-chips"><span class="sig-chip">'+esc(r.kind)+'</span>'+(r.place?'<span class="sig-chip">'+esc(r.place)+'</span>':'')+(r.report?'<span class="sig-mark">In report</span>':'')+'</div></div>'+
  '<div class="sig-src">'+esc(r.src||'')+'</div><div class="sig-date">'+esc(r.date.length===10?displayDate(r.date).replace(/ \d{4}$/,''):r.dateText||r.date)+'</div><div class="sig-actions"><button class="sig-more" '+(r.kind==='Archived'?'data-sec-detail="'+esc(r.id)+'"':'data-open="'+esc(r.id)+'"')+'>Read more →</button></div></article>';
 const top='<div class="edition"><span>Monitoring workspace</span><span>'+esc(key==='news'?edition:radarEdition)+' · '+esc(editionState())+'</span></div><div class="titlebar"><div><h1>'+labels[key]+'</h1><p>All Signals: every published '+(key==='news'?'S&R news item':'radar item')+'. What is published, and what goes in the report, is decided in the Workshop.</p></div></div>';
 return top+(key==='news'?supervisoryReferenceNav():radarNavigation())+'<div class="section">'+stickyFilters('All Signals filters',controls)+
  '<section class="panel sig-panel">'+pills+'<div class="sectionhead"><h2>All Signals</h2><span class="meta">'+hits.length+' · newest first</span></div>'+
  (hits.length?'<div class="sig-list">'+hits.slice(0,f.limit).map(row).join('')+'</div>'+(hits.length>f.limit?'<p><button class="action" data-sec-more>Show more</button></p>':''):'<p>Nothing matches these filters.</p>')+'</section></div>';
}
const secRoute=()=>({'#news/signals':'news','#radar/signals':'radar'})[activeRoute.split('?')[0]];
const workspaceSecBase=workspace;
workspace=function(key){const k=secRoute();if(k)return secSignalsPage(k);
 if(key==='news'&&!researchRoutes[activeRoute]){const r=activeRoute.split('?')[0],want=r==='#news/resolution'?'resolution':'supervisory';if(state.news.stream!==want){state.news.stream=want;state.news.tab=want==='resolution'?'All updates':'SSM priorities';}}
 return workspaceSecBase(key);};
const supNavBase=supervisoryReferenceNav;
supervisoryReferenceNav=function(){
 const cur=activeRoute.split('?')[0],items=[['#news','Banking Supervision'],['#news/resolution','Resolution'],['#news/capital','Capital'],['#news/decisions','ABOR Review'],['#news/organisations','Organigrams'],['#news/signals','All Signals']];
 return '<nav class="radar-navigation crisis-navigation" aria-label="S&amp;R News views">'+items.map(([h,l])=>'<a href="'+h+'"'+(cur===h?' aria-current="page"':'')+'>'+l+'</a>').join('')+'</nav>';
};
// Banking Supervision and Resolution are their own tabs; the Supervisory | Resolution toggle is no longer needed
newsStreamControls=function(){return '';};
researchMeta.decisions[0]='ABOR Review';
const radarNavBase=radarNavigation;
radarNavigation=function(){return radarNavBase().replace('</nav>','<a href="#radar/signals"'+(activeRoute==='#radar/signals'?' aria-current="page"':'')+'>All Signals</a></nav>');};
document.addEventListener('change',e=>{const t=e.target.closest('[data-sec-field]');if(!t)return;const f=secState[secRoute()];if(!f)return;
 f[t.dataset.secField]=t.value;if(t.dataset.secField==='year'){f.month='';f.day='';}if(t.dataset.secField==='month')f.day='';render();});
document.addEventListener('input',e=>{const t=e.target.closest('[data-sec-q]');if(!t)return;const f=secState[secRoute()];if(!f)return;f.q=t.value;
 clearTimeout(secState._t);secState._t=setTimeout(()=>{render();const i=document.querySelector('[data-sec-q]');if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length);}},250);});
document.addEventListener('click',e=>{
 const p=e.target.closest('[data-sec-set],[data-sec-more]');
 if(p){const f=secState[secRoute()];if(!f)return;e.preventDefault();if(p.hasAttribute('data-sec-more'))f.limit+=60;else f[p.dataset.secSet]=p.dataset.value;render();return;}
 const d=e.target.closest('[data-sec-detail]');if(d){e.preventDefault();secDetail(d.dataset.secDetail);return;}
 const r=e.target.closest('[data-sec-open]');if(r&&!e.target.closest('button,a,input,select')){const k=secRoute(),row=k&&secRows(k).find(x=>String(x.id)===r.dataset.secOpen);if(row&&row.kind==='Archived')secDetail(row.id);else openRecord(r.dataset.secOpen);}
});
/* Read more on every row of Crisis All Signals too */
const sigRowBase=sigRowHTML;
sigRowHTML=function(x,actions,extra){return sigRowBase(x,actions,extra).replace(/<div class="sig-actions">/,'<div class="sig-actions"><button class="sig-more" data-sig-more>Read more →</button>');};
document.addEventListener('click',e=>{const b=e.target.closest('[data-sig-more]');if(!b)return;e.preventDefault();const r=b.closest('[data-sig-open]');if(!r)return;
 if(r.dataset.kind==='edition')openRecord(r.dataset.sigOpen);else libLogDetail(r.dataset.sigOpen);});

function secDetail(id){   // an archived S&R or Radar item: off the page, still readable here
 const k=secRoute(),row=k&&secRows(k).find(x=>String(x.id)===String(id));if(!row)return;const x=row.x,src=(x.sources||[]).concat(x.documents||[]).filter(s=>s&&s[1]);
 show(esc(x.title),'<div class="meta">'+esc([x.authority,x.place,x.date||x.close||''].filter(Boolean).join(' · '))+' · <b>Archived</b></div>'+(x.text?'<p>'+esc(x.text)+'</p>':'')+(x.deskNote?'<p class="meta">Desk note: '+esc(x.deskNote)+'</p>':'')+
  (src.length?'<section class="brief-documents"><h3>Sources</h3>'+src.map(documentLink).join('')+'</section>':''));
}

/* archived Crisis signals: off the page, still searchable in All Signals (marked Archived) */
const allSignalRowsBase=allSignalRows;
allSignalRows=function(){
 const rows=allSignalRowsBase(),live=new Set(signals.map(s=>s.id)),seen=new Set();
 const arch=(DB.workspace||[]).filter(s=>s.ws==='Archive'&&!live.has(s.id)).sort((a,b)=>String(b.edition_date).localeCompare(String(a.edition_date))).filter(s=>!seen.has(s.id)&&seen.add(s.id));
 return rows.concat(arch.map(s=>({kind:'edition',src:{...s,deskTopics:[...(s.deskTopics||[]),'Archived']},id:s.id,date:String(s.published||'').slice(0,10),category:'Archived',severity:ED_SEV[s.level]||'Low',
  region:(s.geos||[])[0]||'',regions:s.geos||[],verified:'Yes (desk edition)',find:[s.title,s.text,s.source].join(' ').toLowerCase()})));
};
const openRecordBase=openRecord;
openRecord=function(id){
 openRecordBase(id);if(dialog.open)return;
 const s=(DB.workspace||[]).filter(x=>x.id===id).sort((a,b)=>String(b.edition_date).localeCompare(String(a.edition_date)))[0];if(!s)return;
 show(esc(s.title),'<div class="meta">'+esc([s.source,displayDate(String(s.published||'').slice(0,10))].filter(Boolean).join(' · '))+(s.ws==='Archive'?' · <b>Archived</b>':'')+'</div><p>'+esc(s.text||'')+'</p>'+(s.reason?'<h3>Why it matters</h3><p>'+esc(s.reason)+'</p>':'')+
  ((s.sources||[]).length?'<section class="brief-documents"><h3>Sources</h3>'+s.sources.map(documentLink).join('')+'</section>':''));
};

/* ===== Crisis All Signals: a simple filter bar (High-level | Detailed · Board material · Risk type) and a readable High-level view ===== */
libState.risk='';libState.board='';
const SIG_RISKS=()=>[...executiveRiskTypes,santanderTopic,'Countries','Peers'];
const ARCH_RISK={'Geopolitics':'Geopolitics','Cyber':cyberTopic,'Fraud':cyberTopic,'AI risk':cyberTopic,'Third party':'Third parties','Operational disruption':'Operational','AML/Enforcement':conductTopic,'Santander':santanderTopic};
function sigRisks(x){
 if(x.kind==='edition'){const s=x.src,r=new Set(riskTypes({...s,areas:s.areas||[]}));if(s.direct)r.add(santanderTopic);
  if((s.santanderCountries||[]).length||(s.areas||[]).includes('Countries'))r.add('Countries');if((s.peers||[]).length||(s.areas||[]).includes('Peers'))r.add('Peers');return [...r];}
 const m=ARCH_RISK[x.category];return m?[m]:[];
}
const isBoard=x=>x.kind==='edition'&&x.category!=='Archived';
const libLogHitsCore=libLogHits;
libLogHits=function(skip){return libLogHitsCore(skip).filter(x=>(skip==='risk'||!libState.risk||sigRisks(x).includes(libState.risk))&&(!libState.board||isBoard(x)));};
function sevStack(rows,max){const n=g=>rows.filter(x=>sevGroup(x)===g).length;
 return '<span class="hl-stack">'+[['High','#b42318'],['Watch','#c27c00'],['Low','#9aa1a9']].map(([g,c])=>'<i style="width:'+(n(g)/Math.max(1,max)*100)+'%;background:'+c+'" title="'+g+' '+n(g)+'"></i>').join('')+'</span>';}
libLogView=function(){
 const f=libState,all=allSignalRows(),hits=libLogHits();
 const years=libDateBits(all,'year'),months=f.year?libDateBits(all,'month'):[],days=f.year&&f.month?libDateBits(all,'day'):[];
 const sel=(fld,lbl,opts,attr='data-lib-field')=>'<select aria-label="'+lbl+'" '+attr+'="'+fld+'">'+opts.map(([v,t])=>'<option value="'+esc(v)+'"'+(f[fld]===v?' selected':'')+'>'+esc(t)+'</option>').join('')+'</select>';
 const regions=[...new Set(all.flatMap(x=>x.regions).filter(Boolean))].sort();
 const controls='<div class="toolbar subnav" role="group" aria-label="Signal views"><span class="lib-mode" role="group" aria-label="View">'+[['overview','High-level'],['detail','Detailed']].map(([m,l])=>'<button class="pill'+(f.mode===m?' active':'')+'" aria-pressed="'+(f.mode===m)+'" data-lib-set="mode" data-value="'+m+'">'+l+'</button>').join('')+'</span>'+
  '<button class="pill'+(f.board?' active':'')+'" aria-pressed="'+!!f.board+'" data-lib-set="board" data-value="'+(f.board?'':'1')+'" title="Only the desk-rated items on the page this edition">Board material</button>'+
  sel('risk','Risk type',[['','All risk types'],...SIG_RISKS().map(r=>[r,r])])+'</div>'+
  '<div class="toolbar">'+sel('year','Year',[['','All years'],...years.map(y=>[y,y])],'data-lib-date')+sel('month','Month',[['',f.year?'All months':'Month'],...months.map(m=>[m,MONTH_NAMES[+m-1]])],'data-lib-date')+sel('day','Day',[['',f.month?'All days':'Day'],...days.map(d=>[d,String(+d)])],'data-lib-date')+
  sel('ver','Verification',[['','Verified and unverified'],['yes','Verified only'],['no','Unverified only']])+sel('region','Region',[['','All regions'],...regions.map(r=>[r,r])])+
  '<input type="search" placeholder="Search entity, headline, region…" aria-label="Search all signals" data-lib-q value="'+esc(f.q)+'"></div>';
 const scope=[f.board?'Board material':'',f.risk,[f.day&&String(+f.day),f.month&&MONTH_NAMES[+f.month-1],f.year].filter(Boolean).join(' ')].filter(Boolean).join(' · ')||'All signals';
 if(f.mode==='detail'){
  const list=sigListHTML(hits,scope,x=>x.kind==='edition'&&x.src.pdf?'<span class="sig-mark" title="In the published PDF report">In report</span>':'');
  return '<div class="section">'+stickyFilters('All Signals filters',controls)+list+'</div>';
 }
 // High-level
 const high=hits.filter(x=>sevGroup(x)==='High').length,board=hits.filter(isBoard).length,unver=hits.filter(x=>!libVerified(x.verified)).length;
 const stat=(n,l,sub,act)=>'<button class="hl-stat"'+(act||'')+'><span class="num">'+n+'</span><span class="lbl">'+esc(l)+'</span>'+(sub?'<small>'+esc(sub)+'</small>':'')+'</button>';
 const stats='<div class="hl-stats">'+stat(hits.length,'Signals in scope',scope)+stat(high,'High or Critical',hits.length?Math.round(high/hits.length*100)+'% of signals':'',' data-lib-set="sev" data-value="High"')+
  stat(board,'Board material','Desk-rated, '+crisisEdition.label,' data-lib-set="board" data-value="1"')+stat(unver,'Unverified','Check before use',' data-lib-set="ver" data-value="no"')+'</div>';
 const base=libLogHits('risk'),per=SIG_RISKS().map(r=>[r,base.filter(x=>sigRisks(x).includes(r))]).sort((a,b)=>b[1].length-a[1].length),pmax=Math.max(1,...per.map(p=>p[1].length));
 const byRisk='<section class="panel hl-panel"><div class="sectionhead"><h2>By risk type</h2><span class="meta">Click a risk to see its signals</span></div><div class="hl-risks">'+per.map(([r,rows])=>
  '<button class="hl-risk'+(f.risk===r?' active':'')+'" data-hl-risk="'+esc(r)+'"><span class="hl-name"><i style="background:'+(RISK_COL[r]||'#5a6270')+'"></i>'+esc(r)+'</span><span class="hl-bar">'+sevStack(rows,pmax)+'</span><span class="hl-n">'+rows.length+'</span><span class="hl-h">'+rows.filter(x=>sevGroup(x)==='High').length+' high</span></button>').join('')+'</div></section>';
 const yr=f.year||years[years.length-1]||'',inYear=libLogHits('date').filter(x=>isoDay(x.date).startsWith(yr)),mrows=m=>inYear.filter(x=>isoDay(x.date).slice(5,7)===m);
 const ms=Array.from({length:12},(_,i)=>String(i+1).padStart(2,'0')),mmax=Math.max(1,...ms.map(m=>mrows(m).length));
 const byMonth='<section class="panel hl-panel"><div class="sectionhead"><h2>By month · '+esc(yr)+'</h2><span class="hl-years" role="group" aria-label="Year">'+(years.length>1?years.map(y=>'<button class="'+(y===yr?'active':'')+'" data-lib-date="year" data-value="'+y+'" aria-pressed="'+(y===yr)+'">'+y+'</button>').join(''):'')+'</span></div><div class="hl-months">'+ms.map(m=>{const rows=mrows(m),n=g=>rows.filter(x=>sevGroup(x)===g).length;
  return '<button class="hl-month'+(f.month===m&&f.year===yr?' active':'')+'" data-hl-month="'+yr+'-'+m+'"'+(rows.length?'':' disabled')+'><span class="hl-col">'+[['Low','#9aa1a9'],['Watch','#c27c00'],['High','#b42318']].map(([g,c])=>'<i style="height:'+(n(g)/mmax*100)+'%;background:'+c+'"></i>').join('')+'</span><span class="hl-mn">'+rows.length+'</span><small>'+MONTH_NAMES[+m-1].slice(0,3)+'</small></button>';}).join('')+'</div>'+
  '<p class="meta hl-legend"><i style="background:#b42318"></i>High or Critical <i style="background:#c27c00"></i>Medium / Watch <i style="background:#9aa1a9"></i>Low</p></section>';
 const latest=hits.filter(x=>sevGroup(x)==='High').sort((a,b)=>isoDay(b.date).localeCompare(isoDay(a.date))).slice(0,5);
 const top='<section class="panel sig-panel"><div class="sectionhead"><h2>Latest High and Critical</h2><button class="link" data-lib-set="mode" data-value="detail">All '+hits.length+' in detail →</button></div>'+(latest.length?'<div class="sig-list">'+latest.map(x=>sigRowHTML(x)).join('')+'</div>':'<p class="meta">None in this selection.</p>')+'</section>';
 return '<div class="section">'+stickyFilters('All Signals filters',controls)+stats+'<div class="hl-grid">'+byRisk+byMonth+'</div>'+top+'</div>';
};
document.addEventListener('click',e=>{const t=e.target.closest('[data-hl-risk],[data-hl-month]');if(!t)return;e.preventDefault();
 if(t.dataset.hlRisk){libState.risk=libState.risk===t.dataset.hlRisk?'':t.dataset.hlRisk;libState.mode='detail';}
 else{const [y,m]=t.dataset.hlMonth.split('-');libState.year=y;libState.month=m;libState.day='';libState.mode='detail';}
 libState.limit=60;render();window.scrollTo({top:0});});
