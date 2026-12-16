const organigramPhotoSources={"José Luis Escrivá": "https://www.bde.es/wbe/es/sobre-banco/organizacion/organos-rectores/gobernador/", "Soledad Núñez": "https://www.bde.es/wbe/es/sobre-banco/organizacion/organos-rectores/subgobernadora/", "David López Salido": "https://www.bde.es/wbe/es/sobre-banco/organizacion/estructura/dg-economia/david-lopez.html", "Daniel Pérez Cid": "https://www.bde.es/wbe/es/sobre-banco/organizacion/estructura/", "Mayte Ledo": "https://www.bde.es/wbe/es/sobre-banco/organizacion/estructura/", "Juan Ayuso": "https://www.bde.es/wbe/es/sobre-banco/organizacion/estructura/", "Alberto Ríos": "https://www.bde.es/wbe/es/sobre-banco/organizacion/estructura/", "Mercedes Olano": "https://www.bde.es/wbe/es/sobre-banco/organizacion/estructura/", "Javier Priego": "https://www.bde.es/wbe/es/sobre-banco/organizacion/estructura/", "François-Louis Michaud": "https://www.eba.europa.eu/about-us/organisation-and-governance/internal-organisation/top-management-and-directors", "Thomas Gstädtner": "https://www.eba.europa.eu/about-us/organisation-and-governance/internal-organisation/top-management-and-directors", "Isabelle Vaillant": "https://www.eba.europa.eu/about-us/organisation-and-governance/internal-organisation/top-management-and-directors", "Kamil Liberadzki": "https://www.eba.europa.eu/about-us/organisation-and-governance/internal-organisation/top-management-and-directors", "Meri Rimmanen": "https://www.eba.europa.eu/about-us/organisation-and-governance/internal-organisation/top-management-and-directors", "Marilin Pikaro": "https://www.eba.europa.eu/about-us/organisation-and-governance/internal-organisation/top-management-and-directors", "Marc Andries": "https://www.eba.europa.eu/about-us/organisation-and-governance/internal-organisation/top-management-and-directors", "Peter Mihalik": "https://www.eba.europa.eu/about-us/organisation-and-governance/internal-organisation/top-management-and-directors", "Miguel Carcaño Saenz De Cenzano": "https://www.srb.europa.eu/en/board", "Karen Braun-Munzinger": "https://www.srb.europa.eu/en/board", "Boris Vujčić": "https://www.ecb.europa.eu/ecb/decisions/html/cvvujcic.en.html", "Dominique Laboureix": "https://www.srb.europa.eu/en/board", "Slavka Eley": "https://www.srb.europa.eu/en/board", "Thijs van Woerden": "https://www.dnb.nl/nieuws-voor-de-sector/toezicht-2023/dnb-divisiedirecteur-thijs-van-woerden-is-benoemd-tot-directeur-generaal-horizontaal-toezicht-van-de-ecb/", "Patrick Amis": "https://informaconnect.com/riskminds-international/speakers/patrick-amis/", "Cornelia Holthausen": "https://europeanbankingsummit.com/wp-content/uploads/2023/04/Speaker-card-Cornelia-Holthausen-1.pdf", "Evelien Witlox": "https://haldus.eestipank.ee/sites/default/files/speaker_biographies-final-29092025.pdf#page=6", "Luc Laeven": "https://www.bundesbank.de/resource/blob/758974/b15f8bceaf2bddadeefea730f9997e8d/472B63F073F071307366337C94F8C870/2017-06-15-amsterdam-notes-data.pdf#page=12", "Imène Rahmouni-Rousseau": "https://www.ecb.europa.eu/press/legconf/pdf/ecb.escblegalconferenceproceedings2022~1646d63f3e.en.pdf#page=279", "Radek Urban": "https://www.irozhlas.cz/ekonomika/urban-evropske-banky-jsou-mnohem-stabilnejsi-nez-pred-svetovou-financni-krizi_2602100900_jaf", "Christine Lagarde": "https://www.ecb.europa.eu/press/contacts/html/press_photos.en.html", "Philip R. Lane": "https://www.ecb.europa.eu/press/contacts/html/press_photos.en.html", "Isabel Schnabel": "https://www.ecb.europa.eu/press/contacts/html/press_photos.en.html", "Frank Elderson": "https://www.ecb.europa.eu/press/contacts/html/press_photos.en.html", "Piero Cipollone": "https://www.ecb.europa.eu/press/contacts/html/press_photos.en.html", "Claudia Buch": "https://www.bankingsupervision.europa.eu/about/organisation/leadership/supervisoryboard/html/index.en.html", "Sharon Donnery": "https://www.bankingsupervision.europa.eu/about/organisation/leadership/supervisoryboard/html/index.en.html", "Pedro Machado": "https://www.bankingsupervision.europa.eu/about/organisation/leadership/supervisoryboard/html/index.en.html", "Patrick Montagner": "https://www.bankingsupervision.europa.eu/about/organisation/leadership/supervisoryboard/html/index.en.html", "Anneli Tuominen": "https://www.bankingsupervision.europa.eu/about/organisation/leadership/supervisoryboard/html/index.en.html"};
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
function capitalPeerTable(banks, groupOf){
 const maxGap=Math.max(1,...banks.map(bank=>bank.hd??bank.head??0));
 const rows=banks.map(bank=>{
  const headroom=bank.hd??bank.head;
  const change=bank.req27!=null&&bank.req26!=null?Math.round((bank.req27-bank.req26)*100):null;
  const requirement=bank.req27??bank.req26;
  const changeClass=change>0?'up':change<0?'down':'flat';
  const sources=libLines(bank.sources).map(([label,url])=>'<li>'+libLink(label,url)+'</li>').join('');
  return '<tbody class="'+(bank.me?'peer-santander':'')+'"'+(groupOf?' data-grp="'+esc(groupOf(bank))+'"':'')+'><tr>'+
   '<th scope="row"><strong>'+esc(bank.name)+'</strong><span class="peer-meta">'+esc(bank.sub||'')+'</span></th>'+
   '<td><strong>'+libPct(bank.cet1)+'</strong><span class="peer-meta">'+esc(bank.cet1Src||'')+'</span></td>'+
   '<td><span class="peer-requirement">'+libPct(requirement)+'</span>'+(bank.req27==null&&requirement!=null?'<span class="peer-meta">2026</span>':'')+'</td>'+
   '<td>'+(change==null?'—':'<span class="peer-change '+changeClass+'">'+libBp(change)+'</span>')+'</td>'+
   '<td><div class="peer-gap'+(headroom<0?' deficit':'')+'"><strong>'+(headroom==null?'—':Math.round(headroom)+' bp')+'</strong>'+
   (headroom>0?'<span class="peer-gap-track" aria-hidden="true"><i style="width:'+100*headroom/maxGap+'%"></i></span>':'')+'</div></td>'+
   '<td><button type="button" class="peer-detail-button" data-cap-bank-detail aria-expanded="false" aria-label="Details for '+esc(bank.name)+'">Details</button></td></tr>'+
   '<tr class="peer-detail-row" hidden><td colspan="6"><div class="peer-detail-content"><dl>'+
   [['2026 CET1 requirement',libPct(bank.req26)],['2027 total capital requirement',libPct(bank.tcr27)],['Management target',esc(bank.target||'—')]].map(([label,value])=>'<div><dt>'+label+'</dt><dd>'+value+'</dd></div>').join('')+
   '</dl>'+ (bank.conf?'<p>'+esc(bank.conf)+'</p>':'')+(sources?'<ul class="peer-source-list">'+sources+'</ul>':'')+'</div></td></tr></tbody>';
 }).join('');
 return '<section class="peer-comparison"><h3>CET1 peer comparison</h3><div class="peer-table-wrap"><table class="peer-exec-table"><thead><tr>'+
  '<th scope="col">Bank</th><th scope="col">Reported CET1</th><th scope="col">2027 requirement</th><th scope="col">Change vs 2026</th><th scope="col">Indicative headroom</th><th scope="col"><span class="peer-sr-only">Bank details</span></th>'+
  '</tr></thead>'+rows+'</table></div></section>';
}
document.addEventListener('click',event=>{
 const button=event.target.closest('[data-cap-bank-detail]');
 if(!button)return;
 const details=button.closest('tbody').querySelector('.peer-detail-row');
 details.hidden=!details.hidden;
 button.setAttribute('aria-expanded',String(!details.hidden));
 button.textContent=details.hidden?'Details':'Close';
});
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
 const table=capitalPeerTable(banks);
 return '<section class="panel lib-capital"><div class="sectionhead"><div><h2>Peer capital: 2027 CET1 requirement vs latest CET1</h2><p class="meta">'+esc(asOf)+' · bank disclosures</p></div></div>'+
  '<p>Each bar is the CET1 requirement the bank must meet from 1 January 2027, built from its parts. The black tick is the latest reported CET1 ratio; the dotted line between them is indicative headroom, calculated by subtracting the published requirement from the latest reported CET1 ratio. The two dates can differ, and the comparison excludes Pillar 2 guidance.</p>'+legend+chart+table+(only?'':libP2RTable())+'</section>';
}
function libP2RTable(only,groups){
 const rows=libRows('p2rHist').filter(r=>!only||libNorm(r.name)===libNorm(only));if(!rows.length)return '';
 const yrs=['2024','2025','2026','2027'];
 return '<h3 class="lib-h3">P2R history, '+yrs[0]+'–'+yrs[3]+'</h3><div class="tablebox lib-table"><table><thead><tr><th>Bank</th><th>Group</th>'+yrs.map(y=>'<th>P2R '+y+'</th>').join('')+'<th>Change since first year</th></tr></thead><tbody>'+
  rows.map(r=>{const v=yrs.map(y=>libNum(r['y'+y])),last=[...v].reverse().find(x=>x!=null),first=v.find(x=>x!=null),fy=yrs[v.findIndex(x=>x!=null)],d=first!=null&&last!=null?(last-first)*100:null;
   return '<tr class="'+(r.group==='Santander'?'me':'')+'"'+(groups?' data-grp="'+(groups.get(r.name)||'all')+'"':'')+'><td><strong>'+esc(r.name)+'</strong></td><td>'+esc(r.group||'')+'</td>'+v.map((x,i)=>'<td>'+(x==null?'<span class="meta">'+(i===3?'not yet published':'—')+'</span>':libPct(x))+'</td>').join('')+'<td class="'+(d>0?'lib-up':d<0?'lib-down':'')+'">'+(d==null?'—':d===0?'unchanged':libBp(d))+(fy!==yrs[0]&&d!=null?' <span class="meta">since '+fy+'</span>':'')+'</td></tr>';}).join('')+'</tbody></table></div>';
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
 const srbOnly=activeRoute==='#news/srb/organigram';
 const orgs=libRows('orgs').filter(o=>srbOnly?/^SRB/i.test(o.org):!/^SRB/i.test(o.org)).map((o,i)=>[o,i]).sort((a,b)=>orgRank(a[0])-orgRank(b[0])||a[1]-b[1]).map(x=>x[0]),org=orgs.find(o=>o.org===libState.org)||orgs[0];if(!org)return '<p>No supervisor data in the workbook.</p>';
 if(srbOnly)libState.org=org.org;
 libShownOrg=org.org;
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
 show(esc(p.name),libAvatar(p,true)+(organigramPhotoSources[p.name]?'<p class="meta">'+libLink('Photo source',organigramPhotoSources[p.name])+'</p>':'')+'<div class="meta">'+esc(p.org)+'</div><table class="set-table"><tbody>'+rows.map(([k,v])=>'<tr><th>'+esc(k)+'</th><td>'+esc(v)+'</td></tr>').join('')+'</tbody></table>'+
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
// Geopolitics checkpoints: wars, elections and international deadlines only; Santander corporate, labour and tax dates stay in the Calendar
const GEO_POLITICAL=e=>['Elections','War milestones','Negotiation & agreement deadlines'].includes(calendarTopic(e))&&!/Santander|\bEGM\b|general meeting|\bERE\b|bank[- ]tax/i.test([e.title,e.displayTitle,e.brief].join(' '));
function geopoliticsPage(){
 const topic='Geopolitics',briefs=intelligenceBriefs(topic),groups=[...new Set(briefs.map(b=>b.group))];
 const main=groups.map(g=>'<section class="geo-group"><h3>'+esc(g)+'</h3>'+briefs.filter(b=>b.group===g).map(b=>String(b.content||'').replace('<details><summary>Sources','<details open><summary>Sources')).join('')+'</section>').join('');
 const events=crisisEdition.events.filter(e=>e.recordStatus!=='retired'&&!calendarPast(e)&&GEO_POLITICAL(e))
  .sort((a,b)=>(calendarDate(a)||'9999').localeCompare(calendarDate(b)||'9999'));
 const GEO_TONE={'Elections':'#2F6FB0','War milestones':'#b42318','Negotiation & agreement deadlines':'#7a4fb5','Budgets & fiscal dates':'#c27c00','Labour & union actions':'#12594e'};
 const GEO_SHORT={'Elections':'Election','War milestones':'War','Negotiation & agreement deadlines':'Deadline','Budgets & fiscal dates':'Budget','Labour & union actions':'Labour'};
 const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
 const dayGap=d=>{if(!d)return '';const n=Math.round((Date.parse(d)-Date.parse(crisisEdition.date))/864e5);return n<=0?'Today':n===1?'Tomorrow':'In '+n+' days';};
 const side='<aside class="geo-side"><div class="gcp-head"><h3>Checkpoints</h3><span>'+events.length+' ahead</span></div>'+(events.length?'<ol class="gcp">'+events.map((e,i)=>{const [t,brief]=scheduleCopy(e),d=calendarDate(e),g=calendarTopic(e),flags=geoFlag(e.place);
  return '<li class="'+(i===0?'next':'')+'" style="--gt:'+(GEO_TONE[g]||'#5a6270')+'"><div class="gcp-date">'+(d?'<b>'+(+d.slice(8))+'</b><span>'+MON[+d.slice(5,7)-1]+'</span>':'<span>'+esc(e.dateLabel||'')+'</span>')+'</div>'+
   '<button class="gcp-body" data-open="'+esc(e.id)+'" title="'+esc(g)+'"><span class="gcp-meta"><i class="gcp-chip">'+esc(GEO_SHORT[g]||g)+'</i>'+(d?'<i class="gcp-gap">'+dayGap(d)+'</i>':'')+(flags?'<span class="gcp-flags" aria-hidden="true">'+flags+'</span>':'')+'</span><b>'+esc(t)+'</b>'+(brief?'<em>'+esc(brief)+'</em>':'')+'</button></li>';}).join('')+'</ol>':'<p class="meta">No upcoming checkpoints.</p>')+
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
  stat(board,'Board material','Desk-rated, '+crisisEdition.label,' data-lib-set="board" data-value="1"')+stat(unver,'Unverified','Not yet confirmed by a second source',' data-lib-set="ver" data-value="no"')+'</div>';
 const base=libLogHits('risk'),per=SIG_RISKS().map(r=>[r,base.filter(x=>sigRisks(x).includes(r))]).sort((a,b)=>b[1].length-a[1].length),pmax=Math.max(1,...per.map(p=>p[1].length));
 const byRisk='<section class="panel hl-panel"><div class="sectionhead"><h2>By risk type</h2><span class="meta">Each risk and month opens a summary</span></div><div class="hl-risks">'+per.map(([r,rows])=>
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

/* ===================== S&R News: three levels =====================
   Banking Supervision → SSM (News · Priorities · Capital Requirements · ABOR Review · Organigram · Calendar) | Other jurisdictions
   Resolution → SRB (News feed · Key topics · 7 dimensions · Resolved banks · Consultation papers · Organigram · Other) | Other resolution authorities
   All Signals. */
const SR_SSM=[['#news','News'],['#news/ssm/priorities','Supervisory priorities'],['#news/ssm/exercises','Exercises'],['#news/capital','Capital Requirements'],['#news/decisions','ABOR Review'],['#news/organisations','Organigram'],['#news/ssm/calendar','Calendar']];
const SR_SRB=[['#news/resolution','News feed'],['#news/srb/topics','Key topics'],['#news/srb/dimensions','7 dimensions'],['#news/srb/resolved','Resolved banks'],['#news/srb/consultations','Consultation papers'],['#news/srb/organigram','Organigram'],['#news/srb/other','Other']];
const SR_JUR=['Euro area','UK','US','LATAM','Other'];
const srState={j:'Euro area',rj:'Euro area',q:''};
function srWhere(){const r=activeRoute.split('?')[0];
 if(SR_SSM.some(([h])=>h===r))return ['bs','ssm'];if(r==='#news/jurisdictions')return ['bs','oj'];
 if(SR_SRB.some(([h])=>h===r))return ['res','srb'];if(r==='#news/nra')return ['res','nra'];if(r==='#news/signals')return ['all',''];return ['bs','ssm'];}
const srNav=(items,label,cls)=>{const r=activeRoute.split('?')[0];return '<nav class="radar-navigation crisis-navigation '+(cls||'')+'" aria-label="'+label+'">'+items.map(([h,l,on])=>'<a href="'+h+'"'+((on!==undefined?on:r===h)?' aria-current="page"':'')+'>'+l+'</a>').join('')+'</nav>';};
supervisoryReferenceNav=function(){
 const [g,sub]=srWhere();
 let html=srNav([['#news','Banking Supervision',g==='bs'],['#news/resolution','Resolution',g==='res'],['#news/signals','All Signals',g==='all']],'S&amp;R News');
 if(g==='bs')html+=srNav([['#news','SSM',sub==='ssm'],['#news/jurisdictions','Other jurisdictions',sub==='oj']],'Banking Supervision','sr-l2')+(sub==='ssm'?srNav(SR_SSM,'SSM','sr-l3'):'');
 if(g==='res')html+=srNav([['#news/resolution','SRB',sub==='srb'],['#news/nra','Other resolution authorities',sub==='nra']],'Resolution','sr-l2')+(sub==='srb'?srNav(SR_SRB,'SRB','sr-l3'):'');
 return '<div class="sr-nav">'+html+'</div>';
};
// classification
const srIsSSM=n=>/\bECB\b|SSM|EBA|European Commission|Council|Parliament|AMLA|ESAs|ESMA|ESRB/i.test(n.authority||'')||/^(EU|Euro area|Europe|European Union)$/i.test(n.place||'');
const srIsSRB=n=>/Single Resolution Board|\bSRB\b/i.test(n.authority||'');
const LATAM=/Brazil|Brasil|Mexic|Chile|Argentin|Colombi|Peru|Uruguay|LATAM|Latin America/i;
function srJur(place){const p=String(place||'');
 if(/^(UK|United Kingdom)/i.test(p))return 'UK';if(/^(US|USA|United States)/i.test(p))return 'US';if(LATAM.test(p))return 'LATAM';
 if(euroAreaPlaces.has(p)||/Spain|Germany|France|Italy|Netherlands|Portugal|Ireland|Belgium|Austria|Finland|Luxembourg|Greece|Slovenia|Slovakia|Croatia|Lithuania|Latvia|Estonia|Malta|Cyprus/i.test(p))return 'Euro area';return 'Other';}
const srSup=()=>(DB.news||[]),srRes=()=>(DB.resolutionNews||[]);
const srNewsRow=x=>({id:x.id,label:x.type||'Update',kind:x.place||'',head:x.title,src:x.authority,date:secIso(x.date),dateText:x.date,report:!!x.pdfLive});
const srRadarRow=x=>({id:x.id,label:radarStage(x),kind:x.place||'',head:x.title,src:x.authority,date:[x.close,x.final,x.apply,x.start].map(secIso).find(Boolean)||secIso(x.planned),dateText:x.planned||x.close||'',report:!!x.pdfLive});
function srRows(rows,title,empty){
 const q=srState.q.trim().toLowerCase(),list=rows.filter(r=>!q||[r.head,r.src,r.kind,r.label].join(' ').toLowerCase().includes(q)).sort((a,b)=>String(b.date).localeCompare(String(a.date)));
 const row=r=>'<article class="sig-row sev-low sec-row" data-sec-open="'+esc(r.id)+'"><div class="sig-sev"><i></i>'+esc(String(r.label).toUpperCase())+'</div><div class="sig-main"><h3>'+esc(r.head)+'</h3><div class="sig-chips">'+(r.kind?'<span class="sig-chip">'+esc(r.kind)+'</span>':'')+(r.report?'<span class="sig-mark">In report</span>':'')+'</div></div>'+
  '<div class="sig-src">'+esc(r.src||'')+'</div><div class="sig-date">'+esc(String(r.date).length===10?displayDate(r.date).replace(/ \d{4}$/,''):r.dateText||r.date||'')+'</div><div class="sig-actions"><button class="sig-more" data-open="'+esc(r.id)+'">Read more →</button></div></article>';
 return '<section class="panel sig-panel"><div class="sectionhead"><h2>'+esc(title)+'</h2><span class="meta">'+list.length+' · newest first</span></div>'+(list.length?'<div class="sig-list">'+list.map(row).join('')+'</div>':'<p class="meta">'+esc(empty||'Nothing here yet.')+'</p>')+'</section>';
}
const srSearch=()=>'<div class="toolbar"><input type="search" placeholder="Search headline, authority, place…" aria-label="Search" data-sr-q value="'+esc(srState.q)+'"></div>';
function srFrame(sub,body){return '<div class="edition"><span>Monitoring workspace</span><span>'+esc(edition)+' · '+esc(editionState())+'</span></div><div class="titlebar"><div><h1>S&amp;R News</h1><p>'+sub+'</p></div></div>'+supervisoryReferenceNav()+body;}
const srPool=()=>[...srRes().filter(srIsSRB).map(x=>({t:x.title+' '+x.text,row:srNewsRow(x)})),...srSup().filter(srIsSRB).map(x=>({t:x.title+' '+x.text,row:srNewsRow(x)})),
 ...(DB.radar||[]).filter(x=>(radarClassification[x.id]||{}).topic==='resolution'||srIsSRB(x)).map(x=>({t:[x.title,x.text,x.change].join(' '),row:srRadarRow(x)}))];
function srTiles(defs,intro,link){
 const pool=srPool(),ev=(radarEvents||[]).filter(e=>e.topic==='resolution');
 return '<p class="meta sr-intro">'+intro+'</p><div class="sr-tiles">'+defs.map(([name,desc,re],i)=>{const items=pool.filter(p=>re.test(p.t)),evs=ev.filter(e=>re.test(e.title+' '+(e.detail||'')));
  return '<article class="tile sr-tile"><div class="eyebrow">'+(link?(i+1)+' · ':'')+esc(String(items.length+evs.length))+' item'+(items.length+evs.length===1?'':'s')+'</div><h3>'+esc(name)+'</h3><p>'+esc(desc)+'</p>'+
   (items.length||evs.length?'<ul class="sr-list">'+items.slice(0,4).map(p=>'<li><button class="link" data-open="'+esc(p.row.id)+'">'+esc(p.row.head)+'</button></li>').join('')+evs.slice(0,3).map(e=>'<li><span class="meta">'+esc(e.when)+'</span> '+esc(e.title)+'</li>').join('')+'</ul>':'<p class="meta">No items yet.</p>')+'</article>';}).join('')+'</div>'+(link?'<p>'+documentLink(link)+'</p>':'');
}
const SRB_TOPICS=[['MREL and loss absorption','Minimum requirement for own funds and eligible liabilities, TLAC and bail-in capacity.',/MREL|TLAC|bail-?in|loss absorption|eligible liabilit/i],
 ['Resolution planning and resolvability','Resolution plans, resolvability assessments and the heat map.',/resolvab|resolution plan|playbook|heat ?map/i],
 ['Liquidity and funding in resolution','Funding needs in resolution, collateral and the liquidity framework.',/liquidity|funding/i],
 ['Crisis management framework (CMDI)','Reform of crisis management and deposit insurance, public interest assessment.',/CMDI|crisis management|deposit insurance|EDIS|public interest/i],
 ['Testing and crisis readiness','Dry runs, simulation exercises and preparedness.',/test|exercise|dry.?run|readiness|preparedness|simulation/i],
 ['Simplification and competitiveness','Streamlining reporting and the EU banking competitiveness agenda.',/simplif|competitiveness|reporting/i]];
const SRB_DIMS=[['Governance','Resolution planning embedded in governance, with clear responsibilities and board oversight.',/governance|board|oversight/i],
 ['Loss absorption and recapitalisation capacity','Enough MREL in the right places, and a bail-in playbook that can be executed.',/MREL|TLAC|bail-?in|loss absorption|recapitali/i],
 ['Liquidity and funding in resolution','Estimating needs, identifying collateral and reporting liquidity in resolution.',/liquidity|funding|collateral/i],
 ['Operational continuity and access to FMI services','Critical services and market infrastructure access continue through resolution.',/operational continuity|FMI|infrastructure|service contract/i],
 ['Information systems and data requirements','Data and MIS able to deliver valuation and resolution information quickly.',/data|information system|MIS|valuation/i],
 ['Communication','Internal and external communication plans for resolution weekend and after.',/communicat/i],
 ['Separability and restructuring','Transfer tools and post-resolution restructuring are workable.',/separab|restructur|transfer|sale of business/i]];
function srResolved(){
 const rows=typeof rmRecords==='function'&&typeof RM_BOOK!=='undefined'&&RM_BOOK?rmRecords(RM_BOOK,'Resolved banks'):[];
 if(!rows.length)return '<p class="meta">No resolved banks recorded. Add them in the Workshop → Reference pages → Resolved banks.</p>';
 return '<section class="panel"><div class="sectionhead"><h2>Banks failing or likely to fail under the SRM</h2><span class="meta">'+rows.length+' cases</span></div><div class="sr-cases">'+rows.slice().sort((a,b)=>String(b.Date).localeCompare(String(a.Date))).map(r=>{const src=String(r.Source||'').split('|').map(x=>x.trim());
  return '<article class="sr-case"><div class="sr-case-date">'+esc(displayDate(rmAsDate(r.Date)||String(r.Date)))+'</div><div><h3>'+esc(r.Bank)+' <span class="meta">· '+esc(r.Country)+'</span></h3><span class="ws-chip '+(/^Resolution/i.test(r.Outcome)?'live':'')+'">'+esc(r.Outcome)+'</span><p>'+esc(r.Detail)+'</p>'+(src[1]?documentLink([src[0]||'Source',src[1]]):'')+'</div></article>';}).join('')+'</div></section>';
}
function srConsultations(){
 const rows=(DB.radar||[]).filter(x=>srIsSRB(x)||((radarClassification[x.id]||{}).topic==='resolution'&&/consult/i.test(radarStage(x)+x.title))).map(srRadarRow);
 const ev=(radarEvents||[]).filter(e=>e.topic==='resolution').sort((a,b)=>String(a.order).localeCompare(String(b.order)));
 return srRows(rows,'SRB and resolution consultations','No consultation papers recorded.')+(ev.length?'<section class="panel"><h2>Consultation and industry calendar</h2><ul class="schedule">'+ev.map(e=>'<li><strong class="schedule-date">'+esc(e.when)+'</strong><div><span class="meta">'+esc(e.kind||'')+'</span><h3>'+esc(e.title)+'</h3>'+(e.detail?'<p>'+esc(e.detail)+'</p>':'')+'</div><div class="schedule-source">'+(e.document?documentLink(e.document):'')+'</div></li>').join('')+'</ul></section>':'');
}
function srJurisdictions(kind){
 const key=kind==='res'?'rj':'j',cur=srState[key];
 const news=kind==='res'?srRes().filter(x=>!srIsSRB(x)):srSup().filter(x=>!srIsSSM(x));
 const rad=(DB.radar||[]).filter(x=>{const t=(radarClassification[x.id]||{}).topic||'supervisory';return kind==='res'?(t==='resolution'&&!srIsSRB(x)):(t!=='resolution'&&!srIsSSM(x));});
 const count=j=>news.filter(x=>srJur(x.place)===j).length+rad.filter(x=>srJur(x.place)===j).length;
 const tabs='<div class="toolbar subnav sr-jur" role="group" aria-label="Jurisdiction">'+SR_JUR.map(j=>'<button class="pill'+(cur===j?' active':'')+'" data-sr-jur="'+key+'|'+j+'">'+(j==='Euro area'?(kind==='res'?'Euro area NRAs':'Euro area NCAs'):j)+' <small>'+count(j)+'</small></button>').join('')+'</div>';
 return '<div class="section">'+stickyFilters('Jurisdiction',tabs+srSearch())+srRows(news.filter(x=>srJur(x.place)===cur).map(srNewsRow),'News','No news for this jurisdiction in this edition.')+srRows(rad.filter(x=>srJur(x.place)===cur).map(srRadarRow),'Regulatory items','No regulatory items for this jurisdiction.')+'</div>';
}
// SSM calendar: the Crisis calendar (Month · Week · Day · Schedule) fed with supervisory dates
const SR_CAL=new Map();
function srCalendarEvents(){
 SR_CAL.clear();const out=[];let n=0;const add=e=>{const id='srcal-'+(++n);SR_CAL.set(id,e);out.push({id,recordKind:'event',recordStatus:'active',...e});};
 (radarEvents||[]).filter(e=>e.topic!=='resolution').forEach(e=>add({title:e.title,text:e.detail||e.kind||'',date:/^\d{4}-\d{2}-\d{2}$/.test(e.order)?e.order:'',dateLabel:e.when,place:e.kind||'',source:e.document?e.document[0]:'',sources:e.document?[e.document]:[]}));
 (DB.radar||[]).filter(x=>(radarClassification[x.id]||{}).topic!=='resolution').forEach(x=>[['close','Consultation closes'],['apply','Applies']].forEach(([f,k])=>{if(/^\d{4}-\d{2}-\d{2}$/.test(x[f]||''))add({title:k+': '+x.title,text:x.text||'',date:x[f],dateLabel:displayDate(x[f]),place:x.authority,source:x.authority,sources:x.documents||[]});}));
 (typeof RM_BOOK!=='undefined'&&RM_BOOK?rmRecords(RM_BOOK,'Watchlist dates'):[]).forEach(r=>{const d=rmAsDate(r.Date);if(r.Title)add({title:r.Title,text:[r.Reference,r.Category].filter(Boolean).join(' · '),date:d,dateLabel:d?displayDate(d):String(r.Date||''),place:r.Category||'',source:r.Reference||''});});
 return out.sort((a,b)=>(a.date||'9999').localeCompare(b.date||'9999'));
}
function srCalendar(){
 const keep=crisisScheduleEvents;crisisScheduleEvents=srCalendarEvents;
 try{return crisisCalendar().replace(/<button class="calendar-ics"[\s\S]*?<\/button>/,'').replace(/<h2>[^<]*calendar<\/h2>/,'<h2>SSM calendar</h2>');}finally{crisisScheduleEvents=keep;}
}
const openRecordSR=openRecord;
openRecord=function(id){const e=SR_CAL.get(id);if(!e)return openRecordSR(id);
 show(esc(e.title),'<div class="meta">'+esc([e.dateLabel,e.place].filter(Boolean).join(' · '))+'</div>'+(e.text?'<p>'+esc(e.text)+'</p>':'')+((e.sources||[]).length?'<section class="brief-documents"><h3>Sources</h3>'+e.sources.map(documentLink).join('')+'</section>':''));};
function srOther(){
 const ev=(radarEvents||[]).filter(e=>e.topic==='resolution');
 return '<section class="panel"><h2>SRB resource directory</h2><ul class="intel-topic-list">'+(srbResources||[]).map(s=>'<li>'+documentLink(s)+'</li>').join('')+'</ul></section>'+
  '<section class="panel"><h2>Other SRB items</h2><p><a class="link" href="#news/srb/organigram">SRB organigram →</a> · <a class="link" href="#news/srb/resolved">Resolved banks →</a> · <a class="link" href="#radar">Regulatory Radar →</a></p>'+
  '<p class="meta">'+ev.length+' resolution dates are on the Consultation papers tab.</p></section>';
}
const workspaceSR=workspace;
workspace=function(key){
 if(key!=='news')return workspaceSR(key);
 const r=activeRoute.split('?')[0];
 const page={
  '#news':()=>srFrame('SSM news: ECB Banking Supervision and EU-level supervisory updates.','<div class="section">'+stickyFilters('Search',srSearch())+srRows(srSup().filter(srIsSSM).map(srNewsRow),'SSM news')+'</div>'),
  '#news/ssm/priorities':()=>srFrame('ECB Banking Supervision priorities.',ssmPriorityView([]).replace(/^[\s\S]*?(?=<section class="section"><div class="sectionhead"><h2>ECB Banking Supervision priorities)/,'')),
  '#news/ssm/calendar':()=>srFrame('Supervisory dates: consultations closing, rules applying and the watchlist.',srCalendar()),
  '#news/jurisdictions':()=>srFrame('Supervisory news and rules outside the SSM, by jurisdiction.',srJurisdictions('bs')),
  '#news/resolution':()=>srFrame('Single Resolution Board: news feed.','<div class="section">'+stickyFilters('Search',srSearch())+srRows([...srRes().filter(srIsSRB),...srSup().filter(srIsSRB)].map(srNewsRow),'SRB news feed')+'</div>'),
  '#news/srb/topics':()=>srFrame('SRB key topics, with the items in this edition.',srTiles(SRB_TOPICS,'Topics the desk follows at the SRB. Each lists the related news, consultations and dates.')),
  '#news/srb/dimensions':()=>srFrame('The seven dimensions of the SRB Expectations for Banks.',srTiles(SRB_DIMS,'The SRB Expectations for Banks set out what banks must show in seven dimensions to be resolvable. Related items in this edition are listed under each.',['SRB Expectations for Banks','https://www.srb.europa.eu/en/content/expectations-banks'])),
  '#news/srb/resolved':()=>srFrame('Banks the SRB has dealt with under the Single Resolution Mechanism.',srResolved()),
  '#news/srb/consultations':()=>srFrame('SRB consultation papers and the industry calendar.','<div class="section">'+srConsultations()+'</div>'),
  '#news/srb/organigram':()=>srFrame('Single Resolution Board: who decides.',researchWorkspace('offices')),
  '#news/srb/other':()=>srFrame('Other SRB material.',srOther()),
  '#news/nra':()=>srFrame('Resolution news and rules from other resolution authorities, by jurisdiction.',srJurisdictions('res'))
 }[r];
 return page?page():workspaceSR(key);
};
document.addEventListener('click',e=>{const t=e.target.closest('[data-sr-jur]');if(!t)return;e.preventDefault();const [k,j]=t.dataset.srJur.split('|');srState[k]=j;render();});
document.addEventListener('input',e=>{const t=e.target.closest('[data-sr-q]');if(!t)return;srState.q=t.value;clearTimeout(srState._t);
 srState._t=setTimeout(()=>{render();const i=document.querySelector('[data-sr-q]');if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length);}},250);});

/* ===== Organigram: "Coming and going" on the right — joiners, leavers and upcoming changes, read from each person's
   'In post since' and 'Term' (edit them in the Workshop → Reference pages → Organigrams). ===== */
const ORG_MONTHS={january:0,february:1,march:2,april:3,may:4,june:5,july:6,august:7,september:8,october:9,november:10,december:11};
function orgDate(t){const s=String(t||'');let m=/(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})/.exec(s);if(m&&m[2].toLowerCase() in ORG_MONTHS)return new Date(Date.UTC(+m[3],ORG_MONTHS[m[2].toLowerCase()],+m[1]));
 m=/([A-Za-z]+)\s+(\d{4})/.exec(s);if(m&&m[1].toLowerCase() in ORG_MONTHS)return new Date(Date.UTC(+m[2],ORG_MONTHS[m[1].toLowerCase()],1));m=/\b(20\d{2})\b/.exec(s);return m?new Date(Date.UTC(+m[1],0,1)):null;}
function orgEnd(t){const s=String(t||'');const m=/(?:ends?|to|until)\s+((?:\d{1,2}\s+)?[A-Za-z]*\s*\d{4})/i.exec(s);return m?orgDate(m[1]):null;}
function orgChanges(orgName){
 const today=new Date((crisisEdition.date||new Date().toISOString().slice(0,10))+'T00:00:00Z'),mo=d=>Math.round((d-today)/2629800000);
 const people=libRows('people').map((p,i)=>({...p,_i:i})).filter(p=>!orgName||p.org===orgName),ev=[];
 people.forEach(p=>{const since=orgDate(p.since),end=orgEnd(p.term),succ=/succeeded\s+([^);,]+)/i.exec(String(p.since||''));
  if(since&&mo(since)>=-18&&mo(since)<=0&&!/^\d{4}$/.test(String(p.since).trim()))ev.push({kind:'in',d:since,p,succ:succ&&succ[1].trim()});
  if(since&&mo(since)>0)ev.push({kind:'in',d:since,p,succ:succ&&succ[1].trim(),future:true});
  if(succ&&since)ev.push({kind:'out',d:since,name:succ[1].trim(),role:p.role||p.unit,org:p.org});
  if(end&&end>today)ev.push({kind:'end',d:end,p});});
 const fmt=d=>d.getUTCDate()>1?d.getUTCDate()+' '+MONTH_NAMES[d.getUTCMonth()].slice(0,3)+' '+d.getUTCFullYear():MONTH_NAMES[d.getUTCMonth()].slice(0,3)+' '+d.getUTCFullYear();
 const ini=n=>esc(String(n||'').split(/\s+/).filter(w=>/^[A-ZÁÉÍÓÚÑČŠŽ]/.test(w)).slice(0,2).map(w=>w[0]).join(''));
 const past=ev.filter(e=>e.d<=today&&!e.future).sort((a,b)=>b.d-a.d),next=ev.filter(e=>e.d>today||e.future).sort((a,b)=>a.d-b.d);
 const item=e=>{const m=mo(e.d),soon=e.kind==='end'&&m<=12;
  if(e.kind==='out')return '<li class="oc-out"><span class="oc-av">'+ini(e.name)+'</span><div><b>'+esc(e.name)+'</b><span>left · '+esc(e.role||'')+'</span><small>'+fmt(e.d)+'</small></div><i class="oc-tag">Out</i></li>';
  if(e.kind==='in')return '<li class="oc-in"><button class="oc-av" data-person="'+e.p._i+'">'+(typeof leadershipPhotos!=='undefined'&&leadershipPhotos[e.p.name]?'<img src="'+esc(leadershipPhotos[e.p.name])+'" alt="">':ini(e.p.name))+'</button><div><b>'+esc(e.p.name)+'</b><span>'+esc(e.p.role||e.p.unit||'')+(e.succ?' · replaces '+esc(e.succ):'')+'</span><small>'+fmt(e.d)+(e.future?' · in '+m+' month'+(m===1?'':'s'):'')+'</small></div><i class="oc-tag">In</i></li>';
  return '<li class="oc-end'+(soon?' soon':'')+'"><button class="oc-av" data-person="'+e.p._i+'">'+(typeof leadershipPhotos!=='undefined'&&leadershipPhotos[e.p.name]?'<img src="'+esc(leadershipPhotos[e.p.name])+'" alt="">':ini(e.p.name))+'</button><div><b>'+esc(e.p.name)+'</b><span>'+esc(e.p.role||e.p.unit||'')+' · term ends</span><small>'+fmt(e.d)+'</small></div><i class="oc-count"><b>'+m+'</b>mo</i></li>';};
 const nIn=past.filter(e=>e.kind==='in').length,nOut=past.filter(e=>e.kind==='out').length,nSoon=next.filter(e=>e.kind==='end'&&mo(e.d)<=12).length;
 return '<aside class="panel org-changes"><div class="eyebrow">Coming and going</div><h2>'+esc(orgName||'All organisations')+'</h2>'+
  '<div class="oc-stats"><span class="in"><b>'+nIn+'</b>joined</span><span class="out"><b>'+nOut+'</b>left</span><span class="soon"><b>'+nSoon+'</b>within a year</span></div>'+
  '<h3 class="oc-h">Ahead</h3>'+(next.length?'<ol class="oc-line">'+next.map(item).join('')+'</ol>':'<p class="meta">No dated changes ahead.</p>')+
  '<div class="oc-now"><span>Today · '+fmt(today)+'</span></div>'+
  '<h3 class="oc-h">Last 18 months</h3>'+(past.length?'<ol class="oc-line">'+past.map(item).join('')+'</ol>':'<p class="meta">No recent joiners or leavers.</p>')+
  '<p class="meta oc-note">From each person’s start date and term. <b>Amber</b>: the term ends within 12 months (succession watch).</p></aside>';
}
let libShownOrg='';
const libPeopleViewBase=libPeopleView;
libPeopleView=function(){const html=libPeopleViewBase();const org=libShownOrg||libState.org;
 return '<div class="org-layout"><div class="org-main">'+html+'</div>'+orgChanges(org)+'</div>';};

/* ===================== Crisis Management → Wargames =====================
   Real incidents to reuse in simulation exercises: picked from the Crisis signals, the bank-incident register and the 2026 archive,
   sorted by scenario type, with a shortlist and a ready-made exercise brief. */
const WG_TYPES=[
 ['cyber','Cyber attack and ransomware',/ransom|cyber|hack|breach|malware|ddos|extortion|n0n/i,'#6B4FA0',
  ['T+0: ransomware note on core banking; online and mobile channels down','T+2h: the attackers publish a sample of customer data','T+6h: supervisor, data-protection authority and press all ask for a statement'],
  ['When do we classify this as a major ICT incident and start DORA reporting?','Do we isolate, and what stays up? Are backups clean and how long is a restore?','What do we tell customers, and who signs it off?','Is any payment to the attackers ever considered, and who decides?'],
  ['Crisis management team','CISO and IT operations','Communications','Legal and data protection','Supervisory liaison']],
 ['outage','IT outage and operational failure',/outage|disruption|it migration|systems? (failure|down)|service (failure|disruption)|glitch|login|payments? delay/i,'#0E7C86',
  ['T+0: card payments and transfers fail at peak hours','T+1h: social media fills with complaints; branches cannot serve customers','T+4h: the fix fails; the regulator asks for an impact estimate'],
  ['Which important business services are past their impact tolerance?','What manual workarounds exist and how long can they run?','When do we notify the supervisor, and with what?','Do we compensate customers, and how?'],
  ['Crisis management team','COO and IT operations','Customer operations','Communications','Supervisory liaison']],
 ['third','Third-party and vendor failure',/third[- ]party|vendor|supplier|cloud|outsourc/i,'#C25E00',
  ['T+0: a critical provider reports a breach or outage','T+3h: the provider cannot say what data or services are affected','T+1d: other banks on the same provider are hit; concentration questions start'],
  ['Which of our services depend on this provider, directly or through sub-contractors?','Can we switch or exit, and how long would it take?','What does our DORA register of information show?','What do we owe customers and the supervisor while we wait for the provider?'],
  ['Crisis management team','Procurement and vendor management','CISO','Business owners','Supervisory liaison']],
 ['liquidity','Liquidity run and bank failure',/bank run|deposit|liquidity|failing|insolven|resolution|collapse|bail-?out|withdraw/i,'#B42318',
  ['T+0: a rumour about our solvency spreads on social media','T+4h: online deposit outflows reach several times normal','T+1d: the supervisor and the resolution authority call'],
  ['How long do liquidity buffers last at this outflow rate?','What collateral can we mobilise, and how fast?','What do we say publicly, and when?','Which recovery plan options do we trigger?'],
  ['Crisis management team','Treasury and ALM','Risk','Communications','Supervisory and resolution liaison']],
 ['fraud','Fraud and financial crime',/fraud|scam|money laundering|\baml\b|mule|sanction breach/i,'#A23B72',
  ['T+0: a wave of authorised-push-payment scams hits customers','T+1d: losses mount; mule accounts traced to our bank','T+2d: media and the regulator ask about reimbursement'],
  ['How fast can we detect and block the pattern?','What is our reimbursement position?','Do we have suspicious-activity reporting obligations now?','How do we warn customers without causing panic?'],
  ['Crisis management team','Fraud and financial crime','Customer operations','Legal and compliance','Communications']],
 ['leak','Data leak and conduct',/leak|data exposure|whistleblow|misconduct|mis-?selling|journalist/i,'#5A6270',
  ['T+0: journalists say they hold internal documents','T+1d: publication of the first stories','T+2d: the data-protection authority and the supervisor open enquiries'],
  ['Is personal data involved, and does the 72-hour notification clock start?','Which documents are out, and what do they show?','What is our public line?','Who leads the internal investigation?'],
  ['Crisis management team','Legal and data protection','Communications','Compliance','HR']],
 ['geo','Geopolitical and market shock',/hormuz|war|invasion|tariff|\boil\b|missile|sanction|conflict|blockade/i,'#2F6FB0',
  ['T+0: a sudden escalation moves energy prices and markets sharply','T+1d: new sanctions affect clients and payments','T+3d: staff safety and operations in an affected country'],
  ['Which portfolios and clients are most exposed?','What is the market and liquidity impact on the balance sheet?','How do we apply new sanctions quickly and correctly?','Are our people and sites safe?'],
  ['Crisis management team','Risk and Treasury','Financial crime and sanctions','Security','Country management']]];
const wgState={type:'',q:'',only:false};
let wgShort=new Set();try{wgShort=new Set(JSON.parse(localStorage.getItem('risk-monitor.wargames')||'[]'));}catch(e){}
const wgSaveShort=()=>{try{localStorage.setItem('risk-monitor.wargames',JSON.stringify([...wgShort]));}catch(e){}};
function wgCandidates(){
 const out=[],seen=new Set();
 const push=(o)=>{if(seen.has(o.key))return;seen.add(o.key);const t=[o.title,o.text,o.cat].join(' ');o.types=WG_TYPES.filter(w=>w[2].test(t)).map(w=>w[0]);if(!o.types.length)return;
  o.score=(/critical|high/i.test(o.sev||'')?2:0)+(/santander/i.test(t)?2:0)+((DB.peerNames||[]).some(p=>p&&t.includes(p))||/JPMorgan|BBVA|Deutsche|BNP|HSBC|ING|UniCredit|Barclays|Sabadell|CaixaBank/i.test(t)?1:0)+(String(o.date)>='2026-09'?1:0);out.push(o);};
 [...signals,...previousSignals].forEach(s=>push({key:'s:'+s.id,open:s.id,kind:'Crisis signal',title:s.shortTitle||s.title,text:s.text||'',date:String(s.published||'').slice(0,10),src:s.source,sev:s.level}));
 (crisisEdition.victims||[]).forEach(v=>push({key:'v:'+v.id,open:v.id,kind:'Bank incident',title:v.title+': '+(v.type||String(v.text||'').split(/(?<=\.)\s/)[0]||'incident'),text:[v.text,v.type,v.reason].join(' '),date:v.date||'',src:v.source,sev:'High'}));
 libRows('log').forEach(x=>push({key:'a:'+x.id,arch:x.id,kind:'2026 archive',title:x.headline,text:[x.crisis,x.entity].join(' '),cat:x.category+' '+(x.sub||''),date:String(x.date||''),src:x.source,sev:x.severity}));
 return out.sort((a,b)=>b.score-a.score||String(b.date).localeCompare(String(a.date)));
}
function wgBrief(c){
 const w=WG_TYPES.find(t=>t[0]===(wgState.type&&c.types.includes(wgState.type)?wgState.type:c.types[0]));
 return {title:'Wargame: '+w[1]+' · based on “'+c.title+'”',w,text:['WARGAME BRIEF · '+w[1],'','Based on: '+c.title+(c.date?' ('+c.date+')':'')+(c.src?' · '+c.src:''),'What happened: '+String(c.text||'').slice(0,600),'','Scenario for us: the same thing happens to Santander (or to a critical provider we share).','','Injects:',...w[4].map(x=>'- '+x),'','Key questions:',...w[5].map(x=>'- '+x),'','Who plays: '+w[6].join(', ')].join('\n')};
}
function wargamesView(){
 const all=wgCandidates(),q=wgState.q.trim().toLowerCase();
 const rows=all.filter(c=>(!wgState.type||c.types.includes(wgState.type))&&(!wgState.only||wgShort.has(c.key))&&(!q||[c.title,c.text,c.src].join(' ').toLowerCase().includes(q)));
 const tiles='<div class="wg-types">'+WG_TYPES.map(([k,l,,col])=>{const n=all.filter(c=>c.types.includes(k)).length;return '<button class="wg-type'+(wgState.type===k?' active':'')+'" style="--wc:'+col+'" data-wg-type="'+k+'"><span class="num">'+n+'</span><span>'+esc(l)+'</span></button>';}).join('')+'</div>';
 const card=c=>{const t=WG_TYPES.filter(w=>c.types.includes(w[0]));
  return '<article class="wg-card"><div class="wg-meta"><span>'+esc(c.kind)+'</span>'+(c.date?' · '+esc(c.date):'')+(c.src?' · '+esc(c.src):'')+'</div><h3><button class="link" '+(c.arch!==undefined?'data-wg-arch="'+esc(c.arch)+'"':'data-open="'+esc(c.open)+'"')+'>'+esc(c.title)+'</button></h3>'+
   '<div class="wg-chips">'+t.map(w=>'<span class="wg-chip" style="--wc:'+w[3]+'">'+esc(w[1])+'</span>').join('')+(c.sev?'<span class="wg-sev">'+esc(c.sev)+'</span>':'')+'<span class="wg-score" title="Exercise value: severity, Santander or a peer named, recent">'+'●'.repeat(Math.min(5,c.score+1))+'</span></div>'+
   '<div class="wg-actions"><button class="ws-btn'+(wgShort.has(c.key)?' on':'')+'" data-wg-short="'+esc(c.key)+'">'+(wgShort.has(c.key)?'★ Shortlisted':'☆ Shortlist')+'</button><button class="ws-btn primary" data-wg-brief="'+esc(c.key)+'">Exercise brief</button></div></article>';};
 const controls='<div class="toolbar"><input type="search" placeholder="Search incidents…" aria-label="Search wargame candidates" data-wg-q value="'+esc(wgState.q)+'" style="flex:1;min-width:220px"><button class="pill'+(wgState.only?' active':'')+'" data-wg-only>★ Shortlist ('+wgShort.size+')</button>'+(wgState.type?'<button class="pill" data-wg-type="">All scenario types</button>':'')+'</div>';
 return '<section class="panel wg-intro"><div class="eyebrow">Wargames</div><h2>Real incidents to rehearse</h2><p>Incidents from the news that make good simulation exercises. Pick a scenario type, shortlist the cases that fit the next exercise, and open an exercise brief: scenario, injects, key questions and who should play.</p></section>'+
  tiles+'<div class="section">'+stickyFilters('Wargame filters',controls)+'<p class="meta">'+rows.length+' candidate'+(rows.length===1?'':'s')+' · highest exercise value first</p><div class="wg-grid">'+rows.slice(0,wgState.limit||48).map(card).join('')+'</div>'+(rows.length>(wgState.limit||48)?'<p><button class="action" data-wg-more>Show more</button></p>':'')+'</div>';
}
const crisisNavigationWG=crisisNavigation;
crisisNavigation=function(){const on=activeRoute.split('?')[0]==='#crisis/wargames';
 let h=crisisNavigationWG();if(on)h=h.replace(/ aria-current="page"/g,'');
 const wg='<a href="#crisis/wargames"'+(on?' aria-current="page"':'')+'>Wargames</a>',i=h.indexOf('<a href="#crisis/signals"');   // All Signals stays the last tab
 return i>=0?h.slice(0,i)+wg+h.slice(i):h.replace('</nav>',wg+'</nav>');};
const workspaceWG=workspace;
workspace=function(key){
 if(key==='crisis'&&activeRoute.split('?')[0]==='#crisis/wargames')return '<div class="edition"><span>Monitoring workspace</span><span>'+esc(crisisEdition.label)+' · '+esc(crisisEdition.window)+' · '+esc(editionState())+'</span></div><div class="titlebar"><div><h1>Crisis Management</h1><p>Incident signals, market exposure and escalation checkpoints.</p></div></div>'+crisisNavigation()+wargamesView();
 return workspaceWG(key);
};
document.addEventListener('click',async e=>{
 const t=e.target.closest('[data-wg-type],[data-wg-only],[data-wg-short],[data-wg-brief],[data-wg-copy],[data-wg-arch],[data-wg-more]');if(!t)return;e.preventDefault();e.stopPropagation();
 if(t.dataset.wgType!==undefined){wgState.type=wgState.type===t.dataset.wgType?'':t.dataset.wgType;render();return;}
 if(t.hasAttribute('data-wg-only')){wgState.only=!wgState.only;render();return;}
 if(t.hasAttribute('data-wg-more')){wgState.limit=(wgState.limit||48)+48;render();return;}
 if(t.dataset.wgArch!==undefined){libLogDetail(t.dataset.wgArch);return;}
 if(t.dataset.wgShort){const k=t.dataset.wgShort;wgShort.has(k)?wgShort.delete(k):wgShort.add(k);wgSaveShort();render();return;}
 if(t.dataset.wgBrief){const c=wgCandidates().find(x=>x.key===t.dataset.wgBrief);if(!c)return;const b=wgBrief(c);dialog._wg=b.text;
  show(esc(b.title),'<div class="wg-brief"><p class="meta">Based on a real incident'+(c.date?' · '+esc(c.date):'')+(c.src?' · '+esc(c.src):'')+'</p><p>'+esc(String(c.text||'').slice(0,600))+'</p><p><b>Scenario for us:</b> the same thing happens to Santander, or to a critical provider we share.</p>'+
   '<h3>Injects</h3><ol>'+b.w[4].map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol><h3>Key questions</h3><ul>'+b.w[5].map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul><h3>Who plays</h3><p>'+esc(b.w[6].join(' · '))+'</p>'+
   '<div class="toolbar"><button class="action" data-wg-copy>Copy brief</button><button class="ws-btn" data-wg-short="'+esc(c.key)+'">'+(wgShort.has(c.key)?'★ Shortlisted':'☆ Shortlist')+'</button></div></div>');return;}
 if(t.hasAttribute('data-wg-copy')){const ok=await (async()=>{try{await navigator.clipboard.writeText(dialog._wg||'');return true;}catch(x){const a=document.createElement('textarea');a.value=dialog._wg||'';document.body.append(a);a.select();let r=false;try{r=document.execCommand('copy');}catch(y){}a.remove();return r;}})();t.textContent=ok?'Copied':'Copy failed';return;}
},true);
document.addEventListener('input',e=>{const t=e.target.closest('[data-wg-q]');if(!t)return;wgState.q=t.value;clearTimeout(wgState._t);
 wgState._t=setTimeout(()=>{render();const i=document.querySelector('[data-wg-q]');if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length);}},250);});

/* Crisis All Signals shows crisis signals only: the desk's Crisis edition plus the archive items in crisis categories.
   Supervisory, policy, rating, market and disclosure items belong to S&R News and the research library, not here. */
const CRISIS_ARCH=new Set(['Geopolitics','Cyber','Fraud','AI risk','Third party','Operational disruption','AML/Enforcement','Santander','Failure/Resolution']);
const allSignalRowsAll=allSignalRows;
allSignalRows=function(){return allSignalRowsAll().filter(x=>x.kind!=='archive'||CRISIS_ARCH.has(x.category));};

/* Each ribbon area's All Signals holds its own items only: Crisis takes the crisis categories of the 2026 archive (above),
   S&R News takes the archive's Supervisory items, Regulatory Radar its Policy items. */
const SEC_ARCH={news:['Supervisory'],radar:['Policy']};
const secRowsOwn=secRows;
secRows=function(key){
 const arch=libRows('log').filter(x=>(SEC_ARCH[key]||[]).includes(x.category)).map(x=>({id:'A'+x.id,archId:x.id,x:{title:x.headline,text:x.crisis||''},kind:'2026 archive',label:x.category,
  date:/^\d{4}-\d{2}-\d{2}/.test(x.date||'')?String(x.date).slice(0,10):secIso(x.date),dateText:String(x.date||''),head:x.headline,src:x.source||x.entity,place:x.region,report:false}));
 return secRowsOwn(key).concat(arch);
};
document.addEventListener('click',e=>{const b=e.target.closest('.sec-row');if(!b||!b.dataset.secOpen||!/^A\d+$/.test(b.dataset.secOpen))return;
 if(e.target.closest('a,input,select'))return;e.preventDefault();e.stopPropagation();libLogDetail(b.dataset.secOpen);},true);

/* ===== Wargames, organised: topic tiles on top; the chosen topic's summary, then its incidents nested below as incident cards
   (Impact · Attention · Fixed; executive summary; Read more: who was impacted, what happened, root cause, source). Newest first. ===== */
const WG_AI=['ai','AI as a crisis accelerator',/deep ?fake|voice clon|synthetic (voice|video|identity|media)|\bAI[- ](enabled|driven|powered|generated|assisted|cyber|attack|suite|agent|fraud|scam|voice|video)|AI cyberattack|agentic|generative AI|\bLLM|chatbot|frontier[- ]AI|Claude agents|AI-related|AI deepfake|Mythos/i,'#7A3FB0',
 ['T+0: a video of our CEO announcing losses spreads on social media','T+1h: customers queue to withdraw; the video is a deepfake','T+3h: a cloned voice of the CFO asks treasury to move funds “urgently”'],
 ['How fast can we prove a video or call is fake, and say so publicly?','Which payments need call-back verification on a known number, whatever the caller sounds like?','Who can request takedowns, and how quickly?','What do we tell staff and customers about impersonation?'],
 ['Crisis management team','Communications','CISO and fraud','Treasury and payments','Legal']];
const WG_ALL=()=>[WG_AI,...WG_TYPES];
const wgView={topic:'ai',limit:10};
const wgImpact=s=>/critical|high/i.test(s||'')?'High':/watch|medium/i.test(s||'')?'Medium':/low/i.test(s||'')?'Low':'';
const wgFirst=(t,re)=>{const m=String(t||'').split(/(?<=[.!?])\s+/).find(x=>re.test(x));return m||'';};
function wgIncidents(){
 const curNames=(typeof RM_BOOK!=='undefined'&&RM_BOOK?rmRecords(RM_BOOK,'Wargame incidents'):[]).map(r=>String(r['Who was impacted']||'').split(/[\s(,]/)[0]).filter(n=>n.length>=5);
 const INC=/attack|breach|hack|ransom|outage|disrupt|fraud|scam|deep ?fake|voice clon|impersonat|leak|stolen|theft|collaps|bank run|run on|intrusion|malware|ddos|extortion|missile|air ?strike|strikes on|mine[sd]? |naval mine|seiz|blockade|fined|penalty|down for|failed|failure at|crash/i;
 const out=[],seen=new Set(),add=o=>{if(!o.title||seen.has(o.key))return;o.date=secIso(o.date)||String(o.date||'');const t=[o.title,o.what,o.cat].join(' ');if(!o.curated&&!o.always&&!INC.test(o.title))return;if(!o.curated&&curNames.some(n=>o.title.includes(n)||String(o.who||'').includes(n)))return;   // the researched entry already covers it
 if(!o.curated&&/\b(SREP|priorities|FSR|Financial Stability Review|survey|report finds|work programme|guidance|consultation|speech)\b/i.test(o.title))return;seen.add(o.key);
  o.topics=o.topicList&&o.topicList.length?o.topicList:WG_ALL().filter(w=>w[0]==='ai'?(w[2].test(o.title)||/AI risk/.test(o.cat||'')):w[2].test(t)).map(w=>w[0]);/* AI only when the headline (or the archive category) is about AI */if(o.topics.length||o.topic)out.push(o);};
 // curated incidents (Workshop → Reference pages → Wargame incidents)
 (typeof RM_BOOK!=='undefined'&&RM_BOOK?rmRecords(RM_BOOK,'Wargame incidents'):[]).forEach((r,i)=>{const ks=String(r.Topic||'').split('|').map(x=>x.trim()).map(n=>(WG_ALL().find(x=>x[1]===n)||[])[0]).filter(Boolean);add({key:'c:'+i,curated:true,topicList:ks,topic:ks[0],next:r['What happened next']||'',title:r.Headline,date:rmAsDate(r.Date)||String(r.Date||''),
  who:r['Who was impacted'],what:r['What happened'],impact:r.Impact,attention:r.Attention,fixed:r.Fixed,root:r['Root cause'],src:r.Source,url:r.URL,level:wgImpact(r.Impact)||'Watch'});});
 const fixedOf=t=>/restored|resolved|resumed|back to normal|recovered|fixed|reopened/i.test(t)?'Reported fixed: '+wgFirst(t,/restored|resolved|resumed|back to normal|recovered|fixed|reopened/i):/ongoing|continu|still|under investigation|investigat/i.test(t)?'Ongoing or under investigation':'Not reported';
 const rootOf=t=>wgFirst(t,/root cause|caused by|due to|because|attributed to|traced to|following a|after a/i)||'Not reported';
 [...signals,...previousSignals].forEach(s=>{const srcs=s.sources||[],t=[s.text,s.reason].join(' ');add({key:'s:'+s.id,open:s.id,always:!!s.incidentNature,title:s.shortTitle||s.title,date:String(s.published||'').slice(0,10),
  who:(s.entity&&s.entity.join(', '))||(s.peers&&s.peers.join(', '))||(s.geos||[]).join(', ')||'Not named',what:s.text||'',impact:(s.level||'')+(s.incidentFigures?' · '+s.incidentFigures:''),
  attention:srcs.length>=3?'High · '+srcs.length+' sources':srcs.length===2?'Medium · 2 sources':'Limited · single source',fixed:fixedOf(t),root:rootOf(t),src:(srcs[0]||[])[0]||s.source,url:(srcs[0]||[])[1]||'',level:s.level,place:(s.geos||[])[0]||''});});
 (crisisEdition.victims||[]).forEach(v=>{const srcs=v.sources||[],t=[v.text,v.reason].join(' ');add({key:'v:'+v.id,open:v.id,always:true,title:v.title+(v.type?': '+v.type:''),date:v.date||'',who:v.title,what:v.text||'',impact:v.type||'Not quantified',
  attention:srcs.length>=3?'High · '+srcs.length+' sources':srcs.length===2?'Medium · 2 sources':'Limited · single source',fixed:fixedOf(t),root:rootOf(t),src:(srcs[0]||[])[0]||v.source,url:(srcs[0]||[])[1]||'',level:'High',place:v.place||''});});
 libRows('log').forEach(x=>{const t=[x.headline,x.crisis].join(' ');add({key:'a:'+x.id,arch:x.id,title:x.headline,date:String(x.date||'').slice(0,10),cat:x.category+' '+(x.sub||''),who:x.entity||x.region||'Not named',what:x.crisis||x.headline,
  impact:x.severity||'',attention:/^yes/i.test(x.verified||'')?'Verified in the pack':'Unverified · check before use',fixed:fixedOf(t),root:rootOf(t),src:x.source,url:x.url,level:x.severity==='Medium'?'Watch':(x.severity||'Low'),place:x.region||''});});
 return out;
}
function wgInTopic(o,k){return o.topics.includes(k)||o.topic===k;}
function wgCard(o,w){
 const tags=WG_ALL().filter(x=>(o.topic?[o.topic]:o.topics).includes(x[0])).map(x=>'<span>'+esc(x[1])+'</span>').join('');
 const kpi=[['Impact',o.impact||'Not quantified'],['Attention',o.attention||'Not assessed'],['Fixed',o.fixed||'Not reported']];
 const facts='<ul class="fact-list"><li><strong>Who was impacted</strong><span>'+esc(o.who||'Not named')+'</span></li><li><strong>What happened</strong><span>'+esc(o.what||'')+'</span></li><li><strong>Level of impact</strong><span>'+esc(o.impact||'Not quantified')+'</span></li><li><strong>Level of attention</strong><span>'+esc(o.attention||'Not assessed')+'</span></li><li><strong>Fixed?</strong><span>'+esc(o.fixed||'Not reported')+'</span></li><li><strong>Root cause highlighted?</strong><span>'+esc(o.root||'Not reported')+'</span></li></ul>'+
  (o.curated?'':'<p class="meta">Impact, attention, fix and root cause are read from the record; “Not reported” means the record does not say.</p>');
 return '<article class="tile intel-card fact-brief geopolitics-brief neutral incident-brief wg-incident"><div class="incident-title-row"><h3>'+esc(o.title)+'</h3><div class="incident-risk-tags">'+tags+'</div></div>'+
  '<div class="incident-byline">'+(o.level?status(o.level):'')+' '+esc([o.date&&/^\d{4}-\d{2}-\d{2}$/.test(o.date)?displayDate(o.date):o.date,o.who&&o.who.length<60?o.who:'',o.place].filter(Boolean).join(' · '))+'</div>'+
  '<dl class="geopolitics-metrics incident-kpis">'+kpi.map(([l,v])=>'<div><dt>'+l+'</dt><dd>'+esc(String(v).split(/ · |: /)[0].slice(0,40))+'</dd></div>').join('')+'</dl>'+
  '<p class="geopolitics-summary"><strong>Executive summary</strong> '+esc(String(o.what||'').slice(0,260))+(String(o.what||'').length>260?'…':'')+'</p>'+inlineIntelligence(facts)+
  '<div class="crisis-secondary">'+(o.url?'<a class="link" href="'+esc(o.url)+'" target="_blank" rel="noopener noreferrer">'+esc(o.src||'Source')+' ↗</a>':'')+(o.open?'<button class="link" data-open="'+esc(o.open)+'">Open report →</button>':o.arch!==undefined?'<button class="link" data-wg-arch="'+esc(o.arch)+'">Open record →</button>':'')+'<button class="ws-btn" data-wg-brief2="'+esc(o.key)+'">Exercise brief</button></div></article>';
}
function wgTopicSummary(w,rows){
 const cur=(typeof RM_BOOK!=='undefined'&&RM_BOOK?rmRecords(RM_BOOK,'Wargame topics'):[]).find(r=>r.Topic===w[1]);
 const high=rows.filter(o=>/high|critical/i.test(o.level||'')).length,named=rows.filter(o=>/santander/i.test([o.title,o.who,o.what].join(' '))).length,fixed=rows.filter(o=>/^Reported fixed|^Partly|^Yes/i.test(o.fixed||'')).length;
 const latest=rows[0];
 return cur&&cur['Executive summary']?cur['Executive summary']:rows.length+' incidents'+(rows.length?', most recently “'+(latest.title)+'” ('+(latest.date||'undated')+')':'')+'. '+high+' are high impact, '+named+' name Santander, and '+fixed+' are reported fixed. Use them to rehearse '+w[1].toLowerCase()+' end to end: detection, decision, communication and recovery.';
}
wargamesView=function(){
 const all=wgIncidents(),today=String(crisisEdition.date||''),q=wgState.q.trim().toLowerCase();
 const of=k=>all.filter(o=>wgInTopic(o,k)).sort((a,b)=>String(b.date).localeCompare(String(a.date)));
 const tiles='<nav class="incident-subnav wg-nav" aria-label="Wargame topics">'+WG_ALL().map(([k,l,,col])=>'<a href="#crisis/wargames" data-wg-topic="'+k+'" style="--wc:'+col+'"'+(wgView.topic===k?' aria-current="page"':'')+' title="'+esc(l)+'">'+esc(WG_SHORT[k]||l)+' <small>'+of(k).length+'</small></a>').join('')+'</nav>';
 const w=WG_ALL().find(x=>x[0]===wgView.topic)||WG_ALL()[0],rows=of(w[0]).filter(o=>!q||[o.title,o.who,o.what].join(' ').toLowerCase().includes(q));
 const latest=rows[0],fresh=latest&&/^\d{4}-\d{2}-\d{2}$/.test(latest.date)&&(new Date(today+'T00:00:00Z')-new Date(latest.date+'T00:00:00Z'))/864e5<=7;
 const kp=[['Incidents',String(rows.length)],['High impact',String(rows.filter(o=>/high|critical/i.test(o.level||'')).length)],['Latest',latest?(/^\d{4}-\d{2}-\d{2}$/.test(latest.date)?displayDate(latest.date):latest.date):'—']];
 const head='<section class="tile intel-card fact-brief geopolitics-brief neutral wg-topic-head" style="--wc:'+w[3]+'"><h2 style="color:'+w[3]+'">'+esc(w[1])+'</h2><div class="incident-byline">'+(fresh?'<span class="status green"><span class="dot"></span>New development</span> ':'')+(latest?esc(latest.date):'')+'</div>'+
  '<dl class="geopolitics-metrics incident-kpis">'+kp.map(([l,v])=>'<div><dt>'+l+'</dt><dd>'+esc(v)+'</dd></div>').join('')+'</dl><p class="geopolitics-summary"><strong>Executive summary</strong> '+esc(wgTopicSummary(w,rows))+'</p>'+
  wgLines(rows,w)+'<div class="crisis-secondary"><button class="ws-btn primary" data-wg-topic-brief="'+w[0]+'">Exercise brief for this topic</button></div></section>';
 const controls='<div class="toolbar"><input type="search" placeholder="Search incidents in '+esc(w[1])+'…" aria-label="Search incidents" data-wg-q value="'+esc(wgState.q)+'" style="flex:1;min-width:220px"></div>';
 return '<section class="panel wg-intro"><div class="eyebrow">Wargames</div><h2>Real incidents to rehearse</h2><p>Pick a topic. Its incidents are listed inside, newest first. Click a title for the full detail (who was impacted, what happened, impact, attention, whether it was fixed and the root cause); the link on the right opens the news.</p></section>'+
  tiles+head+'<div class="section">'+stickyFilters('Wargame filters',controls)+'<div class="wg-feed">'+(rows.length?rows.slice(0,wgView.limit).map(o=>wgCard(o,w)).join(''):'<p class="meta">No incidents for this topic.</p>')+'</div>'+(rows.length>wgView.limit?'<p><button class="action" data-wg-more2>Show '+Math.min(10,rows.length-wgView.limit)+' more of '+(rows.length-wgView.limit)+'</button></p>':'')+'</div>';
};
document.addEventListener('click',async e=>{
 const t=e.target.closest('[data-wg-topic],[data-wg-more2],[data-wg-brief2],[data-wg-topic-brief]');if(!t)return;e.preventDefault();e.stopPropagation();
 if(t.dataset.wgTopic){wgView.topic=t.dataset.wgTopic;wgView.limit=10;wgView.lines=12;wgState.q='';render();return;}
 if(t.hasAttribute('data-wg-more2')){wgView.limit+=10;render();return;}
 const all=wgIncidents(),w=[...WG_ALL(),typeof WG_FIN!=='undefined'?WG_FIN:WG_AI].find(x=>x[0]===(t.dataset.wgTopicBrief||wgView.topic))||WG_AI;
 const o=t.dataset.wgBrief2?all.find(x=>x.key===t.dataset.wgBrief2):(w[0]==='fin'?all.filter(x=>wgMoney(x)):all.filter(x=>wgInTopic(x,w[0]))).sort((a,b)=>String(b.date).localeCompare(String(a.date)))[0];if(!o)return;
 const text=['WARGAME BRIEF · '+w[1],'','Based on: '+o.title+(o.date?' ('+o.date+')':'')+(o.src?' · '+o.src:''),'Who was impacted: '+(o.who||''),'What happened: '+String(o.what||'').slice(0,600),'Impact: '+(o.impact||'')+' · Attention: '+(o.attention||'')+' · Fixed: '+(o.fixed||'')+' · Root cause: '+(o.root||''),'','Scenario for us: the same thing happens to Santander, or to a critical provider we share.','','Injects:',...w[4].map(x=>'- '+x),'','Key questions:',...w[5].map(x=>'- '+x),'','Who plays: '+w[6].join(', ')].join('\n');
 dialog._wg=text;
 show(esc('Wargame: '+w[1]),'<div class="wg-brief"><p class="meta">Based on: '+esc(o.title)+(o.date?' · '+esc(o.date):'')+'</p><p>'+esc(String(o.what||'').slice(0,600))+'</p><p><b>Scenario for us:</b> the same thing happens to Santander, or to a critical provider we share.</p><h3>Injects</h3><ol>'+w[4].map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol><h3>Key questions</h3><ul>'+w[5].map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul><h3>Who plays</h3><p>'+esc(w[6].join(' · '))+'</p><div class="toolbar"><button class="action" data-wg-copy>Copy brief</button></div></div>');
},true);

/* ===== Cyber, Fraud and AI in isolation, and money figures that stand out ===== */
const SUB_RISK={'Cyber only':[/cyber|ransom|hack|breach|malware|ddos|intrusion|phishing|credential/i,['Cyber']],'Fraud only':[/fraud|scam|money laundering|\bAML\b|mule|impersonat/i,['Fraud']],'AI only':[/\bAI\b|artificial intelligence|deep ?fake|voice clon|generative|agentic|LLM|chatbot/i,['AI risk']]};
const MONEY_RE=/(?:US\$|HK\$|A\$|C\$|R\$|\$|€|£|¥)\s?\d[\d,]*(?:\.\d+)?\s?(?:bn|billion|m|mn|million|k|thousand)?\b|\b\d[\d,]*(?:\.\d+)?\s?(?:bn|billion|m|mn|million)\s?(?:euros?|dollars?|pounds?|USD|EUR|GBP|reais|pesos)\b|\b(?:USD|EUR|GBP|BRL|MXN)\s?\d[\d,]*(?:\.\d+)?\s?(?:bn|billion|m|mn|million|k)?\b/i;
const LOSS_RE=/\bmoved\b|diverted|desvi|unauthori[sz]ed|\blos[ts]\b|losses|stolen|stole|theft|fraud|scam|defraud|fine[ds]?\b|penalt|ransom|paid|transferr?ed|transfers|redress|compensat|damage|cost|embezzl|launder|seiz|drain|siphon|extort|victims|unrecovered|recovered/i;
// a figure counts as financial impact only when its sentence talks about a loss, fine, theft or similar (not revenue or cover)
const moneyOf=(...t)=>{for(const x of t){for(const sent of String(x||'').split(/(?<=[.;!?])\s+|\s+[—–]\s+/)){if(!LOSS_RE.test(sent)||/revenue|profit|earnings|results|provisions|consensus|dividend|market cap|valuation|shares? (fell|rose)|ADR|guidance|turnover|assets of|deposits of|cover\b/i.test(sent))continue;const m=sent.match(MONEY_RE);if(m&&/\d/.test(m[0]))return m[0].trim();}}return '';};
// risk filter: sub-options of Cyber, Fraud & AI-related risks
const sigRisksBase=sigRisks;
sigRisks=function(x){const r=sigRisksBase(x),t=x.kind==='edition'?[x.src.title,x.src.text].join(' '):[x.src.headline,x.src.crisis,x.category].join(' ');
 Object.entries(SUB_RISK).forEach(([k,[re,cats]])=>{if(x.kind==='archive'?cats.includes(x.category)||re.test(t):(r.includes(cyberTopic)&&re.test(t)))r.push(k);});return r;};
const libLogViewSub=libLogView;
libLogView=function(){let h=libLogViewSub();const f=libState;
 const opt=r=>'<option value="'+esc(r)+'"'+(f.risk===r?' selected':'')+'>'+esc(r)+'</option>';
 h=h.replace(/(<select aria-label="Risk type" data-lib-field="risk">[\s\S]*?<option value="Cyber, Fraud &amp; AI-related risks"[^>]*>[^<]*<\/option>)/,'$1<optgroup label="   within Cyber, Fraud &amp; AI">'+Object.keys(SUB_RISK).map(opt).join('')+'</optgroup>');
 return h;};
// money chip on signal rows
const sigRowMoney=sigRowHTML;
sigRowHTML=function(x,actions,extra){const m=x.kind==='edition'?moneyOf(x.src.incidentFigures,x.src.title,x.src.text):moneyOf(x.src.headline,x.src.crisis);
 const h=sigRowMoney(x,actions,extra);return m?h.replace('<div class="sig-chips">','<div class="sig-chips"><span class="money-chip" title="Financial impact stated in the record">'+esc(m)+'</span>'):h;};
// Wargames: a Financial impact box first, when the record states a figure
const wgCardBase=wgCard;
wgCard=function(o,w){const m=moneyOf(o.impact,o.title,o.what);const h=wgCardBase(o,w);
 return m?h.replace('<dl class="geopolitics-metrics incident-kpis">','<dl class="geopolitics-metrics incident-kpis"><div class="money-kpi"><dt>Financial impact</dt><dd>'+esc(m)+'</dd></div>'):h;};

/* the topic's events, line by line (newest first): date · kind, one-line headline, link at the right end */
function wgLines(rows,w){
 const n=wgView.lines||12,kind=o=>o.curated?'Researched case':o.open&&String(o.key).startsWith('v:')?'Bank incident':o.arch!==undefined?'Archive':'Crisis signal';
 const d=o=>/^\d{4}-\d{2}-\d{2}$/.test(o.date)?displayDate(o.date):(o.date||'Undated');
 return '<div class="wg-lines-head"><h3>Key events</h3><span class="meta">'+rows.length+' · newest first</span></div><ul class="fact-list wg-lines">'+rows.slice(0,n).map(o=>{const m=moneyOf(o.impact,o.title,o.what);
  return '<li><strong style="color:'+w[3]+'">'+esc(d(o))+' · '+esc(kind(o))+'</strong><span>'+(m?'<b class="money-chip">'+esc(m)+'</b> ':'')+esc(o.title)+(o.who&&o.who.length<50&&!o.title.includes(o.who)?' <span class="meta">· '+esc(o.who)+'</span>':'')+'</span>'+
   (o.url?'<a class="wg-link" href="'+esc(o.url)+'" target="_blank" rel="noopener noreferrer" title="'+esc(o.src||'Source')+'">'+esc(String(o.src||'Source').slice(0,28))+' ↗</a>':'<span class="wg-link meta">No link</span>')+'</li>';}).join('')+'</ul>'+
  (rows.length>n?'<p><button class="link" data-wg-lines>Show all '+rows.length+' events</button></p>':(n>12?'<p><button class="link" data-wg-lines-less>Show fewer</button></p>':''));
}
document.addEventListener('click',e=>{const t=e.target.closest('[data-wg-lines],[data-wg-lines-less]');if(!t)return;e.preventDefault();wgView.lines=t.hasAttribute('data-wg-lines')?1e4:12;render();});

const WG_SHORT={ai:'AI',cyber:'Cyber',outage:'IT outage',third:'Third party',liquidity:'Liquidity run',fraud:'Fraud',leak:'Data leak',geo:'Geopolitical'};

/* incident detail shown as a listing: labelled lines (topic colour) and the sources underneath, like the briefing cards */
wgCard=(function(base){return function(o,w){
 let h=base(o,w);const col=(w&&w[3])||'#12594e',d=/^\d{4}-\d{2}-\d{2}$/.test(o.date)?displayDate(o.date):(o.date||'Undated');
 const kind=o.curated?'Researched case':String(o.key).startsWith('v:')?'Bank incident':o.arch!==undefined?'Archive':'Crisis signal';
 const rows=[[d+' · '+kind,o.what],['Who was impacted',o.who],['Level of impact',o.impact||'Not quantified'],['Level of attention',o.attention||'Not assessed'],['Fixed?',o.fixed||'Not reported'],['Root cause',o.root||'Not reported']].filter(r=>r[1]);
 const list='<ul class="fact-list wg-detail">'+rows.map(([l,v])=>'<li><strong style="color:'+col+'">'+esc(l)+'</strong><span>'+esc(v)+'</span></li>').join('')+'</ul>'+
  (o.url?'<details class="wg-sources" open><summary>Sources</summary><p><a class="link" href="'+esc(o.url)+'" target="_blank" rel="noopener noreferrer">'+esc(o.src||'Source')+' ↗</a></p></details>':'')+
  (o.curated?'':'<p class="meta">Impact, attention, fix and root cause are read from the record; “Not reported” means the record does not say.</p>');
 // replace the summary paragraph and the collapsed Read more with the listing
 h=h.replace(/<p class="geopolitics-summary">[\s\S]*?<\/p>/,'').replace(/<details class="intel-disclosure">[\s\S]*?<\/details>/,list);
 return h.replace(/<a class="link" href="[^"]*" target="_blank" rel="noopener noreferrer">[^<]*↗<\/a>(?=<button class="link" data-open|<button class="link" data-wg-arch|<button class="ws-btn" data-wg-brief2)/,'');
};})(wgCard);

/* Wargames: the topic container holds the listing; a title opens the incident in a pop-up (no separate cards below) */
const wgByKey=k=>wgIncidents().find(o=>o.key===k);
wgLines=(function(base){return function(rows,w){
 let h=base(rows,w);
 // make each headline clickable
 rows.slice(0,wgView.lines||12).forEach(o=>{h=h.replace('<span>'+(moneyOf(o.impact,o.title,o.what)?'<b class="money-chip">'+esc(moneyOf(o.impact,o.title,o.what))+'</b> ':'')+esc(o.title),
  '<span>'+(moneyOf(o.impact,o.title,o.what)?'<b class="money-chip">'+esc(moneyOf(o.impact,o.title,o.what))+'</b> ':'')+'<button class="wg-title" data-wg-pop="'+esc(o.key)+'">'+esc(o.title)+'</button>');});
 return h;};})(wgLines);
wargamesView=(function(base){return function(){
 const h=base();
 // keep the nav and the topic container; drop the cards underneath, and bring the search into the container
 const cut=h.indexOf('<div class="section">');
 const head=cut>=0?h.slice(0,cut):h,q='<div class="toolbar wg-search"><input type="search" placeholder="Search incidents in this topic…" aria-label="Search incidents" data-wg-q value="'+esc(wgState.q)+'"></div>';
 return head.replace('<div class="wg-lines-head">',q+'<div class="wg-lines-head">');
};})(wargamesView);
document.addEventListener('click',e=>{const t=e.target.closest('[data-wg-pop]');if(!t)return;e.preventDefault();e.stopPropagation();
 const o=wgByKey(t.dataset.wgPop);if(!o)return;const w=[...WG_ALL(),WG_FIN].find(x=>x[0]===wgView.topic)||WG_AI;
 const card=wgCard(o,w).replace(/<h3>[\s\S]*?<\/h3>/,'');   // the pop-up title carries the headline
 show(esc(o.title),'<div class="wg-pop">'+card+'</div>');dialog.classList.add('wg-dialog');},true);

/* Each event line carries its brief: what happened, then who · impact · what happened next · root cause (readable without opening) */
const wgNS=v=>!v||/^Not (reported|stated|quantified|assessed|named)/i.test(v);
const wgClip=(v,n)=>{v=String(v||'');return v.length>n?v.slice(0,n).replace(/\s+\S*$/,'')+'…':v;};
wgLines=(function(base){return function(rows,w){
 let h=base(rows,w);
 rows.slice(0,wgView.lines||12).forEach(o=>{
  const next=o.next||o.fixed,facts=[['Who',o.who],['Impact',o.impact],['What happened next',next],['Root cause',o.root]];
  const brief='<div class="wg-brief-line">'+(o.what&&o.what!==o.title?'<p>'+esc(wgClip(o.what,240))+'</p>':'')+'<p class="wg-facts">'+facts.map(([l,v])=>'<span'+(wgNS(v)?' class="ns"':'')+'><b>'+l+'</b> '+esc(wgNS(v)?'not stated':wgClip(String(v).replace(/^(Yes|Partly|Not yet|Not applicable) · /,'$1: '),110))+'</span>').join('')+'</p></div>';
  const marker='data-wg-pop="'+esc(o.key)+'">'+esc(o.title)+'</button>';
  const i=h.indexOf(marker);if(i<0)return;const end=h.indexOf('</span>',i+marker.length);
  // put the brief after the headline span (before the link column)
  let j=end+7;h=h.slice(0,j)+brief+h.slice(j);});
 return h;};})(wgLines);
wgTopicSummary=(function(base){return function(w,rows){
 const cur=(typeof RM_BOOK!=='undefined'&&RM_BOOK?rmRecords(RM_BOOK,'Wargame topics'):[]).find(r=>r.Topic===w[1]);
 const money=rows.map(o=>[moneyOf(o.impact,o.title,o.what),o]).filter(x=>x[0]);
 const big=money.sort((a,b)=>wgAmt(b[0])-wgAmt(a[0])).slice(0,3).map(([m,o])=>m+' ('+wgClip(String(o.who||o.title).split(/[,(·]/)[0].trim(),40)+')');
 const res=rows.filter(o=>o.curated).length,open=rows.filter(o=>/^Not yet|ongoing|under investigation/i.test(o.next||o.fixed||'')).length,fixed=rows.filter(o=>/^(Yes|Reported fixed|Partly)/i.test(o.fixed||'')).length,roots=rows.filter(o=>!wgNS(o.root)).length;
 const latest=rows[0];
 const facts=rows.length+' incidents'+(res?' ('+res+' researched in depth)':'')+'. '+(big.length?'Largest stated losses: '+big.join(', ')+'. ':'')+(latest?'Latest: '+wgClip(latest.title,120)+' ('+latest.date+'). ':'')+
  fixed+' reported fixed or partly fixed, '+open+' still open; '+roots+' give a root cause. Rehearse: '+w[5].slice(0,2).map(x=>x.replace(/\?$/,'')).join('; ')+'.';
 return (cur&&cur['Executive summary']?cur['Executive summary']+' ':'')+facts;};})(wgTopicSummary);
function wgAmt(m){const s=String(m),n=parseFloat(s.replace(/[^\d.]/g,''))||0,mul=/bn|billion/i.test(s)?1e9:/\bm\b|mn|million|m$/i.test(s)?1e6:/k\b|thousand/i.test(s)?1e3:1,fx=/R\$|BRL/.test(s)?0.18:/€|EUR/.test(s)?1.08:/£|GBP/.test(s)?1.27:/A\$/.test(s)?0.65:1;return n*mul*fx;}

/* Key events as four columns: Date · type | Incident (headline, mini paragraph, Read more) | Who was impacted | Source */
wgLines=function(rows,w){
 const n=wgView.lines||12,col=w[3];
 const kind=o=>o.curated?'Researched case':String(o.key).startsWith('v:')?'Bank incident':o.arch!==undefined?'Archive':'Crisis signal';
 const d=o=>/^\d{4}-\d{2}-\d{2}$/.test(o.date)?displayDate(o.date):(o.date||'Undated');
 const val=v=>wgNS(v)?'<span class="ns">Not stated</span>':esc(v);
 const row=o=>{const m=moneyOf(o.impact,o.title,o.what),next=o.next||o.fixed,lvl=String(o.impact||'').split(/ · |: /)[0];
  const para=o.what&&o.what!==o.title?wgClip(o.what,260):'';
  const more=[...(para&&para.endsWith('…')?[['What happened',o.what]]:[]),['Level of impact',o.impact],['What happened next',next],['Fixed?',o.next?o.fixed:''],['Root cause',o.root],['Level of attention',o.attention]].filter(([,v])=>v!==undefined&&v!=='');
  return '<li class="wg-row"><div class="c-date"><strong style="color:'+col+'">'+esc(d(o))+'</strong><span>'+esc(kind(o))+'</span></div>'+
   '<div class="c-inc"><button class="wg-title" data-wg-pop="'+esc(o.key)+'">'+esc(o.title)+'</button>'+(para?'<p class="mini">'+esc(para)+'</p>':'')+
   '<details class="wg-more"><summary>Read more</summary><dl>'+more.map(([l,v])=>'<div><dt style="color:'+col+'">'+l+'</dt><dd>'+val(v)+'</dd></div>').join('')+'</dl></details></div>'+
   '<div class="c-who">'+(m?'<b class="money-chip">'+esc(m)+'</b>':'')+'<span>'+val(o.who)+'</span>'+(lvl&&!wgNS(lvl)?'<small>Impact: '+esc(lvl)+'</small>':'')+'</div>'+
   '<div class="c-src">'+(o.url?'<a class="wg-link" href="'+esc(o.url)+'" target="_blank" rel="noopener noreferrer">'+esc(String(o.src||'Source'))+' ↗</a>':'<span class="ns">No link</span>')+'</div></li>';};
 return '<div class="wg-lines-head"><h3>Key events</h3><span class="meta">'+rows.length+' · newest first</span></div>'+
  '<ul class="wg-table"><li class="wg-row wg-th" aria-hidden="true"><div>Date · type</div><div>Incident</div><div>Who was impacted</div><div>Source</div></li>'+rows.slice(0,n).map(row).join('')+'</ul>'+
  (rows.length>n?'<p><button class="link" data-wg-lines>Show all '+rows.length+' events</button></p>':(n>12?'<p><button class="link" data-wg-lines-less>Show fewer</button></p>':''));
};

/* a researched case replaces desk items about the same event (same topic, within two weeks, same named places or organisations) */
const wgIncidentsRaw=wgIncidents;
wgIncidents=function(){
 const all=wgIncidentsRaw(),cur=all.filter(o=>o.curated),names=t=>new Set((String(t).match(/\b[A-Z][A-Za-z]{3,}\b/g)||[]).filter(x=>!/^(Bank|Banks|Group|Global|Reported|Record|About|Archive|Crisis)$/.test(x)));
 const day=d=>/^\d{4}-\d{2}-\d{2}$/.test(d)?Date.parse(d)/864e5:NaN;
 return all.filter(o=>o.curated||!cur.some(c=>{if(!c.topics.some(k=>o.topics.includes(k)))return false;const dd=Math.abs(day(c.date)-day(o.date));if(!(dd<=14))return false;
  const a=names(c.title+' '+c.who),b=names(o.title+' '+o.who);let n=0;b.forEach(x=>{if(a.has(x))n++;});return n>=2;}));
};

/* ===== Wargames, final shape: nav (topics + Financial impact) · topic container · filter bar · five-column event table ===== */
const WG_FIN=['fin','Financial impact',/$^/,'#a01414',
 ['T+0: an unauthorised transfer of a large sum leaves the bank’s own account','T+2h: part of the money is traced abroad; recovery requests go out','T+1d: the loss figure leaks to the press before the board is briefed'],
 ['How fast can we stop, recall or freeze the payments?','Who signs off the loss estimate, and when do we disclose it?','Which controls failed: approval, call-back, vendor access?','What do we tell the supervisor, auditors and the market?'],
 ['Crisis management team','Treasury and payments','Finance and investor relations','Legal','Communications']];
WG_SHORT.fin='Financial impact';
const WG_NAV=()=>[...WG_ALL(),WG_FIN];
const wgF={q:'',year:'',month:'',imp:'',type:'',money:'',sort:'date'};
const wgLevel=o=>/critical|high/i.test(o.level||o.impact||'')?'High':/watch|medium/i.test(o.level||o.impact||'')?'Medium':/low/i.test(o.level||o.impact||'')?'Low':'';
const wgKind=o=>o.curated?'Researched case':String(o.key).startsWith('v:')?'Bank incident':o.arch!==undefined?'Archive':'Crisis signal';
const wgMoney=o=>moneyOf(o.impact,o.title,o.what);
function wgOf(k,all){return (k==='fin'?all.filter(o=>wgMoney(o)):all.filter(o=>wgInTopic(o,k)));}
function wgFiltered(rows){const q=wgF.q.trim().toLowerCase();
 rows=rows.filter(o=>(!q||[o.title,o.who,o.what].join(' ').toLowerCase().includes(q))&&(!wgF.year||String(o.date).startsWith(wgF.year))&&(!wgF.month||String(o.date).slice(5,7)===wgF.month)
  &&(!wgF.imp||wgLevel(o)===wgF.imp)&&(!wgF.type||wgKind(o)===wgF.type)&&(!wgF.money||wgMoney(o)));
 return wgF.sort==='amount'?rows.sort((a,b)=>wgAmt(wgMoney(b))-wgAmt(wgMoney(a))):rows.sort((a,b)=>String(b.date).localeCompare(String(a.date)));}
function wgFilterBar(base){
 const sel=(f,lbl,opts)=>'<label class="wg-f"><span>'+lbl+'</span><select data-wgf="'+f+'">'+opts.map(([v,t])=>'<option value="'+esc(v)+'"'+(wgF[f]===v?' selected':'')+'>'+esc(t)+'</option>').join('')+'</select></label>';
 const years=[...new Set(base.map(o=>String(o.date).slice(0,4)).filter(y=>/^\d{4}$/.test(y)))].sort().reverse();
 const months=wgF.year?[...new Set(base.filter(o=>String(o.date).startsWith(wgF.year)).map(o=>String(o.date).slice(5,7)).filter(m=>/^\d\d$/.test(m)))].sort():[];
 const any=['q','year','month','imp','type','money'].some(k=>wgF[k])||wgF.sort!=='date';
 return '<div class="wg-filters"><input type="search" placeholder="Search…" aria-label="Search incidents" data-wg-q value="'+esc(wgF.q)+'">'+
  sel('year','Year',[['','All'],...years.map(y=>[y,y])])+sel('month','Month',[['',wgF.year?'All':'—'],...months.map(m=>[m,MONTH_NAMES[+m-1]])])+
  sel('imp','Impact',[['','All'],['High','High'],['Medium','Medium'],['Low','Low']])+sel('type','Type',[['','All'],...['Researched case','Bank incident','Crisis signal','Archive'].map(t=>[t,t])])+
  sel('money','Financial',[['','All events'],['1','With a stated loss']])+sel('sort','Sort',[['date','Newest first'],['amount','Largest loss first']])+
  (any?'<button class="link" data-wgf-clear>Clear</button>':'')+'</div>';
}
wgLines=function(rows,w){
 const n=wgView.lines||12,col=w[3],d=o=>/^\d{4}-\d{2}-\d{2}$/.test(o.date)?displayDate(o.date):(o.date||'Undated'),val=v=>wgNS(v)?'<span class="ns">Not stated</span>':esc(v);
 const row=o=>{const m=wgMoney(o),next=o.next||o.fixed,lvl=wgLevel(o),para=o.what&&o.what!==o.title?wgClip(o.what,260):'';
  const detail=String(o.impact||'').replace(/^(High|Medium|Low|Critical|Watch)\s*·?\s*/i,'');
  const more=[...(para.endsWith('…')?[['What happened',o.what]]:[]),['Level of impact',o.impact],['What happened next',next],['Fixed?',o.next?o.fixed:''],['Root cause',o.root],['Level of attention',o.attention]].filter(([,v])=>v);
  return '<li class="wg-row"><div class="c-date"><strong style="color:'+col+'">'+esc(d(o))+'</strong><span>'+esc(wgKind(o))+'</span></div>'+
   '<div class="c-inc"><button class="wg-title" data-wg-pop="'+esc(o.key)+'">'+esc(o.title)+'</button>'+(para?'<p class="mini">'+esc(para)+'</p>':'')+
   '<details class="wg-more"><summary>Read more</summary><dl>'+more.map(([l,v])=>'<div><dt style="color:'+col+'">'+l+'</dt><dd>'+val(v)+'</dd></div>').join('')+'</dl></details></div>'+
   '<div class="c-imp">'+(lvl?'<span class="lvl lvl-'+lvl.toLowerCase()+'">'+lvl+'</span>':'<span class="ns">Not rated</span>')+(m?'<b class="money-chip">'+esc(m)+'</b>':'')+(detail&&detail!==m&&!/^\d/.test(detail)?'<small>'+esc(wgClip(detail,90))+'</small>':'')+'</div>'+
   '<div class="c-who">'+val(o.who)+'</div>'+
   '<div class="c-src">'+(o.url?'<a class="wg-link" href="'+esc(o.url)+'" target="_blank" rel="noopener noreferrer">'+esc(String(o.src||'Source'))+' ↗</a>':'<span class="ns">No link</span>')+'</div></li>';};
 return '<ul class="wg-table"><li class="wg-row wg-th" aria-hidden="true"><div>Date · type</div><div>Incident</div><div>Impact</div><div>Who was impacted</div><div>Source</div></li>'+
  (rows.length?rows.slice(0,n).map(row).join(''):'<li class="wg-empty">No events match these filters.</li>')+'</ul>'+
  (rows.length>n?'<p><button class="link" data-wg-lines>Show all '+rows.length+' events</button></p>':(n>12&&rows.length>12?'<p><button class="link" data-wg-lines-less>Show fewer</button></p>':''));
};
wargamesView=function(){
 const all=wgIncidents(),w=WG_NAV().find(x=>x[0]===wgView.topic)||WG_AI,base=wgOf(w[0],all).sort((a,b)=>String(b.date).localeCompare(String(a.date))),rows=wgFiltered(base.slice());
 const nav='<nav class="incident-subnav wg-nav" aria-label="Wargame topics">'+WG_NAV().map(([k,l,,c])=>'<a href="#crisis/wargames" data-wg-topic="'+k+'" style="--wc:'+c+'"'+(w[0]===k?' aria-current="page"':'')+' title="'+esc(l)+'"'+(k==='fin'?' class="wg-nav-fin"':'')+'>'+esc(WG_SHORT[k]||l)+' <small>'+wgOf(k,all).length+'</small></a>').join('')+'</nav>';
 const latest=base[0],today=String(crisisEdition.date||''),fresh=latest&&/^\d{4}-\d{2}-\d{2}$/.test(latest.date)&&(Date.parse(today)-Date.parse(latest.date))/864e5<=7;
 const kp=[['Incidents',String(base.length)],['High impact',String(base.filter(o=>wgLevel(o)==='High').length)],['With a stated loss',String(base.filter(o=>wgMoney(o)).length)],['Latest',latest?(/^\d{4}-\d{2}-\d{2}$/.test(latest.date)?displayDate(latest.date):latest.date):'—']];
 const head='<section class="tile intel-card fact-brief geopolitics-brief neutral wg-topic-head" style="--wc:'+w[3]+'"><h2 style="color:'+w[3]+'">'+esc(w[1])+'</h2><div class="incident-byline">'+(fresh?'<span class="status green"><span class="dot"></span>New development</span> ':'')+'</div>'+
  '<dl class="geopolitics-metrics incident-kpis">'+kp.map(([l,v])=>'<div><dt>'+l+'</dt><dd>'+esc(v)+'</dd></div>').join('')+'</dl><p class="geopolitics-summary"><strong>Executive summary</strong> '+esc(wgTopicSummary(w,base))+'</p>'+
  '<div class="wg-lines-head"><h3>Key events</h3><span class="meta">'+rows.length+(rows.length!==base.length?' of '+base.length:'')+' · '+(wgF.sort==='amount'?'largest loss first':'newest first')+'</span></div>'+wgFilterBar(base)+wgLines(rows,w)+
  '<div class="crisis-secondary"><button class="ws-btn primary" data-wg-topic-brief="'+w[0]+'">Exercise brief for this topic</button></div></section>';
 return '<section class="panel wg-intro"><div class="eyebrow">Wargames</div><h2>Real incidents to rehearse</h2><p>Pick a topic, or Financial impact for every event with a stated loss. Filter by date, impact and type; click a title for the full detail; the link on the right opens the news. An event can sit under more than one topic.</p></section>'+nav+head;
};
// the topic brief and pop-ups also know the Financial impact view
const WG_ALL_BASE=WG_ALL;
document.addEventListener('change',e=>{const t=e.target.closest('[data-wgf]');if(!t)return;wgF[t.dataset.wgf]=t.value;if(t.dataset.wgf==='year')wgF.month='';wgView.lines=12;render();});
document.addEventListener('input',e=>{const t=e.target.closest('.wg-filters [data-wg-q]');if(!t)return;e.stopImmediatePropagation();wgF.q=t.value;clearTimeout(wgF._t);
 wgF._t=setTimeout(()=>{render();const i=document.querySelector('.wg-filters [data-wg-q]');if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length);}},250);},true);
document.addEventListener('click',e=>{const t=e.target.closest('[data-wgf-clear],[data-wg-topic]');if(!t)return;
 if(t.hasAttribute('data-wgf-clear')){e.preventDefault();Object.assign(wgF,{q:'',year:'',month:'',imp:'',type:'',money:'',sort:'date'});render();return;}
 if(t.dataset.wgTopic){Object.assign(wgF,{q:'',year:'',month:'',imp:'',type:'',money:'',sort:t.dataset.wgTopic==='fin'?'amount':'date'});}
 if(t.dataset.wgTopic==='fin'){e.preventDefault();e.stopImmediatePropagation();wgView.topic='fin';wgView.lines=12;render();}},true);
/* the same headline from two sources (desk signal and archive) shows once */
wgIncidents=(function(base){return function(){const seen=new Set();return base().filter(o=>{const k=String(o.title).replace(/^[^:]{0,24}:\s*/,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim().slice(0,48);if(seen.has(k))return false;seen.add(k);return true;});};})(wgIncidents);
wgIncidents=(function(base){return function(){const kept=[],words=t=>new Set(String(t).toLowerCase().match(/[a-zà-ÿ0-9$€£]{4,}/g)||[]);
 return base().filter(o=>{const a=words(o.title);const dup=kept.some(k=>{const b=k._w;let n=0;a.forEach(x=>{if(b.has(x))n++;});return n/Math.max(1,Math.min(a.size,b.size))>=0.75&&n>=4;});if(dup)return false;o._w=a;kept.push(o);return true;});};})(wgIncidents);

/* ===== High-level view: clicking a risk row or a month opens a slide-in panel on the right (click outside / Esc to close);
   its button applies the filter and opens the Detailed view ===== */
function hlDrawer(){let d=document.getElementById('hl-drawer');if(!d){d=document.createElement('div');d.id='hl-drawer';d.innerHTML='<div class="hl-scrim" data-hl-close></div><aside class="hl-side" role="dialog" aria-modal="true" aria-labelledby="hl-side-title"></aside>';document.body.append(d);}return d;}
function hlOpen(kind,value){
 const f=libState,[y,m]=kind==='month'?value.split('-'):[];
 const rows=kind==='risk'?libLogHits('risk').filter(x=>sigRisks(x).includes(value)):libLogHits('date').filter(x=>isoDay(x.date).slice(0,7)===y+'-'+m);
 const g=k=>rows.filter(x=>sevGroup(x)===k).length,n=rows.length;
 const money=rows.map(x=>[x.kind==='edition'?moneyOf(x.src.incidentFigures,x.src.title,x.src.text):moneyOf(x.src.headline,x.src.crisis),x]).filter(z=>z[0]).sort((a,b)=>wgAmt(b[0])-wgAmt(a[0])).slice(0,4);
 const head=x=>x.kind==='edition'?(x.src.shortTitle||x.src.title):x.src.headline;
 const latest=rows.slice().sort((a,b)=>isoDay(b.date).localeCompare(isoDay(a.date))).slice(0,8);
 const title=kind==='risk'?value:MONTH_NAMES[+m-1]+' '+y,col=kind==='risk'?(RISK_COL[value]||'#5a6270'):'#18191b';
 const side=hlDrawer().querySelector('.hl-side');
 side.innerHTML='<div class="hl-side-top"><div><div class="eyebrow">'+(kind==='risk'?'Risk type':'Month')+'</div><h2 id="hl-side-title" style="color:'+col+'">'+esc(title)+'</h2></div><button class="hl-x" data-hl-close aria-label="Close">×</button></div>'+
  '<dl class="geopolitics-metrics incident-kpis hl-side-kpis"><div><dt>Signals</dt><dd>'+n+'</dd></div><div><dt>High or Critical</dt><dd>'+g('High')+'</dd></div><div><dt>Board material</dt><dd>'+rows.filter(isBoard).length+'</dd></div><div><dt>Unverified</dt><dd>'+rows.filter(x=>!libVerified(x.verified)).length+'</dd></div></dl>'+
  '<div class="hl-side-sev">'+sevStack(rows,n||1)+'<p class="meta">'+g('High')+' High or Critical · '+g('Watch')+' Medium / Watch · '+g('Low')+' Low</p></div>'+
  (money.length?'<h3>Largest stated losses</h3><ul class="hl-side-money">'+money.map(([v,x])=>'<li><b class="money-chip">'+esc(v)+'</b> <button class="link" data-hl-open="'+esc(x.kind==='edition'?x.src.id:x.id)+'" data-kind="'+x.kind+'">'+esc(head(x))+'</button></li>').join('')+'</ul>':'')+
  '<h3>Latest signals</h3>'+(latest.length?'<ul class="hl-side-list">'+latest.map(x=>'<li><span class="sev-dot sev-'+esc(String(sevLabel(x)||'low').toLowerCase())+'"></span><div><button class="link" data-hl-open="'+esc(x.kind==='edition'?x.src.id:x.id)+'" data-kind="'+x.kind+'">'+esc(head(x))+'</button><span class="meta">'+esc([isoDay(x.date)?displayDate(isoDay(x.date)):x.date,x.kind==='edition'?x.src.source:x.src.source].filter(Boolean).join(' · '))+'</span></div></li>').join('')+'</ul>':'<p class="meta">No signals in this selection.</p>')+
  '<div class="hl-side-foot"><button class="action" data-hl-detail="'+esc(kind+'|'+value)+'">Show these '+n+' signals in Detailed view →</button></div>';
 const d=hlDrawer();d.classList.add('open');document.body.classList.add('hl-open');side.querySelector('.hl-x').focus();
}
function hlClose(){const d=document.getElementById('hl-drawer');if(d)d.classList.remove('open');document.body.classList.remove('hl-open');}
document.addEventListener('click',e=>{
 const t=e.target.closest('[data-hl-risk],[data-hl-month]');
 if(t){e.preventDefault();e.stopImmediatePropagation();if(t.dataset.hlRisk)hlOpen('risk',t.dataset.hlRisk);else hlOpen('month',t.dataset.hlMonth);return;}
 if(e.target.closest('[data-hl-close]')){e.preventDefault();hlClose();return;}
 const o=e.target.closest('[data-hl-open]');if(o){e.preventDefault();if(o.dataset.kind==='edition')openRecord(o.dataset.hlOpen);else libLogDetail(o.dataset.hlOpen);return;}
 const dt=e.target.closest('[data-hl-detail]');if(dt){e.preventDefault();const [k,v]=dt.dataset.hlDetail.split('|');hlClose();
  if(k==='risk')libState.risk=v;else{const [y,m]=v.split('-');libState.year=y;libState.month=m;libState.day='';}
  libState.mode='detail';libState.limit=60;render();window.scrollTo({top:0});}
},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('hl-open')&&!dialog.open){hlClose();}});

/* Geopolitics briefing cards: the dated milestones and sources sit behind "Read more", after the executive summary */
const factBriefOpen=factBrief;
factBrief=function(title,summary,facts,freshness){return factBriefOpen(title,summary,facts?inlineIntelligence(facts):'',freshness);};

/* ===== ABOR Review: a simple chart of how the Board's opinions ended, a small chart of court results,
   and the cases as simple cards (bank initials, case, status, date) in the organigram's style ===== */
const ABOR_COL={'Decision upheld unchanged':'#12594e','Decision amended':'#c27c00','Abrogated and replaced':'#b42318','Abrogated':'#7a1010','Inadmissible':'#9aa1a9'};
const ABOR_LABEL={'Decision upheld unchanged':'Upheld unchanged','Decision amended':'Amended','Abrogated and replaced':'Abrogated and replaced','Abrogated':'Abrogated','Inadmissible':'Inadmissible'};
function aborChart(){
 const rows=libRows('srep').filter(r=>/Board of Review/.test(r.section));if(!rows.length)return '';
 const get=m=>{const r=rows.find(x=>x.metric===m);return r?libNum(r.value)||0:0;},total=get('Opinions issued'),withdrawn=get('Withdrawn');
 const parts=Object.keys(ABOR_COL).map(k=>[k,get(k)]).filter(([,n])=>n>0),sum=parts.reduce((a,[,n])=>a+n,0)||1;
 const period=(/\(([^)]+)\)/.exec(rows[0].section)||[])[1]||'';
 const upheld=get('Decision upheld unchanged'),changed=get('Decision amended')+get('Abrogated and replaced')+get('Abrogated');
 return '<section class="panel section abor-chart"><div class="abor-head"><div><div class="eyebrow">ECB Administrative Board of Review'+(period?' · '+esc(period):'')+'</div><h2>'+total+' opinions</h2></div>'+
  '<div class="abor-take"><span><b>'+Math.round(upheld/sum*100)+'%</b> upheld unchanged</span><span><b>'+Math.round(changed/sum*100)+'%</b> changed in the bank’s favour</span><span><b>'+get('Inadmissible')+'</b> inadmissible</span></div></div>'+
  '<div class="abor-stack" role="img" aria-label="Outcomes of '+total+' opinions">'+parts.map(([k,n])=>'<i style="flex:'+n+';background:'+ABOR_COL[k]+'" title="'+esc(ABOR_LABEL[k])+': '+n+'"></i>').join('')+'</div>'+
  '<ul class="abor-bars">'+parts.map(([k,n])=>'<li><span class="abor-dot" style="background:'+ABOR_COL[k]+'"></span><span class="abor-name">'+esc(ABOR_LABEL[k])+'</span><span class="abor-bar"><i style="width:'+(n/Math.max(...parts.map(p=>p[1]))*100)+'%;background:'+ABOR_COL[k]+'"></i></span><b>'+n+'</b><small>'+Math.round(n/sum*100)+'%</small></li>').join('')+'</ul>'+
  (withdrawn?'<p class="meta">'+withdrawn+' further requests were withdrawn before an opinion.</p>':'')+'</section>';
}
const CASE_TONE={'Supervisor won':'#12594e','Bank won':'#b42318','Mixed':'#c27c00','Pending':'#9aa1a9','Withdrawn':'#5a6270','Not stated':'#9aa1a9'};
function caseBank(p){const parts=String(p||'').split(/\s+v\.?\s+/i).map(s=>s.trim());return parts.find(x=>!/^(ECB|SRB|European Central Bank|Single Resolution Board|Commission|European Commission)$/i.test(x))||parts[0]||'';}
const initials=n=>esc(String(n).replace(/\([^)]*\)/g,'').split(/\s+/).filter(w=>/^[A-ZÁÉÍÓÚÑÜ]/.test(w)&&!/^(SA|AG|SE|SpA|S\.A\.|plc|Bank|Banca|Banco|Banque)$/.test(w)).slice(0,2).map(w=>w[0]).join('')||String(n).slice(0,2).toUpperCase());
libCasesView=function(){
 const all=libRows('cases'),hits=libCaseHits(),f=libState,results=[...new Set(all.map(c=>c.result))];
 const tally=results.map(r=>[r,all.filter(c=>c.result===r).length]).sort((a,b)=>b[1]-a[1]);
 const courts='<section class="panel section abor-court"><div class="abor-head"><div><div class="eyebrow">EU courts</div><h2>'+all.length+' supervisory decisions challenged</h2></div></div>'+
  '<div class="abor-stack">'+tally.map(([r,n])=>'<i style="flex:'+n+';background:'+(CASE_TONE[r]||'#9aa1a9')+'" title="'+esc(r)+': '+n+'"></i>').join('')+'</div>'+
  '<div class="abor-legend">'+tally.map(([r,n])=>'<button class="abor-pill'+(f.caseRes===r?' active':'')+'" data-lib-set="caseRes" data-value="'+(f.caseRes===r?'':esc(r))+'"><span class="abor-dot" style="background:'+(CASE_TONE[r]||'#9aa1a9')+'"></span>'+esc(r)+' <b>'+n+'</b></button>').join('')+'</div></section>';
 const controls='<div class="toolbar"><select aria-label="Result" data-lib-field="caseRes"><option value="">All results</option>'+results.map(r=>'<option'+(f.caseRes===r?' selected':'')+'>'+esc(r)+'</option>').join('')+'</select>'+
  '<select aria-label="Parties" data-lib-field="casePeer"><option value="">All banks</option><option value="1"'+(f.casePeer?' selected':'')+'>Santander and peers only</option></select></div>';
 const card=c=>{const bank=caseBank(c.parties),me=/santander/i.test(c.parties),tone=CASE_TONE[c.result]||'#9aa1a9';
  return '<article class="abor-card'+(me?' me':'')+'"><span class="abor-av" style="background:'+(me?'#c8102e':'#18191b')+'">'+initials(bank)+'</span>'+
   '<div class="abor-body"><div class="abor-meta"><span class="abor-res" style="color:'+tone+';background:color-mix(in srgb,'+tone+' 12%,#fff)">'+esc(c.result||'')+'</span>'+esc(libDate(c.date))+(/^true$/i.test(c.peer)?' · <b>Peer</b>':'')+'</div>'+
   '<h3>'+esc(c.parties||c.case)+'</h3>'+(c.question?'<p>'+esc(c.question)+'</p>':'')+(c.outcome?'<p class="abor-out"><b>Outcome</b> '+esc(c.outcome)+'</p>':'')+
   '<a class="link lib-src" href="https://curia.europa.eu/juris/liste.jsf?num='+encodeURIComponent(c.case)+'" target="_blank" rel="noopener noreferrer">'+esc(c.case)+' ↗</a></div></article>';};
 return aborChart()+courts+'<div class="section">'+stickyFilters('ABOR Review filters',controls)+'<section class="panel"><div class="sectionhead"><h2>Cases</h2><span class="meta">'+hits.length+' of '+all.length+' · newest first</span></div>'+
  (hits.length?'<div class="abor-grid">'+hits.map(card).join('')+'</div>':'<p>No cases match these filters.</p>')+'</section></div>';
};

/* ===================== S&R News: Banking Union (SSM · SRM · EDIS) · Other jurisdictions · All Signals ===================== */
const SR_EDIS=[['#news/edis','Progress'],['#news/edis/news','News']];
srWhere=function(){const r=activeRoute.split('?')[0];
 if(SR_SSM.some(([h])=>h===r))return ['bu','ssm'];if(SR_SRB.some(([h])=>h===r))return ['bu','srm'];if(SR_EDIS.some(([h])=>h===r))return ['bu','edis'];
 if(r==='#news/jurisdictions')return ['oj','sup'];if(r==='#news/nra')return ['oj','res'];if(r==='#news/signals')return ['all',''];return ['bu','ssm'];};
supervisoryReferenceNav=function(){
 const [g,sub]=srWhere();
 let html=srNav([['#news','Banking Union',g==='bu'],['#news/jurisdictions','Other jurisdictions',g==='oj'],['#news/signals','All Signals',g==='all']],'S&amp;R News');
 if(g==='bu')html+=srNav([['#news','SSM',sub==='ssm'],['#news/resolution','SRM',sub==='srm'],['#news/edis','EDIS',sub==='edis']],'Banking Union pillars','sr-l2').replace(/>(SSM|SRM|EDIS)</g,(m,k)=>' title="'+({SSM:'Single Supervisory Mechanism',SRM:'Single Resolution Mechanism (SRB and the Single Resolution Fund)',EDIS:'European Deposit Insurance Scheme'})[k]+'">'+k+'<')+
  (sub==='ssm'?srNav(SR_SSM,'SSM','sr-l3'):sub==='srm'?srNav(SR_SRB,'SRM','sr-l3'):srNav(SR_EDIS,'EDIS','sr-l3'));
 if(g==='oj')html+=srNav([['#news/jurisdictions','Supervision',sub==='sup'],['#news/nra','Resolution',sub==='res']],'Other jurisdictions','sr-l2');
 return '<div class="sr-nav">'+html+'</div>';
};
const EDIS_STAGES=['Proposal','Negotiation','Interim step (CMDI)','Policy push','New proposal','Agreement','In force'];
function edisRows(){return (typeof RM_BOOK!=='undefined'&&RM_BOOK?rmRecords(RM_BOOK,'EDIS milestones'):[]).map(r=>({...r,date:rmAsDate(r.Date)||String(r.Date||'')})).sort((a,b)=>b.date.localeCompare(a.date));}
function edisProgress(){
 const rows=edisRows(),done=new Set(rows.filter(r=>/done|support/i.test(r.Status)).map(r=>r.Stage)),cur=rows.find(r=>/expected/i.test(r.Status));
 const stalled=rows.some(r=>r.Stage==='Negotiation'&&/stalled/i.test(r.Status));
 const step=s=>{const st=done.has(s)?'done':(cur&&cur.Stage===s)?'next':(s==='Negotiation'&&stalled)?'stalled':'todo';
  return '<li class="edis-step '+st+'"><span class="edis-node">'+(st==='done'?'✓':st==='next'?'…':st==='stalled'?'!':'')+'</span><b>'+esc(s)+'</b><small>'+({done:'Done',next:'Expected · Q1 2027',stalled:'Stalled',todo:'Not yet'})[st]+'</small></li>';};
 const stand='<section class="panel section edis-stand"><div class="eyebrow">Banking Union · third pillar</div><h2>European Deposit Insurance Scheme</h2>'+
  '<p class="geopolitics-summary"><strong>Where it stands</strong> Not agreed. The Commission’s 2015 proposal (a three-stage scheme over eight years) has been blocked by member states and the 2026 competitiveness Communication shelved it. The CMDI reform, adopted in 2026, lets deposit guarantee schemes and the Single Resolution Fund help in resolution but does not create a common scheme. The Commission will present new deposit-insurance proposals with the banking package expected in Q1 2027; the ECB, the SRB and the EBA are pressing for a common scheme with a clear timetable.</p>'+
  '<ol class="edis-track">'+EDIS_STAGES.map(step).join('')+'</ol>'+
  '<p class="meta">What to watch for Santander: the scope of the Q1 2027 proposal (all EU banks or only banks under the SSM), how contributions are set, and how the CMDI bridge-the-gap rules interact with national schemes in Spain and Portugal.</p></section>';
 const col=s=>/done/i.test(s)?'#12594e':/support/i.test(s)?'#2F6FB0':/expected/i.test(s)?'#c27c00':/stalled/i.test(s)?'#b42318':'#5a6270';
 const timeline='<section class="panel section"><div class="sectionhead"><h2>Milestones</h2><span class="meta">'+rows.length+' · newest first</span></div><ul class="wg-table edis-table"><li class="wg-row wg-th" aria-hidden="true"><div>Date · stage</div><div>Milestone</div><div>Status</div><div></div><div>Source</div></li>'+
  rows.map(r=>'<li class="wg-row"><div class="c-date"><strong style="color:'+col(r.Status)+'">'+esc(/^\d{4}-\d{2}-\d{2}$/.test(r.date)?displayDate(r.date):r.date)+'</strong><span>'+esc(r.Stage||'')+'</span></div><div class="c-inc"><b class="edis-m">'+esc(r.Milestone)+'</b><p class="mini">'+esc(r.Detail||'')+'</p></div>'+
   '<div class="c-imp"><span class="lvl" style="background:color-mix(in srgb,'+col(r.Status)+' 13%,#fff);color:'+col(r.Status)+'">'+esc(r.Status||'')+'</span></div><div></div><div class="c-src">'+(r.URL?'<a class="wg-link" href="'+esc(r.URL)+'" target="_blank" rel="noopener noreferrer">'+esc(r.Source||'Source')+' ↗</a>':'')+'</div></li>').join('')+'</ul>'+
  '<p class="meta">Edit or add milestones in the Workshop → Reference pages → EDIS milestones.</p></section>';
 return stand+timeline;
}
function edisNews(){
 const re=/deposit insurance|deposit guarantee|\bEDIS\b|\bDGS\b|CMDI|bridge the gap|banking union/i;
 const news=[...srSup(),...srRes()].filter(x=>re.test([x.title,x.text].join(' '))).map(srNewsRow);
 const rad=(DB.radar||[]).filter(x=>re.test([x.title,x.text,x.change].join(' '))).map(srRadarRow);
 const arch=libRows('log').filter(x=>re.test([x.headline,x.crisis].join(' '))).map(x=>({id:'A'+x.id,label:x.category,kind:'2026 archive',head:x.headline,src:x.source,date:String(x.date||'').slice(0,10),dateText:String(x.date||''),report:false}));
 return '<div class="section">'+stickyFilters('Search',srSearch())+srRows([...news,...rad,...arch],'EDIS and deposit-insurance news','No deposit-insurance news in this edition.')+'</div>';
}
const workspaceBU=workspace;
workspace=function(key){
 const r=activeRoute.split('?')[0];
 if(key==='news'&&r==='#news/edis')return srFrame('Banking Union · EDIS: progress towards a European Deposit Insurance Scheme.','<div class="section">'+edisProgress()+'</div>');
 if(key==='news'&&r==='#news/edis/news')return srFrame('Banking Union · EDIS: deposit-insurance news.',edisNews());
 return workspaceBU(key);
};

/* ===================== S&R News: Executive View · Supervision · Recovery · Resolution · Calendar · All Signals ===================== */
SR_SSM.splice(0,SR_SSM.length,['#news/ssm','News'],['#news/ssm/priorities','Supervisory priorities'],['#news/ssm/exercises','Exercises'],['#news/capital','Capital Requirements'],['#news/decisions','ABOR Review'],['#news/organisations','Organigram']);
srWhere=function(){const r=activeRoute.split('?')[0];
 if(r==='#news'||r==='#news/exec')return ['exec',''];if(SSM_EXERCISES.some(([h])=>h===r))return ['sup','ssm'];if(SR_SSM.some(([h])=>h===r))return ['sup','ssm'];if(r==='#news/jurisdictions')return ['sup','oj'];
 if(r==='#news/recovery')return ['rec',''];if(SR_SRB.some(([h])=>h===r))return ['res','srm'];if(SR_EDIS.some(([h])=>h===r))return ['res','edis'];if(r==='#news/nra')return ['res','nra'];
 if(r==='#news/calendar'||r==='#news/ssm/calendar')return ['cal',''];if(r==='#news/signals')return ['all',''];return ['exec',''];};
supervisoryReferenceNav=function(){
 const [g,sub]=srWhere();
 let html=srNav([['#news','Executive View',g==='exec'],['#news/ssm','Supervision',g==='sup'],['#news/recovery','Recovery',g==='rec'],['#news/resolution','Resolution',g==='res'],['#news/calendar','Calendar',g==='cal'],['#news/signals','All Signals',g==='all']],'S&amp;R News');
 if(g==='sup')html+=srNav([['#news/ssm','SSM',sub==='ssm'],['#news/jurisdictions','Other jurisdictions',sub==='oj']],'Supervision','sr-l2')+(sub==='ssm'?srNav(SR_SSM,'SSM','sr-l3'):'');
 if(g==='res')html+=srNav([['#news/resolution','SRM',sub==='srm'],['#news/edis','EDIS',sub==='edis'],['#news/nra','Other resolution authorities',sub==='nra']],'Resolution','sr-l2')+(sub==='srm'?srNav(SR_SRB,'SRM','sr-l3'):sub==='edis'?srNav(SR_EDIS,'EDIS','sr-l3'):'');
 return '<div class="sr-nav">'+html+'</div>';
};
// Recovery: recovery planning, early intervention and failing-or-likely-to-fail
const REC_RE=/recovery plan|recovery planning|recovery option|recovery indicator|group recovery|early intervention|failing or likely|\bFOLTF\b|going[- ]concern|restructuring plan|recovery and resolution|BRRD/i;
const REC_TOPICS=[['Recovery plans','What banks must plan for, how supervisors assess plans and recovery options.',/recovery plan|recovery option|group recovery|recovery planning/i],
 ['Recovery indicators and stress','Indicator frameworks, thresholds and scenario testing of the recovery plan.',/recovery indicator|threshold|scenario|stress test/i],
 ['Early intervention','Supervisory powers before failure: measures, temporary administrators.',/early intervention|temporary administrator/i],
 ['Failing or likely to fail','FOLTF assessments and the hand-over from supervisor to resolution authority.',/failing or likely|\bFOLTF\b/i]];
function srRecovery(){
 const news=[...srSup(),...srRes()].filter(x=>REC_RE.test([x.title,x.text].join(' '))).map(srNewsRow);
 const rad=(DB.radar||[]).filter(x=>REC_RE.test([x.title,x.text,x.change].join(' '))).map(srRadarRow);
 const arch=libRows('log').filter(x=>REC_RE.test([x.headline,x.crisis,x.sub].join(' '))).map(x=>({id:'A'+x.id,label:x.category,kind:'2026 archive',head:x.headline,src:x.source,date:String(x.date||'').slice(0,10),dateText:String(x.date||''),report:false}));
 const cases=libRows('cases').filter(c=>REC_RE.test([c.question,c.outcome,c.parties].join(' ')));
 const pool=[...news,...rad,...arch].map(r=>({t:r.head,row:r}));
 const tiles='<div class="sr-tiles">'+REC_TOPICS.map(([n,d,re])=>{const it=pool.filter(p=>re.test(p.t));return '<article class="tile sr-tile"><div class="eyebrow">'+it.length+' item'+(it.length===1?'':'s')+'</div><h3>'+esc(n)+'</h3><p>'+esc(d)+'</p>'+(it.length?'<ul class="sr-list">'+it.slice(0,4).map(p=>'<li><button class="link" data-open="'+esc(p.row.id)+'">'+esc(p.row.head)+'</button></li>').join('')+'</ul>':'<p class="meta">No items in this edition.</p>')+'</article>';}).join('')+'</div>';
 return '<div class="section"><p class="meta sr-intro">Recovery covers what happens before resolution: recovery plans and indicators, supervisors’ early-intervention powers, and the failing-or-likely-to-fail assessment that hands a bank to the resolution authority.</p>'+tiles+
  stickyFilters('Search',srSearch())+srRows([...news,...arch],'Recovery news','No recovery news in this edition.')+srRows(rad,'Recovery rules and consultations','No recovery rules or consultations recorded.')+
  (cases.length?'<section class="panel"><div class="sectionhead"><h2>Related cases</h2><span class="meta">'+cases.length+'</span></div><div class="abor-grid">'+cases.map(c=>'<article class="abor-card"><span class="abor-av">'+initials(caseBank(c.parties))+'</span><div class="abor-body"><div class="abor-meta">'+esc(c.result||'')+' · '+esc(libDate(c.date))+'</div><h3>'+esc(c.parties)+'</h3><p>'+esc(c.question||'')+'</p><p class="abor-out"><b>Outcome</b> '+esc(c.outcome||'')+'</p></div></article>').join('')+'</div></section>':'')+'</div>';
}
// Calendar: supervisory and resolution dates together (the Crisis calendar component)
function srCalendarAll(){
 const keep=crisisScheduleEvents,base=srCalendarEvents;
 crisisScheduleEvents=function(){const ev=base();let n=ev.length;(radarEvents||[]).filter(e=>e.topic==='resolution').forEach(e=>{const id='srcal-r'+(++n),o={title:e.title,text:e.detail||e.kind||'',date:/^\d{4}-\d{2}-\d{2}$/.test(e.order)?e.order:'',dateLabel:e.when,place:'Resolution · '+(e.kind||''),source:e.document?e.document[0]:'',sources:e.document?[e.document]:[]};SR_CAL.set(id,o);ev.push({id,recordKind:'event',recordStatus:'active',...o});});
  return ev.sort((a,b)=>(a.date||'9999').localeCompare(b.date||'9999'));};
 try{return crisisCalendar().replace(/<button class="calendar-ics"[\s\S]*?<\/button>/,'').replace(/<h2>[^<]*calendar<\/h2>/,'<h2>Supervision and resolution calendar</h2>');}finally{crisisScheduleEvents=keep;}
}
// Executive View: S&R at a glance
function srExecutive(){
 const sup=srSup(),res=srRes(),recN=[...sup,...res].filter(x=>REC_RE.test([x.title,x.text].join(' ')));
 const latest=(arr)=>arr.map(srNewsRow).sort((a,b)=>String(b.date).localeCompare(String(a.date))).slice(0,3);
 const card=(title,href,col,rows,count,sub)=>'<article class="tile sr-exec-card" style="--wc:'+col+'"><div class="eyebrow">'+esc(sub)+'</div><h3><a href="'+href+'">'+esc(title)+' →</a></h3><p class="sr-exec-n"><b>'+count+'</b> items this edition</p>'+
  (rows.length?'<ul class="sr-list">'+rows.map(r=>'<li><button class="link" data-open="'+esc(r.id)+'">'+esc(r.head)+'</button><span class="meta"> · '+esc(String(r.date).length===10?displayDate(r.date):r.dateText||'')+'</span></li>').join('')+'</ul>':'<p class="meta">Nothing new.</p>')+'</article>';
 const ed=edisRows(),edNext=ed.find(r=>/expected/i.test(r.Status)),edLast=ed[0];
 const today=String(edition||'');const cal=srCalendarEvents().filter(e=>e.date&&e.date>=(DB.settings.radar_edition||'')).slice(0,6);
 return '<div class="section"><div class="sr-exec">'+
  card('Supervision','#news/ssm','#12594e',latest(sup),sup.length,'SSM and other supervisors')+
  card('Recovery','#news/recovery','#c27c00',latest(recN),recN.length,'Recovery plans · early intervention · FOLTF')+
  card('Resolution','#news/resolution','#2F6FB0',latest(res),res.length,'SRM · EDIS · other authorities')+'</div>'+
  '<div class="sr-exec-row"><section class="panel sr-exec-edis"><div class="eyebrow">Banking Union · EDIS</div><h3><a href="#news/edis">Deposit insurance: not agreed →</a></h3><p>'+(edLast?'<b>Latest:</b> '+esc(edLast.Milestone)+' ('+esc(displayDate(edLast.date))+'). ':'')+(edNext?'<b>Next:</b> '+esc(edNext.Milestone.split(':')[0])+'.':'')+'</p></section>'+
  '<section class="panel sr-exec-cal"><div class="eyebrow">Coming up</div><h3><a href="#news/calendar">Calendar →</a></h3><ul class="sr-cal-list">'+(cal.length?cal.map(e=>'<li><b>'+esc(displayDate(e.date))+'</b><span>'+esc(e.title)+'</span></li>').join(''):'<li class="meta">No dated items ahead.</li>')+'</ul></section></div></div>';
}
const workspaceSR2=workspace;
workspace=function(key){
 if(key!=='news')return workspaceSR2(key);
 const r=activeRoute.split('?')[0];
 if(r==='#news'||r==='#news/exec')return srFrame('Executive View: supervision, recovery and resolution at a glance.',srExecutive());
 if(r==='#news/ssm')return srFrame('Supervision · SSM news: ECB Banking Supervision and EU-level supervisory updates.','<div class="section">'+stickyFilters('Search',srSearch())+srRows(srSup().filter(srIsSSM).map(srNewsRow),'SSM news')+'</div>');
 if(r==='#news/recovery')return srFrame('Recovery: recovery plans, early intervention and failing-or-likely-to-fail assessments.',srRecovery());
 if(r==='#news/calendar'||r==='#news/ssm/calendar')return srFrame('Calendar: supervisory and resolution dates.',srCalendarAll());
 return workspaceSR2(key);
};

/* Executive View: the Banking Union temple: three pillars (SSM · SRM · EDIS) on the Single Rulebook */
function srTemple(){
 const ssmN=srSup().filter(srIsSSM).length,srmN=[...srRes(),...srSup()].filter(srIsSRB).length,ed=edisRows(),edN=ed.length,rbN=(DB.radar||[]).filter(x=>(radarClassification[x.id]||{}).topic!=='resolution').length;
 const edLast=ed[0];
 const pillar=(k,full,status,tone,fact,n,href,unfinished)=>'<a class="bu-pillar'+(unfinished?' unfinished':'')+'" href="'+href+'" style="--pc:'+tone+'"><span class="bu-cap"></span><span class="bu-shaft"><b>'+k+'</b><small>'+esc(full)+'</small><span class="bu-status">'+esc(status)+'</span><span class="bu-fact">'+esc(fact)+'</span><span class="bu-n">'+n+' this edition →</span></span><span class="bu-plinth"></span></a>';
 return '<section class="panel bu"><div class="bu-head"><div class="eyebrow">Banking Union</div><p class="meta">Three pillars on one rulebook; each element links to its page.</p></div>'+
  '<div class="bu-temple"><div class="bu-roof"><span>Banking Union</span></div><div class="bu-pillars">'+
  pillar('SSM','Single Supervisory Mechanism','In place since 2014','#12594e','The ECB supervises significant banks directly, with national supervisors for the rest.',ssmN,'#news/ssm')+
  pillar('SRM','Single Resolution Mechanism','In place since 2016','#2F6FB0','The SRB plans and decides resolution; the Single Resolution Fund backs it.',srmN,'#news/resolution')+
  pillar('EDIS','European Deposit Insurance Scheme','Not agreed','#c27c00',edLast?'Latest: '+edLast.Milestone.split(':')[0]+'.':'Proposed in 2015; still not agreed.',edN,'#news/edis',true)+
  '</div><a class="bu-base" href="#radar/monitoring"><b>Single Rulebook</b><span>CRR/CRD, BRRD and DGSD, set by EU law with EBA standards · in place, being updated (CRR3/CRD6, CMDI reform)</span><span class="bu-n">'+rbN+' rules on the Radar →</span></a></div></section>';
}
srExecutive=(function(base){return function(){return srTemple()+base();};})(srExecutive);

/* Executive View fixes: recovery counts archive and Radar items too; plain-link headlines; EDIS next step in words; calendar without duplicates */
srCalendarEvents=(function(base){return function(){const seen=new Set();return base().filter(e=>{const k=(e.date||e.dateLabel||'')+'|'+String(e.title).toLowerCase().replace(/^(applies|consultation closes|consultation deadline):\s*/,'').replace(/[^a-z0-9]+/g,' ').trim().replace(/\b(applies|closes|the|on|of)\b/g,'').replace(/\s+/g,' ').slice(0,40);if(seen.has(k))return false;seen.add(k);return true;});};})(srCalendarEvents);
srExecutive=(function(base){return function(){
 let h=base();
 const rec=[...[...srSup(),...srRes()].filter(x=>REC_RE.test([x.title,x.text].join(' '))).map(srNewsRow),...(DB.radar||[]).filter(x=>REC_RE.test([x.title,x.text,x.change].join(' '))).map(srRadarRow),
  ...libRows('log').filter(x=>REC_RE.test([x.headline,x.crisis,x.sub].join(' '))).map(x=>({id:'A'+x.id,head:x.headline,date:String(x.date||'').slice(0,10),dateText:String(x.date||'')}))].sort((a,b)=>String(b.date).localeCompare(String(a.date)));
 const recList=rec.length?'<ul class="sr-list">'+rec.slice(0,3).map(r=>'<li><button class="wg-title" data-open="'+esc(r.id)+'">'+esc(r.head)+'</button><span class="meta"> · '+esc(String(r.date).length===10?displayDate(r.date):r.dateText||'')+'</span></li>').join('')+'</ul>':'<p class="meta">Nothing new.</p>';
 h=h.replace(/(<a href="#news\/recovery">Recovery →<\/a><\/h3><p class="sr-exec-n"><b>)\d+(<\/b> items this edition<\/p>)(<p class="meta">Nothing new\.<\/p>|<ul class="sr-list">[\s\S]*?<\/ul>)/,'$1'+rec.length+'$2'+recList);
 const ed=edisRows(),nx=ed.find(r=>/expected/i.test(r.Status));
 if(nx)h=h.replace(/<b>Next:<\/b> [^<]*/,'<b>Next:</b> new deposit-insurance proposals expected with the Commission’s banking package (Q1 2027).');
 return h.replace(/<button class="link" data-open=/g,'<button class="wg-title" data-open=');};})(srExecutive);

/* Recovery: the desk's researched recovery items (Recovery items sheet) join the topics, the list and the Executive View count */
function recItems(){return (typeof RM_BOOK!=='undefined'&&RM_BOOK?rmRecords(RM_BOOK,'Recovery items'):[]).map((r,i)=>({id:'rec-'+i,label:r.Topic||'Recovery',kind:r.Authority||'',head:r.Title,src:r.Source||r.Authority,date:rmAsDate(r.Date)||String(r.Date||''),dateText:String(r.Date||''),detail:r.Detail,url:r.URL,topic:r.Topic,report:false}));}
const REC_MAP=new Map();
const openRecordRec=openRecord;
openRecord=function(id){const r=REC_MAP.get(id);if(!r)return openRecordRec(id);
 show(esc(r.head),'<div class="meta">'+esc([r.kind,r.date&&/^\d{4}-\d{2}-\d{2}$/.test(r.date)?displayDate(r.date):r.dateText,r.topic].filter(Boolean).join(' · '))+'</div><p>'+esc(r.detail||'')+'</p>'+(r.url?'<section class="brief-documents"><h3>Sources</h3>'+documentLink([r.src||'Source',r.url])+'</section>':''));};
srRecovery=(function(base){return function(){
 const items=recItems();items.forEach(r=>REC_MAP.set(r.id,r));
 let h=base();
 // topic tiles: add the researched items under their topic
 REC_TOPICS.forEach(([n])=>{const it=items.filter(r=>r.topic===n);if(!it.length)return;
  const re=new RegExp('(<h3>'+n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'</h3><p>[^<]*</p>)(<p class="meta">No items in this edition\\.</p>|<ul class="sr-list">)');
  h=h.replace(re,(m,a,b)=>a+'<ul class="sr-list">'+it.map(r=>'<li><button class="link" data-open="'+r.id+'">'+esc(r.head)+'</button></li>').join('')+(b.startsWith('<ul')?'':'</ul>'));
  h=h.replace(new RegExp('<div class="eyebrow">\\d+ items?</div>(<h3>'+n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'</h3>)'),(m,a)=>(()=>{const k=it.length+(m.match(/\d+/)?+m.match(/\d+/)[0]:0);return '<div class="eyebrow">'+k+' item'+(k===1?'':'s')+'</div>'+a;})());});
 const table=srRows(items,'Recovery: what supervisors and the EBA have published','No recovery items recorded.').replace(/data-open="(rec-\d+)">Read more →<\/button>/g,'data-open="$1">Read more →</button>');
 return h.replace('<section class="panel sig-panel"><div class="sectionhead"><h2>Recovery news</h2>',table+'<section class="panel sig-panel"><div class="sectionhead"><h2>Recovery news</h2>');
};})(srRecovery);
srExecutive=(function(base){return function(){const items=recItems();items.forEach(r=>REC_MAP.set(r.id,r));let h=base();
 const m=h.match(/<a href="#news\/recovery">Recovery →<\/a><\/h3><p class="sr-exec-n"><b>(\d+)<\/b>/);const n=(m?+m[1]:0)+items.length;
 const list='<ul class="sr-list">'+items.slice().sort((a,b)=>String(b.date).localeCompare(String(a.date))).slice(0,3).map(r=>'<li><button class="wg-title" data-open="'+r.id+'">'+esc(r.head)+'</button><span class="meta"> · '+esc(/^\d{4}-\d{2}-\d{2}$/.test(r.date)?displayDate(r.date):r.dateText)+'</span></li>').join('')+'</ul>';
 return h.replace(/(<a href="#news\/recovery">Recovery →<\/a><\/h3><p class="sr-exec-n"><b>)\d+(<\/b> items this edition<\/p>)(<p class="meta">Nothing new\.<\/p>|<ul class="sr-list">[\s\S]*?<\/ul>)/,'$1'+n+'$2'+(items.length?list:'$3'));};})(srExecutive);

/* ===== Resolution → SRM → Resolution tools: the four BRRD tools and the cases where they were applied ===== */
SR_SRB.splice(SR_SRB.findIndex(([h])=>h==='#news/srb/resolved')+1,0,['#news/srb/tools','Resolution tools']);
const RES_TOOLS=[
 ['Sale of business','#12594e','Sell the bank, or its shares, assets and liabilities, to a private buyer without shareholders’ consent.','Fast continuity for customers; needs a willing buyer over a weekend.'],
 ['Bridge institution','#2F6FB0','Move critical functions to a temporary bank owned by the authority, to keep them running until a sale.','Buys time; the authority runs a bank meanwhile.'],
 ['Asset separation','#c27c00','Move impaired assets to an asset-management vehicle to be wound down. Only used alongside another tool.','Cleans the balance sheet sold or bridged.'],
 ['Bail-in','#b42318','Write down or convert liabilities into equity to absorb losses and recapitalise the bank.','Shareholders and creditors bear losses instead of taxpayers.']];
const resToolRows=()=>(typeof RM_BOOK!=='undefined'&&RM_BOOK?rmRecords(RM_BOOK,'Resolution tools applied'):[]).map(r=>({...r,date:rmAsDate(r.Date)||String(r.Date||''),tools:String(r.Tools||'').split('|').map(x=>x.trim()).filter(Boolean)})).sort((a,b)=>b.date.localeCompare(a.date));
const toolState={tool:''};
function srTools(){
 const rows=resToolRows(),shown=toolState.tool?rows.filter(r=>r.tools.includes(toolState.tool)):rows;
 const cards='<div class="rt-cards">'+RES_TOOLS.map(([n,c,what,why])=>{const used=rows.filter(r=>r.tools.includes(n));
  return '<button class="rt-card'+(toolState.tool===n?' active':'')+'" style="--tc:'+c+'" data-rt-tool="'+esc(n)+'"><span class="rt-n">'+used.length+'</span><b>'+esc(n)+'</b><span class="rt-what">'+esc(what)+'</span><small>'+esc(why)+'</small>'+
   '<span class="rt-cases">'+(used.length?used.map(r=>esc(r.Bank)).join(' · '):'Not yet applied in these cases')+'</span></button>';}).join('')+'</div>';
 const tick=(r,t)=>r.tools.includes(t)?'<span class="rt-tick" style="background:'+(RES_TOOLS.find(x=>x[0]===t)||[,'#5a6270'])[1]+'">✓</span>':'<span class="rt-no">–</span>';
 const table='<section class="panel"><div class="sectionhead"><h2>Where the tools were applied</h2><span class="meta">'+shown.length+' of '+rows.length+' cases'+(toolState.tool?' · '+esc(toolState.tool)+' <button class="link" data-rt-tool="">Show all</button>':'')+'</span></div>'+
  '<div class="tablebox"><table class="rt-table"><thead><tr><th>Date</th><th>Bank</th><th>Authority</th>'+RES_TOOLS.map(([n])=>'<th class="rt-c">'+esc(n)+'</th>').join('')+'<th class="rt-c">Write-down and conversion</th><th>Outcome</th><th>Source</th></tr></thead><tbody>'+
  shown.map(r=>'<tr class="'+(/santander/i.test(r.Outcome+r.Detail)?'me':'')+'"><td>'+esc(/^\d{4}-\d{2}-\d{2}$/.test(r.date)?displayDate(r.date):r.date)+'</td><td><b>'+esc(r.Bank)+'</b><br><span class="meta">'+esc(r.Country)+'</span></td><td>'+esc(r.Authority)+'</td>'+
   RES_TOOLS.map(([n])=>'<td class="rt-c">'+tick(r,n)+'</td>').join('')+'<td class="rt-c">'+tick(r,'Write-down and conversion')+'</td><td><b>'+esc(r.Outcome)+'</b><details class="wg-more"><summary>Read more</summary><p class="mini">'+esc(r.Detail)+'</p></details></td><td>'+(r.URL?'<a class="wg-link" href="'+esc(r.URL)+'" target="_blank" rel="noopener noreferrer">'+esc(r.Source||'Source')+' ↗</a>':'')+'</td></tr>').join('')+'</tbody></table></div>'+
  '<p class="meta">SRB cases and well-known national and UK cases; the authority column shows who acted. Banco Popular used the power to write down and convert capital instruments, not the bail-in tool. Edit in the Workshop → Reference pages → Resolution tools applied.</p></section>';
 return '<div class="section"><p class="meta sr-intro">The four resolution tools under the BRRD and the SRM Regulation, with the cases where each was used.</p>'+cards+table+'</div>';
}
const workspaceTools=workspace;
workspace=function(key){if(key==='news'&&activeRoute.split('?')[0]==='#news/srb/tools')return srFrame('Resolution · SRM: the resolution tools and where they were applied.',srTools());return workspaceTools(key);};
document.addEventListener('click',e=>{const t=e.target.closest('[data-rt-tool]');if(!t)return;e.preventDefault();toolState.tool=toolState.tool===t.dataset.rtTool?'':t.dataset.rtTool;render();});

/* ===================== Resolution: SRB · Banco de España · FROB · EDIS; Supervision → SSM → MREL & TLAC ===================== */
SR_SSM.splice(3,0,['#news/ssm/mrel','MREL & TLAC']);
const srWhereAuth=srWhere;
srWhere=function(){const r=activeRoute.split('?')[0];if(r==='#news/bde')return ['res','bde'];if(r==='#news/frob')return ['res','frob'];return srWhereAuth();};
supervisoryReferenceNav=function(){
 const [g,sub]=srWhere();
 let html=srNav([['#news','Executive View',g==='exec'],['#news/ssm','Supervision',g==='sup'],['#news/recovery','Recovery',g==='rec'],['#news/resolution','Resolution',g==='res'],['#news/calendar','Calendar',g==='cal'],['#news/signals','All Signals',g==='all']],'S&amp;R News');
 if(g==='sup')html+=srNav([['#news/ssm','SSM',sub==='ssm'],['#news/jurisdictions','Other jurisdictions',sub==='oj']],'Supervision','sr-l2')+(sub==='ssm'?srNav(SR_SSM.map(([h,l])=>[h,l,h==='#news/ssm/exercises'?SSM_EXERCISES.some(([x])=>x===capRoute()):undefined]),'SSM','sr-l3')+(SSM_EXERCISES.some(([h])=>h===capRoute())?srNav(SSM_EXERCISES,'Exercises','sr-l2'):''):'');
 if(g==='res')html+=srNav([['#news/resolution','SRB',sub==='srm'],['#news/bde','Banco de España',sub==='bde'],['#news/frob','FROB',sub==='frob'],['#news/edis','EDIS',sub==='edis']],'Resolution','sr-l2')+(sub==='srm'?srNav(SR_SRB,'SRB','sr-l3'):sub==='edis'?srNav(SR_EDIS,'EDIS','sr-l3'):'');
 return '<div class="sr-nav">'+html+'</div>';
};
const RES_AUTH={
 bde:{name:'Banco de España',short:'BdE',tone:'#2F6FB0',re:/Banco de España|Bank of Spain|\bBdE\b/i,
  role:'National preventive resolution authority',
  what:'Plans resolution before a crisis: drafts resolution plans, assesses resolvability, sets MREL and removes impediments for the banks under its remit. For significant banks such as Santander it works with the SRB inside the SRM.',
  facts:[['Resolution plans','35 entities','Banco de España institutional report 2025','https://www.bde.es/f/webbe/INF/MenuHorizontal/Publicaciones/PublicacionesAnuales/InformeInstitucional/2025/INI2025_ResumenEjecutivo.pdf'],
   ['Where it sits','DG Financial Stability, Regulation and Resolution','Banco de España','https://www.bde.es/wbe/es/areas-actuacion/resolucion/'],
   ['Current focus','From simplifying plans to testing them','Banco de España (next steps)','https://www.bde.es/wbe/es/areas-actuacion/resolucion/proximos-pasos/']],
  people:p=>p.org==='Banco de España'&&/Governor|Estabilidad Financiera|Supervisión/i.test([p.role,p.unit].join(' '))},
 frob:{name:'FROB',short:'FROB',tone:'#12594e',re:/\bFROB\b|Fondo de Reestructuración|Sareb/i,
  role:'National executive resolution authority',
  what:'The Fondo de Reestructuración Ordenada Bancaria carries out resolution: once the SRB (or Banco de España for smaller banks) adopts a resolution scheme, the FROB applies the tools. It also controls Sareb, the asset-management company from the 2012 bank restructuring.',
  facts:[['Chair','Carla María Díaz Álvarez de Toledo, since July 2026','BOE, 30 July 2026','https://boe.es/boe/dias/2026/07/30/pdfs/BOE-A-2026-16567.pdf'],
   ['Previous chair','Álvaro López Barceló','BOE, 30 July 2026','https://boe.es/boe/dias/2026/07/30/pdfs/BOE-A-2026-16565.pdf'],
   ['Sareb','Controlled by the FROB; liquidation planned for 2027','Sareb','https://www.sareb.es/en/?p=36480'],
   ['Precedent','Executed the resolution of Banco Popular (2017)','EBA','https://www.eba.europa.eu/publications-and-media/press-releases/eba-acknowledges-notification-resolution-action-taken-srb-and']],
  people:()=>false}};
const authItems=n=>(typeof RM_BOOK!=='undefined'&&RM_BOOK?rmRecords(RM_BOOK,'Resolution authority items'):[]).filter(r=>r.Authority===n).map(r=>({...r,date:rmAsDate(r.Date)||String(r.Date||'')})).sort((a,b)=>String(b.date).localeCompare(String(a.date)));
const fmtD=d=>/^\d{4}-\d{2}-\d{2}$/.test(d)?displayDate(d):d;
function srAuthority(k){
 const a=RES_AUTH[k],items=authItems(a.name);
 const people=libRows('people').map((p,i)=>({...p,_i:i})).filter(a.people);
 const news=[...srRes(),...srSup()].filter(x=>a.re.test([x.authority,x.title,x.text].join(' '))).map(srNewsRow);
 const rad=(DB.radar||[]).filter(x=>a.re.test([x.authority,x.title,x.text].join(' '))).map(srRadarRow);
 const hero='<section class="panel ra-hero" style="--tc:'+a.tone+'"><div class="ra-badge">'+esc(a.short)+'</div><div class="ra-main"><div class="eyebrow">'+esc(a.role)+'</div><h2>'+esc(a.name)+'</h2><p>'+esc(a.what)+'</p></div>'+
  '<dl class="ra-facts">'+a.facts.map(([t,v,s,u])=>'<div><dt>'+esc(t)+'</dt><dd>'+esc(v)+'</dd><a class="wg-link" href="'+esc(u)+'" target="_blank" rel="noopener noreferrer">'+esc(s)+' ↗</a></div>').join('')+'</dl></section>';
 const chain='<div class="ra-chain">'+[['SRB','Adopts the resolution scheme for significant banks',k==='srb'],['Banco de España','Plans resolution and sets MREL (preventive)',k==='bde'],['FROB','Executes the scheme in Spain (executive)',k==='frob']].map(([n,d,on],i)=>(i?'<span class="ra-arrow">→</span>':'')+'<div class="ra-step'+(on?' on':'')+'"><b>'+esc(n)+'</b><span>'+esc(d)+'</span></div>').join('')+'</div>';
 const ppl=people.length?'<section class="panel"><div class="sectionhead"><h2>People</h2><span class="meta">from the Organigram</span></div><div class="lib-people">'+people.map(p=>'<button class="lib-person" data-person="'+p._i+'">'+libAvatar(p)+'<strong>'+esc(p.role)+'</strong><span>'+esc(p.name)+'</span><small>'+esc(p.unit||'')+'</small></button>').join('')+'</div></section>':'';
 const tl='<section class="panel"><div class="sectionhead"><h2>Milestones and decisions</h2><span class="meta">'+items.length+' · newest first</span></div>'+(items.length?'<ol class="ra-tl">'+items.map(r=>'<li><span class="ra-date">'+esc(fmtD(r.date))+'</span><div><h3>'+esc(r.Title)+'</h3><p>'+esc(r.Detail)+'</p>'+(r.URL?'<a class="wg-link" href="'+esc(r.URL)+'" target="_blank" rel="noopener noreferrer">'+esc(r.Source||'Source')+' ↗</a>':'')+'</div></li>').join('')+'</ol>':'<p class="meta">None recorded.</p>')+'<p class="meta">Edit in the Workshop → Reference pages → Resolution authority items.</p></section>';
 return '<div class="section">'+hero+chain+ppl+tl+stickyFilters('Search',srSearch())+srRows([...news,...rad],'News mentioning '+a.name,'No news mentioning '+a.name+' in this edition.')+'</div>';
}
// MREL & TLAC: Santander's requirement against what it holds
const mrelRows=()=>(typeof RM_BOOK!=='undefined'&&RM_BOOK?rmRecords(RM_BOOK,'MREL and TLAC'):[]).map(r=>({...r,date:rmAsDate(r.Date)||String(r.Date||''),v:parseFloat(r.Value),req:parseFloat(r.Requirement)}));
function srMrel(part){
 const rows=mrelRows(),san=rows.filter(r=>/^(MREL|TLAC)$/.test(r.Metric));
 const TLAC_MIN={'% of RWAs':18,'% of leverage exposure':6.75};
 const series=[['MREL','% of RWAs'],['MREL','% of leverage exposure'],['TLAC','% of RWAs'],['TLAC','% of leverage exposure']].map(([m,b])=>{const s=san.filter(r=>r.Metric===m&&r.Basis===b).sort((x,y)=>x.date.localeCompare(y.date));
  const last=s[s.length-1];if(!last)return '';const req=m==='TLAC'?TLAC_MIN[b]:([...s].reverse().find(r=>!isNaN(r.req))||{}).req;
  const max=Math.max(last.v,req||0)*1.15,pct=v=>(v/max*100).toFixed(1)+'%',head=req?(last.v-req):null;
  return '<article class="mt-card"><div class="eyebrow">'+esc(m)+' · '+esc(b)+'</div><div class="mt-big">'+last.v.toFixed(1)+'%<small>'+esc(fmtD(last.date))+'</small></div>'+
   '<div class="mt-bar"><span class="mt-fill" style="width:'+pct(last.v)+'"></span>'+(req?'<span class="mt-req" style="left:'+pct(req)+'"><i>'+(m==='TLAC'?'Min ':'Req ')+req+'%</i></span>':'')+'</div>'+
   (head!==null?'<p class="mt-head'+(head<0?' short':'')+'">'+(head>=0?'+':'')+head.toFixed(1)+' pp headroom</p>':'<p class="meta">No requirement recorded.</p>')+
   '<div class="mt-trend">'+s.map(r=>'<span><b>'+r.v.toFixed(1)+'%</b>'+esc(fmtD(r.date).replace(/^\d+ /,''))+'</span>').join('')+'</div></article>';}).join('');
 const sector=rows.filter(r=>!/^(MREL|TLAC)$/.test(r.Metric));
 const table='<section class="panel"><div class="sectionhead"><h2>All figures and sources</h2><span class="meta">'+rows.length+'</span></div><div class="tablebox"><table class="rt-table"><thead><tr><th>Metric</th><th>Basis</th><th>Date</th><th>Value</th><th>Requirement</th><th>Note</th><th>Source</th></tr></thead><tbody>'+
  rows.slice().sort((a,b)=>a.Metric.localeCompare(b.Metric)||b.date.localeCompare(a.date)).map(r=>'<tr><td><b>'+esc(r.Metric)+'</b></td><td>'+esc(r.Basis)+'</td><td>'+esc(fmtD(r.date))+'</td><td><b>'+esc(r.Value)+'%</b></td><td>'+(r.Requirement?esc(r.Requirement)+'%':'–')+'</td><td class="mini">'+esc(r.Note||'')+'</td><td>'+(r.URL?'<a class="wg-link" href="'+esc(r.URL)+'" target="_blank" rel="noopener noreferrer">'+esc(r.Source||'Source')+' ↗</a>':'')+'</td></tr>').join('')+'</tbody></table></div>'+
  '<p class="meta">Sources differ slightly on the April 2026 MREL requirement: the Q1 2026 results deck implies about 36.4% of RWAs against 35.6% here. TLAC minimum shown is the FSB standard (18% of RWAs, 6.75% of leverage exposure), applied in the EU through CRR Article 92a. Edit in the Workshop → Reference pages → MREL and TLAC.</p></section>';
 const ctx='<section class="panel mt-ctx"><div><h2>What they are</h2><p><b>MREL</b> (EU, set bank by bank by the SRB and communicated by Banco de España) is the minimum own funds and eligible liabilities a bank must hold so it can be bailed in. <b>TLAC</b> (FSB standard for global systemically important banks such as Santander) is a common minimum of loss-absorbing capacity. For Santander’s resolution group the TLAC subordination requirement is the binding one.</p></div>'+
  (sector.length?'<div class="mt-sector">'+sector.map(r=>'<div><span class="eyebrow">'+esc(r.Metric)+'</span><b>'+esc(r.Value)+'%</b><span>'+esc(r.Basis)+' · '+esc(fmtD(r.date))+'</span><small>'+esc(r.Note||'')+'</small><a class="wg-link" href="'+esc(r.URL)+'" target="_blank" rel="noopener noreferrer">'+esc(r.Source)+' ↗</a></div>').join('')+'</div>':'')+'</section>';
 const news=[...srRes(),...srSup()].filter(x=>/MREL|TLAC|eligible liabilit|loss[- ]absorb/i.test([x.title,x.text].join(' '))).map(srNewsRow);
 if(part==='news')return '<div class="section">'+stickyFilters('Search',srSearch())+srRows(news,'MREL and TLAC news','No MREL or TLAC news in this edition.')+'</div>';
 return '<div class="section"><p class="meta sr-intro">Santander’s loss-absorbing capacity against its requirements, separate from the capital stack.</p><div class="mt-cards">'+series+'</div>'+ctx+table+(part==='main'?'':stickyFilters('Search',srSearch())+srRows(news,'MREL and TLAC news','No MREL or TLAC news in this edition.'))+'</div>';
}
const workspaceAuth=workspace;
workspace=function(key){const r=activeRoute.split('?')[0];
 if(key==='news'&&r==='#news/bde')return srFrame('Resolution · Banco de España, the preventive resolution authority.',srAuthority('bde'));
 if(key==='news'&&r==='#news/frob')return srFrame('Resolution · FROB, the executive resolution authority.',srAuthority('frob'));
 if(key==='news'&&r==='#news/ssm/mrel')return srFrame('Supervision · SSM · MREL and TLAC.',srMrel());
 return workspaceAuth(key);};

/* Steady navigation: a click on a tab in any navigation bar keeps that bar exactly where it was on screen.
   The page no longer jumps to the top or snaps when the new page is shorter. Other navigation still starts at the top. */
let navAnchor=null;
document.addEventListener('click',e=>{const a=e.target.closest('nav a[href^="#"]');navAnchor=a&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey?{href:a.getAttribute('href'),top:a.getBoundingClientRect().top,y:window.scrollY}:null;},true);
const navigateJump=navigate;
navigate=function(hash,writeHistory=true,resetScroll=true){
 const anc=navAnchor;navAnchor=null;
 if(!anc||anc.href!==hash||!resetScroll){if(resetScroll)document.body.style.minHeight='';return navigateJump(hash,writeHistory,resetScroll);}
 document.body.style.minHeight=Math.ceil(anc.y+window.innerHeight)+'px';   // room to stay put if the new page is shorter
 navigateJump(hash,writeHistory,false);
 const sel='nav a[href="'+CSS.escape(hash)+'"]',a=[...document.querySelectorAll(sel)].find(x=>x.offsetParent);
 if(!a){document.body.style.minHeight='';window.scrollTo(0,0);return;}
 const d=a.getBoundingClientRect().top-anc.top;if(Math.abs(d)>0.5)window.scrollBy(0,d);
};

/* ===================== Two dashboards: the consolidated Risk Monitor, and a Crisis Management carve-out =====================
   The carve-out is the same page with meta.scope='crisis': only Crisis Management pages and a Crisis front page; no S&R News or Regulatory Radar. */
const RM_SCOPE=(typeof RM_BUILT!=='undefined'&&RM_BUILT&&RM_BUILT.meta&&RM_BUILT.meta.scope)||'';
if(RM_SCOPE==='crisis'){
 const inScope=h=>/^#(?:crisis(?:[\/?]|$)|home$)/.test(String(h||''));
 Object.keys(labels).forEach(k=>{if(k!=='crisis'&&k!=='home')delete labels[k];});
 if(!inScope(activeRoute)){activeRoute='#crisis';try{history.replaceState(null,'','#crisis');}catch{}}
 const navigateScoped=navigate;
 navigate=function(hash,...rest){return navigateScoped(inScope(hash)?hash:'#crisis',...rest);};
 document.body.classList.add('scope-crisis');document.title='Crisis Management';
 const brand=document.querySelector('header .brand');if(brand){brand.setAttribute('href','#home');brand.innerHTML='<i></i>Crisis Management<small>Risk Monitor</small>';}
 // links that lead out of Crisis Management (to S&R News, Radar or the Front Page) are shown as plain text
 const renderScoped=render;
 render=function(){renderScoped();document.querySelectorAll('#main a[href^="#"]').forEach(a=>{if(!inScope(a.getAttribute('href'))){const s=document.createElement('span');s.className='scope-out';s.innerHTML=a.innerHTML;a.replaceWith(s);}});};
}

/* An archive row that copies a signal of the current edition (same source link) is shown once: as the edition signal.
   After the next edition the archive row is what keeps the item in All Signals. */
const allSignalRowsDedup=allSignalRows;
allSignalRows=function(){const urls=new Set(signals.map(s=>((s.sources||[])[0]||[])[1]).filter(Boolean));
 return allSignalRowsDedup().filter(x=>x.kind!=='archive'||!x.src.url||!urls.has(x.src.url));};

/* ===== Wargames, compact: one line per event (title only; click it for the full pop-up). Each line has ⋯ → Archive, Hide or Bin
   (Bin asks for a reason). Set-aside items leave the lists and are listed under Settings to bring back.
   In the Workshop the choice is saved into the file (and travels with the published copies); in a reader copy it is kept in this browser. ===== */
const WG_CUR_LS='risk-monitor.wargames.curation',WG_CUR_SHEET='Wargame curation',WG_CUR_H=['Key','Action','Comment','Date','Title'];
const WG_ACT={archive:'Archived',hide:'Hidden',bin:'Binned'};
let wgCurWriteBook=null;   // set by the Workshop: saves into the file
function wgCurKey(o){return String(o.date||'')+'|'+String(o.title||'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim().slice(0,80);}
function wgCurBook(){const m=new Map();(typeof RM_BOOK!=='undefined'&&RM_BOOK?rmRecords(RM_BOOK,WG_CUR_SHEET):[]).forEach(r=>{const a=String(r.Action||'').trim().toLowerCase();
 if(r.Key&&WG_ACT[a])m.set(String(r.Key),{a,c:String(r.Comment||''),d:rmAsDate(r.Date)||String(r.Date||''),t:String(r.Title||''),desk:true});});return m;}
function wgCurLocal(){try{return JSON.parse(localStorage.getItem(WG_CUR_LS)||'{}')||{};}catch(e){return {};}}
function wgCurSaveLocal(o){try{localStorage.setItem(WG_CUR_LS,JSON.stringify(o));return true;}catch(e){return false;}}
function wgCurAll(){const m=wgCurBook();if(wgCurWriteBook)return m;Object.entries(wgCurLocal()).forEach(([k,v])=>{if(v&&v.a==='show')m.delete(k);else if(v&&WG_ACT[v.a])m.set(k,{...v,desk:false});});return m;}
let wgCurMsg='';
async function wgCurSet(key,a,comment,title){   // a: archive | hide | bin | '' (bring back)
 const today=new Date().toISOString().slice(0,10);
 if(wgCurWriteBook){await wgCurWriteBook(key,a,comment,title,today);return;}
 const loc=wgCurLocal(),desk=wgCurBook().has(key);
 if(a)loc[key]={a,c:comment||'',d:today,t:title||''};else if(desk)loc[key]={a:'show'};else delete loc[key];
 wgCurMsg=wgCurSaveLocal(loc)?'':'This browser did not allow saving the choice; it lasts until the page is closed.';
 if(wgCurMsg){wgCurMem=loc;}
}
let wgCurMem=null;
const wgCurLocalRaw=wgCurLocal;
wgCurLocal=function(){return wgCurMem||wgCurLocalRaw();};
// set-aside events leave every Wargames list
const wgIncidentsAll=wgIncidents;
wgIncidents=function(){const cur=wgCurAll();return wgIncidentsAll().filter(o=>!cur.has(wgCurKey(o)));};
function wgActMenu(o){const k=esc(wgCurKey(o)),t=esc(o.title);
 return '<details class="wg-act"><summary aria-label="More actions for this event" title="Archive, hide or bin">⋯</summary><div class="wg-act-menu" role="menu">'+
  '<button role="menuitem" data-wg-cur="archive" data-k="'+k+'" data-t="'+t+'">Archive<small>Keep for the record, off the list</small></button>'+
  '<button role="menuitem" data-wg-cur="hide" data-k="'+k+'" data-t="'+t+'">Hide<small>Take it off the list for now</small></button>'+
  '<form class="wg-bin-form" data-wg-bin="'+k+'" data-t="'+t+'"><label>Bin, with a reason<input name="c" placeholder="Why remove it? e.g. duplicate, not a bank, rumour" maxlength="200"></label><button type="submit">Bin</button></form>'+
 '</div></details>';}
wgLines=function(rows,w){
 const n=wgView.lines||12,col=w[3],d=o=>/^\d{4}-\d{2}-\d{2}$/.test(o.date)?displayDate(o.date):(o.date||'Undated');
 const row=o=>{const m=wgMoney(o),lvl=wgLevel(o);
  return '<li class="wg-row wg-line"><div class="c-date"><strong style="color:'+col+'">'+esc(d(o))+'</strong><span>'+esc(wgKind(o))+'</span></div>'+
   '<div class="c-inc"><button class="wg-title" data-wg-pop="'+esc(o.key)+'" title="'+esc(o.title)+'">'+esc(o.title)+'</button></div>'+
   '<div class="c-imp">'+(lvl?'<span class="lvl lvl-'+lvl.toLowerCase()+'">'+lvl+'</span>':'<span class="ns">Not rated</span>')+(m?'<b class="money-chip">'+esc(m)+'</b>':'')+'</div>'+
   '<div class="c-who" title="'+esc(wgNS(o.who)?'':o.who)+'">'+(wgNS(o.who)?'<span class="ns">Not stated</span>':esc(o.who))+'</div>'+
   '<div class="c-src">'+(o.url?'<a class="wg-link" href="'+esc(o.url)+'" target="_blank" rel="noopener noreferrer" title="'+esc(String(o.src||'Source'))+'">'+esc(String(o.src||'Source'))+' ↗</a>':'<span class="ns">No link</span>')+'</div>'+
   '<div class="c-act">'+wgActMenu(o)+'</div></li>';};
 return '<ul class="wg-table wg-compact"><li class="wg-row wg-line wg-th" aria-hidden="true"><div>Date · type</div><div>Incident</div><div>Impact</div><div>Who was impacted</div><div>Source</div><div></div></li>'+
  (rows.length?rows.slice(0,n).map(row).join(''):'<li class="wg-empty">No events match these filters.</li>')+'</ul>'+
  (rows.length>n?'<p><button class="link" data-wg-lines>Show all '+rows.length+' events</button></p>':(n>12&&rows.length>12?'<p><button class="link" data-wg-lines-less>Show fewer</button></p>':''));
};
// a note under Key events: how many are set aside, with a way to Settings
wargamesView=(function(base){return function(){const h=base(),n=wgCurAll().size;
 return n?h.replace('<div class="wg-filters">','<p class="wg-cur-note meta">'+n+' event'+(n===1?'':'s')+' archived, hidden or binned · <button class="link" data-wg-cur-open>Bring back in Settings</button></p><div class="wg-filters">'):h;};})(wargamesView);
function wgCurSection(){
 const cur=[...wgCurAll().entries()],grp=a=>cur.filter(([,v])=>v.a===a);
 const where=wgCurWriteBook?'Saved into the file, so the published copies leave these out too.':'Kept in this browser only'+(cur.some(([,v])=>v.desk)?'; items set aside by the desk are marked.':'.');
 const li=([k,v])=>'<li><div><span class="meta">'+esc([v.d?'Set aside '+v.d:'',v.desk&&!wgCurWriteBook?'by the desk':''].filter(Boolean).join(' · '))+'</span><b>'+esc(v.t||k.split('|')[1]||k)+'</b>'+
  (v.a==='bin'?(wgCurWriteBook||!v.desk?'<form class="wk-bin-note" data-wg-cur-note="'+esc(k)+'"><input name="c" value="'+esc(v.c||'')+'" placeholder="Reason it was removed"><button class="ws-btn" type="submit">Save comment</button></form>':(v.c?'<p class="wg-cur-why">Reason: '+esc(v.c)+'</p>':'')):'')+'</div>'+
  '<div class="toolbar"><button class="ws-btn primary" data-wg-cur-back="'+esc(k)+'">Bring back</button>'+(v.a!=='bin'?'<button class="ws-btn ghost" data-wg-cur-move="'+esc(k)+'" data-to="'+(v.a==='archive'?'hide':'archive')+'">'+(v.a==='archive'?'Hide instead':'Archive instead')+'</button>':'')+'</div></li>';
 return '<section class="set-sec wg-cur-box" id="wg-cur-box"><h3>Wargames: archived, hidden and binned <span class="meta">('+cur.length+')</span></h3><p class="meta">'+esc(where)+'</p>'+
  (wgCurMsg?'<p class="set-msg bad">'+esc(wgCurMsg)+'</p>':'')+
  (cur.length?['archive','hide','bin'].map(a=>{const g=grp(a);return g.length?'<h4>'+WG_ACT[a]+' <span class="meta">('+g.length+')</span></h4><ul class="wk-bin-list">'+g.map(li).join('')+'</ul>':'';}).join(''):'<p>Nothing set aside. Use ⋯ on any Wargames line to archive, hide or bin it.</p>')+'</section>';
}
const settingsPanelWg=settingsPanel;
settingsPanel=function(...a){settingsPanelWg(...a);if(document.getElementById('wg-cur-box'))return;const h=settingsDialog.querySelector('.set-sec');if(h)h.insertAdjacentHTML('afterend',wgCurSection());else settingsDialog.insertAdjacentHTML('beforeend',wgCurSection());};
const wgCurRefresh=()=>{if(settingsDialog.open){const b=document.getElementById('wg-cur-box');if(b)b.outerHTML=wgCurSection();}};
document.addEventListener('click',async e=>{
 const t=e.target.closest('[data-wg-cur],[data-wg-cur-back],[data-wg-cur-move],[data-wg-cur-open]');if(!t)return;e.preventDefault();e.stopPropagation();
 if(t.hasAttribute('data-wg-cur-open')){settingsPanel();const b=document.getElementById('wg-cur-box');if(b)b.scrollIntoView({block:'start'});return;}
 if(t.dataset.wgCur){await wgCurSet(t.dataset.k,t.dataset.wgCur,'',t.dataset.t);render();return;}
 const k=t.dataset.wgCurBack||t.dataset.wgCurMove,v=wgCurAll().get(k)||{};
 await wgCurSet(k,t.dataset.wgCurBack?'':t.dataset.to,v.c,v.t);render();wgCurRefresh();
},true);
document.addEventListener('submit',async e=>{
 const f=e.target.closest('[data-wg-bin],[data-wg-cur-note]');if(!f)return;e.preventDefault();e.stopPropagation();
 const c=String(new FormData(f).get('c')||'').trim();
 if(f.dataset.wgBin){await wgCurSet(f.dataset.wgBin,'bin',c,f.dataset.t);render();return;}
 const k=f.dataset.wgCurNote,v=wgCurAll().get(k)||{};await wgCurSet(k,'bin',c,v.t);wgCurRefresh();
},true);
// one menu open at a time; a click elsewhere closes it
document.addEventListener('click',e=>{document.querySelectorAll('details.wg-act[open]').forEach(d=>{if(!d.contains(e.target))d.removeAttribute('open');});});

/* No "Executive summary" label inside cards: the text speaks for itself. The Executive view keeps a two-line position, without the long edition summary. */
(function(){const strip=root=>{if(!root||!root.querySelectorAll)return;
 root.querySelectorAll('p > strong:first-child').forEach(b=>{if(b.textContent.trim()==='Executive summary'){const n=b.nextSibling;b.remove();if(n&&n.nodeType===3)n.textContent=n.textContent.replace(/^\s+/,'');}});
 root.querySelectorAll('.crisis-executive-summary > details').forEach(d=>d.remove());};
 strip(document.body);new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(strip))).observe(document.body,{childList:true,subtree:true});})();

/* ===== Map side panel: "Read more" opens the full list for the country inside the panel (this edition, earlier editions, 2026 archive),
   newest first, loading more as you scroll; each item expands in place. ===== */
const MK_ALIAS={'United States':['united states','us','usa','north america'],'United Kingdom':['united kingdom','uk','great britain']};
function mkMatch(country,vals){const al=MK_ALIAS[country]||[country.toLowerCase()];
 return vals.some(v=>String(v||'').toLowerCase().split(/\s*[\/,|·()]\s*|\s+-\s+/).map(t=>t.trim()).some(t=>al.includes(t)));}
function mkItems(country){
 const day=d=>isoDay(String(d||'')),out=[],seen=new Set();
 const add=o=>{const k=String(o.title).toLowerCase().replace(/[^a-z0-9]+/g,' ').trim().slice(0,60);if(!o.title||seen.has(k))return;seen.add(k);out.push(o);};
 const fromSig=(s,where)=>({title:s.shortTitle||s.title,date:day(s.published||s.date),label:s.date||'',sev:s.level||'',text:s.assessment&&s.text?s.text:(s.text||s.reason||''),why:s.assessment||'',src:((s.sources||[])[0]||[])[0]||s.source||'',url:((s.sources||[])[0]||[])[1]||'',where});
 signals.filter(s=>mkMatch(country,[...(s.santanderCountries||[]),...(s.geos||[])])).forEach(s=>add(fromSig(s,'This edition')));
 previousSignals.filter(s=>mkMatch(country,[...(s.santanderCountries||[]),...(s.geos||[])])).forEach(s=>add(fromSig(s,'Earlier edition')));
 libRows('log').filter(x=>mkMatch(country,[x.region])).forEach(x=>add({title:x.headline,date:day(x.date),label:x.date,sev:x.severity,text:[x.entity,x.crisis].filter(Boolean).join(' · '),src:x.source,url:x.url,where:'2026 archive'}));
 const cur=out.filter(o=>o.where==='This edition').sort((a,b)=>String(b.date).localeCompare(String(a.date))),rest=out.filter(o=>o.where!=='This edition').sort((a,b)=>String(b.date).localeCompare(String(a.date)));
 return cur.concat(rest);
}
const MK_PAGE=12;let mkState={country:'',items:[],n:0,obs:null};
function mkRow(o){const d=/^\d{4}-\d{2}-\d{2}$/.test(o.date)?displayDate(o.date):(o.label||o.date||'Undated');
 return '<li><details><summary><b>'+esc(o.title)+'</b><span class="meta">'+esc([d,o.sev,o.where].filter(Boolean).join(' · '))+'</span></summary>'+
  (o.text?'<p>'+esc(o.text)+'</p>':'')+(o.why?'<p class="mk-why">'+esc(o.why)+'</p>':'')+
  (o.url?'<p><a class="wg-link" href="'+esc(o.url)+'" target="_blank" rel="noopener noreferrer">'+esc(o.src||'Source')+' ↗</a></p>':(o.src?'<p class="meta">'+esc(o.src)+'</p>':''))+'</details></li>';}
function mkMore(){const box=dialog.querySelector('.mk-list');if(!box)return;const next=mkState.items.slice(mkState.n,mkState.n+MK_PAGE);mkState.n+=next.length;
 box.insertAdjacentHTML('beforeend',next.map(mkRow).join(''));const end=dialog.querySelector('.mk-end');
 if(end)end.innerHTML=mkState.n<mkState.items.length?'<button class="link" data-mk-next>Loading more… ('+mkState.n+' of '+mkState.items.length+')</button>':'<span class="meta">All '+mkState.items.length+' items shown</span>';
 if(mkState.n>=mkState.items.length&&mkState.obs){mkState.obs.disconnect();mkState.obs=null;}}
function mkOpenList(country){
 mkState={country,items:mkItems(country),n:0,obs:null};const btn=dialog.querySelector('[data-mk-readmore]');
 const html='<section class="mk-all"><div class="mk-all-head"><h3>All news · '+esc(country)+'</h3><span class="meta">'+mkState.items.length+' items · newest first, this edition on top</span></div><ul class="mk-list"></ul><div class="mk-end"></div></section>';
 if(btn)btn.closest('p').outerHTML=html;else dialog.insertAdjacentHTML('beforeend',html);
 mkMore();const end=dialog.querySelector('.mk-end');
 if('IntersectionObserver' in window&&end){mkState.obs=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting))mkMore();},{root:null,rootMargin:'0px 0px 200px 0px'});mkState.obs.observe(end);}
}
const openMarketPreviewBase=openMarketPreview;
openMarketPreview=function(country){openMarketPreviewBase(country);if(!dialog.classList.contains('market-drawer'))return;
 const a=dialog.querySelector('a[data-close-cart]');if(a&&/Read more/.test(a.textContent))a.outerHTML='<button class="link mk-readmore" data-mk-readmore="'+esc(country)+'">Read more ('+mkItems(country).length+') ↓</button>';};
document.addEventListener('click',e=>{const t=e.target.closest('[data-mk-readmore],[data-mk-next]');if(!t)return;e.preventDefault();e.stopPropagation();
 if(t.dataset.mkReadmore)mkOpenList(t.dataset.mkReadmore);else mkMore();},true);
dialog.addEventListener('close',()=>{if(mkState.obs){mkState.obs.disconnect();mkState.obs=null;}});

/* ===== Wargames topics, strict: decided by each item's own tags (risk type of the signal, category of the archive row), and only then by
   whole-word terms in the headline. Supervisory, policy and market-commentary items are not incidents and stay out. Researched cases keep their topics. ===== */
const WGR={
 cyber:/\b(ransomware|cyber ?-?attacks?|cyber ?(incident|activity)|hack(ed|ers?|ing)?|malware|ddos|intrusion|data breach|breach(ed|es)? (at|of|exposes)|exfiltrat\w*|dark ?web|hacker forum|cybercrime forum|underground forum|for sale on|stolen data|leak site|extortion|infostealer|credentials?|zero-day|vulnerabilit\w*|exploit\w*|ShinyHunters|LockBit|Qilin|n0n|Lazarus|TraderTraitor|FortiBleed|botnet|data (theft|exposure|exposed|stolen|leak|claimed)|breach|customer data|exposes .*data|records)\b/i,
 outage:/\b(outages?|down for|disruptions?|disrupted|glitch|systems? failure|service failure|offline|unavailable|delays? online banking|unable to use|takes down|shutdown|shuts down|switched off)\b/i,
 third:/\b(third[- ]party|vendors?|suppliers?|providers?|cloud|outsourc\w*|SaaS|processor|Microsoft 365|AWS|Azure|Cloudflare|CrowdStrike|Fiserv|Oracle|SonicWall|Fortinet|contractor|law firm)\b/i,
 fraud:/\b(fraud\w*|scams?|mules?|money laundering|AML|smishing|phishing|robbery|double-pledg\w*|Ponzi|impersonat\w*|sanctions penalty|Prince Group|scam centre)\b/i,
 liquidity:/\b(bank run|run on|deposit (outflows?|flight|withdrawals?)|insolven\w*|collaps\w*|bank failure|failed bank|licen[cs]e revoked|bail-?out)\b/i,
 leak:/\b(leak(ed|s)?|whistleblow\w*|internal (files|documents)|journalists?|misconduct|mis-?selling|conduct)\b/i,
 geo:/\b(war|wars|invasion|missiles?|drones?|air ?strikes?|strikes? on|attacks? on (Ukraine|Iran|Israel|Gulf)|shelling|Hormuz|blockade|tankers?|shipping|naval|Houthis?|IRGC|Iran|Israel|Gaza|Ukraine|Russia|Kremlin|Taiwan|NATO|ceasefire|peace (talks|plan)|tariffs?|sanctions (on|against|package|listings|expansion)|coup|troops|carrier|airbase|Gulf escalation)\b/i,
 notIncident:/^(No (confirmed|new|reported)\b)|\b(SREP|P2R|stress test|work programme|priorities|consultation|speech|survey|statistics|report finds|review finds|newsletter|an estimated)\b/i,
 notIncidentSub:/\b(Statistics|tally|data 20\d\d|Scam losses|Regulation|regime|Law enforcement|Resilience exercise|Supervisory response|warning|Patch burden)\b/i,
 vendorT:/\b(third[- ]party|vendors?|suppliers?|providers?|law firm|contractor|outsourc\w*|supply chain)\b/i
};
const wgSigById=()=>{const m=new Map();[...signals,...previousSignals].forEach(s=>{if(!m.has(s.id))m.set(s.id,s);});return m;};
function wgStrictTopics(o,sig){
 const t=String(o.title||''),full=t+' '+String(o.what||''),out=new Set(),has=(k,x)=>WGR[k].test(x);
 if(has('notIncident',t)||(o.arch!==undefined&&has('notIncidentSub',String(o.cat||''))))return [];
 const cyberT=has('cyber',t),outT=has('outage',t);
 if(o.arch!==undefined){
  const [cat,...rest]=String(o.cat||'').split(' '),c=String(o.cat||''),sub=rest.join(' ');
  if(/^Geopolitics/.test(c))out.add('geo');
  else if(/^Macro\/markets/.test(c)){if(/oil|energy|geopolit/i.test(sub)&&has('geo',full))out.add('geo');}
  else if(/^Cyber/.test(c)){if(/non-cyber/i.test(sub))out.add('outage');else out.add('cyber');if(has('vendorT',sub+' '+t))out.add('third');}
  else if(/^Third party/.test(c)){out.add('third');if(outT||/outage/i.test(sub))out.add('outage');if(cyberT)out.add('cyber');}
  else if(/^(Operational disruption|Santander Outage)/.test(c)||/^Santander/.test(c)&&/outage/i.test(sub)){if(/cyber|breach|data/i.test(sub)){out.add('cyber');if(has('vendorT',sub+' '+t))out.add('third');}else{out.add('outage');if(has('third',sub+' '+t))out.add('third');}}
  else if(/^Fraud/.test(c))out.add('fraud');
  else if(/^AML\/Enforcement/.test(c)){if(/data|privacy|breach-detection|over the breach/i.test(sub+' '+t))out.add('leak');else out.add('fraud');}
  else if(/^Failure\/Resolution/.test(c)){if(/not a failure/i.test(sub))out.add('outage');else out.add('liquidity');}
  else if(/^Bank disclosure/.test(c)){if(/cyber/i.test(sub)){out.add('cyber');if(has('third',sub+' '+t))out.add('third');}else if(/AML|penalty/i.test(sub))out.add('fraud');else if(/conduct|leak/i.test(sub))out.add('leak');}
 }else{
  const areas=(sig&&sig.areas)||[],A=a=>areas.some(x=>x.startsWith(a));
  if(!sig){ // bank incident record (no risk type): headline and type decide
   if(has('cyber',full))out.add('cyber');if(outT)out.add('outage');if(has('fraud',t))out.add('fraud');if(has('third',t))out.add('third');if(has('leak',t))out.add('leak');
  }else{
   if(A('Geopolitics')&&has('geo',t)&&!cyberT&&!outT)out.add('geo');
   if(A('Cyber')){if(has('cyber',full))out.add('cyber');if(has('fraud',t))out.add('fraud');}
   if(A('Third parties')&&(has('third',full)))out.add('third');
   if((A('Operational')||A('Third parties'))&&outT)out.add('outage');
   if(A('Reputational')&&has('leak',t))out.add('leak');
   if(has('liquidity',t))out.add('liquidity');
  }
 }
 return [...out];
}
const wgIncidentsLoose=wgIncidents;
wgIncidents=function(){const by=wgSigById();
 return wgIncidentsLoose().map(o=>{if(o.curated)return o;const sig=o.open?by.get(o.open):null,isVictim=String(o.key).startsWith('v:');
  if(has0(o))return null;const ai=(o.topics||[]).includes('ai')?['ai']:[];o.topics=[...ai,...wgStrictTopics(o,isVictim?null:sig)];o.topic=undefined;return o;}).filter(o=>o&&(o.curated||(o.topics.length&&/^\d{4}/.test(String(o.date)))));};   // desk items need a date
function has0(o){return WGR.notIncident.test(String(o.title||''))||(o.arch!==undefined&&WGR.notIncidentSub.test(String(o.cat||'')));}

/* Incident cards: the line under the boxes says what happened (from the incident's own text), not the desk's action note.
   The desk's note stays on the full report. Media lists each outlet once. */
function incidentWhat(item,nature){
 let t=String(item.text||'').replace(/\s+/g,' ').trim().replace(/\.?\s+Confirmed(:| by\b)[\s\S]*$/,'.');if(!t)return '';   // bank-incident notes: drop the trailing verification note
 const parts=t.split(/(?<=[a-z0-9)%"”’][.!?])\s+(?=[A-Z0-9"“])/);let s=parts[0];
 if(s.length<70&&parts[1]&&(s+' '+parts[1]).length<=300)s+=' '+parts[1];
 if(s.length>260){const c=s.slice(0,260),k=Math.max(c.lastIndexOf('; '),c.lastIndexOf(', '));s=(k>120?c.slice(0,k):c.slice(0,c.lastIndexOf(' ')))+'…';}
 if(nature&&/^(\d|about |at least |over |more than |up to |[$€£R])/i.test(s))s=nature.replace(/\.$/,'')+': '+s.charAt(0).toLowerCase()+s.slice(1);
 return /[.…!?]$/.test(s)?s:s+'.';
}
const incidentCardDesk=incidentCard;
incidentCard=function(item,classification,full){   // same object (the "In report" badge checks identity); fields restored after
 const had={a:Object.prototype.hasOwnProperty.call(item,'assessment'),r:Object.prototype.hasOwnProperty.call(item,'reason')},a=item.assessment,r=item.reason;
 item.assessment=incidentWhat(item,classification&&classification[2]);item.reason=undefined;
 try{let h=incidentCardDesk(item,classification,full);const ups=incUpdates(item),own=ups.find(u=>u[2]==='reported'),last=incLastUpdate(item);
  if(own&&last>own[1]){const d=new Date(last+'T00:00:00Z');h=h.replace(/(<div class="incident-byline">[\s\S]*?)(<\/div>)/,(m,a,b)=>a+' · <span class="inc-updated">updated '+d.getUTCDate()+' '+'JanFebMarAprMayJunJulAugSepOctNovDec'.substr(d.getUTCMonth()*3,3)+'</span>'+b);}
  return h;}finally{if(had.a)item.assessment=a;else delete item.assessment;if(had.r)item.reason=r;else delete item.reason;}};
const incidentMediaAll=incidentMedia;
incidentMedia=function(item){const seen=new Set();return incidentMediaAll(item).map(n=>String(n).split(' · ')[0].replace(/\s*\((statement|notice|summary[^)]*)\)$/i,'').trim()).filter(n=>n&&!seen.has(n.toLowerCase())&&seen.add(n.toLowerCase()));};

/* Incidents: period filter. An incident stays when it, or a record tied to it (a linked signal, or a 2026 archive row citing
   one of its sources), is dated inside the period. Periods count back from the edition date, not the reader's clock. */
const INC_MON={jan:0,feb:1,mar:2,apr:3,may:4,jun:5,jul:6,aug:7,sep:8,oct:9,nov:10,dec:11};
function incIso(y,m,d){return y+'-'+String(m+1).padStart(2,'0')+'-'+String(d).padStart(2,'0');}
function incRange(v,year){   // a date or a loose label → [first day, last day]
 const s=String(v||'').trim();if(!s)return null;let m;
 if((m=s.match(/^(\d{4}-\d{2}-\d{2})/)))return [m[1],m[1]];
 const y=+((s.match(/\b(20\d\d)\b/)||[])[1]||year);
 if((m=s.match(/(\d{1,2})\s*[–-]\s*(\d{1,2})\s+([A-Za-z]{3})/))&&INC_MON[m[3].toLowerCase()]!=null){const mo=INC_MON[m[3].toLowerCase()];return [incIso(y,mo,+m[1]),incIso(y,mo,+m[2])];}
 if((m=s.match(/(\d{1,2})\s+([A-Za-z]{3})/))&&INC_MON[m[2].toLowerCase()]!=null){const d=incIso(y,INC_MON[m[2].toLowerCase()],+m[1]);return [d,d];}
 if((m=s.match(/([A-Za-z]{3})[a-z]*\.?\s*(20\d\d)?$/))&&INC_MON[m[1].toLowerCase()]!=null){const mo=INC_MON[m[1].toLowerCase()],last=new Date(Date.UTC(y,mo+1,0)).getUTCDate();
  if(/^early/i.test(s))return [incIso(y,mo,1),incIso(y,mo,10)];if(/^late/i.test(s))return [incIso(y,mo,20),incIso(y,mo,last)];if(/^mid/i.test(s))return [incIso(y,mo,10),incIso(y,mo,20)];
  return [incIso(y,mo,1),incIso(y,mo,last)];}
 return null;}
function incSigDate(s){return s&&(rmAsDate(String(s.published||'').slice(0,10))||String(s.published||'').slice(0,10)||s.edition_date)||'';}
function incUpdates(item){   // every dated record tied to the incident, as [from,to,what]
 const y=+String(crisisEdition.date).slice(0,4),out=[];
 const r1=incRange(item.date,y),r2=incRange(item.dateLabel,y),E=crisisEdition.date;   // the narrower of date and label; never past the edition
 let own=item.published?[incSigDate(item),incSigDate(item)]:(r1&&r2?(r2[0]>=r1[0]&&r2[1]<=r1[1]?r2:r1):(r1||r2));
 if(own&&own[1]>E)own=[own[0]>E?E:own[0],E];if(own)out.push([...own,'reported']);
 const all=[...(typeof signals!=='undefined'?signals:[]),...(typeof previousSignals!=='undefined'?previousSignals:[])];
 const rel=String(item.related||'').split(/[|,\s]+/).filter(Boolean);
 for(const s of all){if(s===item)continue;
  const linked=rel.includes(s.id)||String(s.related||'').split(/[|,\s]+/).includes(item.id)||(s.id===item.id&&s.edition_date!==item.edition_date);
  if(linked){const d=incSigDate(s);if(d)out.push([d,d,'signal '+s.id]);}}
 const urls=new Set((incidentEvidence(item).sources||[]).map(([,u])=>String(u||'').replace(/[#?].*$/,'').replace(/\/$/,'')).filter(u=>/^https?:/.test(u)));
 if(urls.size&&typeof libRows==='function')for(const r of libRows('log')){const u=String(r.url||'').replace(/[#?].*$/,'').replace(/\/$/,'');const d=rmAsDate(r.date)||String(r.date||'').slice(0,10);if(u&&urls.has(u)&&/^\d{4}-\d\d-\d\d$/.test(d))out.push([d,d,'archive']);}
 return out;}
function incLastUpdate(item){return incUpdates(item).reduce((a,[,t])=>t>a?t:a,'');}
function incPeriods(){
 const E=crisisEdition.date,ed=(rmRecords(RM_BOOK,'Editions').find(r=>rmAsDate(r['Edition Date'])===E)||{}),W=rmAsDate(ed['Window Start'])||'';
 const back=n=>{const d=new Date(E+'T00:00:00Z');d.setUTCDate(d.getUTCDate()-n);return d.toISOString().slice(0,10);};
 const fmt=d=>{const x=new Date(d+'T00:00:00Z');return x.getUTCDate()+' '+'JanFebMarAprMayJunJulAugSepOctNovDec'.substr(x.getUTCMonth()*3,3);};
 return [['all','All dates',null],...(W?[['edition','This edition · '+fmt(W)+' – '+fmt(E),[W,E]]]:[]),['30','Last 30 days',[back(30),E]],['90','Last 90 days',[back(90),E]],['ytd',E.slice(0,4)+' to date',[E.slice(0,4)+'-01-01',E]]];}
function incPeriod(){const k=crisisCalendarParams().get('period')||'all';return incPeriods().find(p=>p[0]===k)||incPeriods()[0];}
function incInPeriod(item,[,,rg]){if(!rg)return true;return incUpdates(item).some(([f,t])=>t>=rg[0]&&f<=rg[1]);}
const crisisIncidentsAll=crisisIncidents;
crisisIncidents=function(){
 const per=incPeriod(),allReports=incidentReports,total=allReports().length;let html;
 if(per[2])incidentReports=function(){return allReports.apply(this,arguments).filter(r=>incInPeriod(r.item,per));};
 try{html=crisisIncidentsAll();}finally{incidentReports=allReports;}
 const shown=per[2]?incidentReports().filter(r=>incInPeriod(r.item,per)).length:total;
 if(per[2])html=html.replace(/href="#crisis\/incidents(\?[^"]*)?"/g,(m,q)=>{const sp=new URLSearchParams((q||'').slice(1).replace(/&amp;/g,'&'));sp.set('period',per[0]);return 'href="#crisis/incidents?'+sp.toString().replace(/&/g,'&amp;')+'"';});
 const ctl='<label class="inc-period"><span>Period</span><select data-inc-period aria-label="Period">'+incPeriods().map(p=>'<option value="'+p[0]+'"'+(p[0]===per[0]?' selected':'')+'>'+esc(p[1])+'</option>').join('')+'</select></label>';
 const note=per[2]?'<p class="meta inc-period-note">'+shown+' of '+total+' incidents reported or updated in this period. Incidents with no update in the period are left out.</p>':'';
 return html.replace('<h2>Incidents</h2>','<div class="inc-head"><h2>Incidents</h2>'+ctl+'</div>'+note).replace('No incident reports match this filter.','No incident in this group was reported or updated in this period.');
};
document.addEventListener('change',e=>{const s=e.target.closest&&e.target.closest('[data-inc-period]');if(!s)return;
 const sp=crisisCalendarParams();if(s.value==='all')sp.delete('period');else sp.set('period',s.value);const q=sp.toString();location.hash='#crisis/incidents'+(q?'?'+q:'');});

/* Wargames: the desk's reviewed allocation ("Wargame allocation" sheet) decides each item: Include with its topics, Exclude, or
   Duplicate. It can also bring in an archive item the keyword filter missed (e.g. bank failures) and give it a clearer title.
   Items not yet reviewed keep the rule-based topics and are marked o.unreviewed (the quality check lists them). */
function wgAlloc(){const m=new Map(),names=new Map(WG_ALL().map(w=>[w[1],w[0]]));
 (typeof RM_BOOK!=='undefined'&&RM_BOOK?rmRecords(RM_BOOK,'Wargame allocation'):[]).forEach(r=>{const k=String(r.Key||'').trim();if(!k)return;
  m.set(k,{d:String(r.Decision||'').trim(),topics:String(r.Topics||'').split('|').map(x=>names.get(x.trim())).filter(Boolean),reason:String(r.Reason||''),title:String(r.Title||'').trim()});});
 return m;}
function wgBuildArchive(id){const x=libRows('log').find(r=>String(r.id)===String(id));if(!x)return null;
 const t=[x.headline,x.crisis].join(' ');
 return {key:'a:'+x.id,arch:x.id,title:x.headline,date:(String(x.date||'').match(/^\d{4}(-\d\d)?(-\d\d)?/)||[''])[0],cat:x.category+' '+(x.sub||''),who:x.entity||x.region||'Not named',what:x.crisis||x.headline,
  impact:x.severity||'',attention:/^yes/i.test(x.verified||'')?'Verified in the pack':'Unverified · check before use',
  fixed:/restored|resolved|resumed|recovered|reimburs|acquires|paid/i.test(t)?'Reported resolved or depositors paid':'Not reported',root:'Not reported',src:x.source,url:x.url,
  level:x.severity==='Medium'?'Watch':(x.severity||'Low'),place:x.region||''};}
const wgIncidentsRules=wgIncidents;
wgIncidents=function(){const al=wgAlloc(),list=wgIncidentsRules(),have=new Set(list.map(o=>o.key)),out=[];
 const apply=(o,a)=>{o.topics=a.topics;o.topic=undefined;if(a.title)o.title=a.title;o.allocReason=a.reason;o.reviewed=true;return o;};
 for(const o of list){const dm=String(o.date||'').match(/^\d{4}(-\d\d)?(-\d\d)?/);if(dm)o.date=dm[0];if(o.curated){out.push(o);continue;}const a=al.get(o.key);
  if(!a){o.unreviewed=true;out.push(o);continue;}if(a.d==='Include'&&a.topics.length)out.push(apply(o,a));}
 for(const [k,a] of al){if(a.d!=='Include'||!a.topics.length||have.has(k)||!k.startsWith('a:'))continue;const o=wgBuildArchive(k.slice(2));if(o&&/^\d{4}/.test(o.date))out.push(apply(o,a));}
 const cur=typeof wgCurAll==='function'?wgCurAll():new Map();return out.filter(o=>!cur.has(wgCurKey(o)));};

/* ===== Physical & Environmental: topic page built from the researched "Physical events" sheet. El Niño leads, each topic
   is split into real incidents and news/outlook, Santander markets come first and Brazil has its own deep dive. ===== */
const PH_TOPICS=['El Niño 2026–27','Floods, storms and landslides','Wildfires','Earthquakes'];
const PH_MARKETS=['Brazil','Spain','United Kingdom','Mexico','Chile','Argentina','Peru','Portugal','Poland','Germany','United States','Uruguay','Colombia'];
function phRows(){return (typeof RM_BOOK!=='undefined'&&RM_BOOK?rmRecords(RM_BOOK,'Physical events'):[]).map(r=>({id:String(r.ID),topic:String(r.Topic),kind:String(r.Kind),date:String(r.Date||''),
 label:String(r['Date label']||''),country:String(r.Country||''),place:String(r.Place||''),market:String(r['Santander market'])==='Yes',link:String(r['El Niño link']||''),
 head:String(r.Headline||''),what:String(r['What happened']||''),impact:String(r.Impact||''),status:String(r.Status||''),source:String(r.Source||''),url:String(r.URL||'')}))
 .sort((a,b)=>b.date.localeCompare(a.date));}
function phBriefs(){const m=new Map();(typeof RM_BOOK!=='undefined'&&RM_BOOK?rmRecords(RM_BOOK,'Physical briefs'):[]).forEach(r=>m.set(String(r.Key),{title:String(r.Title||''),text:String(r.Text||''),sources:String(r.Sources||'')}));return m;}
const phRoute=c=>topicRoute(physicalTopic)+(c?'?country='+encodeURIComponent(c):'');
function phItem(x){
 const tags=[x.market?'<span class="ph-tag ph-mkt">Santander market</span>':'',x.link==='Matches El Niño forecast; not attributed'?'<span class="ph-tag">Matches El Niño pattern</span>':'',
  x.status==='Figures differ or unconfirmed'?'<span class="lib-unverified">Figures differ or unconfirmed</span>':''].join('');
 return '<article class="ph-item" data-ph="'+esc(x.id)+'"><div class="ph-when"><b>'+esc(x.label||x.date)+'</b><span>'+esc(x.country)+'</span></div><div><h5>'+esc(x.head)+'</h5>'+
  (x.place?'<p class="ph-place">'+esc(x.place)+'</p>':'')+'<p>'+esc(x.what)+'</p>'+(x.impact?'<p class="ph-impact"><b>Impact</b> '+esc(x.impact)+'</p>':'')+
  '<div class="lib-tags">'+tags+libLink(x.source,x.url)+'</div></div></article>';}
function physicalPage(){
 const all=phRows(),br=phBriefs(),country=crisisCalendarParams().get('country')||'';
 if(!all.length)return physicalIntelligence();
 const rows=country?all.filter(x=>x.country===country):all;
 const inc=all.filter(x=>x.kind==='Incident'),mk=new Set(inc.filter(x=>x.market).map(x=>x.country));
 const kpis=[['Real incidents',inc.length,inc.filter(x=>x.market).length+' in Santander markets'],['Santander markets hit',mk.size,'of '+PH_MARKETS.length+' markets'],['News & outlook',all.length-inc.length,'forecasts and warnings'],['Brazil',all.filter(x=>x.country==='Brazil').length,'incidents and news']]
  .map(([l,n,s])=>'<div><dt>'+esc(l)+'</dt><dd>'+n+'</dd><small>'+esc(s)+'</small></div>').join('');
 const sum=br.get('summary');
 const main=PH_TOPICS.map(t=>{const r=rows.filter(x=>x.topic===t),i=r.filter(x=>x.kind==='Incident'),n=r.filter(x=>x.kind!=='Incident'),line=br.get('topic:'+t);
  const col=(h,list,empty)=>'<div class="ph-col"><h4>'+h+' · '+list.length+'</h4>'+(list.length?list.map(phItem).join(''):'<p class="meta">'+empty+'</p>')+'</div>';
  return '<section class="geo-group ph-topic'+(t===PH_TOPICS[0]?' ph-lead':'')+'" data-ph-topic="'+esc(t)+'"><h3>'+esc(t)+'</h3>'+(line&&!country?'<p class="ph-topic-line">'+esc(line.text)+'</p>':'')+
   '<div class="ph-split">'+col('Real incidents',i,'No incident recorded'+(country?' for '+esc(country):'')+'.')+col('News &amp; outlook',n,'No news recorded'+(country?' for '+esc(country):'')+'.')+'</div></section>';}).join('');
 const cnt=c=>all.filter(x=>x.country===c),side='<aside class="geo-side ph-side"><div class="gcp-head"><h3>Santander markets</h3><span>'+mk.size+' with incidents</span></div><ul class="ph-markets">'+
  '<li><a href="'+phRoute('')+'"'+(country?'':' aria-current="true"')+'><b>All countries</b><small>'+all.length+' items</small></a></li>'+
  PH_MARKETS.map(c=>{const r=cnt(c),i=r.filter(x=>x.kind==='Incident').length;return '<li class="'+(r.length?'':'ph-none')+'">'+(r.length?'<a href="'+phRoute(c)+'"'+(country===c?' aria-current="true"':'')+'>':'<span>')+'<b>'+esc(c)+'</b><small>'+(r.length?i+' incident'+(i===1?'':'s')+' · '+(r.length-i)+' news':'No item found')+'</small>'+(r.length?'</a>':'</span>')+'</li>';}).join('')+
  '</ul><p class="meta">Other geographies: '+esc([...new Set(all.filter(x=>!x.market).map(x=>x.country))].join(', ')||'none')+'. Countries without an item were searched; no 2026 event was found in the sources used.</p></aside>';
 const bz=[...br.entries()].filter(([k])=>k.startsWith('brazil:')),bzr=all.filter(x=>x.country==='Brazil'&&x.kind==='Incident');
 const brazil=(!country||country==='Brazil')&&bz.length?'<section class="ph-brazil" id="ph-brazil"><div class="sectionhead"><h3>Brazil deep dive</h3><a class="link" href="'+phRoute('Brazil')+'">Only Brazil →</a></div><div class="ph-brazil-grid">'+
  bz.map(([,b])=>'<article><h4>'+esc(b.title)+'</h4><p>'+esc(b.text)+'</p>'+(b.sources?'<small>Sources: '+esc(b.sources)+'</small>':'')+'</article>').join('')+'</div>'+
  '<h4 class="ph-tl-head">Brazil incidents, newest first</h4><ol class="ph-timeline">'+bzr.map(x=>'<li><b>'+esc(x.label)+'</b><span>'+esc(x.place)+'</span><em>'+esc(x.head)+'</em><small>'+esc(x.impact)+'</small></li>').join('')+'</ol></section>':'';
 const sig=signals.filter(x=>matchesCrisisTopic(x,physicalTopic)).sort(newestSignalFirst);
 return '<section class="panel geo-page ph-page"><h2>Physical &amp; Environmental intelligence</h2><p class="meta">Source check · 10 Dec 2026 · Reporting window '+esc(crisisEdition.window)+'</p>'+
  (sum?'<section class="topic-exec"><h3>Executive summary</h3><p>'+esc(sum.text)+'</p></section>':'')+'<dl class="incident-kpis ph-kpis">'+kpis+'</dl>'+
  (country?'<p class="ph-filter">Showing <b>'+esc(country)+'</b> only · <a class="link" href="'+phRoute('')+'">Show all countries</a></p>':'')+
  '<div class="geo-layout"><div class="geo-main">'+main+'</div>'+side+'</div>'+brazil+
  '<section class="geo-signals"><div class="sectionhead"><h3>This edition’s physical signals · '+sig.length+'</h3>'+editionSignalsLink(physicalTopic,'Open in All Signals')+'</div>'+(sig.length?records('crisis',sig):'<p class="meta">None this edition.</p>')+'</section></section>';}
const crisisIntelPhys=crisisIntel;
crisisIntel=function(topic){return topic===physicalTopic?physicalPage():crisisIntelPhys(topic);};
const topicExecutiveSummaryPhys=topicExecutiveSummary;
topicExecutiveSummary=function(topic,briefs){const s=topic===physicalTopic&&phBriefs().get('summary');return s?'<section class="topic-exec"><h3>Executive summary</h3><p>'+esc(s.text)+'</p></section>':topicExecutiveSummaryPhys(topic,briefs);};

/* ===== Crisis Management copy only: the settings button sits at the right of the frozen tab bar (the Risk Monitor is
   unchanged). The button in the bar opens the same settings as the header one, which is hidden while the bar is shown. ===== */
if(RM_SCOPE==='crisis'){
 const crisisNavigationScoped=crisisNavigation;
 crisisNavigation=function(){const h=crisisNavigationScoped();const i=h.lastIndexOf('</div>');
  return i<0?h:h.slice(0,i)+'<button type="button" class="settings-gear dock-gear" data-dock-settings aria-label="Settings" title="Settings" aria-haspopup="dialog" aria-controls="settings-drawer">'+
   '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.8 3h4.4l.6 2.5 1.4.8 2.5-.8 2.2 3.8-1.9 1.8v1.7l1.9 1.8-2.2 3.8-2.5-.8-1.4.8-.6 2.6H9.8l-.6-2.6-1.4-.8-2.5.8-2.2-3.8L5 12.8v-1.7L3.1 9.3l2.2-3.8 2.5.8 1.4-.8z"/><circle cx="12" cy="12" r="3"></circle></svg></button>'+h.slice(i);};
 document.addEventListener('click',e=>{if(e.target.closest('[data-dock-settings]')){e.preventDefault();const g=document.getElementById('open-settings');if(g)g.click();}});
}

/* ===== Relevance: one source, several countries or topics. Each country or topic view shows only its own part
   ("Relevance extracts" sheet). Item identity is kept: texts are swapped for the duration of a render and restored. ===== */
function rxMap(){if(rxMap.b===RM_BOOK&&rxMap.c)return rxMap.c;const m=new Map();
 (typeof RM_BOOK!=='undefined'&&RM_BOOK?rmRecords(RM_BOOK,'Relevance extracts'):[]).forEach(r=>{const k=String(r.Key||'').trim(),l=String(r.Lens||'').trim();if(!k||!l)return;
  m.set(k+'|'+l,{show:String(r.Show).trim()!=='No',head:String(r.Headline||''),text:String(r.Text||''),why:String(r.Why||'')});});
 rxMap.b=RM_BOOK;rxMap.c=m;return m;}
const rxGet=(key,lens)=>lens?rxMap().get(key+'|'+lens):undefined;
function rxSwap(lens){const saved=[];if(!lens)return ()=>{};
 for(const s of [...signals,...previousSignals]){const x=rxGet('s:'+s.id,lens);if(!x)continue;
  saved.push([s,{title:s.title,shortTitle:s.shortTitle,text:s.text,reason:s.reason,assessment:s.assessment,geos:s.geos,santanderCountries:s.santanderCountries}]);
  if(x.show)Object.assign(s,{title:x.head,shortTitle:x.head,text:x.text,reason:x.why||s.reason,assessment:x.why||''});
  else Object.assign(s,{geos:(s.geos||[]).filter(g=>g!==lens),santanderCountries:(s.santanderCountries||[]).filter(g=>g!==lens)});}
 return ()=>{for(let i=saved.length-1;i>=0;i--)Object.assign(saved[i][0],saved[i][1]);};}
function rxArchiveSwap(country){const saved=[];
 for(const x of libRows('log')){const e=rxGet('a:'+x.id,country);if(!e)continue;saved.push([x,{headline:x.headline,crisis:x.crisis,region:x.region}]);
  if(e.show)Object.assign(x,{headline:e.head,crisis:e.text,region:x.region+' / '+country});else x.region=String(x.region).split(/\s*\/\s*/).filter(t=>t!==country).join(' / ')||'(not '+country+')';}
 return ()=>saved.forEach(([x,o])=>Object.assign(x,o));}
function rxWith(lens,fn,archive){const r=rxSwap(lens),a=archive?rxArchiveSwap(lens):()=>{};try{return fn();}finally{a();r();}}
const rxProxy=(s,lens)=>{const x=rxGet('s:'+s.id,lens);return x&&x.show?Object.assign(Object.create(s),{title:x.head,shortTitle:x.head,text:x.text,reason:x.why||s.reason,assessment:x.why||''}):s;};
// Countries: each market's rows show its own part; an item not about the market is left out
const exposureDataRx=exposureData;
exposureData=function(topic){const out=exposureDataRx(topic);if(topic!=='Countries')return out;
 out.forEach(m=>{const had=m.rows.length;m.rows=m.rows.filter(s=>{const x=rxGet('s:'+s.id,m.label);return !x||x.show;}).map(s=>rxProxy(s,m.label));
  if(had)m.detail=m.rows.length?m.rows[0].title:'No qualifying crisis signal in this edition.';});return out;};
// Map "Read more": this edition, earlier editions and the archive, each in its country's version
const mkItemsRx=mkItems;mkItems=function(country){return rxWith(country,()=>mkItemsRx(country),true);};
// Key topic tiles: the line under each topic is that topic's part of the lead item
const executiveTopicSummaryRx=executiveTopicSummary;
executiveTopicSummary=function(topic,items){return rxWith(topic,()=>executiveTopicSummaryRx(topic,items));};
// whole pages seen through one country (country filter, map selection, All Signals region) or one topic (topic page)
function rxLens(){const r=activeRoute.split('?')[0];
 if(r==='#crisis/map'&&selectedMarket())return selectedMarket();
 if(r.startsWith('#crisis/intelligence/')){const t=crisisTopic();if(t)return t;}
 if(r==='#crisis/signals'&&typeof libState!=='undefined'&&libState.region&&crisisEdition.markets.some(m=>m.label===libState.region))return libState.region;
 return r.startsWith('#crisis')&&state.crisis.region?state.crisis.region:'';}
const renderRx=render;render=function(){return rxWith(rxLens(),()=>renderRx.apply(this,arguments));};
// Incidents: a bank incident that repeats an edition signal is shown once, as the signal, whichever group it falls in
const incidentReportsRx=incidentReports;
incidentReports=function(){return incidentReportsRx().filter(r=>!(String(r.item.id).startsWith('BV')&&r.item.related&&signals.some(s=>s.id===r.item.related&&incidentClassification(s))));};

/* ===== Geopolitics: the workbook's Briefs sheet is the only source of brief summaries (no hard-coded overrides; POLICY.md §6) ===== */
if(typeof geopoliticsUpdates==='object')for(const k of Object.keys(geopoliticsUpdates))delete geopoliticsUpdates[k];
/* Topic executive summaries: a Settings row "topic_summary_<topic>" (lower case, non-letters as _) replaces the built-in copy. */
const topicExecutiveSummarySettings=topicExecutiveSummary;
topicExecutiveSummary=function(topic,briefs){const k='topic_summary_'+String(topic).toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,''),s=(DB.settings||{})[k];
 return s&&executiveRiskTypes.includes(topic)?'<section class="topic-exec"><h3>Executive summary</h3><p>'+esc(s)+'</p></section>':topicExecutiveSummarySettings(topic,briefs);};

/* ===== Key topics tab: the six executive topics as their own view. The tab opens the last topic read (Geopolitics first);
   each topic page starts with a switcher of the same six tiles as the executive view. Both dashboards. ===== */
const KT_LAST='rm-key-topic';
const ktTopic=()=>{const t=crisisTopic();return executiveRiskTypes.includes(t)?t:'';};
function ktHref(){let t='';try{t=localStorage.getItem(KT_LAST)||'';}catch(e){}return topicRoute(executiveRiskTypes.includes(t)?t:executiveRiskTypes[0]);}
const crisisNavigationKT=crisisNavigation;
crisisNavigation=function(){let h=crisisNavigationKT();const t=ktTopic();
 if(t)h=h.replace('<a href="#crisis" aria-current="page">','<a href="#crisis">');
 const tab='<a href="'+esc(ktHref())+'" data-key-topics'+(t?' aria-current="page"':'')+'>Key topics</a>',i=h.indexOf('<a href="#crisis/incidents"');
 return i>=0?h.slice(0,i)+tab+h.slice(i):h;};
const crisisIntelKT=crisisIntel;
crisisIntel=function(topic){const base=crisisIntelKT(topic);if(!executiveRiskTypes.includes(topic))return base;
 try{localStorage.setItem(KT_LAST,topic);}catch(e){}
 const rows=executiveSignals();
 const strip='<nav class="kt-strip" aria-label="Key topics">'+executiveRiskTypes.map(t=>{const items=rows.filter(x=>matchesCrisisTopic(x,t)),hi=items.filter(x=>['High','Critical'].includes(x.level)).length;
  return '<a href="'+topicRoute(t)+'"'+(t===topic?' aria-current="page"':'')+'><b>'+esc(t)+'</b><span><strong>'+items.length+'</strong> '+(items.length===1?'new signal':'new signals')+(hi?' · <em>'+hi+' High</em>':'')+'</span>'+(hi?'<i style="width:'+hi/items.length*100+'%"></i>':'')+'</a>';}).join('')+'</nav>';
 return strip+base;};

/* ===== Wargames, compact topics with sub-areas (10 Dec 2026). Wargames are for realism: real incidents from any year, newest
   first; older researched incidents are "Reference cases" ("Wargame cases" sheet). Seven topics, each with sub-area chips;
   Liquidity starts with Deposit runs (customers moving money out fast). Resolution and Physical events are topics of their own.
   Desk items keep their reviewed allocation and are placed in a sub-area by rule. Geopolitics leaves macro/market items out. ===== */
const WG2=[
 ['cyber','Cyber',null,'#6B4FA0',WG_TYPES[0][4],WG_TYPES[0][5],WG_TYPES[0][6],['Ransomware & extortion','Data leak & breach','Intrusion, theft & DDoS','AI-enabled attacks']],
 ['ops','Operational & third party',null,'#0E7C86',['T+0: a critical provider’s update or outage takes our apps, cards or branches down','T+1h: other banks on the same provider are down too; social media fills up','T+4h: the provider has no fix time; the supervisor asks for an impact estimate'],
  ['Which important business services are past their impact tolerance?','Which providers could take us down at once, and can we run without them?','What manual workarounds exist and for how long?','When do we notify the supervisor, and do we compensate customers?'],
  ['Crisis management team','COO and IT operations','Procurement and vendor management','Customer operations','Communications','Supervisory liaison'],['IT outage','Third-party outage & failure']],
 ['phys','Physical events',null,'#2E7D32',['T+0: a blackout or flood shuts branches, ATMs and card terminals across a region','T+3h: staff cannot reach sites; telecoms are patchy; customers need cash','T+1d: insured losses and client exposures start to come in'],
  ['Which sites, data centres and providers sit in the affected area?','How do customers get cash and pay while power and telecoms are down?','Are our people safe, and who can work from where?','Which clients and portfolios are exposed to the damage?'],
  ['Crisis management team','Security and facilities','IT operations','Branch network','Risk','Communications'],['Floods & storms','Wildfires, heat & drought','Earthquakes','Power outages']],
 ['fraud','Fraud & conduct',null,'#A23B72',WG_TYPES[4][4],WG_TYPES[4][5],WG_TYPES[4][6],['Fraud & scams','Financial crime & AML','Conduct & enforcement']],
 ['liq','Liquidity',null,'#B42318',['T+0: a rumour about our solvency spreads on social media and messaging apps','T+4h: online deposit outflows reach several times normal; queues at some branches','T+1d: the supervisor and the central bank call'],
  ['How long do liquidity buffers last at this outflow rate, hour by hour?','What collateral can we pledge to the central bank, and how fast?','What do we say publicly, and when?','Which recovery-plan options do we trigger?'],WG_TYPES[3][6],['Deposit runs','Funding & market stress','Supervisory action & fines','Emergency support']],
 ['res','Resolution',null,'#7A2E0E',['T+0 Friday: the supervisor tells us we are failing or likely to fail','T+12h: the resolution authority prepares a sale or bail-in over the weekend','T+60h Monday: branches reopen under the resolution decision'],
  ['Is our resolution plan executable over one weekend?','Can we produce the valuation and data the authority needs in hours?','How do we keep payments, cards and branches running through resolution?','What do we tell staff, depositors and bondholders?'],
  ['Board and crisis management team','Finance and treasury','Legal','Resolution planning team','Communications','Resolution authority liaison'],['Global financial crisis 2007–09','2023 banking turmoil','Europe: resolutions & bail-ins','US small-bank failures','Other failures & licence revocations']],
 ['geo','Geopolitics',null,'#2F6FB0',['T+0: an election upset or a tariff announcement moves the currency and bank shares sharply','T+1d: new sanctions or controls affect clients and payments','T+3d: clients in exposed sectors ask for support'],
  ['Which portfolios and clients are most exposed?','How fast can we apply new sanctions or controls correctly?','What is the market and liquidity impact on the balance sheet?','Are our people and sites safe?'],WG_TYPES[6][6],['Elections','Trade wars & tariffs','War, conflict & sanctions']]];
const WG2_SHORT={cyber:'Cyber',ops:'Ops & third party',phys:'Physical events',fraud:'Fraud & conduct',liq:'Liquidity',res:'Resolution',geo:'Geopolitics',fin:'Financial impact'};
const WG2N=()=>[...WG2,WG_FIN];
const WG2R={ransom:/ransom|extortion|LockBit|Qilin|BlackSuit|\bn0n\b|encrypt/i,leak:/leak|breach|expos(ed|es|ure)|records|stolen data|data (theft|stolen)|dark ?web|for sale|personal data|customer data|files/i,
 conduct:/mis-?selling|misconduct|\bconduct\b|whistleblow|journalist/i,power:/power (outage|cut|failure)|blackout|electricity|\bgrid\b|substation/i,aml:/\bAML\b|money laundering|launder|sanction|terrorist financ|\bKYC\b/i,
 run:/bank run|run on (the )?(bank|deposits)|deposit (outflows?|flight|run)|queues? (at|outside) branches/i,emer:/\bFGC\b|deposit guarantee|guarantor|\bELA\b|emergency liquidity|lender of last resort|backstop|bail-?out/i,
 fail:/fail|closed|licen[cs]e|interven|liquidat|bankrupt|resolution|receiver|collaps|insolv/i,fineL:/fine[ds]?\b|penalt|\bLCR\b|liquidity (requirement|rule|reporting)/i,
 elec:/election|\bvote\b|referendum|ballot|primar(y|ies)|candidate|sworn in|inaugurat/i,trade:/tariff|trade war|export control|import dut|section 301|USMCA|trade deal/i,
 war:/\bwar\b|invasion|missile|drone|strike|Hormuz|blockade|naval|Houthi|IRGC|sanction|attack on|military|ceasefire|troops|conflict|mines?\b|tanker/i,us:/\b(FDIC|OCC|U\.S\.|United States|Texas|Iowa|Kansas|Georgia|Illinois|Ohio|Pennsylvania|California)\b|\bUS bank/};
function wg2Map(o){const t=[o.title,o.what,o.cat,o.allocReason].join(' '),tt=String(o.title||''),old=new Set(o.topics||[]),out=new Set();
 if(old.has('ai'))out.add('cyber›AI-enabled attacks');
 if(old.has('cyber'))out.add('cyber›'+(/FortiBleed|credential campaign|DDoS|stolen|theft|heist|drained/i.test(tt)?'Intrusion, theft & DDoS':WG2R.ransom.test([tt,o.what].join(' '))?'Ransomware & extortion':WG2R.leak.test(t)?'Data leak & breach':'Intrusion, theft & DDoS'));
 if(old.has('leak'))out.add(WG2R.conduct.test(tt)&&!/data|breach|records|files/i.test(tt)?'fraud›Conduct & enforcement':'cyber›Data leak & breach');
 if((old.has('leak')||old.has('cyber'))&&/\bfine[ds]?\b|penalt|suspension|AEPD|\bFSS orders|enforcement/i.test(tt))out.add('fraud›Conduct & enforcement');
 if(old.has('outage'))out.add(WG2R.power.test(t)?'phys›Power outages':'ops›IT outage');
 if(old.has('third'))out.add('ops›Third-party outage & failure');
 if(old.has('fraud'))out.add('fraud›'+(WG2R.aml.test(t)?'Financial crime & AML':'Fraud & scams'));
 if(old.has('liquidity')){if(WG2R.run.test(t))out.add('liq›Deposit runs');if(WG2R.emer.test(t))out.add('liq›Emergency support');
  if(WG2R.fail.test(t))out.add('res›'+(WG2R.us.test(t+' '+(o.place||''))?'US small-bank failures':'Other failures & licence revocations'));
  if(![...out].some(x=>/^(liq|res)›/.test(x)))out.add(WG2R.fineL.test(t)?'liq›Supervisory action & fines':'liq›Funding & market stress');}
 if(old.has('geo')){const s=WG2R.elec.test(tt)?'Elections':WG2R.trade.test(t)?'Trade wars & tariffs':WG2R.war.test(t)?'War, conflict & sanctions':'';if(s)out.add('geo›'+s);}   // market and macro items stay out
 return [...out];}
function wg2Cases(){return (typeof RM_BOOK!=='undefined'&&RM_BOOK?rmRecords(RM_BOOK,'Wargame cases'):[]).map(r=>{
 const src=String(r.Sources||'').split('\n').map(l=>l.split(' | ')).filter(x=>x[1]).map(([n,u])=>[n.trim(),u.trim()]);
 const t2=String(r.Topics||'').split('|').map(x=>x.trim().split('›').map(s=>s.trim())).map(([tl,sl])=>{const w=WG2.find(z=>z[1]===tl);return w&&w[7].includes(sl)?w[0]+'›'+sl:'';}).filter(Boolean);
 return {key:'r:'+r.ID,curated:true,ref:true,t2,topics:[],title:String(r.Headline||''),date:rmAsDate(r.Date)||String(r.Date||''),who:String(r['Who was impacted']||''),exec:String(r['Executive summary']||''),what:String(r['What happened']||''),
  biz:String(r['Business service impact']||''),cust:String(r['Customer impact']||''),finImpact:String(r['Financial impact']||''),reg:String(r['Fines and regulatory']||''),other:String(r['Other impact']||''),
  ttr:String(r['Time to resolution']||''),root:String(r['Root cause']||''),impact:String(r['Financial impact']||''),sources:src,src:(src[0]||[])[0]||'',url:(src[0]||[])[1]||'',
  attention:String(r.Verification||''),fixed:String(r['Time to resolution']||''),level:'High'};});}
function wg2Phys(){if(typeof phRows!=='function')return [];return phRows().filter(x=>x.kind==='Incident'&&/^\d{4}/.test(x.date)).map(x=>{const t=x.head+' '+x.what;
 const sub=/earthquake|quake|tsunami/i.test(t)||x.topic==='Earthquakes'?'Earthquakes':x.topic==='Wildfires'||/wildfire|heatwave|heat wave|drought/i.test(t)?'Wildfires, heat & drought':WG2R.power.test(t)?'Power outages':'Floods & storms';
 return {key:'p:'+x.id,curated:true,phys:true,t2:['phys›'+sub],topics:[],title:x.head,date:x.date,who:[x.place,x.country].filter(Boolean).join(', '),what:x.what,impact:x.impact,src:x.source,url:x.url,
  sources:x.url?[[x.source||'Source',x.url]]:[],level:x.market?'High':'Medium',attention:x.status,fixed:'Not reported',root:x.link||'Not reported'};});}
const wgIncidentsV1=wgIncidents;
wgIncidents=function(){const cur=typeof wgCurAll==='function'?wgCurAll():new Map();
 const base=wgIncidentsV1().map(o=>{o.t2=o.ref||o.phys?o.t2:wg2Map(o);return o;});
 // archive items that a researched reference case replaces (same event, richer detail): kept out to avoid duplicates
 const REPL=new Set(['a:422','a:397']);
 return base.filter(o=>!REPL.has(o.key)).concat([...wg2Cases(),...wg2Phys()].filter(o=>!cur.has(wgCurKey(o))));};
const wg2Of=(k,all)=>k==='fin'?all.filter(o=>((o.t2||[]).length||o.orgFin)&&!o.orgNoFin&&wgMoney(o)):all.filter(o=>(o.t2||[]).some(x=>x.startsWith(k+'›')));
const wg2Sub=(o,k)=>((o.t2||[]).find(x=>x.startsWith(k+'›'))||'').split('›')[1]||'';
const wg2Kind=o=>o.ref?'Reference case':o.phys?'Physical event':wgKind(o);
const wg2Date=o=>/^\d{4}-\d{2}-\d{2}$/.test(o.date)?displayDate(o.date):/^\d{4}-\d{2}$/.test(o.date)?MONTH_NAMES[+o.date.slice(5,7)-1]+' '+o.date.slice(0,4):(o.date||'Undated');
const wgSubSel={};
wgLines=function(rows,w){
 const n=wgView.lines||12,col=w[3];
 const row=o=>{const m=wgMoney(o),lvl=wgLevel(o),sub=w[0]==='fin'?(o.t2||[]).map(x=>x.split('›')[1])[0]:wg2Sub(o,w[0]);
  return '<li class="wg-row wg-line'+(o.ref?' wg-ref':'')+'"><div class="c-date"><strong style="color:'+col+'">'+esc(wg2Date(o))+'</strong><span>'+esc(wg2Kind(o))+(sub?' · '+esc(sub):'')+'</span></div>'+
   '<div class="c-inc"><button class="wg-title" data-wg-pop="'+esc(o.key)+'" title="'+esc(o.title)+'">'+esc(o.title)+'</button></div>'+
   '<div class="c-imp">'+(lvl?'<span class="lvl lvl-'+lvl.toLowerCase()+'">'+lvl+'</span>':'<span class="ns">Not rated</span>')+(m?'<b class="money-chip">'+esc(m)+'</b>':'')+'</div>'+
   '<div class="c-who" title="'+esc(wgNS(o.who)?'':o.who)+'">'+(wgNS(o.who)?'<span class="ns">Not stated</span>':esc(o.who))+'</div>'+
   '<div class="c-src">'+(o.url?'<a class="wg-link" href="'+esc(o.url)+'" target="_blank" rel="noopener noreferrer" title="'+esc(String(o.src||'Source'))+'">'+esc(String(o.src||'Source'))+' ↗</a>'+((o.sources||[]).length>1?'<small class="meta"> +'+((o.sources.length)-1)+'</small>':''):'<span class="ns">No link</span>')+'</div>'+
   '<div class="c-act">'+wgActMenu(o)+'</div></li>';};
 return '<ul class="wg-table wg-compact"><li class="wg-row wg-line wg-th" aria-hidden="true"><div>Date · type</div><div>Incident</div><div>Impact</div><div>Who was impacted</div><div>Source</div><div></div></li>'+
  (rows.length?rows.slice(0,n).map(row).join(''):'<li class="wg-empty">No events match these filters.</li>')+'</ul>'+
  (rows.length>n?'<p><button class="link" data-wg-lines>Show all '+rows.length+' events</button></p>':(n>12&&rows.length>12?'<p><button class="link" data-wg-lines-less>Show fewer</button></p>':''));
};
wargamesView=function(){
 const all=wgIncidents();if(!WG2N().some(x=>x[0]===wgView.topic))wgView.topic='cyber';
 const w=WG2N().find(x=>x[0]===wgView.topic),base=wg2Of(w[0],all).sort((a,b)=>String(b.date).localeCompare(String(a.date)));
 const sub=w[7]&&w[7].includes(wgSubSel[w[0]])?wgSubSel[w[0]]:'',inSub=sub?base.filter(o=>wg2Sub(o,w[0])===sub):base;
 const ty=wgF.type;let rows;
 if(ty==='Reference case'||ty==='Physical event'){wgF.type='';rows=wgFiltered(inSub.filter(o=>wg2Kind(o)===ty));wgF.type=ty;}
 else rows=wgFiltered(inSub.slice()).filter(o=>!ty||wg2Kind(o)===ty);
 const nav='<nav class="incident-subnav wg-nav" aria-label="Wargame topics">'+WG2N().map(([k,l,,c])=>'<a href="#crisis/wargames" data-wg-topic="'+k+'" style="--wc:'+c+'"'+(w[0]===k?' aria-current="page"':'')+' title="'+esc(l)+'"'+(k==='fin'?' class="wg-nav-fin"':'')+'>'+esc(WG2_SHORT[k]||l)+' <small>'+wg2Of(k,all).length+'</small></a>').join('')+'</nav>';
 const chips=w[7]?'<div class="wg-subs" role="group" aria-label="Sub-areas of '+esc(w[1])+'">'+[['','All',base.length],...w[7].map(s=>[s,s,base.filter(o=>wg2Sub(o,w[0])===s).length])]
  .map(([v,l,c])=>'<button type="button" class="wg-sub'+(sub===v?' on':'')+'" data-wg-sub="'+esc(v)+'" aria-pressed="'+(sub===v)+'"'+(c?'':' disabled')+'>'+esc(l)+' <small>'+c+'</small></button>').join('')+'</div>':'';
 const latest=inSub[0],today=String(crisisEdition.date||''),fresh=latest&&/^\d{4}-\d{2}-\d{2}$/.test(latest.date)&&(Date.parse(today)-Date.parse(latest.date))/864e5<=7;
 const kp=[['Events',String(inSub.length)],['Reference cases',String(inSub.filter(o=>o.ref).length)],['High impact',String(inSub.filter(o=>wgLevel(o)==='High').length)],['With a stated loss',String(inSub.filter(o=>wgMoney(o)).length)],['Latest',latest?wg2Date(latest):'—']];
 const head='<section class="tile intel-card fact-brief geopolitics-brief neutral wg-topic-head" style="--wc:'+w[3]+'"><h2 style="color:'+w[3]+'">'+esc(w[1])+(sub?' <span class="wg-sub-title">› '+esc(sub)+'</span>':'')+'</h2><div class="incident-byline">'+(fresh?'<span class="status green"><span class="dot"></span>New development</span> ':'')+'</div>'+chips+
  '<dl class="geopolitics-metrics incident-kpis">'+kp.map(([l,v])=>'<div><dt>'+l+'</dt><dd>'+esc(v)+'</dd></div>').join('')+'</dl><p class="geopolitics-summary"><strong>Executive summary</strong> '+esc(wgTopicSummary(w,inSub))+'</p>'+
  '<div class="wg-lines-head"><h3>Key events</h3><span class="meta">'+rows.length+(rows.length!==inSub.length?' of '+inSub.length:'')+' · '+(wgF.sort==='amount'?'largest loss first':'newest first')+'</span></div>'+
  wgFilterBar(inSub).replace(/(<select data-wgf="type">[\s\S]*?)(<\/select>)/,(m,a,b)=>a+['Reference case','Physical event'].map(t=>'<option value="'+t+'"'+(wgF.type===t?' selected':'')+'>'+t+'</option>').join('')+b)+wgLines(rows,w)+
  '<div class="crisis-secondary"><button class="ws-btn primary" data-wg2-brief="'+w[0]+'">Exercise brief for '+esc(sub||'this topic')+'</button></div></section>';
 const n=wgCurAll().size,note=n?'<p class="wg-cur-note meta">'+n+' event'+(n===1?'':'s')+' archived, hidden or binned · <button class="link" data-wg-cur-open>Bring back in Settings</button></p>':'';
 return '<section class="panel wg-intro"><div class="eyebrow">Wargames</div><h2>Real incidents to rehearse</h2><p>Wargames make exercises realistic: real incidents from any year, newest first. Older incidents are marked <b>Reference case</b> and carry an executive summary and a full detail view (what happened, impact on services, customers and money, fines, time to resolution and root cause) with their sources. Each topic is split into sub-areas.</p></section>'+
  nav+head.replace('<div class="wg-filters">',note+'<div class="wg-filters">');
};
// the case detail: executive summary first, then what happened, impact, time to resolution, root cause and every source
wgCard=function(o,w){
 const k=((o.t2||[])[0]||'').split('›')[0],t=WG2.find(x=>x[0]===k)||w||WG2[0],col=t[3],val=v=>wgNS(v)||!v?'<span class="ns">Not stated</span>':esc(v);
 const tags=(o.t2||[]).map(x=>{const [a,s]=x.split('›');return '<span>'+esc((WG2_SHORT[a]||a)+' › '+s)+'</span>';}).join('');
 const m=wgMoney(o),src=(o.sources&&o.sources.length?o.sources:o.url?[[o.src||'Source',o.url]]:[]);
 const kp=[['Financial impact',m||'Not stated'],['Time to resolution',o.ttr?wgClip(o.ttr,48):'Not stated'],['Impact level',wgLevel(o)||'Not rated'],['Sources',String(src.length)]];
 const imp=[['Business service',o.biz],['Customers',o.cust],['Financial',o.ref?o.finImpact:(m?o.impact:'')],['Fines & regulatory',o.reg],['Other',o.ref?o.other:(m?'':o.impact)]];
 const sec=(h,body)=>'<section class="wg-sec"><h4 style="color:'+col+'">'+h+'</h4>'+body+'</section>';
 return '<article class="tile intel-card wg-case'+(o.ref?' wg-ref':'')+'" style="--wc:'+col+'"><div class="incident-title-row"><h3>'+esc(o.title)+'</h3><div class="incident-risk-tags">'+tags+'</div></div>'+
  '<div class="incident-byline">'+esc([wg2Kind(o),wg2Date(o),o.who&&o.who.length<90?o.who:''].filter(Boolean).join(' · '))+'</div>'+
  '<dl class="geopolitics-metrics incident-kpis">'+kp.map(([l,v])=>'<div><dt>'+l+'</dt><dd>'+esc(v)+'</dd></div>').join('')+'</dl>'+
  sec('Executive summary','<p>'+esc(o.exec||wgClip(o.what||o.title,360))+'</p>')+
  '<details class="wg-detail-view" open><summary>Detail</summary>'+
   sec('What happened','<p>'+val(o.what)+'</p>')+(o.who&&o.who.length>=90?sec('Who was impacted','<p>'+esc(o.who)+'</p>'):'')+
   sec('Impact','<dl class="wg-imp">'+imp.map(([l,v])=>'<div><dt>'+l+'</dt><dd>'+val(v)+'</dd></div>').join('')+'</dl>')+
   sec('Time to resolution','<p>'+val(o.ttr||(o.next?o.next:o.fixed))+'</p>')+sec('Root cause','<p>'+val(o.root)+'</p>')+
   (!o.ref&&o.next?sec('What happened next','<p>'+esc(o.next)+'</p>'):'')+
  '</details>'+
  sec('Sources ('+src.length+')',src.length?'<ol class="wg-srcs">'+src.map(([n,u])=>'<li><a class="link" href="'+esc(u)+'" target="_blank" rel="noopener noreferrer">'+esc(n)+' ↗</a></li>').join('')+'</ol>':'<p class="ns">No link</p>')+
  (o.attention?'<p class="meta">'+esc(o.ref?o.attention:'Attention: '+o.attention)+'</p>':'')+
  '<div class="crisis-secondary">'+(o.open?'<button class="link" data-open="'+esc(o.open)+'">Open report →</button>':o.arch!==undefined?'<button class="link" data-wg-arch="'+esc(o.arch)+'">Open record →</button>':'')+'<button class="ws-btn" data-wg2-case="'+esc(o.key)+'">Exercise brief</button></div></article>';
};
function wg2BriefText(o,w){const sub=w[0]==='fin'?'':wg2Sub(o,w[0]);
 return ['WARGAME BRIEF · '+w[1]+(sub?' › '+sub:''),'','Based on: '+o.title+(o.date?' ('+o.date+')':'')+(o.src?' · '+o.src:''),'Who was impacted: '+(o.who||''),'What happened: '+String(o.exec||o.what||'').slice(0,700),
  'Impact: '+[o.biz,o.cust,o.finImpact||o.impact,o.reg].filter(Boolean).join(' · ').slice(0,600),'Time to resolution: '+(o.ttr||o.fixed||'not stated'),'Root cause: '+(o.root||'not stated'),'',
  'Scenario for us: the same thing happens to Santander, or to a critical provider or market we share.','','Injects:',...w[4].map(x=>'- '+x),'','Key questions:',...w[5].map(x=>'- '+x),'','Who plays: '+w[6].join(', ')].join('\n');}
document.addEventListener('click',e=>{const t=e.target.closest('[data-wg-sub],[data-wg2-brief],[data-wg2-case]');if(!t)return;e.preventDefault();e.stopPropagation();
 if(t.hasAttribute('data-wg-sub')){wgSubSel[wgView.topic]=t.dataset.wgSub;wgView.lines=12;render();return;}
 const w=WG2N().find(x=>x[0]===wgView.topic)||WG2[0],all=wgIncidents();
 let o=t.dataset.wg2Case?all.find(x=>x.key===t.dataset.wg2Case):null;
 if(!o){const sub=wgSubSel[w[0]]||'';o=wg2Of(w[0],all).filter(x=>!sub||wg2Sub(x,w[0])===sub).sort((a,b)=>String(b.date).localeCompare(String(a.date)))[0];}if(!o)return;
 const text=wg2BriefText(o,w);dialog._wg=text;
 show(esc('Wargame: '+w[1]),'<div class="wg-brief"><p class="meta">Based on: '+esc(o.title)+(o.date?' · '+esc(o.date):'')+'</p><p>'+esc(String(o.exec||o.what||'').slice(0,700))+'</p><p><b>Scenario for us:</b> the same thing happens to Santander, or to a critical provider or market we share.</p><h3>Injects</h3><ol>'+w[4].map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol><h3>Key questions</h3><ul>'+w[5].map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul><h3>Who plays</h3><p>'+esc(w[6].join(' · '))+'</p><div class="toolbar"><button class="action" data-wg-copy>Copy brief</button></div></div>');},true);

/* Executive tone (10 Dec 2026): topic summaries inform senior management; they give the pattern and the facts, not instructions. */
const WG2_TAKE={
 cyber:'Attacks on banks increasingly come through suppliers and stolen credentials rather than direct break-ins; the costliest cases combine data theft, extortion and a service shutdown.',
 ops:'Most large outages here start with a change at a provider (a software update, a configuration change or a network command) and hit many firms at once; recovery time is driven by repairing affected systems, not by the fix itself.',
 phys:'Physical events disrupt banks mainly through power, telecoms and staff access rather than direct damage; grid failures can now black out whole countries within seconds, as in Iberia in April 2025.',
 fraud:'Losses concentrate in authorised-payment fraud, increasingly using deepfake voice and video, and in control failures that draw regulatory fines.',
 liq:'Modern deposit runs are measured in hours: SVB customers withdrew US$42bn in one day, and Credit Suisse lost CHF 110.5bn of client assets in a quarter. Social media and mobile banking compress the time available to respond.',
 res:'Outcomes depend on whether a buyer or a resolution tool is ready over a weekend: SVB UK, Credit Suisse and First Republic were transferred within days with deposits intact, while Lehman entered bankruptcy without a buyer.',
 geo:'Political events reach banks mainly through market repricing (spreads, currencies) and sanctions; trade measures hit credit exposures in specific sectors rather than banks directly.',
 fin:'Events ranked by stated financial loss, across all topics.'};
wgTopicSummary=function(w,rows){
 const money=rows.map(o=>[moneyOf(o.finImpact||o.impact,o.title,o.what),o]).filter(x=>x[0]);
 const big=money.sort((a,b)=>wgAmt(b[0])-wgAmt(a[0])).slice(0,3).map(([m,o])=>m+' ('+wgClip(String(o.ref?o.title.split(':')[0]:(o.who||o.title)).split(/[,(·;]/)[0].trim(),40)+')');
 const yrs=rows.map(o=>+String(o.date||'').slice(0,4)).filter(Boolean),refs=rows.filter(o=>o.ref).length,latest=rows[0];
 const span=yrs.length?(Math.min(...yrs)===Math.max(...yrs)?' in '+Math.max(...yrs):' from '+Math.min(...yrs)+' to '+Math.max(...yrs)):'';
 return (WG2_TAKE[w[0]]?WG2_TAKE[w[0]]+' ':'')+rows.length+' events'+span+(refs?' ('+refs+' reference cases researched in depth)':'')+'. '+
  (big.length?'Largest stated losses: '+big.join(', ')+'. ':'')+(latest?'Most recent: '+wgClip(latest.title,120)+' ('+wg2Date(latest)+').':'');};

/* ===== Crisis Management carve-out: its own Front Page, with Crisis items only (10 Dec 2026).
   Same layout as the Risk Monitor Front Page: next crisis checkpoint, the edition headline and leads, then crisis dates
   coming up and a tile for each Crisis Management view. ===== */
if(RM_SCOPE==='crisis'){
 const homeFull=home;
 home=function(){
  const h=homeFull(),cut=h.indexOf('<section class="section"><div class="sectionhead"><h2>Coming up');
  const top=cut>0?h.slice(0,cut):h;
  const disp=new Map((typeof RM_BOOK!=='undefined'&&RM_BOOK?rmRecords(RM_BOOK,'Events'):[]).map(r=>[String(r['Event ID']),r['Display Title']]));
  const today=crisisEdition.date,day=864e5;
  const ev=crisisEdition.events.filter(e=>e.recordStatus!=='retired'&&/^\d{4}-\d{2}-\d{2}$/.test(e.date||'')&&e.date>=today).sort((a,b)=>a.date.localeCompare(b.date)).slice(0,4);
  const coming='<section class="section"><div class="sectionhead"><h2>Coming up</h2><span class="meta">Crisis checkpoints</span></div><div class="grid dates">'+
   (ev.length?ev.map((e,i)=>{const d=Math.round((Date.parse(e.date)-Date.parse(today))/day),kind=String(e.text||'').split(' · ')[0];
    return '<a class="tile'+(i===0?' mint':'')+'" href="#crisis/calendar" data-open="'+esc(e.id)+'"><div class="num">'+(d===0?'Today':d+' <small>days</small>')+'</div><span class="meta">'+esc(displayDate(e.date))+(kind?' · '+esc(kind):'')+'</span><h3>'+esc(disp.get(String(e.id))||e.title)+'</h3></a>';}).join(''):'<p>No dated crisis checkpoint ahead in this edition.</p>')+'</div></section>';
  const high=signals.filter(x=>/High|Critical/.test(x.level)).length,direct=signals.filter(x=>x.direct===true||x.direct==='TRUE'||x.relevance==='direct').length;
  const counts=executiveRiskTypes.map(t=>[t,signals.filter(x=>(x.areas||[]).includes(t)||x.type===t).length]).sort((a,b)=>b[1]-a[1]);
  const peerInc=signals.filter(x=>(x.peers||[]).length&&/Cyber|Operational|Third/.test([x.type,...(x.areas||[])].join(' '))).sort((a,b)=>String(b.published||b.date).localeCompare(String(a.published||a.date)))[0];
  const wg=(typeof wgIncidents==='function'?wgIncidents():[]),wgRef=wg.filter(o=>o.ref).length;
  const tiles=[
   ['#crisis','Executive view','Threat level '+crisisThreat,signals.length+' signals · '+high+' High or Critical'+(direct?' · '+direct+' Santander-specific':'')],
   [ktHref(),'Key topics',counts[0]?counts[0][0]+' leads':'Key topics',counts.slice(0,3).filter(c=>c[1]).map(c=>c[0]+' '+c[1]).join(' · ')],
   ['#crisis/incidents','Incidents',peerInc?(peerInc.shortTitle||peerInc.title):'No new peer incident',peerInc?'Latest peer cyber or operational incident':''],
   ['#crisis/wargames','Wargames',wg.length+' real incidents to rehearse',wgRef+' reference cases researched in depth, across 7 topics']];
  const across='<section class="section"><div class="sectionhead"><h2>Across Crisis Management</h2></div><div class="grid">'+tiles.map(([href,tag,title,sub])=>
   '<a class="tile" href="'+esc(href)+'"><div class="meta">'+esc(tag)+'</div><h3>'+esc(title)+'</h3>'+(sub?'<p class="meta">'+esc(sub)+'</p>':'')+'<span class="link">Open '+esc(tag)+' →</span></a>').join('')+'</div></section>';
  return top+coming+across;};
}

/* ===== Regulatory Radar calendar on the same component as the Crisis and S&R News calendars (10 Dec 2026):
   Month · Week · Day · Schedule, dated as of the current edition. It shows the Radar items in the current Geography /
   Topic / Institution view (consultation closes, application dates, planned consultations) plus Radar events.
   The same date and subject is shown once (e.g. "Draft RTS…" and "EBA consultation… closes" on the same day). ===== */
radarCalendar=function(items){
 const stem=t=>new Set(String(t||'').toLowerCase().replace(/[^a-z0-9 ]+/g,' ').split(/\s+/).filter(w=>w.length>=5&&!/^(consultation|closes|deadline|applies|application|paper|draft|final|planned)$/.test(w)).map(w=>w.slice(0,6)));
 const raw=[];
 const add=o=>raw.push(o);
 const ev=(radarEvents||[]).filter(e=>state.radar.institution!=='small'&&(state.radar.topic==='all'||state.radar.topic===e.topic));
 items.forEach(x=>{
  [['close','Consultation closes'],['apply','Applies']].forEach(([f,k])=>{if(/^\d{4}-\d{2}-\d{2}$/.test(x[f]||''))add({title:k+': '+x.title,text:x.text||'',date:x[f],dateLabel:displayDate(x[f]),place:[x.authority,k].filter(Boolean).join(' · '),source:x.authority,sources:x.documents||[]});});
  if(x.planned)add({title:'Planned consultation: '+x.title,text:x.text||'',date:'',dateLabel:x.planned,place:[x.authority,'Planned consultation'].filter(Boolean).join(' · '),source:x.authority,sources:x.documents||[]});});
 ev.forEach(e=>add({title:e.title,text:e.detail||e.kind||'',date:/^\d{4}-\d{2}-\d{2}$/.test(e.order)?e.order:'',dateLabel:e.when,place:e.kind||'',source:e.document?e.document[0]:'',sources:e.document?[e.document]:[]}));
 // one entry per date and subject: same date and two shared distinctive words → keep the fuller one
 const out=[];
 raw.forEach(o=>{const s=stem(o.title.replace(/^[^:]+:\s*/,''));const dup=out.find(p=>p.date&&p.date===o.date&&[...stem(p.title.replace(/^[^:]+:\s*/,''))].filter(w=>s.has(w)).length>=2);
  if(!dup)out.push(o);else if(String(o.text).length>String(dup.text).length){dup.text=o.text;dup.sources=[...(dup.sources||[]),...(o.sources||[])].filter((d,i,a)=>a.findIndex(z=>(z||[])[1]===(d||[])[1])===i);}});
 let n=0;const list=out.map(o=>{const id='rcal-'+(++n);SR_CAL.set(id,o);return {id,recordKind:'event',recordStatus:'active',...o};}).sort((a,b)=>(a.date||'9999').localeCompare(b.date||'9999'));
 const keep=crisisScheduleEvents;crisisScheduleEvents=()=>list;
 try{return crisisCalendar().replace(/<button class="calendar-ics"[\s\S]*?<\/button>/,'').replace(/<h2>[^<]*calendar<\/h2>/,'<h2>Regulatory calendar</h2>');}finally{crisisScheduleEvents=keep;}
};

/* Front Page "Across the desk": the Regulatory Radar tile shows the next consultation close on or after today's edition,
   not a fixed past date. */
if(RM_SCOPE!=='crisis'){
 const homeDesk=home;
 home=function(){const h=homeDesk(),today=crisisEdition.date;
  const nx=(DB.radar||[]).filter(x=>/^\d{4}-\d{2}-\d{2}$/.test(x.close||'')&&x.close>=today).sort((a,b)=>a.close.localeCompare(b.close))[0];
  return nx?h.replace('25 Nov · Investment firm reclassification',esc(displayDate(nx.close)+' · '+(nx.short||nx.title))):h;};
}

/* Key topics briefs: the disclosure reads "View more / View less" (it also reveals the remaining key figures and the full text) */
{const inlineIntelBase=inlineIntelligence;inlineIntelligence=function(){return String(inlineIntelBase.apply(this,arguments)).replace('>Read more</span>','>View more</span>').replace('>Read less</span>','>View less</span>');};}

/* ===================== S&R News → Capital (top-level, after Resolution): Prudential requirements · MREL =====================
   Prudential requirements = SREP 2026 outcomes (visual), Pillar 2 view by bank, peer CET1 stacks (elements can be isolated).
   MREL = the MREL and TLAC page, moved out of Supervision → SSM. #news/ssm/mrel still opens it. */
for(const h of ['#news/capital','#news/ssm/mrel']){const i=SR_SSM.findIndex(([x])=>x===h);if(i>=0)SR_SSM.splice(i,1);}
const SR_CAP=[['#news/capital','Prudential requirements'],['#news/capital/news','Capital News'],['#news/mrel','MREL and TLAC']];
const srWhereCap=srWhere;
srWhere=function(){const r=activeRoute.split('?')[0];if(r==='#news/capital')return ['cap','pru'];if(r==='#news/capital/news')return ['cap','news'];if(r==='#news/mrel'||r==='#news/ssm/mrel')return ['cap','mrel'];return srWhereCap();};
supervisoryReferenceNav=function(){
 const [g,sub]=srWhere();
 let html=srNav([['#news','Executive View',g==='exec'],['#news/ssm','Supervision',g==='sup'],['#news/recovery','Recovery',g==='rec'],['#news/resolution','Resolution',g==='res'],['#news/capital','Capital',g==='cap'],['#news/calendar','Calendar',g==='cal'],['#news/signals','All Signals',g==='all']],'S&amp;R News');
 if(g==='sup')html+=srNav([['#news/ssm','SSM',sub==='ssm'],['#news/jurisdictions','Other jurisdictions',sub==='oj']],'Supervision','sr-l2')+(sub==='ssm'?srNav(SR_SSM.map(([h,l])=>[h,l,h==='#news/ssm/exercises'?SSM_EXERCISES.some(([x])=>x===capRoute()):undefined]),'SSM','sr-l3')+(SSM_EXERCISES.some(([h])=>h===capRoute())?srNav(SSM_EXERCISES,'Exercises','sr-l2'):''):'');
 if(g==='res')html+=srNav([['#news/resolution','SRB',sub==='srm'],['#news/bde','Banco de España',sub==='bde'],['#news/frob','FROB',sub==='frob'],['#news/edis','EDIS',sub==='edis']],'Resolution','sr-l2')+(sub==='srm'?srNav(SR_SRB,'SRB','sr-l3'):sub==='edis'?srNav(SR_EDIS,'EDIS','sr-l3'):'');
 if(g==='cap')html+=srNav(SR_CAP.map(([h,l])=>[h,l,h===({'pru':'#news/capital','news':'#news/capital/news','mrel':'#news/mrel'}[sub])]),'Capital','sr-l2');
 return '<div class="sr-nav">'+html+'</div>';
};

/* Isolatable stacks: any container .lib-isoable with segments [data-part] and chips [data-iso] */
const ISO_KEYS=['p1','p2r','ccb','sys','ccyb','oth','buf','p2g'];
const isoChip=(k,label,col,val)=>'<button type="button" class="lib-iso-chip" data-iso="'+k+'"><i style="background:'+col+'"></i>'+esc(label)+(val!=null?' <b>'+esc(val)+'</b>':'')+'</button>';
document.addEventListener('click',e=>{const c=e.target.closest&&e.target.closest('[data-iso]');if(!c)return;const box=c.closest('.lib-isoable');if(!box)return;
 const k=c.dataset.iso,on=box.dataset.iso!==k;if(on)box.dataset.iso=k;else delete box.dataset.iso;
 box.querySelectorAll('[data-iso]').forEach(b=>b.classList.toggle('on',on&&b.dataset.iso===k));
 box.querySelectorAll('.lib-stack-row').forEach(row=>{const v=row.querySelector('.lib-iso-v');if(!v)return;const seg=on&&row.querySelector('[data-part="'+k+'"]');v.textContent=on?(seg?seg.dataset.v:'not disclosed'):'';});});

/* Peer chart: segments tagged by element, legend becomes chips that isolate one element (it moves to the left edge, others fade) */
const libCapitalPanelIso=libCapitalPanel;
libCapitalPanel=function(only){
 let h=libCapitalPanelIso(only);if(!h)return h;
 for(const [k,label,col] of LIB_PARTS){
  h=h.split('background:'+col+'" title="'+label+' ').join('background:'+col+'" data-part="'+k+'" data-v="'+label+' ').replace(new RegExp('data-v="'+label.replace(/[.*+?^${}()|[\]\\\/]/g,'\\$&')+' ([^"]*)"','g'),'data-v="$1" title="'+label+' $1"');
  h=h.replace('<span><i style="background:'+col+'"></i>'+esc(label)+'</span>',isoChip(k,label,col));
 }
 h=h.replace('<section class="panel lib-capital">','<section class="panel lib-capital lib-isoable">')
  .replace(/(<div class="lib-stack-row[^"]*"><div><strong>[^<]*<\/strong><div class="meta">[^<]*<\/div>)<\/div>/g,'$1<span class="lib-iso-v"></span></div>')
  .replace('<div class="lib-legend">','<p class="meta lib-iso-hint">Each element of the stack can be isolated from the legend; the selected element moves to the left edge for a like-for-like comparison.</p><div class="lib-legend">');
 return h;
};

/* SREP 2026 outcomes: average requirement stack, scores, supervisory measures, and P2R by bank against the SSM average */
function srepOutcomes(){
 const rows=libRows('srep'),m=k=>{const r=rows.find(x=>x.key===k||x.Key===k);return r?libNum(r.value):null;};
 const tiles=rows.filter(r=>/^SREP/.test(r.section));if(!tiles.length)return '';
 const by=t=>{const r=tiles.find(x=>new RegExp(t,'i').test(x.metric));return r?{v:libNum(r.value),p:libNum(r.prev)}:{v:null,p:null};};
 const ocr=by('^Overall CET1'),p2r=by('^P2R in CET1'),p2g=by('^Pillar 2 guidance'),tot=by('^Overall capital'),score=by('SREP score'),same=by('unchanged score'),qm=by('qualitative'),lr=by('P2R for leverage'),lg=by('P2G for leverage'),ict=by('ICT'),nb=by('Banks scored'),nd=by('Decisions issued');
 const p1=4.5,buf=ocr.v!=null&&p2r.v!=null&&p2g.v!=null?Math.round((ocr.v-p1-p2r.v-p2g.v)*10)/10:null;
 const parts=[['p1','Pillar 1 CET1',p1,'#1f3a5f'],['p2r','P2R in CET1',p2r.v,'#C8102E'],['buf','Combined buffers (derived)',buf,'#8b8378'],['p2g','Pillar 2 guidance',p2g.v,'#3d7f8a']].filter(x=>x[2]!=null);
 const scale=parts.reduce((a,x)=>a+x[2],0)||16,w=v=>(v/scale*100).toFixed(2)+'%';
 const chg=(o,unit)=>o.p==null?'':'<small class="'+(o.v>o.p?'lib-up':o.v<o.p?'lib-down':'')+'">'+(o.v===o.p?'unchanged':(o.v>o.p?'▲ ':'▼ ')+Math.abs(Math.round((o.v-o.p)*10)/10)+unit)+' vs '+o.p+unit+' in SREP 2025</small>';
 const san=libCapital().find(b=>b.me),sanBuf=san?Math.round(['ccb','sys','ccyb','oth'].reduce((a,k)=>a+(san[k]||0),0)*100)/100:null;
 const sanRow=()=>!san||san.req27==null?'':'<div class="lib-stack-row me"><div><strong>'+esc(san.name)+'</strong><div class="meta">2027 requirement, '+esc(/wire/i.test(san.conf||'')?'wire reports':'bank disclosure')+'</div><span class="lib-iso-v"></span></div><div class="lib-stack-bar">'+
  [['p1','Pillar 1 CET1',san.p1,'#1f3a5f'],['p2r','P2R in CET1',san.p2r,'#C8102E'],['buf','Combined buffers',sanBuf,'#8b8378']].filter(x=>x[2]!=null).map(([k,l,v,c])=>'<i style="width:'+w(v)+';background:'+c+'" data-part="'+k+'" data-v="'+esc(l)+' '+libPct(v)+'" title="'+esc(l)+' '+libPct(v)+'"><em>'+libPct(v).replace('%','')+'</em></i>').join('')+
  '<i class="srep-nd" style="width:'+w(p2g.v||1)+'" data-part="p2g" data-v="P2G not disclosed" title="Pillar 2 guidance not disclosed"><em>P2G n/d</em></i></div><div class="lib-head"><strong>'+libPct(san.req27)+'</strong><small>+ P2G</small></div></div>';
 const stack='<div class="srep-avg lib-isoable"><div class="srep-avg-head"><span class="eyebrow">Average CET1 requirement and guidance</span><strong>'+ocr.v+'%</strong>'+chg(ocr,'%')+'</div>'+
  '<div class="lib-stack"><div class="lib-stack-row"><div><strong>SSM average</strong><div class="meta">'+(nd.v||'')+' SREP decisions</div><span class="lib-iso-v"></span></div><div class="lib-stack-bar">'+parts.map(([k,l,v,c])=>'<i style="width:'+w(v)+';background:'+c+'" data-part="'+k+'" data-v="'+esc(l)+' '+v+'%" title="'+esc(l)+' '+v+'%"><em>'+v+'</em></i>').join('')+'</div><div class="lib-head"><strong>'+ocr.v+'%</strong><small>CET1</small></div></div>'+
  sanRow()+'</div><div class="lib-legend">'+parts.map(([k,l,v,c])=>isoChip(k,l,c,v+'%')).join('')+'</div>'+
  '<p class="meta">Total capital (all tiers) requirement and guidance averages <b>'+tot.v+'%</b>'+(tot.p!=null?' ('+tot.p+'% in SREP 2025)':'')+'. Pillar 1 is the fixed 4.5% CET1 minimum; combined buffers are the residual of the ECB averages and vary by bank.'+(san&&san.req27!=null?' <b>Santander</b>: CET1 requirement '+libPct(san.req27)+' from 1 January 2027 (P2R '+libPct(san.p2r)+', buffers '+libPct(sanBuf)+': conservation 2.5%, G-SIB '+libPct(san.sys)+', countercyclical '+libPct(san.ccyb)+', systemic risk '+libPct(san.oth)+'), against an SSM average of '+(Math.round((ocr.v-p2g.v)*10)/10)+'% on the same basis, excluding P2G. Santander\'s P2G is not public, so the P2G slot is shown hatched. Total capital requirement '+libPct(san.tcr27)+' against an SSM average of '+(Math.round((tot.v-p2g.v)*10)/10)+'% excluding P2G.':'')+'</p></div>';
 const bar=(label,v,of,txt,col)=>'<div class="srep-bar"><div><span>'+esc(label)+'</span><b>'+esc(txt)+'</b></div><i><s style="width:'+Math.min(100,v/of*100).toFixed(1)+'%;background:'+(col||'#1f3a5f')+'"></s></i></div>';
 const gauge=score.v==null?'':'<div class="srep-gauge"><div><span>Average SREP score</span><b>'+score.v+'</b>'+chg(score,'')+'</div><i>'+[1,2,3,4].map(n=>'<u>'+n+'</u>').join('')+'<s style="left:'+((score.v-1)/3*100).toFixed(1)+'%"></s></i><small class="meta">1 best · 4 worst</small></div>';
 const measures='<div class="srep-col"><h3>Scores</h3>'+gauge+(same.v!=null?bar('Banks with an unchanged score',same.v,100,same.v+'%','#3d7f8a'):'')+
  '<h3>Supervisory measures</h3>'+(qm.v!=null?bar('Qualitative measures',qm.v,nd.v||nb.v||100,qm.v+' of '+(nd.v||nb.v)+' banks'):'')+(lr.v!=null?bar('P2R for leverage',lr.v,nd.v||100,lr.v+' banks'):'')+(lg.v!=null?bar('P2G for leverage',lg.v,nd.v||100,lg.v+' banks'):'')+
  (ict.v!=null?bar('ICT / cyber deficiencies found',ict.v,100,ict.v+'% of banks','#C8102E'):'')+'</div>';
 const peers=libCapital().filter(b=>b.p2r!=null).sort((a,b)=>b.p2r-a.p2r),pmax=Math.max(p2r.v||0,...peers.map(b=>b.p2r))*1.15;
 const p2rView=peers.length?'<div class="srep-p2r"><h3>P2R in CET1 by bank, SREP 2026 <span class="meta">· SSM average '+p2r.v+'%</span></h3><div class="srep-p2r-rows">'+peers.map(b=>'<div class="srep-p2r-row'+(b.me?' me':'')+'"><span>'+esc(b.name)+'</span><i><s style="width:'+(b.p2r/pmax*100).toFixed(1)+'%"></s><u style="left:'+(p2r.v/pmax*100).toFixed(1)+'%"></u></i><b>'+libPct(b.p2r)+'</b><small class="'+(b.p2r>p2r.v?'lib-up':'lib-down')+'">'+(b.p2r===p2r.v?'at average':(b.p2r>p2r.v?'+':'−')+Math.abs(Math.round((b.p2r-p2r.v)*100))+' bp vs average')+'</small></div>').join('')+'</div>'+
  '<p class="meta">P2R is shown in its CET1 part (at least 56.25% of total P2R). Bank figures from bank disclosures and wire reports (see Sources); the SSM average from the ECB.</p></div>':'';
 const src=rows.filter(r=>r.section==='Sources'&&/SREP 2026|Annual Report on supervisory|Pillar 2 requirement table/i.test(r.value)).map(r=>libLink(r.value,r.note)).join(' · ');
 return '<section class="panel section srep-out"><div class="sectionhead"><div><h2>SREP 2026 outcomes</h2><p class="meta">ECB, 19 Nov 2026 · '+(nb.v||'')+' banks scored · '+(nd.v||'')+' decisions · applies from 1 January 2027</p></div></div>'+
  '<div class="srep-grid">'+stack+measures+'</div>'+p2rView+(src?'<p class="meta srep-src">Sources: '+src+'</p>':'')+'</section>';
}
libCapitalPage=function(){
 return srepOutcomes()+libCapitalPanel()+(()=>{const srcs=libRows('srep').filter(r=>r.section==='Sources');return srcs.length?'<details class="panel section"><summary><strong>Sources ('+srcs.length+')</strong></summary><ol class="lib-sources">'+srcs.map(r=>'<li>'+libLink(r.value,r.note)+'</li>').join('')+'</ol></details>':'';})();
};
const workspaceCap=workspace;
workspace=function(key){const r=activeRoute.split('?')[0];
 if(key==='news'&&r==='#news/capital')return srFrame('Capital · Prudential requirements: SREP 2026 outcomes, Pillar 2 by bank and the peer CET1 stack.',libCapitalPage());
 if(key==='news'&&(r==='#news/mrel'||r==='#news/ssm/mrel'))return srFrame('Capital · MREL and TLAC.',srMrel());
 return workspaceCap(key);};

/* ===== SREP 2026 outcomes, full layout: requirement stack (SSM average and Santander), scores, supervisory measures,
   P2R 2027 by bank as columns against the ECB distribution, and sector resilience. All figures from the "SREP 2026" and
   "P2R history" sheets; aggregated results from the ECB (19 Nov 2026). ===== */
srepOutcomes=function(){
 const rows=libRows('srep'),tiles=rows.filter(r=>/^SREP/.test(r.section));if(!tiles.length)return '';
 const K=k=>{const r=rows.find(x=>x.key===k);return r?{v:libNum(r.value),raw:r.value,p:libNum(r.prev),note:r.note||''}:{v:null,p:null,raw:'',note:''};};
 const by=t=>{const r=tiles.find(x=>new RegExp(t,'i').test(x.metric));return r?{v:libNum(r.value),p:libNum(r.prev)}:{v:null,p:null};};
 const ocr=by('^Overall CET1'),p2r=by('^P2R in CET1'),p2g=by('^Pillar 2 guidance'),tot=by('^Overall capital'),score=by('SREP score'),same=by('unchanged score'),qm=by('qualitative'),lr=by('P2R for leverage'),lg=by('P2G for leverage'),ict=by('ICT'),nb=by('Banks scored'),nd=by('Decisions issued');
 const p1=4.5,buf=Math.round((ocr.v-p1-p2r.v-p2g.v)*10)/10;
 const parts=[['p1','Pillar 1 CET1',p1,'#1f3a5f'],['p2r','P2R in CET1',p2r.v,'#C8102E'],['buf','Combined buffers (derived)',buf,'#8b8378'],['p2g','Pillar 2 guidance',p2g.v,'#3d7f8a']];
 const scale=ocr.v,w=v=>(v/scale*100).toFixed(2)+'%';
 const chg=(o,unit,yr)=>o.p==null?'':'<small class="'+(o.v>o.p?'lib-up':o.v<o.p?'lib-down':'')+'">'+(o.v===o.p?'unchanged':(o.v>o.p?'▲ ':'▼ ')+Math.abs(Math.round((o.v-o.p)*100)/100)+unit)+' vs '+o.p+unit+' '+(yr||'in SREP 2025')+'</small>';
 const san=libCapital().find(b=>b.me),sanBuf=san?Math.round(['ccb','sys','ccyb','oth'].reduce((a,k)=>a+(san[k]||0),0)*100)/100:null;
 const seg=(k,l,v,c,txt)=>'<i style="width:'+w(v)+';background:'+c+'" data-part="'+k+'" data-v="'+esc(l)+' '+txt+'" title="'+esc(l)+' '+txt+'"><em>'+txt.replace('%','')+'</em></i>';
 const rowAvg='<div class="lib-stack-row"><div><strong>SSM average</strong><div class="meta">'+(nd.v||'')+' SREP decisions</div><span class="lib-iso-v"></span></div><div class="lib-stack-bar">'+parts.map(([k,l,v,c])=>seg(k,l,v,c,v+'%')).join('')+'</div><div class="lib-head"><strong>'+ocr.v+'%</strong><small>CET1 incl. P2G</small></div></div>';
 const rowSan=!san||san.req27==null?'':'<div class="lib-stack-row me"><div><strong>'+esc(san.name)+'</strong><div class="meta">2027, '+esc(/wire/i.test(san.conf||'')?'wire reports':'bank disclosure')+'</div><span class="lib-iso-v"></span></div><div class="lib-stack-bar">'+
  [['p1','Pillar 1 CET1',san.p1,'#1f3a5f'],['p2r','P2R in CET1',san.p2r,'#C8102E'],['buf','Combined buffers',sanBuf,'#8b8378']].map(([k,l,v,c])=>seg(k,l,v,c,libPct(v))).join('')+
  '<i class="srep-nd" style="width:'+w(p2g.v)+'" data-part="p2g" data-v="P2G not public" title="Pillar 2 guidance not public"><em>P2G n/p</em></i></div><div class="lib-head"><strong>'+libPct(san.req27)+'</strong><small>CET1 + P2G</small></div></div>';
 const stack='<div class="srep-block srep-avg lib-isoable"><div class="srep-top"><div><span class="eyebrow">Average CET1 requirement and guidance, 2027</span><div class="srep-big">'+ocr.v+'%'+chg(ocr,'%')+'</div></div>'+
  '<dl class="srep-mini"><div><dt>Total capital requirement and guidance</dt><dd>'+tot.v+'%</dd></div><div><dt>P2R, total capital</dt><dd>~'+K('agg.p2rTotal').raw+'%</dd></div><div><dt>P2R in CET1</dt><dd>'+p2r.v+'%</dd></div><div><dt>Pillar 2 guidance</dt><dd>'+p2g.v+'%</dd></div></dl></div>'+
  '<div class="lib-stack">'+rowAvg+rowSan+'</div><div class="lib-legend">'+parts.map(([k,l,v,c])=>isoChip(k,l,c,v+'%')).join('')+'</div>'+
  (san&&san.req27!=null?'<p class="srep-read"><b>Santander</b> must hold '+libPct(san.req27)+' CET1 from 1 January 2027, plus a P2G that is not public. On the same basis (excluding P2G) the SSM average is '+(Math.round((ocr.v-p2g.v)*10)/10)+'%: Santander sits '+Math.abs(Math.round((san.req27-(ocr.v-p2g.v))*100))+' bp '+(san.req27<(ocr.v-p2g.v)?'below':'above')+' it, with a lower P2R ('+libPct(san.p2r)+' vs '+p2r.v+'%) and higher systemic buffers (G-SIB '+libPct(san.sys)+').</p>':'')+'</div>';
 // Scores
 const up=K('agg.scoreUp').v,down=K('agg.scoreDown').v,sm=same.v;
 const scale14=v=>((v-1)/3*100).toFixed(1)+'%';
 const el=[['Business model',K('agg.elBm')],['Internal governance',K('agg.elGov')],['Operational and ICT risk',K('agg.elOp')],['ICT risk component',K('agg.elIct')]].filter(x=>x[1].v!=null);
 const cardScore='<article class="srep-card"><h4>Overall SREP score</h4><div class="srep-kpi"><b>'+score.v+'</b><span>out of 4 · '+(score.p===score.v?'unchanged':'was '+score.p)+'</span></div>'+
  '<div class="srep-scale"><i><s style="left:'+scale14(score.v)+'"></s></i><span><u>1 low risk</u><u>2</u><u>3</u><u>4 high risk</u></span></div>'+
  (sm!=null&&up!=null?'<div class="srep-split"><i style="width:'+up+'%;background:#2f6b45" title="Improved '+up+'%"></i><i style="width:'+sm+'%;background:#c9c4bb" title="Unchanged '+sm+'%"></i><i style="width:'+down+'%;background:#C8102E" title="Worsened '+down+'%"></i></div><div class="srep-split-key"><span><i style="background:#2f6b45"></i>Improved '+up+'%</span><span><i style="background:#c9c4bb"></i>Unchanged '+sm+'%</span><span><i style="background:#C8102E"></i>Worsened '+down+'%</span></div>':'')+
  '<p class="meta">Downgrades came mainly from non-financial risks: governance, operational and ICT risk.</p></article>';
 const cardEl='<article class="srep-card"><h4>Risk element scores</h4><p class="meta">Average, 1 low risk to 4 high risk</p>'+el.map(([l,o])=>'<div class="srep-el"><span>'+esc(l)+'</span><i><s style="left:'+scale14(o.v)+'" class="'+(o.v>=2.9?'hot':'')+'"></s></i><b>'+o.v+'</b></div>').join('')+
  (K('agg.elCapSame').v!=null?'<p class="meta">Capital adequacy: '+K('agg.elCapSame').v+'% of banks kept their score.</p>':'')+'</article>';
 const cardIct='<article class="srep-card srep-alert"><h4>Operational and ICT risk</h4><div class="srep-kpi"><b>'+ict.v+'%</b><span>of significant institutions scored medium-high for operational and ICT risk</span></div>'+
  '<div class="srep-dots">'+Array.from({length:25},(_,i)=>'<i class="'+(i<Math.round(ict.v/4)?'on':'')+'"></i>').join('')+'</div>'+
  '<p class="meta">Among the worst-scored categories (average '+K('agg.elOp').raw+'; ICT component '+K('agg.elIct').raw+'). The ECB highlighted cybersecurity, basic cyber hygiene and third-party risk management as recurring weaknesses.</p></article>';
 // Measures
 const qc=K('agg.qmCredit').v,qg=K('agg.qmGov').v,qo=K('agg.qmOp').v,qr=qc!=null?100-qc-qg-qo:null;
 const cardQm='<article class="srep-card"><h4>Qualitative measures</h4><div class="srep-kpi"><b>'+qm.v+'</b><span>of '+(nd.v||107)+' banks received new measures</span></div><div class="srep-bar2"><s style="width:'+(qm.v/(nd.v||107)*100).toFixed(1)+'%"></s></div>'+
  '<p class="meta">About '+K('agg.qmFall').raw+'% fewer new measures than in 2025, after the SREP reform. G-SIBs received close to '+K('agg.qmGsib').raw+' measures each, the most of any business model.</p></article>';
 const cardArea=qc==null?'':'<article class="srep-card"><h4>Where the measures fall</h4><div class="srep-split tall">'+[['Credit risk',qc,'#1f3a5f'],['Internal governance',qg,'#3d7f8a'],['Operational risk',qo,'#C8102E'],['Other areas',qr,'#c9c4bb']].map(([l,v,c])=>'<i style="width:'+v+'%;background:'+c+'" title="'+l+' '+v+'%"><em>'+v+'%</em></i>').join('')+'</div>'+
  '<ul class="srep-list"><li><i style="background:#1f3a5f"></i><div><b>Credit risk '+qc+'%</b>'+esc(K('agg.qmCredit').note)+'; NPL strategies and credit monitoring</div></li><li><i style="background:#3d7f8a"></i><div><b>Governance '+qg+'%</b>'+esc(K('agg.qmGov').note)+'</div></li><li><i style="background:#C8102E"></i><div><b>Operational '+qo+'%</b>'+esc(K('agg.qmOp').note)+'</div></li></ul></article>';
 const addon=(n,l,sub)=>'<div class="srep-addon"><b>'+esc(String(n))+'</b><span>'+esc(l)+'<small>'+esc(sub)+'</small></span></div>';
 const cardAdd='<article class="srep-card"><h4>Capital add-ons</h4>'+addon(lr.v,'banks with a P2R for leverage',K('agg.lrAddon').raw+' bp each')+addon(lg.v,'banks with a P2G for leverage','non-binding')+addon(K('agg.npeBanks').v,'banks with an NPE add-on',K('agg.npeBanks').note)+addon(K('agg.p2rChanged').v+'%','of banks saw their P2R change','new methodology; about ±20 bp on average')+'</article>';
 // Sector resilience
 const res=[['Total capital ratio','agg.tcr','%',tot.v,'requirement and guidance'],['Leverage ratio','agg.lr','%',3.3,'requirement and guidance (approx.)'],['Liquidity coverage','agg.lcr','%',100,'minimum'],['Net stable funding','agg.nsfr','%',100,'minimum'],['Return on equity','agg.roe','%',null,''],['Cost-to-income','agg.ci','%',null,''],['NPL ratio','agg.npl','%',null,'']];
 const resTiles='<div class="srep-block"><div class="srep-sechead"><h3>Sector resilience, Q2 2026</h3><span class="meta">ECB-supervised banks, weighted</span></div><div class="srep-res">'+res.map(([l,k,u,ref,refl])=>{const o=K(k);if(o.v==null)return '';const mx=ref?Math.max(o.v,ref)*1.15:null;
  return '<div class="srep-res-t"><span>'+esc(l)+'</span><b>'+o.raw+u+'</b>'+(o.p!=null?'<small>'+o.p+u+' in 2025</small>':'')+(ref?'<i><s style="width:'+(o.v/mx*100).toFixed(1)+'%"></s><u style="left:'+(ref/mx*100).toFixed(1)+'%"></u></i><small class="meta">'+ref+u+' '+esc(refl)+'</small>':'')+'</div>';}).join('')+'</div></div>';
 const src=rows.filter(r=>r.section==='Sources'&&/SREP 2026|Aggregated results|Annual Report on supervisory|Pillar 2 requirement table/i.test(r.value)).map(r=>libLink(r.value,r.note)).join(' · ');
 return '<section class="panel section srep-out"><div class="sectionhead"><div><h2>SREP 2026 outcomes</h2><p class="meta">ECB, 19 Nov 2026 · '+(nb.v||'')+' banks scored · '+(nd.v||'')+' decisions · requirements apply from 1 January 2027</p></div></div>'+
  stack+'<div class="srep-sechead"><h3>Scores</h3></div><div class="srep-cards">'+cardScore+cardEl+cardIct+'</div>'+
  capP2ROverview(K)+'<div class="srep-sechead"><h3>Supervisory measures</h3></div><div class="srep-cards">'+cardQm+cardArea+cardAdd+'</div>'+resTiles+
  (src?'<p class="meta srep-src">Sources: '+src+'</p>':'')+'</section>';
};

/* ===== Capital › Prudential requirements in three tabs: SREP outcome · CET1 · P2R (10 Dec 2026)
   SREP outcome: requirement stack, scores, P2R by bank (latest), supervisory measures, sector resilience.
   CET1: peer CET1 requirement stacks, horizontal, with group filters and element isolation. Where a bank has not published
   its 2027 requirement, its latest published requirement is drawn hatched and tagged with its year.
   P2R: latest columns or 2024–2027 history lines, with group filters. ===== */
const CAP_TABS=[['#news/capital','SREP outcome'],['#news/capital/cet1','CET1'],['#news/capital/p2r','P2R']];
const capRoute=()=>activeRoute.split('?')[0];
const srWhereTabs=srWhere;
srWhere=function(){return CAP_TABS.some(([h])=>h===capRoute())?['cap','pru']:srWhereTabs();};
const srNavTabs=supervisoryReferenceNav;
supervisoryReferenceNav=function(){const h=srNavTabs(),r=capRoute();
 return CAP_TABS.some(([x])=>x===r)?h.replace(/<\/div>$/,srNav(CAP_TABS.map(([x,l])=>[x,l,x===r]),'Prudential requirements','sr-l3')+'</div>'):h;};
const capShort=n=>String(n).replace('Groupe ','').replace('Caixa Geral de Depósitos','CGD').replace('Société Générale','SocGen').replace('Banco Santander','Santander').replace('Deutsche Bank','Deutsche').replace('Crédit Agricole','Créd. Agricole').replace('Intesa Sanpaolo','Intesa').replace('Banco Sabadell','Sabadell').replace(' Groep','').replace(' Group','');

const CAP_YEARS=['2024','2025','2026','2027'];
function capP2RRows(){
 return libRows('p2rHist').map(r=>{const v=CAP_YEARS.map(y=>libNum(r['y'+y]));let li=-1;v.forEach((x,i)=>{if(x!=null)li=i;});
  return {name:r.name,group:r.group||'',v,last:li<0?null:v[li],lastYear:li<0?'':CAP_YEARS[li],prev:li>0?v[li-1]:null,me:r.group==='Santander'};}).filter(r=>r.last!=null);
}
const CAP_PEERS=[['domestic','Domestic peers'],['europe','European G-SIBs + BBVA'],['international','International peers']];
const CAP_EUROPE=/^(bbva|bnp paribas|societe generale|deutsche|ing|bpce|credit agricole)$/;
const CAP_SPAIN=/^(bbva|caixabank|(?:banco )?sabadell|kutxabank|ibercaja|unicaja(?: banco)?|bankinter|abanca)$/;
const capGrp=b=>b.me?'san':[
 CAP_SPAIN.test(libNorm(b.name))?'domestic':'',
 CAP_EUROPE.test(libNorm(b.name))?'europe':'',
].filter(Boolean).join(' ');
const capToolbar=()=>'<div class="cap-toolbar"><div><strong id="cap-cohort-label">Santander vs</strong><div class="cap-cohorts" role="group" aria-labelledby="cap-cohort-label">'+CAP_PEERS.map(([key,label],i)=>'<button type="button" data-capf="'+key+'" aria-pressed="'+(i===0)+'">'+label+'</button>').join('')+'</div></div><label>Display<select data-cap-display><option value="chart">Chart</option><option value="movement">Movement</option></select></label></div>'+
 '<p class="meta cap-europe-note" data-grp="europe">Coverage follows available ECB peer data. BBVA is included as a Spanish O-SII. <a href="https://www.fsb.org/uploads/P251126.pdf">FSB 2026 G-SIB list</a></p>';
const capUSSource='https://www.federalreserve.gov/supervisionreg/large-bank-capital-requirements.htm';
const capUS=[
 ['JPMorgan Chase',13.9,14.8,'https://www.jpmorganchase.com/content/dam/jpmc/jpmorgan-chase-and-co/investor-relations/documents/quarterly-earnings/2026/3rd-quarter/6c1f8114-1be4-4174-8292-f75bbb59bc21.pdf'],
 ['Citigroup',12.8,13.3,'https://www.citigroup.com/rcs/citigpa/storage/public/Earnings/Q32026/2026psqtr3rslt.pdf'],
];
function capInternationalCet1(san){
 const rows=[[san.name,san.cet1,13.1,'https://www.santander.com/content/dam/santander-com/en/documentos/resultados-trimestrales/2025/q3/rt-3q-2025-banco-santander-financial-report-en.pdf'],...capUS];
 return '<div class="cap-intl" data-grp="international"><p class="meta">Selected US peers · Reported group CET1 under local rules. Headroom depends on each jurisdiction’s capital framework.</p><div data-cet1-panel="chart"><h3>Reported CET1 · Q3 2026</h3>'+
 rows.map(([name,value,,source],i)=>'<div class="cap-intl-row'+(i?'':' me')+'"><a href="'+source+'">'+esc(name)+'</a><span class="cap-intl-track"><i style="width:'+value/16*100+'%"></i></span><strong>'+libPct(value)+'</strong></div>').join('')+
 '</div><div data-cet1-panel="movement" hidden><h3>Reported CET1 movement · Q3 2025 to Q3 2026</h3>'+capMovement(rows.map(([name,current,prior,source],i)=>({name,me:!i,current,prior,source})),'Q3 2025','Q3 2026')+'</div></div>';
}
function capMovement(rows,from,to){
 return '<div class="tablebox cap-movement"><table><thead><tr><th scope="col">Bank</th><th scope="col">'+from+'</th><th scope="col">'+to+'</th><th scope="col">Change</th></tr></thead><tbody>'+
 rows.map(({name,me,prior,current,source,...bank})=>{
 const d=current!=null&&prior!=null?Math.round((current-prior)*100):null;
 const [label,url]=source?['',source]:(libLines(bank.sources)[0]||[]);
 return '<tr data-grp="'+(source?'international':capGrp({name,me,...bank}))+'"'+(me?' class="me"':'')+'><th scope="row">'+(url?'<a href="'+esc(url)+'"'+(label?' title="'+esc(label)+'"':'')+'>'+esc(name)+'</a>':esc(name))+'</th><td>'+libPct(prior)+'</td><td>'+libPct(current)+'</td><td><strong>'+(d==null?'—':d===0?'0 bp':libBp(d))+'</strong></td></tr>';}).join('')+'</tbody></table></div>';
}
function capP2RLatest(rows,K){
 rows=[...rows].sort((a,b)=>a.last-b.last);
 const med=K('agg.p2rTabMedian').v,q1=K('agg.p2rTabQ1').v,q3=K('agg.p2rTabQ3').v,top=Math.max(3,...rows.map(r=>r.last))+.5,y=v=>(v/top*100).toFixed(2)+'%';
 const stale=rows.some(r=>r.lastYear!=='2027');
 return '<div class="srep-cols cap-cols" style="--p2r-plot-width:'+rows.length*50+'px"><div class="srep-cols-plot">'+(q1!=null?'<div class="srep-band" style="bottom:'+y(q1)+';height:'+y(q3-q1)+'"></div>':'')+(med!=null?'<div class="srep-med" style="bottom:'+y(med)+'"></div>':'')+
  rows.map(r=>{const d=r.prev!=null?Math.round((r.last-r.prev)*100):null,old=r.lastYear!=='2027';
   return '<div class="srep-col'+(r.me?' me':'')+(old?' old':'')+'" data-grp="'+capGrp(r)+'" title="'+esc(r.name)+': '+libPct(r.last)+' ('+r.lastYear+')'+(r.prev!=null?', '+libPct(r.prev)+' the year before':'')+'">'+
    '<i style="height:'+y(r.last)+'"></i><span class="cap-lbl" style="bottom:calc('+y(Math.max(r.last,r.prev??0))+' + '+(r.prev!=null&&r.prev>r.last?9:4)+'px)"><b>'+libPct(r.last)+'</b>'+(d?'<small class="'+(d>0?'lib-up':'lib-down')+'">'+(d>0?'+':'−')+Math.abs(d)+'</small>':'')+(old?'<em>'+r.lastYear+'</em>':'')+'</span>'+
    (r.prev!=null&&r.prev!==r.last?'<u class="cap-dot" style="bottom:'+y(r.prev)+'"></u>':'')+'</div>';}).join('')+
  '</div><div class="srep-cols-x">'+rows.map(r=>'<span class="'+(r.me?'me':'')+'" data-grp="'+capGrp(r)+'">'+esc(capShort(r.name))+'</span>').join('')+'</div></div>'+
  '<div class="srep-legend2"><span><i class="c"></i>P2R, latest year</span><span><i class="dot"></i>Previous year (where different)</span><span><i class="b"></i>Middle half of all '+(K('agg.p2rN').v||'')+' banks ('+libPct(q1)+'–'+libPct(q3)+')</span><span><i class="l"></i>Median of all banks ('+libPct(Math.round(med*100)/100)+')</span><span>Change in bp under each value</span>'+(stale?'<span><i class="old"></i>Hatched: 2027 not yet published, latest year shown</span>':'')+'</div>';
}
function capP2RHistory(rows){
 const W=760,H=300,L=46,R=150,T=16,B=30,vals=rows.flatMap(r=>r.v).filter(x=>x!=null),lo=Math.floor((Math.min(...vals)-.1)*10)/10,hi=Math.ceil((Math.max(...vals)+.1)*10)/10;
 const X=i=>L+i*(W-L-R)/(CAP_YEARS.length-1),Y=v=>T+(hi-v)/(hi-lo)*(H-T-B);
 const ticks=[];for(let t=Math.ceil(lo*4)/4;t<=hi+1e-9;t+=.25)ticks.push(Math.round(t*100)/100);
 const med=CAP_YEARS.map((_,i)=>{const s=rows.map(r=>r.v[i]).filter(x=>x!=null).sort((a,b)=>a-b);return s.length?(s.length%2?s[(s.length-1)/2]:(s[s.length/2-1]+s[s.length/2])/2):null;});
 const line=v=>v.map((x,i)=>x==null?null:X(i).toFixed(1)+','+Y(x).toFixed(1)).filter(Boolean).join(' ');
 const g=[...rows].sort((a,b)=>a.me-b.me).map(r=>{const li=r.v.map((x,i)=>x==null?-1:i).filter(i=>i>=0).pop();
  return '<g class="cap-ln'+(r.me?' me hl':'')+'" data-grp="'+capGrp(r)+'" data-n="'+esc(r.name)+'"><title>'+esc(r.name)+': '+CAP_YEARS.map((y,i)=>r.v[i]==null?'':y+' '+libPct(r.v[i])).filter(Boolean).join(' · ')+'</title><polyline points="'+line(r.v)+'"/>'+
   r.v.map((x,i)=>x==null?'':'<circle cx="'+X(i).toFixed(1)+'" cy="'+Y(x).toFixed(1)+'" r="3"/>').join('')+'<text x="'+(X(li)+8).toFixed(1)+'" y="'+(Y(r.v[li])+4).toFixed(1)+'">'+esc(capShort(r.name))+' '+libPct(r.v[li])+'</text></g>';}).join('');
 return '<svg class="cap-hist" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="P2R by bank, 2024 to 2027">'+
  ticks.map(t=>'<g class="ax"><line x1="'+L+'" x2="'+(W-R)+'" y1="'+Y(t).toFixed(1)+'" y2="'+Y(t).toFixed(1)+'"/><text x="'+(L-8)+'" y="'+(Y(t)+4).toFixed(1)+'">'+t.toFixed(2)+'%</text></g>').join('')+
  CAP_YEARS.map((y,i)=>'<text class="ax-x" x="'+X(i).toFixed(1)+'" y="'+(H-8)+'">'+y+'</text>').join('')+
  '<polyline class="cap-med" points="'+line(med)+'"/>'+g+'</svg>'+
  '<div class="srep-legend2"><span><i class="san"></i>Santander</span><span><i class="peer"></i>Peers (a name below highlights its line)</span><span><i class="l"></i>Median of all banks in this P2R dataset</span></div>'+
  '<div class="cap-names">'+rows.filter(r=>!r.me).map(r=>'<button type="button" class="cap-name" data-grp="'+capGrp(r)+'" data-hl="'+esc(r.name)+'">'+esc(capShort(r.name))+'</button>').join('')+'</div>';
}
function capP2RComment(rows,K){
 const san=rows.find(r=>r.me),cap=libCapital().find(b=>b.me);
 return san&&K('agg.p2rSanRank').v?'<p class="srep-read"><b>Santander</b>: '+libPct(san.last)+' P2R for '+san.lastYear+(san.prev!=null?', down from '+libPct(san.prev):'')+', the '+K('agg.p2rSanRank').v+'th lowest of '+K('agg.p2rN').v+' banks in the ECB table. Its CET1 part, '+libPct(cap&&cap.p2r)+', is below the SSM average and the interquartile range of '+K('agg.p2rCet1Q1').raw+'–'+K('agg.p2rCet1Q3').raw+'%.</p>':'';
 }
function capP2ROverview(K){
 const rows=capP2RRows(),san=rows.find(row=>row.me);
 const industry=K('agg.p2rTotal').v,rank=K('agg.p2rSanRank').v,bankCount=K('agg.p2rN').v;
 if(!san||industry==null)return '';
 const scale=Math.max(san.last,industry)*1.13;
 const gap=Math.round((industry-san.last)*100);
 const change=san.prev==null?null:Math.round((san.last-san.prev)*100);
 const bars=[['Santander',san.last,san.last.toFixed(2)+'%','san'],['ECB industry average',industry,'≈'+industry.toFixed(2)+'%','industry']];
 const comparison=bars.map(([label,value,display,tone])=>'<div class="p2r-mini-row"><span>'+label+'</span>'+
  '<span class="p2r-mini-track" aria-hidden="true"><i class="'+tone+'" style="width:'+100*value/scale+'%"></i></span><strong>'+display+'</strong></div>').join('');
 const commentary=['<strong>About '+Math.abs(gap)+' bp '+(gap>=0?'below':'above')+' the ECB weighted average.</strong>',
  change==null||change===0?'':(change<0?'Down ':'Up ')+Math.abs(change)+' bp from '+san.prev.toFixed(2)+'%.',
  rank&&bankCount?rank+'th lowest of '+bankCount+' banks in the ECB table.':''].filter(Boolean).join(' ');
 return '<div class="srep-block srep-p2r-comment"><div class="srep-sechead"><h3>Pillar 2 requirement</h3><span class="meta">2027 · Total capital P2R</span></div>'+
  '<div class="p2r-mini"><div>'+comparison+'</div><div><p>'+commentary+'</p><a class="link" href="#news/capital/p2r">View P2R breakdown and history →</a></div></div></div>';
}
function capP2RBlock(){
 const srep=libRows('srep'),K=k=>{const r=srep.find(x=>x.key===k);return r?{v:libNum(r.value),raw:r.value}:{v:null,raw:''};};
 const rows=capP2RRows();if(!rows.length)return '';

 return '<section class="panel section cap-p2r cap-filterable cap-peer-view" data-cohort="domestic" data-view="latest"><div class="sectionhead"><div><h2>Pillar 2 requirement (P2R) by bank</h2><p class="meta">Total capital P2R, 2024–2027 · ECB Pillar 2 requirement table, updated 19 Nov 2026 · Santander always shown</p></div></div>'+
  capToolbar()+'<p class="meta" data-grp="international">Santander’s chart and movement use ECB P2R. US peers have domestic stress capital buffer requirements under a different framework. <a href="'+capUSSource+'">Federal Reserve capital requirements</a>.</p>'+
  '<div class="cap-view cap-v-latest">'+capP2RLatest(rows,K)+'</div><div class="cap-view cap-v-history">'+'<h3>P2R movement · 2026 to 2027</h3>'+capMovement(rows.map(r=>({...r,prior:r.v[2],current:r.v[3]})),'2026 requirement','2027 requirement')+'<h3>P2R history · 2024 to 2027</h3>'+capP2RHistory(rows)+'</div>'+capP2RComment(rows,K)+'</section>';
}
function capCet1(){
 const domestic=[
  {name:'CaixaBank',sub:'O-SII · ES',cet1:12.33,cet1Src:'June 2026, regulatory',req26:9.12,req27:9.47,p1:4.5,p2r:.98,ccb:2.5,oth:1.49,sources:'CaixaBank SREP disclosure | https://www.cnmv.es/webservices/verdocumento/ver?t=%7B2c924ab5-749c-4374-b0ef-aff0aaecf0b9%7D'},
  {name:'Banco Sabadell',sub:'O-SII · ES',cet1:13.16,cet1Src:'June 2026, phased-in',req26:8.92,req27:9.24,p1:4.5,p2r:1.125,ccb:2.5,sys:.25,ccyb:.86,sources:'Banco Sabadell SREP disclosure | https://www.cnmv.es/webservices/verdocumento/ver?t=%7Bf37ca786-3927-453b-9508-51624bb4db27%7D'},
 ];
 const existing=libCapital();
 const banks=[...existing,...domestic.filter(d=>!existing.some(b=>libNorm(b.name)===libNorm(d.name)))].map(b=>{const yr=b.req27!=null?'2027':b.req26!=null?'2026':'';return {...b,req:b.req27??b.req26,yr,hd:b.cet1!=null&&(b.req27??b.req26)!=null?(b.cet1-(b.req27??b.req26))*100:null};}).sort((a,b)=>(b.hd??-1e9)-(a.hd??-1e9));
 if(!banks.length)return '';
 const scale=Math.max(16,...banks.map(b=>b.cet1||0))+1,w=v=>(v/scale*100).toFixed(2)+'%';
 const grp=capGrp, parts=LIB_PARTS.map(([key,label,colour])=>[key,label,key==='p1'?'#a9afb4':colour]);
 const rows=banks.map(b=>{let bar;
  if(b.req27!=null)bar=parts.filter(([k])=>b[k]).map(([k,l,c])=>'<i style="width:'+w(b[k])+';background:'+c+'" data-part="'+k+'" data-v="'+esc(l)+' '+libPct(b[k])+'" title="'+esc(l)+' '+libPct(b[k])+'"></i>').join('');
  else if(b.req26!=null)bar='<i class="cap-old" style="width:'+w(b.req26)+'" title="CET1 requirement '+libPct(b.req26)+' ('+b.yr+'); split not published"><em>'+libPct(b.req26)+' · '+b.yr+'</em></i>';
  else bar='<span class="lib-stack-na">Requirement not public</span>';
  return '<div class="lib-stack-row'+(b.me?' me':'')+'" data-grp="'+grp(b)+'"><div><strong>'+esc(b.name)+'</strong>'+(b.yr&&b.yr!=='2027'?' <span class="cap-tag" title="'+esc(b.conf||'')+'">'+b.yr+' · latest published</span>':'')+'<div class="meta">'+esc(b.sub)+' · CET1 '+esc(b.cet1Src||'')+'</div><span class="lib-iso-v"></span></div><div class="lib-stack-bar">'+bar+
   (b.req!=null&&b.cet1!=null?'<span class="lib-head-line" style="left:'+w(b.req)+';width:'+w(b.cet1-b.req)+'"></span>':'')+(b.cet1!=null?'<span class="lib-tick" style="left:'+w(b.cet1)+'"><b>'+libPct(b.cet1)+'</b></span>':'')+'</div>'+
   '<div class="lib-head"><strong>'+(b.hd!=null?Math.round(b.hd)+' bp':'—')+'</strong><small>'+(b.hd==null?'':b.yr==='2027'?'headroom':'vs '+b.yr+' req.')+'</small></div></div>';}).join('');
 const stale=banks.filter(b=>b.yr!=='2027');
 const movement=banks.map(b=>({...b,prior:b.req26,current:b.req27})).sort((a,b)=>(b.req27-b.req26)-(a.req27-a.req26));
 const focus=banks.find(b=>b.me);
 const summary=focus?'<p class="cet1-brief"><strong>'+libPct(focus.cet1)+'</strong> Santander CET1'+
  (focus.head!=null?' <span>·</span> <strong>'+Math.round(focus.head)+' bp</strong> above the 2027 requirement':'')+'</p>':'';
 const details=focus?'<dl class="cet1-detail-stats">'+[
  ['Reported CET1',libPct(focus.cet1),focus.cet1Src],
  ['2027 CET1 requirement',libPct(focus.req27),'Effective 1 January 2027'],
  ['Indicative headroom',focus.head==null?'—':Math.round(focus.head)+' bp','Reported CET1 less the 2027 requirement']
 ].map(([label,value,note])=>'<div><dt>'+esc(label)+'</dt><dd><strong>'+esc(value)+'</strong><small>'+esc(note||'')+'</small></dd></div>').join('')+'</dl>':'';
 const links=focus?[...libLines(focus.sources),...domestic.flatMap(b=>libLines(b.sources))].map(([label,url])=>'<li>'+libLink(label,url)+'</li>').join(''):'';
 const drawer='<dialog class="cet1-drawer" aria-labelledby="cet1-drawer-title">'+
  '<div class="cet1-drawer-head"><h2 id="cet1-drawer-title">CET1 figures and sources</h2><form method="dialog"><button type="submit" autofocus>Close</button></form></div>'+
  details+'<h3>How to read the chart</h3><p>The stacked bar shows the published requirement. The black tick marks the latest reported CET1 ratio. The dotted line shows indicative headroom, excluding Pillar 2 guidance. The ratio and requirement can have different reference dates.</p>'+
  (stale.length?'<h3>Earlier requirements</h3><ul>'+stale.map(b=>'<li><strong>'+esc(b.name)+'</strong> '+esc(b.conf||'')+'</li>').join('')+'</ul>':'')+
  (links?'<h3>Santander sources</h3><ul>'+links+'</ul>':'')+capSources()+'</dialog>';
 return '<section class="panel lib-capital lib-isoable cap-filterable cap-cet1 cap-peer-view" data-cohort="domestic"><div class="sectionhead"><div><h2><button class="cet1-title" type="button" data-cet1-open aria-haspopup="dialog">CET1 requirement vs latest CET1 ratio <span class="cet1-info" aria-hidden="true">ⓘ</span></button></h2>'+summary+'</div></div>'+drawer+
  capToolbar()+'<div class="cap-local-cet1"><div id="cet1-chart-view" data-cet1-panel="chart">'+
  '<p class="meta lib-iso-hint">Each legend item can be isolated to compare that component across banks.</p><div class="lib-legend">'+parts.map(([k,l,c])=>isoChip(k,l,c)).join('')+'<span><i class="tick"></i>CET1 ratio, latest</span><span><i class="dash"></i>Headroom</span><span><i class="cap-old-key"></i>Latest published, split not public</span></div>'+
  '<div class="lib-stack">'+rows+'</div></div><div data-cet1-panel="movement" hidden><h3>CET1 requirement movement</h3>'+
  capMovement(movement,'2026 requirement','2027 requirement')+'</div></div>'+(focus?capInternationalCet1(focus):'')+'</section>';
}
document.addEventListener('click',e=>{
 const cohort=e.target.closest('.cap-peer-view [data-capf]');
 if(cohort){
  cohort.closest('.cap-peer-view').dataset.cohort=cohort.dataset.capf;
  cohort.parentElement.querySelectorAll('button').forEach(button=>button.setAttribute('aria-pressed',String(button===cohort)));
  return;
 }
 const opener=e.target.closest('[data-cet1-open]');
 if(opener){opener.closest('.cap-cet1').querySelector('.cet1-drawer').showModal();return;}
 if(e.target.matches('.cet1-drawer')&&(e.clientX<e.target.getBoundingClientRect().left||e.clientX>e.target.getBoundingClientRect().right)){e.target.close();return;}
 const h=e.target.closest('[data-hl]');if(h){const box=h.closest('.cap-p2r'),on=!h.classList.contains('on');h.classList.toggle('on',on);
  box.querySelectorAll('.cap-ln').forEach(g=>{if(g.dataset.n===h.dataset.hl)g.classList.toggle('hl',on);});}
});
document.addEventListener('change',e=>{
 const display=e.target.closest('[data-cap-display]');
 if(!display)return;
 const box=display.closest('.cap-peer-view'), movement=display.value==='movement';
 if(box.matches('.cap-p2r'))box.dataset.view=movement?'history':'latest';
 box.querySelectorAll('[data-cet1-panel]').forEach(panel=>{panel.hidden=panel.dataset.cet1Panel!==display.value;});
});
const capSources=()=>{const srcs=libRows('srep').filter(r=>r.section==='Sources');return srcs.length?'<details class="panel section"><summary><strong>Sources ('+srcs.length+')</strong></summary><ol class="lib-sources">'+srcs.map(r=>'<li>'+libLink(r.value,r.note)+'</li>').join('')+'</ol></details>':'';};
const capitalNews=()=>`<div class="capital-news">
<section class="panel section cap-news-lead" aria-labelledby="capital-news-lead">
 <p class="meta"><time datetime="2026-12-10">10 December 2026</time> · United States · Final rules</p>
 <h2 id="capital-news-lead">US capital relief is driven by the G-SIB surcharge</h2>
 <div class="cap-news-kpis">
  <div class="cap-news-kpi"><strong>~$60bn</strong><span>Potential capital capacity estimated by the Financial Times</span></div>
  <div class="cap-news-kpi"><strong>−4.1%</strong><span>Aggregate CET1 requirement for the largest US banks, combined reforms</span></div>
  <div class="cap-news-kpi"><strong>1 Jan 2028</strong><span>US effective date, with transitions for some provisions</span></div>
 </div>
 <div class="cap-news-body">
 <div class="cap-news-text">
 <p><strong>Executive summary.</strong> The Fed, OCC and FDIC finalised the US risk-based capital framework. The Fed separately recalibrated the US G-SIB surcharge. The Fed estimates a modest increase from Basel III alone for the largest banks. Lower surcharges and stress-test changes more than offset that increase.</p>
 <p><strong>Santander read-through.</strong> The US intermediate holding company and the US bank are each measured against their own requirements and binding constraints. The G-SIB surcharge reduction applies to US G-SIB holding companies. The aggregate estimate does not quantify Santander US headroom or any change to the Group’s ECB requirements.</p>
 </div>
 <aside class="cap-news-side" aria-label="Change in required CET1 by bank group">
  <h3>Change in required CET1, incl. buffers</h3>
  <dl class="cap-news-decomp">
   <dt>Basel III rule · largest, most internationally active banks</dt><dd>+0.4%</dd>
   <dt>G-SIB surcharge · same group</dt><dd>−3.9%</dd>
   <dt>Stress-test reforms · same group</dt><dd>−0.6%</dd>
   <dt><strong>Combined · same group</strong></dt><dd><strong>−4.1%</strong></dd>
   <dt>Combined · other large banks</dt><dd>−5.2%</dd>
   <dt>Combined · smaller bank holding companies</dt><dd>−7.9%</dd>
  </dl>
  <p class="meta">Fed estimates are relative changes in aggregate required CET1. The dollar figure is the FT’s estimate of potential capacity. Actual distributions or lending depend on bank decisions and binding constraints.</p>
 </aside>
 </div>
 <details class="cap-news-details">
  <summary>View policy changes and sources</summary>
  <ul>
   <li><strong>Risk-based capital.</strong> The final approach simplifies the risk-based stacks for large banks. The FT reports changes to mortgage and credit-insurance treatment following consultation. For other large banks, recognition of accumulated other comprehensive income partly offsets relief from revised standardised risk weights.</li>
   <li><strong>Systemic surcharge.</strong> The Fed indexes the fixed coefficients in its US-specific method to a three-year moving average of nominal GDP, moderating the effect of economic growth on surcharge scores.</li>
   <li><strong>Indicators.</strong> Banks’ disclosed risk-weighted asset and buffer sensitivities, set against planned buybacks, lending and retained capital, show how implementation affects them.</li>
  </ul>
  <ul class="lib-sources">
   <li><a href="https://www.federalreserve.gov/aboutthefed/boardmeetings/files/fact-sheet-20261210.pdf">Federal Reserve impact estimates and implementation dates</a></li>
   <li><a href="https://www.federalreserve.gov/aboutthefed/boardmeetings/files/frn-risk-based-capital-20261210.pdf">Fed, FDIC and OCC risk-based capital rule</a></li>
   <li><a href="https://www.federalreserve.gov/aboutthefed/boardmeetings/files/waller-statement-20261210.pdf">Federal Reserve on the surcharge and overlap with stress testing</a></li>
   <li><a href="https://www.ft.com/content/8753b193-18ff-4c83-be89-663ce3b8017c">Financial Times coverage and $60bn estimate</a></li>
  </ul>
 </details>
</section>
<section class="panel section" aria-labelledby="capital-news-context">
 <h2 id="capital-news-context">Other capital changes to track</h2>
 <article class="cap-news-brief">
  <p class="meta">30 September 2026 · United States · Final rules</p>
  <h3>Stress capital buffers move to two-year averaging</h3>
  <p>The Fed will average results from the two latest annual supervisory stress tests starting in 2028 for firms tested in both years. This should temper the impact of a single severe test on the buffer. The Fed includes its estimated stress-test effects in the combined changes above.</p>
  <a class="link" href="https://www.federalreserve.gov/newsevents/pressreleases/bcreg20260930a.htm">Federal Reserve final rules</a>
 </article>
 <article class="cap-news-brief">
  <p class="meta">Effective 1 April 2026 · United States · In force</p>
  <h3>Leverage relief is already in force for US G-SIBs</h3>
  <p>The enhanced supplementary leverage ratio was recalibrated separately. The agencies estimated affected holding companies’ aggregate Tier 1 requirements would fall by less than 2% under that change. Leverage and risk-based requirements can bind differently across entities.</p>
  <a class="link" href="https://www.federalreserve.gov/newsevents/pressreleases/bcreg20251125b.htm">Fed, FDIC and OCC final rule</a>
 </article>
 <article class="cap-news-brief">
  <p class="meta">2027–2028 · EU and UK · Implementation</p>
  <h3>EU and UK move earlier on Basel implementation</h3>
  <p>The EU’s new trading-book market risk rules apply from January 2027 with targeted temporary adjustments for three years. The UK’s Basel 3.1 rules also generally start in January 2027. The UK market-risk internal models approach starts in January 2028. The timing matters for comparing trading-book capital across European and US peers.</p>
  <ul class="lib-sources">
   <li><a href="https://finance.ec.europa.eu/news/eu-temporarily-amends-prudential-rules-banks-market-risk-2026-06-08_en">European Commission trading-book adjustments</a></li>
   <li><a href="https://www.bankofengland.co.uk/prudential-regulation/publication/2026/january/implementation-of-the-basel-3-1-final-rules-policy-statement">PRA Basel 3.1 final rules</a></li>
  </ul>
 </article>
</section>
</div>`;
const workspaceTabs=workspace;
workspace=function(key){const r=capRoute();
 if(key==='news'&&r==='#news/capital')return srFrame('Capital · Prudential requirements · SREP outcome: the ECB’s 2026 SREP results, supervisory measures and sector resilience.',srepOutcomes()+capSources());
 if(key==='news'&&r==='#news/capital/cet1')return srFrame('Capital · Prudential requirements · CET1: each bank’s CET1 requirement, its parts and headroom to the latest ratio.',capCet1());
 if(key==='news'&&SSM_EXERCISES.some(([h])=>h===r))return srFrame('ECB Banking Supervision · Exercises','<div class="section">'+ssmExercises(r)+'</div>');
 if(key==='news'&&r==='#news/capital/news')return srFrame('Capital News · Material changes to bank capital requirements and buffers.',capitalNews());
 if(key==='news'&&r==='#news/capital/p2r')return srFrame('Capital · Prudential requirements · P2R: latest Pillar 2 requirement by bank and its movement since 2024.',capP2RBlock()+capSources());
 return workspaceTabs(key);};

/* ---------- CET1 view, wider peers (10 Dec 2026) ----------
   All Peer capital rows feed this view (Spain, Europe, international). Other capital views keep the ECB banks
   with a published requirement split. Peers, view and sort are segmented controls; the chart rows re-sort in place. */
function libCapitalAll(){
 return libRows('capital').map(b=>{const o={...b,me:/^true$/i.test(b.me)};['cet1','req27','req26','tcr27',...LIB_PARTS.map(p=>p[0])].forEach(k=>o[k]=libNum(b[k]));o.head=o.cet1!=null&&o.req27!=null?(o.cet1-o.req27)*100:null;return o;})
  .sort((a,b)=>(b.head??-1e9)-(a.head??-1e9));
}
function libCapital(){return libCapitalAll().filter(b=>b.me||((!b.fw||b.fw==='ECB SREP')&&b.p1!=null));}
const CX_COHORTS=[['all','All peers'],['domestic','Spain'],['europe','Europe'],['international','International']];
const CX_VIEWS=[['bars','Requirement vs CET1'],['gap','Buffer gap'],['table','Table'],['move','2026 → 2027']];
const CX_SORTS=[['gap','Buffer gap'],['req','SREP requirement'],['cet1','CET1 ratio']];
const cxPrefs=()=>{try{return JSON.parse(localStorage.getItem('risk-monitor.cet1')||'{}')||{};}catch{return {};}};
const cxSave=p=>{try{localStorage.setItem('risk-monitor.cet1',JSON.stringify(p));}catch{}};
function cxBanks(){
 return libCapitalAll().map(b=>{
  const ecb=!b.fw||b.fw==='ECB SREP',req=b.req27??b.req26,yr=b.req27!=null?'2027':b.req26!=null?(ecb?'2026':'current'):'';
  const grp=b.me?'san':(String(b.cohort||'').trim()||(ecb?'europe':'international'));
  return {...b,ecb,req,yr,grp,gap:b.cet1!=null&&req!=null?Math.round((b.cet1-req)*100):null,press:/press/i.test(b.quality||''),staleCet1:/^H1|jun/i.test(b.cet1Src||'')};
 });
}
function cxSeg(kind,label,items,on){
 return '<div class="cx-ctl"><span class="cx-ctl-l" id="cx-'+kind+'-l">'+label+'</span><div class="cx-seg" role="group" aria-labelledby="cx-'+kind+'-l">'+
  items.map(([k,l])=>'<button type="button" data-cx="'+kind+'" data-v="'+k+'" aria-pressed="'+(k===on)+'">'+l+'</button>').join('')+'</div></div>';
}
function cxTags(b){
 return [b.yr&&b.yr!=='2027'?(b.yr==='current'?'Local rules':b.yr+' requirement'):'',b.req==null?'Requirement not public':'',b.press?'Press report':'',b.staleCet1?'CET1 at June':'']
  .filter(Boolean).map(t=>'<span class="cx-tag'+(t==='Press report'?' warn':'')+'">'+t+'</span>').join('');
}
function cxRowAttrs(b){
 return ' data-grp="'+esc(b.grp)+'" data-gap="'+(b.gap??'')+'" data-req="'+(b.req??'')+'" data-cet1="'+(b.cet1??'')+'"';
}
function cxBars(banks){
 const scale=Math.max(16,...banks.map(b=>b.cet1||0))+1,w=v=>(v/scale*100).toFixed(2)+'%';
 const ticks=[];for(let t=0;t<=scale;t+=2)ticks.push(t);
 return '<div class="cx-axis" aria-hidden="true"><span></span><div>'+ticks.map(t=>'<i style="left:'+w(t)+'">'+t+'%</i>').join('')+'</div><span></span></div>'+
  '<div class="cx-list" data-list="bars">'+banks.map(b=>{
  const parts=b.p1!=null&&b.req27!=null?LIB_PARTS.filter(([k])=>b[k]).map(([k,l,c])=>'<i style="width:'+w(b[k])+';background:'+(k==='p1'?'#a9afb4':c)+'" title="'+esc(l)+' '+libPct(b[k])+'"></i>').join('')
   :b.req!=null?'<i class="cx-req1'+(b.ecb?'':' local')+'" style="width:'+w(b.req)+'" title="CET1 requirement '+libPct(b.req)+' ('+b.yr+'); split not published"></i>':'';
  return '<div class="cx-row'+(b.me?' me':'')+'"'+cxRowAttrs(b)+'><div class="cx-name"><strong>'+esc(b.name)+'</strong><span class="meta">'+esc(b.sub||'')+' · CET1 '+esc(b.cet1Src||'')+'</span><span class="cx-tags">'+cxTags(b)+'</span></div>'+
   '<div class="cx-track">'+parts+(b.req!=null&&b.cet1!=null&&b.cet1>b.req?'<span class="cx-buf" style="left:'+w(b.req)+';width:'+w(b.cet1-b.req)+'"></span>':'')+
   (b.req!=null?'<span class="cx-reqv" style="left:'+w(b.req)+'">'+libPct(b.req)+'</span>':'')+(b.cet1!=null?'<span class="cx-cet1'+(b.cet1/scale>.8?' end':'')+'" style="left:'+w(b.cet1)+'"><b>'+libPct(b.cet1)+'</b></span>':'')+'</div>'+
   '<div class="cx-gapv"><strong>'+(b.gap==null?'—':b.gap+' bp')+'</strong><small>'+(b.gap==null?'no requirement':'buffer gap')+'</small></div></div>';}).join('')+'</div>'+
  '<div class="cx-legend"><span><i style="background:#a9afb4"></i>Pillar 1</span>'+LIB_PARTS.slice(1).map(([,l,c])=>'<span><i style="background:'+c+'"></i>'+esc(l)+'</span>').join('')+
  '<span><i class="cx-k-req1"></i>Requirement, split not published</span><span><i class="cx-k-local"></i>Local (non-ECB) requirement</span><span><i class="cx-k-buf"></i>Buffer gap</span><span><i class="cx-k-cet1"></i>Latest CET1 ratio</span></div>';
}
function cxGap(banks){
 const san=banks.find(b=>b.me),max=Math.max(1,...banks.map(b=>b.gap||0)),w=v=>(Math.max(0,v)/max*100).toFixed(2)+'%';
 return '<div class="cx-list cx-gaplist" data-list="gap">'+banks.map(b=>'<div class="cx-row'+(b.me?' me':'')+'"'+cxRowAttrs(b)+'><div class="cx-name"><strong>'+esc(b.name)+'</strong><span class="cx-tags">'+cxTags(b)+'</span></div>'+
  '<div class="cx-gtrack">'+(b.gap!=null?'<i style="width:'+w(b.gap)+'"></i>':'<em>Requirement not public · CET1 '+libPct(b.cet1)+'</em>')+(san&&san.gap!=null?'<u style="left:'+w(san.gap)+'"></u>':'')+'</div>'+
  '<div class="cx-gapv"><strong>'+(b.gap==null?'—':b.gap+' bp')+'</strong><small>'+(b.gap==null?'':libPct(b.cet1)+' vs '+libPct(b.req))+'</small></div></div>').join('')+'</div>'+
  (san&&san.gap!=null?'<div class="cx-legend"><span><i class="cx-k-gap"></i>Buffer gap: latest CET1 less the CET1 requirement</span><span><i class="cx-k-sanline"></i>Santander, '+san.gap+' bp</span></div>':'');
}
function capCet1(){
 const banks=cxBanks();if(!banks.length)return '';
 const p=cxPrefs(),cohort=CX_COHORTS.some(c=>c[0]===p.cohort)?p.cohort:'all',view=CX_VIEWS.some(c=>c[0]===p.view)?p.view:'bars',sort=CX_SORTS.some(c=>c[0]===p.sort)?p.sort:'gap';
 const san=banks.find(b=>b.me);
 const kpis=san?'<div class="cx-kpis">'+[['Santander CET1',libPct(san.cet1),san.cet1Src],['CET1 requirement '+san.yr,libPct(san.req),'ECB SREP'],['Buffer gap',san.gap==null?'—':san.gap+' bp','CET1 less requirement, before P2G'],['Rank by buffer gap','<span data-cx-rank>—</span>','<span data-cx-rankof></span>']]
  .map(([l,v,n])=>'<div><span>'+l+'</span><strong>'+v+'</strong><small>'+n+'</small></div>').join('')+'</div>':'';
 const move=banks.filter(b=>b.req26!=null&&b.req27!=null).map(b=>({...b,prior:b.req26,current:b.req27}));
 const srcs=banks.map(b=>'<li><strong>'+esc(b.name)+'</strong> · '+esc(b.quality||'')+(b.conf?' · '+esc(b.conf):'')+'<ul>'+libLines(b.sources).map(([l,u])=>'<li>'+libLink(l,u)+'</li>').join('')+'</ul></li>').join('');
 const drawer='<dialog class="cet1-drawer" aria-labelledby="cet1-drawer-title"><div class="cet1-drawer-head"><h2 id="cet1-drawer-title">CET1 figures and sources</h2><form method="dialog"><button type="submit" autofocus>Close</button></form></div>'+
  '<h3>Method</h3><p>The buffer gap is the latest reported CET1 ratio less the CET1 requirement: 2027 where published, otherwise the latest published requirement. It excludes Pillar 2 guidance, and the two figures can have different reference dates. US, UK, Swiss and Brazilian requirements follow local rules and are not like-for-like with ECB SREP banks. Rows marked Press report rest on press coverage and were not checked against the bank’s own release.</p>'+
  '<h3>Banks</h3><ul class="cx-srcs">'+srcs+'</ul>'+capSources()+'</dialog>';
 return '<section class="panel lib-capital cap-cet1 cx" data-cohort="'+cohort+'" data-view="'+view+'" data-sort="'+sort+'"><div class="sectionhead"><div><h2><button class="cet1-title" type="button" data-cet1-open aria-haspopup="dialog">CET1 ratio vs CET1 requirement <span class="cet1-info" aria-hidden="true">ⓘ</span></button></h2>'+
  '<p class="meta">'+banks.length+' banks · latest reported CET1 · 2027 requirement where published</p></div></div>'+drawer+kpis+
  '<div class="cx-ctls">'+cxSeg('cohort','Peers',CX_COHORTS,cohort)+cxSeg('view','View',CX_VIEWS,view)+cxSeg('sort','Sort by',CX_SORTS,sort)+'</div>'+
  '<p class="meta cx-note" data-cx-intl>International rows use each bank’s local requirement (US Federal Reserve, UK PRA, FINMA, BCB); several are not published and show the CET1 ratio only.</p>'+
  '<div class="cx-pane" data-pane="bars">'+cxBars(banks)+'</div><div class="cx-pane" data-pane="gap">'+cxGap(banks)+'</div>'+
  '<div class="cx-pane" data-pane="table">'+capitalPeerTable(banks,b=>b.grp)+'</div>'+
  '<div class="cx-pane" data-pane="move"><h3>CET1 requirement, 2026 to 2027</h3>'+capMovement(move,'2026 requirement','2027 requirement').replace(/data-grp="[^"]*"/g,'')+'<p class="meta">Banks with both years published.</p></div></section>';
}
function cxApply(box){
 const cohort=box.dataset.cohort,sort=box.dataset.sort,key={gap:'gap',req:'req',cet1:'cet1'}[sort];
 const vis=el=>cohort==='all'||el.dataset.grp==='san'||String(el.dataset.grp).split(' ').includes(cohort);
 box.querySelectorAll('[data-grp]').forEach(el=>{if(!el.closest('.cx-pane[data-pane="move"]'))el.hidden=!vis(el);});
 box.querySelectorAll('.cx-list').forEach(list=>{
  const rows=[...list.children],v=el=>el.dataset[key]===''?null:Number(el.dataset[key]);
  rows.sort((a,b)=>{const x=v(a),y=v(b);return x==null&&y==null?0:x==null?1:y==null?-1:y-x;}).forEach(r=>list.appendChild(r));
 });
 const rows=[...box.querySelectorAll('.cx-list[data-list="gap"] .cx-row')].filter(r=>!r.hidden&&r.dataset.gap!=='').sort((a,b)=>b.dataset.gap-a.dataset.gap);
 const i=rows.findIndex(r=>r.dataset.grp==='san'),rk=box.querySelector('[data-cx-rank]'),of=box.querySelector('[data-cx-rankof]');
 if(rk)rk.textContent=i<0?'—':(i+1)+' of '+rows.length;
 if(of)of.textContent=i<0?'':'Banks shown with a published requirement';
 const n=box.querySelector('[data-cx-intl]');if(n)n.hidden=!(cohort==='all'||cohort==='international');
}
document.addEventListener('click',e=>{
 const b=e.target.closest('.cx [data-cx]');if(!b)return;
 const box=b.closest('.cx'),kind=b.dataset.cx;box.dataset[kind]=b.dataset.v;
 b.parentElement.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
 cxSave({cohort:box.dataset.cohort,view:box.dataset.view,sort:box.dataset.sort});cxApply(box);
});
new MutationObserver(()=>document.querySelectorAll('.cx:not([data-cx-ready])').forEach(box=>{box.dataset.cxReady='1';cxApply(box);})).observe(document.documentElement,{childList:true,subtree:true});

/* ---------- Capital › MREL and TLAC in three tabs, like Prudential requirements (10 Dec 2026) ----------
   Santander: requirement against holdings, definitions, all figures. Peers: loss-absorbing capacity against each bank's
   requirement, by RWAs or leverage exposure, with peer group, view and sort controls. News: MREL and TLAC items.
   Peer figures come from the "MREL peers" sheet and are shown as each source states them. */
const MREL_TABS=[['#news/mrel','Santander'],['#news/mrel/peers','Peers'],['#news/mrel/news','News']];
const srWhereMrel=srWhere;
srWhere=function(){return MREL_TABS.some(([h])=>h===capRoute())||capRoute()==='#news/ssm/mrel'?['cap','mrel']:srWhereMrel();};
const srNavMrel=supervisoryReferenceNav;
supervisoryReferenceNav=function(){const h=srNavMrel(),r=capRoute()==='#news/ssm/mrel'?'#news/mrel':capRoute();
 return MREL_TABS.some(([x])=>x===r)?h.replace(/<\/div>$/,srNav(MREL_TABS.map(([x,l])=>[x,l,x===r]),'MREL and TLAC','sr-l3')+'</div>'):h;};
const MX_VIEWS=[['bars','Ratio vs requirement'],['gap','Headroom'],['table','Table']];
const MX_BASES=[['rwa','% of RWAs'],['lre','% of leverage exposure']];
const MX_SORTS=[['gap','Headroom'],['req','Requirement'],['ratio','Ratio']];
const mxPrefs=()=>{try{return JSON.parse(localStorage.getItem('risk-monitor.mrel')||'{}')||{};}catch{return {};}};
const mxSave=p=>{try{localStorage.setItem('risk-monitor.mrel',JSON.stringify(p));}catch{}};
function mxBanks(){
 const rows=typeof RM_BOOK!=='undefined'&&RM_BOOK?rmRecords(RM_BOOK,'MREL peers'):[];
 const n=v=>{const x=parseFloat(String(v).replace(',','.'));return isNaN(x)?null:x;};
 return rows.filter(r=>r.Bank).map(r=>{const me=/^true$/i.test(String(r.Santander));
  const o={name:r.Bank,me,grp:me?'san':String(r.Cohort||'').trim()||'europe',fw:r.Framework||'',date:rmAsDate(r.Date)||String(r.Date||''),basis:r['Requirement basis']||'',quality:r['Source quality']||'',note:r.Note||'',sources:r.Sources||'',
   rwa:n(r['Ratio % RWAs']),rwaReq:n(r['Requirement % RWAs']),lre:n(r['Ratio % leverage']),lreReq:n(r['Requirement % leverage'])};
  o.rwaGap=o.rwa!=null&&o.rwaReq!=null?Math.round((o.rwa-o.rwaReq)*10)/10:null;o.lreGap=o.lre!=null&&o.lreReq!=null?Math.round((o.lre-o.lreReq)*10)/10:null;return o;});
}
const mxPct=v=>v==null?'—':(Math.round(v*10)/10).toFixed(1)+'%';
const mxPp=v=>v==null?'—':(v>=0?'+':'')+v.toFixed(1)+' pp';
function mxSeg(kind,label,items,on){
 return '<div class="cx-ctl"><span class="cx-ctl-l" id="mx-'+kind+'-l">'+label+'</span><div class="cx-seg" role="group" aria-labelledby="mx-'+kind+'-l">'+
  items.map(([k,l])=>'<button type="button" data-mx="'+kind+'" data-v="'+k+'" aria-pressed="'+(k===on)+'">'+l+'</button>').join('')+'</div></div>';
}
function mxTags(b,base){
 const t=[b.fw&&b.fw!=='MREL'?b.fw:'',b[base+'Req']==null?'Requirement not public':'',b[base]==null?'Ratio not disclosed':'',/press/i.test(b.quality)?'Press reprint':'',b.date&&b.date<'2026-06-30'?'At '+fmtD(b.date).replace(/^\d+ /,''):''];
 return t.filter(Boolean).map(x=>'<span class="cx-tag'+(x==='Press reprint'?' warn':'')+'">'+esc(x)+'</span>').join('');
}
const mxAttrs=(b,base)=>' data-grp="'+esc(b.grp)+'" data-gap="'+(b[base+'Gap']??'')+'" data-req="'+(b[base+'Req']??'')+'" data-ratio="'+(b[base]??'')+'"';
function mxBars(banks,base){
 const scale=Math.ceil((Math.max(base==='rwa'?30:10,...banks.map(b=>Math.max(b[base]||0,b[base+'Req']||0)))+1)/(base==='rwa'?5:2))*(base==='rwa'?5:2),w=v=>(v/scale*100).toFixed(2)+'%';
 const step=base==='rwa'?5:2,ticks=[];for(let t=0;t<=scale;t+=step)ticks.push(t);
 return '<div class="cx-axis" aria-hidden="true"><span></span><div>'+ticks.map(t=>'<i style="left:'+w(t)+'">'+t+'%</i>').join('')+'</div><span></span></div>'+
  '<div class="cx-list">'+banks.map(b=>{const v=b[base],q=b[base+'Req'],g=b[base+'Gap'];
  return '<div class="cx-row'+(b.me?' me':'')+'"'+mxAttrs(b,base)+'><div class="cx-name"><strong>'+esc(b.name)+'</strong><span class="meta">'+esc(b.fw)+' · '+esc(fmtD(b.date))+'</span><span class="cx-tags">'+mxTags(b,base)+'</span></div>'+
   '<div class="cx-track">'+(q!=null?'<i class="cx-req1" style="width:'+w(q)+'" title="Requirement '+mxPct(q)+'"></i>':'')+
   (q!=null&&v!=null&&v>q?'<span class="cx-buf" style="left:'+w(q)+';width:'+w(v-q)+'"></span>':'')+
   (q!=null?'<span class="cx-reqv" style="left:'+w(q)+'">'+mxPct(q)+'</span>':'')+(v!=null?'<span class="cx-cet1'+(v/scale>.8?' end':'')+'" style="left:'+w(v)+'"><b>'+mxPct(v)+'</b></span>':'')+'</div>'+
   '<div class="cx-gapv"><strong>'+mxPp(g)+'</strong><small>'+(g==null?(v==null?'not disclosed':'no requirement'):'headroom')+'</small></div></div>';}).join('')+'</div>'+
  '<div class="cx-legend"><span><i class="cx-k-req1"></i>Requirement (including combined buffer where stated)</span><span><i class="cx-k-buf"></i>Headroom</span><span><i class="cx-k-cet1"></i>Latest ratio</span></div>';
}
function mxGap(banks,base){
 const san=banks.find(b=>b.me),max=Math.max(1,...banks.map(b=>b[base+'Gap']||0)),w=v=>(Math.max(0,v)/max*100).toFixed(2)+'%',sg=san?san[base+'Gap']:null;
 return '<div class="cx-list cx-gaplist">'+banks.map(b=>{const g=b[base+'Gap'];return '<div class="cx-row'+(b.me?' me':'')+'"'+mxAttrs(b,base)+'><div class="cx-name"><strong>'+esc(b.name)+'</strong><span class="cx-tags">'+mxTags(b,base)+'</span></div>'+
  '<div class="cx-gtrack">'+(g!=null?'<i style="width:'+w(g)+'"></i>':'<em>'+(b[base]==null?'Not disclosed on this basis':'Requirement not public · ratio '+mxPct(b[base]))+'</em>')+(sg!=null?'<u style="left:'+w(sg)+'"></u>':'')+'</div>'+
  '<div class="cx-gapv"><strong>'+mxPp(g)+'</strong><small>'+(g==null?'':mxPct(b[base])+' vs '+mxPct(b[base+'Req']))+'</small></div></div>';}).join('')+'</div>'+
  (sg!=null?'<div class="cx-legend"><span><i class="cx-k-gap"></i>Headroom: latest ratio less requirement</span><span><i class="cx-k-sanline"></i>Santander, '+mxPp(sg)+'</span></div>':'');
}
function mxTable(banks){
 return '<div class="tablebox peer-table-wrap"><table class="rt-table"><thead><tr><th>Bank</th><th>Framework</th><th>Date</th><th>% RWAs</th><th>Requirement</th><th>Headroom</th><th>% leverage</th><th>Requirement</th><th>Basis and note</th></tr></thead><tbody class="cx-list">'+
  banks.map(b=>'<tr class="'+(b.me?'me':'')+'"'+mxAttrs(b,'rwa')+'><td><b>'+esc(b.name)+'</b></td><td>'+esc(b.fw)+'</td><td>'+esc(fmtD(b.date))+'</td><td><b>'+mxPct(b.rwa)+'</b></td><td>'+mxPct(b.rwaReq)+'</td><td>'+mxPp(b.rwaGap)+'</td><td>'+mxPct(b.lre)+'</td><td>'+mxPct(b.lreReq)+'</td><td class="mini">'+esc([b.basis,b.note].filter(Boolean).join('. '))+'</td></tr>').join('')+'</tbody></table></div>';
}
function mrelPeers(){
 const banks=mxBanks();if(!banks.length)return '<p class="meta">No MREL peer figures in the workbook.</p>';
 const p=mxPrefs(),pick=(l,k,d)=>l.some(c=>c[0]===k)?k:d;
 const cohort=pick(CX_COHORTS,p.cohort,'all'),view=pick(MX_VIEWS,p.view,'bars'),basis=pick(MX_BASES,p.basis,'rwa'),sort=pick(MX_SORTS,p.sort,'gap');
 const san=banks.find(b=>b.me);
 const kpis=san?'<div class="cx-kpis">'+[['Santander MREL',mxPct(san.rwa),'% of RWAs · '+fmtD(san.date)],['Requirement',mxPct(san.rwaReq),'Including combined buffer'],['Headroom',mxPp(san.rwaGap),'Ratio less requirement'],['Rank by headroom','<span data-mx-rank>—</span>','<span data-mx-rankof></span>']]
  .map(([l,v,n])=>'<div><span>'+l+'</span><strong>'+v+'</strong><small>'+n+'</small></div>').join('')+'</div>':'';
 const srcs=banks.map(b=>'<li><strong>'+esc(b.name)+'</strong> · '+esc(b.quality)+(b.basis?' · '+esc(b.basis):'')+'<ul>'+libLines(b.sources).map(([l,u])=>'<li>'+libLink(l,u)+'</li>').join('')+'</ul></li>').join('');
 const drawer='<dialog class="cet1-drawer" aria-labelledby="mx-drawer-title"><div class="cet1-drawer-head"><h2 id="mx-drawer-title">MREL and TLAC figures and sources</h2><form method="dialog"><button type="submit" autofocus>Close</button></form></div>'+
  '<h3>Method</h3><p>Headroom is the latest reported ratio less the requirement. Where a bank states its combined buffer requirement separately, it is added to the requirement so that EU banks compare on the same footing as Santander. Ratios and requirements can have different reference dates. US TLAC (Federal Reserve) and UK MREL (Bank of England) follow local rules and are not like-for-like with EU MREL set by the SRB. Rows marked Press reprint rest on a reprint of the bank’s release, not the bank’s own site.</p>'+
  '<h3>Not yet shown</h3><p>Deutsche Bank (surplus of €22bn over MREL and TLAC requirements at Q2 2026; ratios not found), ING, Nordea, Crédit Agricole, Sabadell, HSBC, Bank of America and UBS: figures not confirmed against a bank release in the sources checked.</p>'+
  '<h3>Banks</h3><ul class="cx-srcs">'+srcs+'</ul></dialog>';
 return '<section class="panel lib-capital cap-cet1 cx mx" data-cohort="'+cohort+'" data-view="'+view+'" data-basis="'+basis+'" data-sort="'+sort+'"><div class="sectionhead"><div><h2><button class="cet1-title" type="button" data-cet1-open aria-haspopup="dialog">Loss-absorbing capacity vs requirement <span class="cet1-info" aria-hidden="true">ⓘ</span></button></h2>'+
  '<p class="meta">'+banks.length+' banks · latest reported MREL or TLAC ratio · requirement as each bank states it</p></div></div>'+drawer+kpis+
  '<div class="cx-ctls">'+mxSeg('cohort','Peers',CX_COHORTS,cohort)+mxSeg('basis','Basis',MX_BASES,basis)+mxSeg('view','View',MX_VIEWS,view)+mxSeg('sort','Sort by',MX_SORTS,sort)+'</div>'+
  '<p class="meta cx-note" data-mx-intl>International rows use local rules: US TLAC (Federal Reserve) and UK MREL (Bank of England).</p>'+
  MX_BASES.map(([k])=>'<div class="cx-pane mx-pane" data-pane="bars" data-b="'+k+'">'+mxBars(banks,k)+'</div><div class="cx-pane mx-pane" data-pane="gap" data-b="'+k+'">'+mxGap(banks,k)+'</div>').join('')+
  '<div class="cx-pane mx-pane" data-pane="table" data-b="all">'+mxTable(banks)+'</div></section>';
}
function mxApply(box){
 const {cohort,sort,basis,view}=box.dataset,key={gap:'gap',req:'req',ratio:'ratio'}[sort];
 box.querySelectorAll('.mx-pane').forEach(p=>p.hidden=!(p.dataset.pane===view&&(p.dataset.b===basis||p.dataset.b==='all')));
 box.querySelectorAll('[data-grp]').forEach(el=>{el.hidden=!(cohort==='all'||el.dataset.grp==='san'||String(el.dataset.grp).split(' ').includes(cohort));});
 box.querySelectorAll('.cx-list').forEach(list=>{const v=el=>el.dataset[key]===''?null:Number(el.dataset[key]);
  [...list.children].sort((a,b)=>{const x=v(a),y=v(b);return x==null&&y==null?0:x==null?1:y==null?-1:y-x;}).forEach(r=>list.appendChild(r));});
 const rows=[...box.querySelectorAll('.mx-pane[data-pane="gap"][data-b="'+basis+'"] .cx-row')].filter(r=>!r.hidden&&r.dataset.gap!=='').sort((a,b)=>b.dataset.gap-a.dataset.gap);
 const i=rows.findIndex(r=>r.dataset.grp==='san'),rk=box.querySelector('[data-mx-rank]'),of=box.querySelector('[data-mx-rankof]');
 if(rk)rk.textContent=i<0?'—':(i+1)+' of '+rows.length;if(of)of.textContent=i<0?'':'Banks shown with a published requirement, '+(basis==='rwa'?'% of RWAs':'% of leverage exposure');
 const n=box.querySelector('[data-mx-intl]');if(n)n.hidden=!(cohort==='all'||cohort==='international');
}
document.addEventListener('click',e=>{
 const b=e.target.closest('.mx [data-mx]');if(!b)return;
 const box=b.closest('.mx');box.dataset[b.dataset.mx]=b.dataset.v;
 b.parentElement.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
 mxSave({cohort:box.dataset.cohort,view:box.dataset.view,basis:box.dataset.basis,sort:box.dataset.sort});mxApply(box);
});
new MutationObserver(()=>document.querySelectorAll('.mx:not([data-mx-ready])').forEach(box=>{box.dataset.mxReady='1';mxApply(box);})).observe(document.documentElement,{childList:true,subtree:true});
const workspaceMrel=workspace;
workspace=function(key){const r=capRoute();
 if(key==='news'&&(r==='#news/mrel'||r==='#news/ssm/mrel'))return srFrame('Capital · MREL and TLAC · Santander: loss-absorbing capacity against its requirements.',srMrel('main'));
 if(key==='news'&&r==='#news/mrel/peers')return srFrame('Capital · MREL and TLAC · Peers: each bank’s MREL or TLAC ratio against its requirement.',mrelPeers());
 if(key==='news'&&r==='#news/mrel/news')return srFrame('Capital · MREL and TLAC · News: resolution and supervision items on MREL, TLAC and eligible liabilities.',srMrel('news'));
 return workspaceMrel(key);};

/* ===== Front Page: actual threats before potential disruption (15 Dec 2026, POLICY §6b).
   An actual threat is an incident that has happened: a signal listed on the Incidents page (Incident Group set) whose
   Stage is confirmed or reported and whose Incident Tags name a threat (Cyber, Fraud, AI, Operational, Third party, Physical).
   Labour, tax and conduct items are not threats in this sense. Those lead the front page, ranked by severity, then Santander relevance, then date.
   Potential disruption (votes, deadlines, scheduled events) follows in the desk's order. When an actual threat at Watch
   or above is in the edition, the dark panel shows it as "Active threat" and the next checkpoint moves to a line below. ===== */
const FT_SEV={Critical:0,High:1,Watch:2,Low:3},FT_REL={direct:0,indirect:1,context:2};
function frontIsThreat(s){const t=[].concat(s&&s.incidentTags||[]).join(' ');return !!(s&&s.incidentGroup&&/^(confirmed|reported)$/i.test(String(s.stage||''))&&/Cyber|Fraud|Operational|Third party|Physical|AI/i.test(t));}
function frontThreatRank(a,b){return (FT_SEV[a.level]??9)-(FT_SEV[b.level]??9)||(FT_REL[a.relevance]??9)-(FT_REL[b.relevance]??9)||String(b.published||'').localeCompare(String(a.published||''));}
function frontThreats(){return signals.filter(s=>frontIsThreat(s)&&(FT_SEV[s.level]??9)<=2).sort(frontThreatRank);}
frontPicks=function(){const p=signals.filter(s=>s.frontOrder);
 return p.filter(frontIsThreat).sort(frontThreatRank).concat(p.filter(s=>!frontIsThreat(s)).sort((a,b)=>a.frontOrder-b.frontOrder));};
{const homeThreat=home;
 home=function(){const h=homeThreat(),t=frontThreats()[0];if(!t)return h;
  const i=h.indexOf('<article class="panel feature dark">'),j=i<0?-1:h.indexOf('</article>',i);if(j<0)return h;
  const first=String(t.text||'').match(/^.{40,260}?[.!?](?=\s|$)/),st=DB.settings||{};
  const body=first?first[0]:(t.reason||String(t.text||'').slice(0,240).replace(/\s+\S*$/,'')+'…');
  const day=String(t.date||'').split(/\s*[–-]\s*/)[0];
  const next=st.front_checkpoint_title?'<p class="front-next"><span>Next checkpoint · '+esc(st.front_checkpoint_label||'')+'</span> '+esc(st.front_checkpoint_title)+'</p>':'';
  const panel='<article class="panel feature dark threat"><div class="eyebrow">Active threat · '+esc(t.level)+'</div><div class="date">'+esc(day)+'</div><h2>'+esc(t.shortTitle||t.title)+'</h2><p>'+esc(body)+'</p>'+
   '<div class="front-threat-links"><a class="link" href="#crisis/incident/'+esc(t.id)+'">Open the incident →</a><a class="link" href="#crisis/incidents">Incidents in focus →</a></div>'+next+'</article>';
  return h.slice(0,i)+panel+h.slice(j+10);};}

/* ===== Incidents · In focus (15 Dec 2026): the first tab and the default view.
   Santander: every Santander incident (edition signals and the bank-incident register), whatever its rating, plus incidents
   where Santander is likely in scope (Santander Scope column: shared utilities such as Redsys or Pix), but not
   business-as-usual news (tax, labour talks, appointments, results). Other banks and providers: edition incidents rated
   Watch, High or Critical. Recency alone does not qualify an item. Santander first, then the others; newest first in each. ===== */
if(!incidentGroups.includes('In focus'))incidentGroups.unshift('In focus');
const selIncFocusBase=selectedIncidentGroup;
selectedIncidentGroup=function(){return crisisCalendarParams().get('group')?selIncFocusBase():'In focus';};
const FOCUS_MAX=16;
function incFocusDate(it){const d=Date.parse(String(it.published||'').slice(0,10))||Date.parse(it.date)||0;return d;}
function incIsSantander(it){if(it&&it.santanderScope)return true;const c=incidentClassification(it);if(String(it.id).startsWith('BV'))return /santander/i.test(String(it.title||''));return !!((c&&c[0]==='Santander')||it.direct===true||it.direct==='TRUE'||it.relevance==='direct');}
// an incident, not business-as-usual news: register records always; signals whose incident tags name a threat or conduct event
function incNotBAU(it){if(String(it.id).startsWith('BV'))return it.recordStatus!=='retired';return /Cyber|Fraud|AI|Operational|Third party|Physical|AML|Conduct|Data/i.test([].concat(it.incidentTags||[]).join(' '));}
function incInFocus(it){if(!incNotBAU(it))return false;if(incIsSantander(it))return true;return signals.includes(it)&&/^(Critical|High|Watch)$/.test(it.level||'');}
function incFocusRank(a,b){return Number(incIsSantander(b))-Number(incIsSantander(a))||incFocusDate(b)-incFocusDate(a);}
const incReportsFocusBase=incidentReports;
incidentReports=function(){
 if(selectedIncidentGroup()!=='In focus')return incReportsFocusBase.apply(this,arguments);
 const keep=selectedIncidentGroup;let all;selectedIncidentGroup=()=>'ALL';
 try{all=incReportsFocusBase.apply(this,arguments);}finally{selectedIncidentGroup=keep;}
 return all.filter(r=>incInFocus(r.item)).sort((a,b)=>incFocusRank(a.item,b.item)).slice(0,FOCUS_MAX);};
const crisisIncidentsFocus=crisisIncidents;
crisisIncidents=function(){const h=crisisIncidentsFocus.apply(this,arguments);if(selectedIncidentGroup()!=='In focus')return h;
 const rows=incidentReports(),nS=rows.filter(r=>incIsSantander(r.item)).length,CARD='<article class="tile intel-card fact-brief geopolitics-brief neutral incident-brief">';
 let out=h.replace(/(<h3 class="section">In focus <span class="meta">[^<]*<\/span><\/h3>)/,'$1<p class="meta inc-focus-note">Santander and likely in scope: every Santander incident on record (outages, cyber, fraud, conduct), whatever its rating, and incidents at shared infrastructure Santander’s customers use, such as Redsys or Pix; routine news such as tax votes, labour talks or appointments is left out. Other banks and providers: high-impact incidents in this edition (Watch, High or Critical). Newest first in each group.</p>');
 const at=n=>{let i=-1;for(let k=0;k<=n;k++){i=out.indexOf(CARD,i+1);if(i<0)return -1;}return i;};
 const h4=t=>'<h4 class="inc-focus-group">'+t+'</h4>';
 const iO=nS<rows.length?at(nS):-1;if(iO>=0)out=out.slice(0,iO)+h4('Other banks and providers · '+(rows.length-nS))+out.slice(iO);
 const iS=nS?at(0):-1;if(iS>=0)out=out.slice(0,iS)+h4('Santander and likely in scope · '+nS)+out.slice(iS);
 return out;};

/* ===== Incidents: status flag (16 Dec 2026). Every incident card shows Active, Resolved or TBD (Incident Status column in
   Signals and Bank incidents). Active = still unfolding; Resolved = restored or closed with nothing open; TBD = not confirmed
   or no update since the first reports. Blank status reads TBD. Incidents where Santander is likely in scope though not named
   (Santander Scope column) say why under the byline. ===== */
const INC_STATE={active:['Active','inc-state-active'],resolved:['Resolved','inc-state-resolved'],tbd:['TBD','inc-state-tbd']};
function incState(it){const k=String(it&&it.incidentStatus||'').trim().toLowerCase();return INC_STATE[k]||INC_STATE.tbd;}
function incStateBadge(it){const [l,c]=incState(it);return '<span class="inc-state '+c+'" title="Incident status: '+l+'">'+l+'</span>';}
const incidentCardState=incidentCard;
incidentCard=function(item,classification,full){let h=incidentCardState.apply(this,arguments);
 h=h.replace('<div class="incident-byline">','<div class="incident-byline">'+incStateBadge(item)+' ');
 if(item.santanderScope)h=h.replace(/(<div class="incident-byline">[\s\S]*?<\/div>)/,'$1<p class="inc-scope"><b>Santander likely in scope.</b> '+esc(item.santanderScope)+'</p>');
 return h;};

/* ===== Key topics: overview first (16 Dec 2026). Every topic page opens on a one-line-per-item overview, grouped in
   sections (Geopolitics: its briefing groups; Physical: one row per hazard; the signal topics: by theme). A row opens the
   card shown before; "View more" or "Read more" in the card gives the full detail. Rows keep their open state across
   re-renders; "Expand all" opens every row. ===== */
const KT_OPEN=new Set();
function ktTheme(topic,s,text){
 if(/^Cyber/.test(topic)){const t=[].concat(s&&s.incidentTags||[]).join(' ')+' '+text;
  if(/deep ?fake|\bAI\b|voice clon/i.test(t))return 'AI-enabled fraud';
  if(/scam|Pix|diverted|stolen funds|wire/i.test(t))return 'Fraud';
  if(/claim|leak|data|breach|exfiltrat|cards? exposed/i.test(t))return 'Data leaks and claims';
  if(/fraud/i.test(t))return 'Fraud';
  return 'Attacks and outages';}
 return s&&(s.relevance==='direct'||s.santanderScope||s.direct===true)?'Santander':'Peers, providers and sector';}
const KT_THEME_ORDER=['Santander','Attacks and outages','Data leaks and claims','Fraud','AI-enabled fraud','Peers, providers and sector'];
function ktRow(key,title,flag,date,line,body){
 return '<details class="kt-item" data-kt="'+esc(key)+'"'+(KT_OPEN.has(key)?' open':'')+'><summary class="kt-row"><span class="kt-caret" aria-hidden="true"></span><b class="kt-title">'+esc(title)+'</b>'+
  (flag?'<span class="kt-flag'+(/new|update/i.test(flag)?' kt-new':'')+'">'+esc(flag)+'</span>':'')+(date?'<time>'+esc(date)+'</time>':'')+(line?'<span class="kt-line">'+esc(line)+'</span>':'')+'</summary><div class="kt-body">'+body+'</div></details>';}
const crisisIntelOverview=crisisIntel;
crisisIntel=function(topic){const html=crisisIntelOverview(topic);
 if(!executiveRiskTypes.includes(topic)||typeof document==='undefined')return html;
 const T=document.createElement('template');T.innerHTML=html;const C=T.content,txt=el=>el?el.textContent.replace(/\s+/g,' ').trim():'';let n=0;
 // Geopolitics: each briefing card becomes a row inside its group
 C.querySelectorAll('.geo-group:not(.ph-topic) > article.geopolitics-brief').forEach(a=>{const title=txt(a.querySelector('h3'));
  const fr=a.querySelector('.crisis-freshness'),flag=txt(fr&&fr.querySelector('.status')),date=txt(fr&&fr.querySelector('time'));
  const kp=[...a.querySelectorAll('.geopolitics-metrics > div')].slice(0,2).map(d=>txt(d.querySelector('dt'))+': '+txt(d.querySelector('dd'))).join(' · ');
  const line=kp||txt(a.querySelector('.geopolitics-summary')).replace(/^Executive summary\s*/,'').slice(0,150);
  const w=document.createElement('div');w.innerHTML=ktRow(topic+'|'+title,title,flag,date,line,'');const d=w.firstChild;a.replaceWith(d);d.querySelector('.kt-body').appendChild(a);n++;});
 // Physical: each hazard keeps its heading and line; its incidents and news open on demand
 C.querySelectorAll('.ph-topic').forEach(sec=>{const sp=sec.querySelector(':scope > .ph-split');if(!sp)return;const title=txt(sec.querySelector('h3'));
  const counts=[...sp.querySelectorAll('.ph-col > h4')].map(txt).join(' · ');
  const w=document.createElement('div');w.innerHTML=ktRow(topic+'|'+title,'Incidents and outlook','',counts,'','');const d=w.firstChild;sp.replaceWith(d);d.querySelector('.kt-body').appendChild(sp);n++;});
 // signal topics: the cards are regrouped by theme, one row each
 const cards=[...C.querySelectorAll('.brief-group .brief-grid > article.brief-card')];
 if(cards.length){const groups={};
  cards.forEach(a=>{const title=txt(a.querySelector('h4')),s=signals.find(x=>(x.shortTitle||x.title)===title||x.title===title);
   const th=ktTheme(topic,s,title+' '+txt(a.querySelector('p')));(groups[th]=groups[th]||[]).push(ktRow(topic+'|'+title,title,txt(a.querySelector('.brief-flag')),txt(a.querySelector('.brief-card-meta time')),'','<div class="kt-card">'+a.outerHTML+'</div>'));n++;});
  const out=document.createElement('div');out.className='kt-sections';
  out.innerHTML=Object.keys(groups).sort((a,b)=>KT_THEME_ORDER.indexOf(a)-KT_THEME_ORDER.indexOf(b)).map(g=>'<section class="kt-section"><h3>'+esc(g)+' <span class="meta">'+groups[g].length+'</span></h3>'+groups[g].join('')+'</section>').join('');
  const first=C.querySelector('.brief-group');first.replaceWith(out);C.querySelectorAll('.brief-group').forEach(x=>{if(x.querySelector('.brief-card'))x.remove();});}
 if(n){const bar='<div class="kt-overview-bar"><span><b>Overview</b> · '+n+' items monitored · open a row for its card, then “View more” or “Read more” for the detail</span><button type="button" class="kt-all" data-kt-all>'+(n&&KT_OPEN.size>=n?'Collapse all':'Expand all')+'</button></div>';
  const ex=C.querySelector('.topic-exec');if(ex)ex.insertAdjacentHTML('afterend',bar);}
 return T.innerHTML;};
document.addEventListener('toggle',e=>{const d=e.target;if(!(d instanceof HTMLDetailsElement)||!d.matches('.kt-item,.kt-sub'))return;if(d.matches('.kt-sub')){d.open?KT_SUB_OPEN.add(d.dataset.ks):KT_SUB_OPEN.delete(d.dataset.ks);}else{d.open?KT_OPEN.add(d.dataset.kt):KT_OPEN.delete(d.dataset.kt);}
 const all=[...document.querySelectorAll('details.kt-item,details.kt-sub')],b=document.querySelector('[data-kt-all]');if(b)b.textContent=all.every(x=>x.open)?'Collapse all':'Expand all';},true);
document.addEventListener('click',e=>{const b=e.target.closest('[data-kt-all]');if(!b)return;e.preventDefault();const all=[...document.querySelectorAll('details.kt-item,details.kt-sub')],open=!all.every(x=>x.open);all.forEach(x=>{x.open=open;});});
document.addEventListener('click',e=>{const b=e.target.closest('[data-kt-active]');if(!b)return;e.preventDefault();KT_ACTIVE=!KT_ACTIVE;render();},true);

/* ===== Middle East timeline: sources against each milestone (16 Dec 2026). A fact line in the Briefs sheet may end with
   " ‖ " and the labels of its sources ("; "-separated), matched to the brief's Sources column. The references are taken off
   the text everywhere it is shown, and the timeline gets a Sources cell on each row listing every outlet for that point. ===== */
const ME_ROW_SRC={},ME_SRC_OPEN=new Set();
const ME_REL={A:['A','Official record'],B:['B','Established news outlet'],C:['C','Secondary or specialist'],D:['D','Unverified']};
function meReliability(outlet){const rows=typeof RM_BOOK!=='undefined'&&RM_BOOK?rmRecords(RM_BOOK,'Source reliability'):[];
 const r=rows.find(x=>String(x.Outlet).trim().toLowerCase()===String(outlet).trim().toLowerCase());return r&&ME_REL[String(r.Rating).trim()]?[...ME_REL[String(r.Rating).trim()],r.Basis||'']:null;}
// headline from the article link (its slug), else the desk's note; the date from the note, else from the link
function meHeadline(url,note){let slug='';try{const parts=new URL(url).pathname.split('/').filter(Boolean);slug=[...parts].reverse().find(p=>/[a-z]-[a-z]/i.test(p)&&!/^nx-s1|^liveblog|^\d+$/.test(p))||'';}catch(e){}
 slug=slug.replace(/\.(html?|php)$/i,'').replace(/-?\d{5,}$/,'').replace(/^\d+-/,'').replace(/-/g,' ').trim();
 return slug&&slug.split(' ').length>=3?[slug.charAt(0).toUpperCase()+slug.slice(1),true]:[note,false];}
function meSourceList(src){return '<div class="me-src-wrap"><ol class="me-src-list">'+src.map(([label,url])=>{const i=String(label).indexOf(' · '),outlet=i<0?label:label.slice(0,i),note=i<0?'':label.slice(i+3);
 const dm=/\(([^)]*\d[^)]*)\)/.exec(note),um=/\/(20\d\d)[\/-](\d{2})[\/-](\d{2})\//.exec(url),date=dm?dm[1]:um?displayDate(um[1]+'-'+um[2]+'-'+um[3]):'';
 const [head,fromLink]=meHeadline(url,note.replace(/\s*\([^)]*\)\s*$/,'')||outlet),rel=meReliability(outlet);let host='';try{host=new URL(url).hostname.replace(/^www\./,'');}catch(e){}
 return '<li><div class="me-src-top"><b class="me-src-outlet">'+esc(outlet)+'</b>'+(rel?'<span class="me-rel me-rel-'+rel[0]+'" title="'+esc(rel[2])+'">Reliability '+rel[0]+' · '+esc(rel[1])+'</span>':'<span class="me-rel me-rel-n">Not rated</span>')+(date?'<time>'+esc(date)+'</time>':'')+'</div>'+
  '<a class="me-src-head" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(head)+' ↗</a>'+
  '<div class="me-src-meta">'+esc(host)+(fromLink?' · headline from the article link':'')+(note&&fromLink?' · desk note: '+esc(note):'')+(rel&&rel[2]?' · '+esc(rel[2]):'')+'</div></li>';}).join('')+'</ol>'+meSourceCheck(src)+'</div>';}
// the source check beside the list: how well the milestone is backed, from the outlets' ratings and dates
function meSourceCheck(src){const rs=src.map(([l])=>{const i=String(l).indexOf(' · ');return (meReliability(i<0?l:l.slice(0,i))||['?'])[0];});
 const n=k=>rs.filter(x=>x===k).length,best=['A','B','C','D'].find(k=>n(k))||'?';
 const verdict=n('A')?['Official record','A']:n('B')>=2||(n('B')&&src.length>=2)?['Corroborated · '+src.length+' outlets','B']:n('B')?['One established outlet','B']:n('C')>=2?['Secondary sources only','C']:n('C')?['One secondary source','C']:['Single unverified source','D'];
 const ds=src.map(([l,u])=>{const m=/\((\d{1,2} [A-Z][a-z]{2})\)/.exec(l)||(/\/(20\d\d)[\/-](\d{2})[\/-](\d{2})\//.exec(u)?[0,displayDate(/\/(20\d\d)[\/-](\d{2})[\/-](\d{2})\//.exec(u).slice(1).join('-'))]:null);return m?m[1]:'';}).filter(Boolean);
 const span=[...new Set(ds)];
 const bar=['A','B','C','D'].filter(k=>n(k)).map(k=>'<i class="me-rel-'+k+'" style="flex:'+n(k)+'" title="'+n(k)+' rated '+k+'">'+k+(n(k)>1?' ×'+n(k):'')+'</i>').join('');
 return '<aside class="me-check"><div class="me-check-h">Source check</div><p class="me-verdict me-v-'+verdict[1]+'">'+esc(verdict[0])+'</p>'+
  '<dl><div><dt>Outlets</dt><dd>'+src.length+'</dd></div><div><dt>Highest rating</dt><dd>'+esc(best)+(ME_REL[best]?' · '+esc(ME_REL[best][1]):'')+'</dd></div>'+(span.length?'<div><dt>Reported</dt><dd>'+esc(span.length>2?span[0]+' – '+span[span.length-1]:span.join(', '))+'</dd></div>':'')+'</dl>'+
  '<div class="me-mix" aria-label="Rating mix">'+bar+'</div><p class="me-scale">A official · B established outlet · C secondary · D unverified</p></aside>';}
document.addEventListener('click',e=>{const b=e.target.closest('[data-me-src]');if(!b)return;e.preventDefault();const k=b.dataset.meSrc,open=b.getAttribute('aria-expanded')!=='true';
 open?ME_SRC_OPEN.add(k):ME_SRC_OPEN.delete(k);b.setAttribute('aria-expanded',String(open));const tbl=b.closest('table');const row=tbl&&[...tbl.querySelectorAll('[data-me-src-row]')].find(x=>x.dataset.meSrcRow===k);if(row)row.hidden=!open;});
function meSplitRefs(){(geopoliticsBriefs||[]).forEach(b=>{(b[3]||[]).forEach(f=>{if(!Array.isArray(f))return;const i=String(f[1]||'').indexOf(' ‖ ');
 if(i<0)return;ME_ROW_SRC[b[1]+'|'+f[0]]=f[1].slice(i+3).split(/\s*;\s*/).filter(Boolean);f[1]=f[1].slice(0,i);});});}
meSplitRefs();
middleEastFacts=function(facts,sources){
 meSplitRefs();
 const angles=[['United States','us','US'],['Iran','ir','Iran'],['Israel','il','Israel'],['Regional impacts and diplomacy','rg','Region']];
 const year=crisisEdition.date.slice(0,4),byLabel=Object.fromEntries((sources||[]).map(s=>[String(s[0]).trim(),s]));
 const brief=(geopoliticsBriefs||[]).find(b=>b[4]===sources)||(geopoliticsBriefs||[]).find(b=>b[1]==='Middle East conflict');
 const when=label=>{const d=briefingDate(label);if(d)return d;
  let m=/^(?:Early |Mid |Late )?([A-Za-z]{3})(?: (\d{4}))?\b/.exec(label);
  return m&&monthNumbers[m[1]]?(m[2]||year)+'-'+monthNumbers[m[1]]+'-'+(/^Late/.test(label)?'25':/^Mid/.test(label)?'15':'01'):'';};
 const rows=facts.map(([full,copy])=>{const a=angles.find(([n])=>full.startsWith(n+' :: '));if(!a)return null;const label=full.slice(a[0].length+4);
  let c=String(copy||''),refs=(brief&&ME_ROW_SRC[brief[1]+'|'+full])||[];const k=c.indexOf(' ‖ ');if(k>=0){refs=c.slice(k+3).split(/\s*;\s*/);c=c.slice(0,k);}
  return {a,label,copy:c,d:when(label),src:refs.map(r=>byLabel[r.trim()]).filter(Boolean)};}).filter(Boolean);
 const ahead=rows.filter(r=>r.d>crisisEdition.date).sort((x,y)=>x.d.localeCompare(y.d)),past=rows.filter(r=>!(r.d>crisisEdition.date)).sort((x,y)=>y.d.localeCompare(x.d));
 const tr=r=>{const i=r.label.indexOf(' · '),d=i<0?r.label:r.label.slice(0,i),topic=i<0?'':r.label.slice(i+3),k='me|'+r.a[0]+'|'+r.label,open=ME_SRC_OPEN.has(k);
  const btn=r.src.length?'<button type="button" class="me-src-btn" data-me-src="'+esc(k)+'" aria-expanded="'+open+'">'+(r.src.length===1?'1 source':r.src.length+' sources')+'<span class="me-chev" aria-hidden="true"></span></button>':'<span class="meta">No source linked</span>';
  return '<tr class="me-'+r.a[1]+'" data-angle="'+r.a[1]+'"><td class="me-d">'+esc(d)+'</td><td><span class="me-pill">'+esc(r.a[2])+'</span></td><td class="me-t">'+esc(topic)+'</td><td>'+esc(r.copy)+'</td><td class="me-src">'+btn+'</td></tr>'+
   (r.src.length?'<tr class="me-src-row me-'+r.a[1]+'" data-me-src-row="'+esc(k)+'"'+(open?'':' hidden')+'><td colspan="5">'+meSourceList(r.src)+'</td></tr>':'');};
 const used=angles.filter(([n])=>rows.some(r=>r.a[0]===n));
 const key='<p class="me-key">'+used.map(([n,k])=>'<span class="me-'+k+'"><span class="me-dot" aria-hidden="true"></span>'+esc(n)+'</span>').join('')+'</p>';
 const SHOW=8,head='<thead><tr><th scope="col">Date</th><th scope="col">Angle</th><th scope="col">Topic</th><th scope="col">What happened</th><th scope="col" class="me-src-h">Sources</th></tr></thead>';
 const grp=(l,rs)=>'<tbody><tr class="me-sec"><th colspan="5" scope="rowgroup">'+l+'</th></tr>'+rs.map(tr).join('')+'</tbody>';
 const list='<div class="me-wrap"><table class="me-table">'+head+(ahead.length?grp('Coming up',ahead):'')+grp('Latest first',past.slice(0,SHOW))+'</table></div>'+
  (past.length>SHOW?'<details class="me-more"><summary>Earlier events ('+(past.length-SHOW)+')</summary><div class="me-wrap"><table class="me-table">'+head+grp('Earlier',past.slice(SHOW))+'</table></div></details>':'');
 const impact='<section class="conflict-angle"><h4>Banking relevance</h4><p>The exposure channels are sanctions screening of affected entities and vessels, payment and correspondent routes, and shipping or energy exposures if disruption persists. The edition records no direct Santander impact.</p></section>';
 return '<div class="conflict-angles me-timeline">'+key+list+impact+'</div>'+
  '<details><summary>All sources</summary>'+sources.map(documentLink).join('')+'</details>';};

/* ===== Monitored topics (16 Dec 2026): the intelligence sequence. The desk adds a topic to monitor (Workshop → Topics: name,
   the key topic it sits under, a description, search terms and a section); the page retrieves what the file already holds for
   it: items tagged with the topic, and items whose text contains one of its search terms, across this edition's signals,
   earlier editions, the research log (2026 Signals), the bank-incident register and the calendar. Retrieval reads the data in
   this file only; new information arrives through the edition refresh (POLICY §3b). Each active topic is a row on its Key
   topics page; the Workshop downloads an HTML extract. ===== */
function monTopics(parent){return (DB.topics||[]).filter(t=>t.status!=='retired'&&(!parent||t.parent===parent));}
function monTermRe(t){const terms=(t.terms||[]).map(x=>String(x).trim()).filter(x=>x.length>=2);
 return terms.length?new RegExp('(^|[^\\p{L}\\p{N}])('+terms.map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')(?=$|[^\\p{L}\\p{N}])','iu'):null;}
function monRetrieve(t){
 const re=monTermRe(t),out=[],seen=new Set(),norm=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim().slice(0,90);
 const add=(o,text,tagged)=>{let why='';if(tagged)why='Tagged';else if(re){const m=re.exec(text);if(m)why='Term: '+m[2];}if(!why)return;
  const k=norm(o.title),u=o.url?String(o.url).replace(/[#?].*$/,''):'';if(!k||seen.has(k)||(u&&seen.has(u)))return;seen.add(k);if(u)seen.add(u);out.push({...o,why});};   // one story once: same headline or same article
 const sigs=[...(signals||[]),...((typeof previousSignals!=='undefined'&&previousSignals)||[])],ids=new Set();
 sigs.forEach(s=>{if(ids.has(s.id))return;ids.add(s.id);const cur=signals.includes(s);
  add({kind:cur?'This edition':'Earlier edition',id:s.id,date:String(s.published||'').slice(0,10)||s.date,title:s.shortTitle||s.title,text:s.text,level:s.level,source:s.source,url:(s.sources&&s.sources[0]&&s.sources[0][1])||'',sources:s.sources||[],open:cur?'#crisis/incident/'+s.id:''},
   [s.title,s.shortTitle,s.text,(s.tags||[]).join(' '),(s.entity||[]).join(' '),(s.thirdParties||[]).join(' '),s.place].join(' '),(s.deskTopics||[]).includes(t.name));});
 (crisisEdition.victims||[]).forEach(v=>add({kind:'Bank incident',id:v.id,date:v.date,title:v.title+(v.type?' · '+v.type:''),text:v.text,level:'',source:v.source,url:((v.sources||[])[0]||[])[1]||'',sources:v.sources||[],open:''},[v.title,v.text,v.type,v.place,v.reason].join(' ')));
 (crisisEdition.events||[]).forEach(e=>add({kind:'Calendar',id:e.id,date:e.date||e.dateLabel,title:e.title,text:e.text,level:'',source:e.source,url:((e.sources||[])[0]||[])[1]||'',sources:e.sources||[],open:''},[e.title,e.text,e.place].join(' ')));
 libRows('log').forEach(x=>add({kind:'Research log',id:x.id,date:x.date,title:x.headline,text:x.crisis,level:x.severity,source:x.source,url:x.url,sources:x.url?[[x.source||'Source',x.url]]:[],open:'',verified:x.verified},[x.headline,x.crisis,x.entity,x.sub,x.region].join(' ')));
 const dkey=o=>{const d=String(o.date||'');return /^\d{4}-\d{2}-\d{2}/.test(d)?d.slice(0,10):(Date.parse(d)?new Date(Date.parse(d)).toISOString().slice(0,10):'');};
 out.forEach(o=>{o.iso=dkey(o);});
 return out.sort((a,b)=>String(b.iso).localeCompare(String(a.iso)));}
function monItemHTML(o){const lvl=o.level?'<span class="mon-lvl mon-'+esc(String(o.level).toLowerCase())+'">'+esc(o.level)+'</span>':'';
 return '<li><div class="mon-item-top"><time>'+esc(o.iso?displayDate(o.iso):(o.date||'Undated'))+'</time><span class="mon-kind">'+esc(o.kind)+'</span>'+lvl+'<span class="mon-why">'+esc(o.why)+'</span></div>'+
  (o.open?'<a class="mon-title" href="'+esc(o.open)+'">'+esc(o.title)+'</a>':'<b class="mon-title">'+esc(o.title)+'</b>')+(o.url?' '+libLink(o.source||'Source',o.url):(o.source?' <span class="meta">'+esc(o.source)+'</span>':''))+'</li>';}
function monTopicRows(parent){const ts=monTopics(parent);if(!ts.length)return '';const groups={};
 ts.forEach(t=>{const items=monRetrieve(t),last=items[0],sec=t.section||'Monitored topics';
  const line=(t.description?t.description+' · ':'')+items.length+' item'+(items.length===1?'':'s')+' retrieved'+((t.terms||[]).length?' · terms: '+t.terms.join(', '):'');
  const body='<div class="mon-body"><ol class="mon-list">'+items.slice(0,10).map(monItemHTML).join('')+'</ol>'+(items.length>10?'<p class="meta">'+(items.length-10)+' more in the HTML extract and All Signals.</p>':'')+(items.length?'':'<p class="meta">Nothing in the file matches this topic yet.</p>')+'</div>';
  (groups[sec]=groups[sec]||[]).push(ktRow(parent+'|mon|'+t.name,t.name,'Monitored',last&&last.iso?displayDate(last.iso):'',line,body));});
 return Object.keys(groups).map(g=>'<section class="kt-section kt-monitored"><h3>'+esc(g)+' <span class="meta">'+groups[g].length+'</span></h3>'+groups[g].join('')+'</section>').join('');}
const crisisIntelMon=crisisIntel;
const monKey=v=>String(v||'').toLowerCase().replace(/[^a-z0-9à-ÿ]+/g,' ').trim();
// Most of what a monitored topic retrieves is news: its reports sit in the News tab. Intelligence only notes the topic, on the
// briefing it belongs to (Topics sheet, "Part of Briefing"), or in one line under the overview.
crisisIntel=function(topic){let h=crisisIntelMon(topic);if(!executiveRiskTypes.includes(topic)||!monTopics(topic).length||typeof document==='undefined')return h;
 const T=document.createElement('template');T.innerHTML=h;const rows=new Map([...T.content.querySelectorAll('details.kt-item')].map(d=>[monKey((d.querySelector('.kt-title')||{}).textContent),d]));const loose=[];
 monTopics(topic).forEach(t=>{const n=monRetrieve(t).length,chip='<button type="button" class="kt-flag kt-mon" data-kt-view="news" title="'+esc(t.description||t.name)+'">Monitored: '+esc(t.name)+' · '+n+' in Signals</button>';
  const d=t.briefing&&rows.get(monKey(t.briefing));if(d){const ln=d.querySelector('summary .kt-line'),sm=d.querySelector('summary');if(ln)ln.insertAdjacentHTML('afterbegin',chip);else if(sm)sm.insertAdjacentHTML('beforeend','<span class="kt-line">'+chip+'</span>');}else loose.push(chip.replace('>Monitored: ','>'));});
 if(loose.length){const bar=T.content.querySelector('.kt-overview-bar');const line='<p class="kt-mon-line"><span class="meta">Monitored topics</span> '+loose.join(' ')+'</p>';if(bar)bar.insertAdjacentHTML('afterend',line);}
 return T.innerHTML;};

/* ===== Shell integrity: links on the page may only go to the web (https/http), e-mail or a place in this page. A link of any
   other kind (a script, data, file or blob address) that reached the data by mistake is disarmed when the page renders. ===== */
const renderLinkGuard=render;
render=function(){renderLinkGuard.apply(this,arguments);document.querySelectorAll('a[href]').forEach(a=>{const h=a.getAttribute('href').trim();
 if(!/^(https?:|mailto:|#)/i.test(h)&&!(/^blob:/i.test(h)&&a.closest('[id$="-workshop-root"]'))){a.removeAttribute('href');a.classList.add('link-disarmed');a.title='Link removed: not a web address';}});};


/* ===== Key topics: Intelligence | News (16 Dec 2026). Each topic page has two tabs instead of a news list at the bottom.
   Intelligence: the desk's briefings and monitored topics, as before. News: every report on the topic (this edition's signals and the
   research log), one story once, nested the same way: sections → a row per report → its card → "Read more" for the full record. ===== */
const KT_VIEW={};let KT_VIEW_FORCE='';
// one deep, warm tone per topic, chosen to sit on the paper background: oxblood, mulberry, aubergine, ochre, pine, moss
const KT_COL={'Geopolitics':'#8C3B2E','Reputational & conduct':'#6B3A5C','Cyber, Fraud & AI-related risks':'#4B3A6E','Third parties':'#8A6222','Operational':'#2E5E4E','Physical & Environmental':'#5A6B2E'};
const ktView=topic=>KT_VIEW_FORCE||KT_VIEW[topic]||'summary';
let KT_ACTIVE=false;const KT_SUB_OPEN=new Set();
const KT_NEWS_ALL=new Set();
const ktKey=t=>String(t||'').toLowerCase().replace(/[^a-z0-9à-ÿ]+/g,' ').trim().slice(0,70);
const ktUrlKey=u=>String(u||'').replace(/[#?].*$/,'').replace(/\/$/,'').toLowerCase();
function ktNewsSection(topic,text,s){
 if(topic==='Geopolitics')return /elect|vote|ballot|political|congress|parliament|investiture|candidate|policy signal/i.test(text)?'Elections':'Wars & trade';
 if(/^Physical/.test(topic))return /El Ni/i.test(text)?'El Niño 2026–27':/quake|tsunami/i.test(text)?'Earthquakes':/fire|heat|drought/i.test(text)?'Wildfires':/flood|storm|landslide|rain|hurricane|cyclone|typhoon/i.test(text)?'Floods, storms and landslides':'Other events';
 return ktTheme(topic,s,text);}
const KT_NEWS_ORDER=['Wars & trade','Elections','El Niño 2026–27','Floods, storms and landslides','Wildfires','Earthquakes','Other events',...KT_THEME_ORDER];
function ktNewsItems(topic,shown){
 const out=[],seenT=new Set(shown.titles),seenU=new Set(shown.urls);
 const take=(o)=>{const k=ktKey(o.title),us=o.urls.map(ktUrlKey).filter(Boolean);if(!k||seenT.has(k)||us.some(u=>seenU.has(u)))return;seenT.add(k);us.forEach(u=>seenU.add(u));out.push(o);};
 executiveSignals().filter(x=>matchesCrisisTopic(x,topic)).sort(newestSignalFirst).forEach(x=>{const title=x.shortTitle||x.title;
  take({kind:'New this edition',title,date:String(x.published||x.date||'').slice(0,10),level:x.level,text:x.text||'',why:x.reason||'',who:[[].concat(x.entity||[]).join(', '),[].concat(x.place||[]).join(', ')].filter(Boolean).join(' · '),
   src:(x.sources||[]).slice(0,3),urls:(x.sources||[]).map(z=>z[1]),open:x.id,s:x});});
 const sig=new Map();[...signals,...(typeof previousSignals!=='undefined'?previousSignals:[])].forEach(x=>(x.sources||[]).forEach(z=>{const u=ktUrlKey(z[1]);if(u&&!sig.has(u))sig.set(u,x.id);}));
 (typeof libRows==='function'?libRows('log'):[]).filter(x=>ARCH_RISK[x.category]===topic).forEach(x=>{const u=ktUrlKey(x.url);
  take({kind:'Research log',title:x.headline,date:rmAsDate(x.date)||String(x.date||'').slice(0,10),level:x.severity,text:'',why:x.crisis||'',who:[x.entity,x.region].filter(Boolean).join(' · '),
   sub:x.sub,src:x.url?[[x.source||'Source',x.url]]:[],urls:[x.url],open:u&&sig.get(u)||'',unverified:!libVerified(x.verified),s:{relevance:/Santander/i.test([x.entity,x.headline,x.category].join(' '))?'direct':''}});});
 return out.sort((a,b)=>String(b.date).localeCompare(String(a.date)));}
const ktSigRow=(html,o)=>o.open&&/^[RT]\d/.test(String(o.open))&&(o.kind==='New this edition'||o.kind==='This edition')?html.replace('<details class="kt-item"','<details class="kt-item kt-is-new" data-sig="'+esc(o.open)+'"'):html;
function ktNewsCard(o){const d=/^\d{4}-\d{2}-\d{2}$/.test(o.date)?displayDate(o.date):(o.date||'Undated');
 return '<div class="kt-card"><article class="brief-card kt-news-card">'+
  (o.who?'<p class="meta">'+esc(o.who)+(o.sub?' · '+esc(o.sub):'')+'</p>':'')+(o.text?'<p>'+esc(o.text)+'</p>':'')+(o.why?'<p><b>Why it matters.</b> '+esc(o.why)+'</p>':'')+(o.match?'<p class="meta">Retrieved by the monitored topic · '+esc(o.match)+'</p>':'')+
  '<div class="lib-tags">'+(o.level?'<span class="status '+libSevTone(o.level)+'"><span class="dot"></span>'+esc(o.level)+'</span>':'')+o.src.map(([n,u])=>libLink(n,u)).join('')+(o.unverified?'<span class="lib-unverified">Unverified</span>':'')+'</div>'+
  (o.open?'<div class="brief-more-wrap"><button class="link" data-open="'+esc(o.open)+'">Read more →</button></div>':'')+'</article></div>';}
function monToNews(r){const sig=new Set([...signals,...(typeof previousSignals!=='undefined'?previousSignals:[])].map(x=>x.id)),log=r.kind==='Research log';
 const src=(r.sources&&r.sources.length?r.sources:r.url?[[r.source||'Source',r.url]]:[]).slice(0,3);
 return {kind:r.kind,title:r.title,date:r.iso||String(r.date||''),level:r.level||'',text:log?'':(r.text||''),why:log?(r.text||''):'',who:'',match:r.why,src,urls:src.map(z=>z[1]),
  open:sig.has(r.id)||/^(BV|E)\d/.test(String(r.id))?r.id:'',unverified:r.verified!==undefined&&!libVerified(r.verified)};}
function ktMonGroups(topic){return monTopics(topic).map(t=>({t,items:monRetrieve(t).map(monToNews)}));}
/* Signals tab (16 Dec 2026, desk sketch): every report on the topic, grouped by key area and then by sub-area, e.g.
   Middle East conflict › Political landscape | Diplomacy & ceasefire negotiations | Attacks & escalation (regional) | Oil prices.
   Monitored-topic reports sit in the area they belong to and keep their "Monitored" label. */
const KT_ME=/Iran|Israel|Gaza|Hormuz|Houthi|Red Sea|Lebanon|Hezbollah|Riyadh|Saudi|Qatar|Kuwait|Bahrain|Gulf|Middle East|Syria|Iraq|Yemen|CENTCOM|IRGC|Tehran|Netanyahu|Eisenkot|Khamenei|Iron Gate|ADNOC|\bNPT\b|Supreme Leader|Brent|tanker|seafarer/i;
const KT_AREA_ORDER={
 'Geopolitics':['Middle East conflict','Russia–Ukraine war','China and Taiwan','Elections and politics','Trade, sanctions and other'],
 'Geopolitics:sub':['Political landscape','Diplomacy & ceasefire negotiations','Attacks & escalation (regional)','Oil prices','Diplomacy & peace talks','Attacks & escalation','Sanctions, assets & financing','Hybrid threats in Europe','Europe','Latin America','United States','Other'],
 'Reputational & conduct':['AML and sanctions','Fines and enforcement','Data protection','Other conduct'],
 'Third parties':['Outages','Regulation and oversight','Other'],
 'Operational':['App and online banking outages','Payment systems','Other']};
function ktArea(topic,o){const t=[o.title,o.sub,o.who,o.why,o.text,o.mon].join(' ');
 if(topic==='Geopolitics'){
  if(/Taiwan|APEC|Pacific drills|Beijing|\bChina\b/i.test(t))return ['China and Taiwan',''];
  const h=[o.title,o.sub].join(' ');   // the sub-area follows the headline and its category, not the commentary
  if(KT_ME.test(t))return ['Middle East conflict',/Brent|oil price|oil edges|oil shock|oil supplies|crude|OPEC|LNG|barrel|\/bbl|pipeline capacity|mb\/d/i.test(o.title)?'Oil prices':/ceasefire|talks|negotiat|proposal|diplomac|mediat|truce|envoy|peace/i.test(h)?'Diplomacy & ceasefire negotiations':
   /strike|attack|missile|drone|mine|tanker|blockade|escalat|kill|bomb|shipping|seafarer|ablaze|surveillance|deterrence|carrier|airbase|Hormuz|transits|closed/i.test(h)?'Attacks & escalation (regional)':'Political landscape'];
  if(/Russia|Ukrain|Kremlin|Putin|Zelensk|Moldova|Crimea|Rasperia|cable sabotage|Geran|Jersey airspace|drone sighting/i.test(t))return ['Russia–Ukraine war',/talks|peace|negotiat|guarantee|summit/i.test(h)?'Diplomacy & peace talks':
   /sanction|frozen|assets|loan|financ|Raiffeisen|exit/i.test(h)?'Sanctions, assets & financing':/cable|airspace|drone sighting|Moldova|hybrid|sabotage/i.test(h)?'Hybrid threats in Europe':'Attacks & escalation'];
  if(/elect|vote|run-?off|sworn in|president|\bPM\b|midterm|municipal|council seats|majority|transition|budget|parliament|government/i.test(t))return ['Elections and politics',
   /German|AfD|Saxony|Berlin|Rhineland|Baden|Mecklenburg|France|French|Paris|Spain|Andalusia|\bPP\b|Vox|\bUK\b|Burnham|Reform|Portugal|Poland|Finland|Europe/i.test(t)?'Europe':/Peru|Colombia|Chile|Brazil|Lula|Venezuela|Mexico|Argentina|Kast|Uruguay/i.test(t)?'Latin America':/\bUS\b|midterm|House|Senate|Democrats|Republican/i.test(t)?'United States':'Other'];
  return ['Trade, sanctions and other',''];}
 if(/^Physical/.test(topic))return [ktNewsSection(topic,t,o.s),''];
 const who=(o.s&&o.s.relevance==='direct')||/Santander/i.test(t)?'Santander':'Other banks and sector';
 if(/^Cyber/.test(topic)){const th=ktTheme(topic,o.s,t);return [th==='Santander'||th==='Peers, providers and sector'?'Attacks and outages':th,who];}
 if(/^Reputational/.test(topic))return [/AML|BSA|sanction|OFAC|Sepblac|\b311\b|\bSAR\b|crypto/i.test(t)?'AML and sanctions':/data protection|GDPR|privacy/i.test(t)?'Data protection':/fine|penalt|suspension|enforcement|tally/i.test(t)?'Fines and enforcement':'Other conduct',who];
 if(topic==='Third parties')return [/outage|\bdown\b|disrupt/i.test(t)?'Outages':/regulat|DORA|CTP|oversight|guidance|supervis|cooperation|exercise/i.test(t)?'Regulation and oversight':'Other',who];
 if(topic==='Operational')return [/Pix|payment system|Bizum|card scheme|ATM|instant.payments|cash/i.test(t)?'Payment systems':/outage|\bdown\b|glitch|failure|bug|migration/i.test(t)?'App and online banking outages':'Other',who];
 return [ktTheme(topic,o.s,t),who];}
const ktOrd=(list,x)=>{const i=(list||[]).indexOf(x);return i<0?999:i;};
const ktD=d=>/^\d{4}-\d{2}-\d{2}$/.test(d)?displayDate(d):(d||'');
function ktNewsHTML(topic,items,mon,fresh){mon=mon||[];fresh=fresh||new Set();
 // Signals, built like Intelligence: area heading → one container per sub-area (same row as a briefing) → inside, a dated
 // table of the reports (the milestones layout: Date · Rating · Where · What happened · Sources)
 const all=[...mon.flatMap(m=>m.items.map(o=>Object.assign({},o,{mon:m.t.name}))),...items].sort((a,b)=>String(b.date).localeCompare(String(a.date)));
 const A={};all.forEach(o=>{const [a,sb]=ktArea(topic,o);((A[a]=A[a]||{})[sb]=A[a][sb]||[]).push(o);});
 const isNew=o=>fresh.has(o.open);
 const tr=(o,k,i)=>{const sk=k+'|'+i,nw=isNew(o);
  return '<tr class="kt-sr'+(nw?' kt-sr-new':'')+'"'+(o.open?' data-sig-tr="'+esc(o.open)+'"':'')+'><td class="me-d">'+esc((ktD(o.date)||'Undated').replace(/ 2026$/,''))+'</td><td>'+(nw?'<span class="kt-flag kt-new">New</span>':o.level?'<span class="status '+libSevTone(o.level)+'"><span class="dot"></span>'+esc(o.level)+'</span>':'')+'</td>'+
   '<td class="me-t">'+esc(o.who||'')+(o.mon?'<small class="kt-sr-mon">Monitored · '+esc(o.mon)+'</small>':'')+'</td>'+
   '<td><b class="kt-sr-h">'+esc(o.title)+'</b>'+(o.why||o.text?'<span class="kt-sr-why">'+esc(o.why||o.text)+'</span>':'')+(o.unverified?' <span class="lib-unverified">Unverified</span>':'')+(o.open?' <button class="link kt-sr-more" data-open="'+esc(o.open)+'">Read more →</button>':'')+'</td>'+
   '<td class="me-src">'+(o.src.length?'<button type="button" class="me-src-btn" data-kt-src="'+esc(sk)+'" aria-expanded="false">'+o.src.length+' source'+(o.src.length===1?'':'s')+'<span class="me-chev" aria-hidden="true"></span></button>':'')+'<span class="kt-sig-act"></span></td></tr>'+
   (o.src.length?'<tr class="me-src-row" data-kt-src-row="'+esc(sk)+'" hidden><td colspan="5">'+meSourceList(o.src)+'</td></tr>':'');};
 const box=(a,sb,arr)=>{const k=topic+'|'+a+'|'+sb,lim=KT_NEWS_ALL.has(k)?arr.length:12,nn=arr.filter(isNew),top=arr[0];
  const body='<div class="me-wrap kt-sig-wrap"><table class="me-table kt-sig-table"><thead><tr><th scope="col">Date</th><th scope="col">Rating</th><th scope="col">Where</th><th scope="col">What happened</th><th scope="col" class="me-src-h">Sources</th></tr></thead><tbody>'+
   arr.slice(0,lim).map((o,i)=>tr(o,k,i)).join('')+(arr.length>lim?'<tr><td colspan="5"><button class="link" data-kt-news-all="'+esc(k)+'">Show all '+arr.length+'</button></td></tr>':'')+'</tbody></table></div>';
  let h=ktRow(k,sb||'All reports',nn.length?nn.length+' new':'',ktD(top.date),arr.length+' report'+(arr.length===1?'':'s')+' · Latest: '+top.title,body);
  if(nn.length)h=h.replace('<details class="kt-item"','<details class="kt-item kt-is-new" data-sig="'+esc(nn.map(o=>o.open).join(' '))+'"');
  return h;};
 const areas=Object.keys(A).sort((a,b)=>ktOrd(KT_AREA_ORDER[topic],a)-ktOrd(KT_AREA_ORDER[topic],b));
 const html=areas.map(a=>{const subs=Object.keys(A[a]).sort((x,y)=>(x==='Santander'?-1:y==='Santander'?1:0)||ktOrd(KT_AREA_ORDER[topic+':sub'],x)-ktOrd(KT_AREA_ORDER[topic+':sub'],y));
  const monN=[...new Set(subs.flatMap(x=>A[a][x].filter(o=>o.mon).map(o=>o.mon)))];
  return '<section class="kt-section kt-area"><h3>'+esc(a)+'</h3>'+(monN.length?'<p class="meta kt-mon-meta">Includes the monitored topic'+(monN.length>1?'s ':' ')+esc(monN.join(', '))+'</p>':'')+subs.map(sb=>box(a,sb,A[a][sb])).join('')+'</section>';}).join('');
 const bar='<div class="kt-overview-bar"><span><b>Signals</b> · grouped by area · newest first</span><button type="button" class="kt-all" data-kt-all>Expand all</button></div>';
 return bar+(all.length?'<div class="kt-sections kt-news">'+html+'</div>':'<p class="meta">No reports on this topic in the file.</p>')+
  '<p class="meta"><a class="link" href="#crisis/signals" data-lib-goto="'+esc(topic)+'">Every report on this topic in All Signals →</a></p>';}
document.addEventListener('click',e=>{const b=e.target.closest('[data-kt-src]');if(!b)return;e.preventDefault();e.stopPropagation();
 const r=b.closest('table').querySelector('tr[data-kt-src-row="'+CSS.escape(b.dataset.ktSrc)+'"]');if(!r)return;r.hidden=!r.hidden;b.setAttribute('aria-expanded',String(!r.hidden));},true);
const crisisIntelTabs=crisisIntel;
crisisIntel=function(topic){const h=crisisIntelTabs(topic);if(!executiveRiskTypes.includes(topic)||typeof document==='undefined')return h;
 const T=document.createElement('template');T.innerHTML=h;const C=T.content,panel=C.querySelector('section.panel');if(!panel)return h;
 const ex=panel.querySelector(':scope > .topic-exec');if(!ex)return h;
 // the bottom news and signal lists leave the Intelligence view
 C.querySelectorAll('.geo-news,.geo-signals').forEach(x=>x.remove());
 const titles=[...panel.querySelectorAll('.kt-item .kt-title, .brief-card h4, .geopolitics-brief h3')].map(x=>ktKey(x.textContent));
 const urls=[...panel.querySelectorAll('.brief-card a[href^="http"]')].map(a=>ktUrlKey(a.getAttribute('href')));
 const mon=ktMonGroups(topic),mk=new Set(),mu=new Set();mon.forEach(m=>m.items.forEach(o=>{mk.add(ktKey(o.title));o.urls.forEach(u=>u&&mu.add(ktUrlKey(u)));}));
 const items=ktNewsItems(topic,{titles,urls}).filter(o=>!mk.has(ktKey(o.title))&&!o.urls.some(u=>u&&mu.has(ktUrlKey(u)))),nIntel=panel.querySelectorAll('details.kt-item').length,v=ktView(topic);
 const nNews=items.length+mon.reduce((a,m)=>a+m.items.length,0);
 // what is new this edition: the signals the topic card counts, and where each one sits on this page
 const fresh=executiveSignals().filter(x=>matchesCrisisTopic(x,topic)).sort(newestSignalFirst),where=new Map(),whereT=new Map(),rowsI=[...panel.querySelectorAll('details.kt-item')];
 fresh.forEach(sg=>{const keys=new Set([sg.title,sg.shortTitle,sg.displayTitle].filter(Boolean).map(ktKey)),us=new Set((sg.sources||[]).map(z=>ktUrlKey(z[1])).filter(Boolean));
  const row=rowsI.find(d=>d.querySelector('[data-open="'+sg.id+'"],[data-sig-open="'+sg.id+'"],a[href="#crisis/incident/'+sg.id+'"]')||keys.has(ktKey((d.querySelector('.kt-title')||{}).textContent))||[...d.querySelectorAll('a[href^="http"]')].some(a=>us.has(ktUrlKey(a.getAttribute('href')))));
  if(row){row.classList.add('kt-is-new');row.dataset.sig=((row.dataset.sig||'')+' '+sg.id).trim();where.set(sg.id,'intel');whereT.set(sg.id,(row.querySelector('.kt-title')||{}).textContent||'');}else where.set(sg.id,'news');});
 const upd=rowsI.filter(d=>d.classList.contains('kt-is-new')||[...d.querySelectorAll(':scope > summary .kt-flag')].some(f=>/new|update/i.test(f.textContent))).length;
 const freshIds=new Set(fresh.map(x=>x.id)),nNewNews=[...items,...mon.flatMap(m=>m.items)].filter(o=>freshIds.has(o.open)).length,hi=fresh.filter(x=>['High','Critical'].includes(x.level)).length;
 const tabs='<nav class="incident-subnav kt-tabs" aria-label="Executive summary, Intelligence or Signals">'+[['summary','Executive summary',fresh.length],['intel','Intelligence',upd],['news','Signals',nNewNews]].map(([k,l,nw])=>
  '<a href="'+esc(topicRoute(topic))+'" data-kt-view="'+k+'"'+(v===k?' aria-current="page"':'')+'>'+l+(nw?' <em class="kt-tab-new">'+nw+' new</em>':'')+'</a>').join('')+'</nav>';
 const band=fresh.length?'<section class="kt-new-band" aria-label="New this edition"><div class="kt-new-head"><b>New this edition</b><span class="meta">'+fresh.length+' signal'+(fresh.length===1?'':'s')+(hi?' · '+hi+' High':'')+' · reporting window '+esc(crisisEdition.window)+' · the same signals as the topic card above</span></div><ol>'+
  fresh.map(sg=>{const w=where.get(sg.id),d=String(sg.published||sg.date||'').slice(0,10);
   return '<li><button type="button" data-kt-goto="'+esc(sg.id)+'" data-view="'+w+'"><span class="status '+libSevTone(sg.level)+'"><span class="dot"></span>'+esc(sg.level||'')+'</span><b>'+esc(sg.shortTitle||sg.title)+'</b><small>'+esc(/^\d{4}-\d{2}-\d{2}$/.test(d)?displayDate(d):d)+' · in '+(w==='intel'?'Intelligence'+(whereT.get(sg.id)&&whereT.get(sg.id).length<=48&&ktKey(whereT.get(sg.id))!==ktKey(sg.shortTitle||sg.title)?' › '+esc(whereT.get(sg.id)):''):'Signals')+'</small></button></li>';}).join('')+'</ol></section>':
  '<section class="kt-new-band"><div class="kt-new-head"><b>New this edition</b><span class="meta">No new signal on this topic in the reporting window '+esc(crisisEdition.window)+'.</span></div></section>';
 const h2=panel.querySelector(':scope > h2');if(h2)h2.remove();   // the selected topic card names the page
 panel.insertAdjacentHTML('afterbegin',tabs);ex.insertAdjacentHTML('afterend',band);
 const col=KT_COL[topic]||'#18191b';panel.classList.add('kt-panel');panel.style.setProperty('--kt-c',col);
 C.querySelectorAll('.kt-strip a').forEach((a,i)=>a.style.setProperty('--kt-c',KT_COL[executiveRiskTypes[i]]||'#18191b'));
 const nav=panel.querySelector(':scope > .kt-tabs'),after=()=>{const out=[];let n=nav.nextSibling;while(n){out.push(n);n=n.nextSibling;}return out;};
 if(v==='summary'){const bandEl=panel.querySelector(':scope > .kt-new-band');after().forEach(n=>{if(n!==ex&&n!==bandEl&&!(n.matches&&n.matches('p.meta')&&/Source check/.test(n.textContent)))n.remove();});
  bandEl.insertAdjacentHTML('afterend','<p class="meta kt-sum-foot">New in Intelligence: '+upd+' · New in Signals: '+nNewNews+'.</p>');}
 else{ex.remove();const bandEl=panel.querySelector(':scope > .kt-new-band');if(bandEl)bandEl.remove();}
 if(v==='news'){after().forEach(n=>n.remove());nav.insertAdjacentHTML('afterend',ktNewsHTML(topic,items,mon,freshIds));}
 if(v==='intel'){const rows=[...panel.querySelectorAll('details.kt-item')],act=d=>d.classList.contains('kt-is-new')||[...d.querySelectorAll(':scope > summary .kt-flag')].some(f=>/new|update/i.test(f.textContent)),nAct=rows.filter(act).length;
  if(KT_ACTIVE){rows.filter(d=>!act(d)).forEach(d=>d.remove());panel.querySelectorAll('.geo-group,.kt-section').forEach(g=>{if(!g.querySelector('details.kt-item')&&!g.querySelector('.kt-mon-line'))g.remove();});}
  const bar=panel.querySelector('.kt-overview-bar'),shown=KT_ACTIVE?nAct:nIntel,noun=topic==='Geopolitics'?'topic':'item';
  if(bar)bar.innerHTML='<span><b>Overview</b> · '+shown+' '+noun+(shown===1?'':'s')+(KT_ACTIVE?' active of '+nIntel:'')+'</span><span class="kt-bar-actions"><button type="button" class="kt-active" data-kt-active aria-pressed="'+KT_ACTIVE+'" title="Only items with a new development or report this edition">Active <small>'+nAct+'</small></button><button type="button" class="kt-all" data-kt-all>Expand all</button></span>';}
 return T.innerHTML;};
document.addEventListener('click',e=>{const t=e.target.closest('[data-kt-goto]');if(!t)return;e.preventDefault();e.stopPropagation();
 const topic=executiveRiskTypes.find(x=>topicRoute(x)===activeRoute.split('?')[0])||'';if(topic)KT_VIEW[topic]=t.dataset.view==='intel'?'intel':'news';
 const id=t.dataset.ktGoto,find=()=>[...document.querySelectorAll('#main details.kt-item[data-sig]')].find(d=>d.dataset.sig.split(' ').includes(id));
 let row=find();if(!row){render();row=find();}
 if(!row){[...document.querySelectorAll('[data-kt-news-all]')].forEach(b=>KT_NEWS_ALL.add(b.dataset.ktNewsAll));render();row=find();}
 if(!row&&KT_ACTIVE){KT_ACTIVE=false;render();row=find();}
 if(row){row.open=true;KT_OPEN.add(row.dataset.kt);let line=row.querySelector('tr[data-sig-tr="'+id+'"]');
  if(!line&&row.querySelector('[data-kt-news-all]')){KT_NEWS_ALL.add(row.querySelector('[data-kt-news-all]').dataset.ktNewsAll);render();row=find();if(row){row.open=true;line=row.querySelector('tr[data-sig-tr="'+id+'"]');}}
  if(line){line.scrollIntoView({block:'center'});line.classList.add('kt-flash');setTimeout(()=>line.classList.remove('kt-flash'),1600);return;}if(row.getBoundingClientRect().height>innerHeight*.6){row.scrollIntoView({block:'start'});const dk=document.querySelector('.crisis-nav-dock');scrollBy(0,-((dk?dk.getBoundingClientRect().height:0)+12));}else row.scrollIntoView({block:'center'});row.classList.add('kt-flash');setTimeout(()=>row.classList.remove('kt-flash'),1600);}},true);
document.addEventListener('click',e=>{const t=e.target.closest('[data-kt-view],[data-kt-news-all]');if(!t)return;e.preventDefault();e.stopPropagation();
 const topic=executiveRiskTypes.find(x=>topicRoute(x)===activeRoute.split('?')[0])||'';
 if(t.dataset.ktView){const n0=document.querySelector('.kt-tabs'),y0=n0?n0.getBoundingClientRect().top:0;if(topic)KT_VIEW[topic]=t.dataset.ktView;render();
  const n=document.querySelector('.kt-tabs');if(n){const dock=document.querySelector('.crisis-nav-dock'),min=dock?dock.getBoundingClientRect().height+8:8;window.scrollTo(0,Math.max(0,window.scrollY+n.getBoundingClientRect().top-Math.max(min,Math.min(y0,window.innerHeight*.4))));}return;}
 KT_NEWS_ALL.add(t.dataset.ktNewsAll);render();},true);

/* ===== Organiser (16 Dec 2026): every item on every Crisis page (Front page, Key topics, Incidents, Calendar, All Signals, Wargames)
   carries ⋯. It shows the signal behind the item and every area the item feeds, and lets the desk keep it in one area only,
   take it out of some areas, or archive, hide or bin it everywhere (bin asks for a reason).
   In the Workshop the choice is saved into the file ("Organiser" sheet) and published copies follow it; in a reader copy it is kept in this browser. ===== */
const ORG_SHEET='Organiser',ORG_H=['Key','Title','Signal','Action','Comment','Hidden from','Kept only in','Date'],ORG_LS='risk-monitor.organiser';
const ORG_ACT={archive:'Archived',hide:'Hidden',bin:'Binned'};
let orgWriteBook=null,orgScanning=false,orgMem=null,orgTitleIx=null,orgScanCache=null;
const orgTitles=new Map();
const orgNorm=t=>String(t||'').toLowerCase().replace(/[^a-z0-9à-ÿ$€£]+/g,' ').trim().slice(0,90);
const orgList=v=>String(v||'').split('|').map(x=>x.trim()).filter(Boolean);
function orgBook(){const m=new Map();(typeof RM_BOOK!=='undefined'&&RM_BOOK?rmRecords(RM_BOOK,ORG_SHEET):[]).forEach(r=>{const k=String(r.Key||'').trim();if(!k)return;const a=String(r.Action||'').trim().toLowerCase();
 m.set(k,{t:String(r.Title||''),sig:String(r.Signal||''),a:ORG_ACT[a]?a:'',c:String(r.Comment||''),off:orgList(r['Hidden from']),only:String(r['Kept only in']||'').trim(),d:rmAsDate(r.Date)||String(r.Date||''),desk:true});});return m;}
function orgLocal(){if(orgMem)return orgMem;try{return JSON.parse(localStorage.getItem(ORG_LS)||'{}')||{};}catch(e){return {};}}
function orgRules(){const m=orgBook();if(orgWriteBook)return m;Object.entries(orgLocal()).forEach(([k,v])=>{if(!v||v.clear)m.delete(k);else m.set(k,{...v,desk:false});});return m;}
const orgHidden=(r,area)=>!!r&&(!!r.a||(!!r.only&&r.only!==area)||(r.off||[]).includes(area));
async function orgSave(k,rule){
 if(rule){rule.d=new Date().toISOString().slice(0,10);if(!rule.a&&!rule.only&&!(rule.off||[]).length)rule=null;}
 if(orgWriteBook){await orgWriteBook(k,rule);return 'Saved into the file; published copies follow it.';}
 const loc={...orgLocal()},desk=orgBook().has(k);
 if(rule)loc[k]=rule;else if(desk)loc[k]={clear:true};else delete loc[k];
 try{localStorage.setItem(ORG_LS,JSON.stringify(loc));orgMem=null;return 'Saved in this browser only.';}
 catch(e){orgMem=loc;return 'This browser did not allow saving; the choice lasts until the page is closed.';}}

// areas: one id per page or sub-page
const orgKT=()=>(typeof executiveRiskTypes!=='undefined'?executiveRiskTypes:[]).filter(t=>typeof topicRoute==='function');
const ORG_INC=['In focus','Santander','Peers','Third party','Other','ALL'];
function orgAreaId(route){route=String(route||'');const b=route.split('?')[0];
 if(b==='#crisis/wargames')return 'wg:'+(wgView.topic||'cyber');
 if(b==='#crisis/incidents'){const g=new URLSearchParams(route.split('?')[1]||'').get('group')||'In focus';return '#crisis/incidents?group='+encodeURIComponent(g);}
 if(b.startsWith('#crisis/intelligence/'))return b;
 return ['#home','#crisis','#crisis/calendar','#crisis/signals'].includes(b)?b:'';}
function orgLabel(id){id=String(id||'');
 if(id.startsWith('wg:')){const k=id.slice(3);return 'Wargames › '+((typeof WG2_SHORT!=='undefined'&&WG2_SHORT[k])||k);}
 if(id.startsWith('#crisis/incidents?group=')){const g=decodeURIComponent(id.split('=')[1]);return 'Incidents › '+(g==='ALL'?'All':g);}
 if(id.startsWith('#crisis/intelligence/')){const t=orgKT().find(t=>topicRoute(t)===id);return 'Key topics › '+(t||decodeURIComponent(id.split('/').pop()));}
 return {'#home':'Front page','#crisis':'Executive view','#crisis/calendar':'Calendar','#crisis/signals':'All Signals'}[id]||id;}

// the item behind an element: its record ID when it has one, otherwise its headline
function orgTitleIndex(){if(orgTitleIx)return orgTitleIx;const m=new Map();
 [...signals,...(typeof previousSignals!=='undefined'?previousSignals:[])].forEach(s=>[s.title,s.shortTitle,s.displayTitle].forEach(t=>{const k=orgNorm(t);if(k&&!m.has(k))m.set(k,s.id);}));
 return orgTitleIx=m;}
const orgWgId=o=>o.open||(/^[sv]:/.test(o.key)?o.key.slice(2):o.key);
// plain selectors only (no :has), so older iPad Safari and in-app previews find the items too
const ORG_SEL='tr.kt-sr,article.sig-row,article.incident-brief,article.record,article.brief-card,article.geo-news-row,article.ph-item,li.wg-line:not(.wg-th),.mon-list>li,a.tile[data-open]';
const orgIsItem=el=>{try{return el.matches(ORG_SEL)||(el.tagName==='LI'&&!!el.querySelector(':scope>.crisis-event-row,:scope>.gcp-body'));}catch(e){return el.matches(ORG_SEL);}};
function orgItems(root){const set=new Set(root.querySelectorAll(ORG_SEL));root.querySelectorAll('.crisis-event-row,.gcp-body').forEach(x=>{const li=x.parentElement;if(li&&li.tagName==='LI')set.add(li);});
 return [...set].filter(el=>{for(let a=el.parentElement;a;a=a.parentElement){if(a.tagName==='DIALOG'||orgIsItem(a))return false;}return true;});}
function orgIdOf(el){const q=s=>el.matches(s)?el:el.querySelector(s);let x;
 if((x=q('[data-sig-open]')))return x.dataset.sigOpen;
 if((x=q('[data-wg-pop]'))){const k=x.dataset.wgPop;return /^[sv]:/.test(k)?k.slice(2):k;}
 if((x=q('a[href^="#crisis/incident/"]')))return x.getAttribute('href').split('/').pop();
 if((x=q('[data-open]')))return x.dataset.open;
 if((x=q('[data-sec-detail]')))return 'arch:'+x.dataset.secDetail;
 const h=el.querySelector('h3,h4,b,strong'),txt=h?h.textContent.trim():'',k=orgNorm(txt);if(!k)return '';
 const id=orgTitleIndex().get(k)||'t:'+k.slice(0,60);if(!orgTitles.has(id))orgTitles.set(id,txt);return id;}
function orgInfo(id){
 const s=[...signals,...(typeof previousSignals!=='undefined'?previousSignals:[])].find(x=>x.id===id);
 if(s)return {kind:'Crisis signal',id,title:s.shortTitle||s.title,date:s.published||s.date,level:s.level,open:id};
 const v=((crisisEdition||{}).victims||[]).find(x=>x.id===id);if(v)return {kind:'Bank incident',id,title:[v.title,v.type].filter(Boolean).join(' · '),date:v.date,open:id};
 const e=((crisisEdition||{}).events||[]).find(x=>x.id===id);if(e)return {kind:'Calendar event',id,title:e.title,date:e.date,open:id};
 if(id.startsWith('t:'))return {kind:'Briefing item',id:'',title:orgTitles.get(id)||id.slice(2)};
 if(id.startsWith('arch:'))return {kind:'Archive record',id:id.slice(5),title:orgTitles.get(id)||id};
 let o=null;orgScanning=true;try{o=wgIncidents().find(x=>orgWgId(x)===id);}catch(err){}finally{orgScanning=false;}
 if(o)return {kind:typeof wg2Kind==='function'?wg2Kind(o):'Researched case',id:o.ref?String(o.key).replace(/^r:/,''):'',title:o.title,date:o.date};
 return {kind:'Item',id,title:orgTitles.get(id)||id};}

// where each item appears: every Crisis page is built off-screen, without the organiser's own choices
function orgScan(){if(orgScanCache&&Date.now()-orgScanCache.at<120000)return orgScanCache.m;
 const m=new Map(),add=(id,area)=>{if(!id)return;if(!m.has(id))m.set(id,new Set());m.get(id).add(area);};
 const save={route:activeRoute,topic:wgView.topic};let kt=null;try{kt=localStorage.getItem(KT_LAST);}catch(e){}
 const routes=['#home','#crisis',...orgKT().map(t=>topicRoute(t)),...ORG_INC.map(g=>'#crisis/incidents?group='+encodeURIComponent(g)),'#crisis/calendar','#crisis/signals'];
 orgScanning=true;
 try{for(const r of routes){for(const kv of r.startsWith('#crisis/intelligence/')?['intel','news']:['']){try{KT_VIEW_FORCE=kv;activeRoute=r;const html=r==='#home'?home():workspace('crisis');const tp=document.createElement('template');tp.innerHTML=html;
   orgItems(tp.content).forEach(el=>add(orgIdOf(el),orgAreaId(r)));}catch(err){}}KT_VIEW_FORCE='';}
  [...signals,...(typeof previousSignals!=='undefined'?previousSignals:[])].forEach(x=>add(x.id,'#crisis/signals'));   // All Signals holds every signal, a page at a time
  try{wgIncidents().forEach(o=>{const id=orgWgId(o);(o.t2||[]).forEach(x=>add(id,'wg:'+x.split('›')[0]));if((o.t2||[]).length&&wgMoney(o))add(id,'wg:fin');});}catch(err){}}
 finally{orgScanning=false;activeRoute=save.route;wgView.topic=save.topic;try{if(kt!=null)localStorage.setItem(KT_LAST,kt);}catch(e){}}
 orgScanCache={at:Date.now(),m};return m;}

// Wargames: the choices apply to the lists and counts
const orgWgBase=wgIncidents;
wgIncidents=function(){const all=orgWgBase();if(orgScanning)return all;const R=orgRules();if(!R.size)return all;
 return all.filter(o=>{const r=R.get(orgWgId(o));if(!r)return true;if(r.a)return false;
  if(o.t2)o.t2=o.t2.filter(x=>!orgHidden(r,'wg:'+x.split('›')[0]));o.orgNoFin=orgHidden(r,'wg:fin');o.orgFin=!o.orgNoFin&&r.only==='wg:fin';return true;});};

// every page: items set aside or kept elsewhere leave the page; the rest get ⋯
const orgRenderBase=render;
render=function(){orgRenderBase.apply(this,arguments);try{orgApply();}catch(e){}};
function orgApply(){const main=document.getElementById('main');if(!main)return;const area=orgAreaId(activeRoute);if(!area)return;
 const R=orgRules();let gone=0;
 orgItems(main).forEach(el=>{const id=orgIdOf(el);if(!id)return;el.dataset.orgId=id;
  if(!area.startsWith('wg:')&&orgHidden(R.get(id),area)){const row=el.closest('details.kt-item');el.remove();gone++;if(row&&!row.querySelector(ORG_SEL+',.geopolitics-brief,.ph-split,.mon-list'))row.remove();return;}
  const b='<button type="button" class="org-btn" data-org="'+esc(id)+'" title="Organise: signal, areas it feeds, archive or bin" aria-label="Organise this item">⋯</button>';
  if(el.matches('a'))return;
  if(el.matches('li.wg-line')){const m=el.querySelector('.wg-act-menu');if(m&&!m.querySelector('[data-org]'))m.insertAdjacentHTML('afterbegin','<button role="menuitem" data-org="'+esc(id)+'">Signal and areas…<small>Where it appears; keep it in one area</small></button>');return;}
  const slot=el.querySelector('.kt-sig-act,.sig-actions,.incident-title-row,.brief-card-meta,.mon-item-top,.lib-tags');
  if(slot)slot.insertAdjacentHTML('beforeend',b);else{el.classList.add('org-has-abs');el.insertAdjacentHTML('beforeend',b.replace('class="org-btn"','class="org-btn org-abs"'));}});
 if(gone){const at=main.querySelector('.wg-intro,.titlebar');const note='<p class="org-note meta">'+gone+' item'+(gone===1?'':'s')+' on this page archived, hidden, binned or kept in another area · <button class="link" data-org-settings>Manage in Settings</button></p>';
  if(at)at.insertAdjacentHTML('afterend',note);else main.insertAdjacentHTML('afterbegin',note);}}

// the organiser panel
let orgMsg='';
function orgPanel(id,here){
 const info=orgInfo(id),R=orgRules(),r=R.get(id)||{},seen=orgScan().get(id)||new Set();
 const areas=[...new Set([...(here?[here]:[]),...seen,...(r.off||[]),...(r.only?[r.only]:[])])];
 const state=r.a?ORG_ACT[r.a]+' everywhere'+(r.c?' · reason: '+r.c:''):r.only?'Kept only in '+orgLabel(r.only):(r.off||[]).length?'Taken out of '+r.off.map(orgLabel).join(', '):'Shown everywhere it applies';
 const where=orgWriteBook?'Choices are saved into the file, and published copies follow them.':'Choices are kept in this browser'+(r.desk?'; this one was set by the desk.':'.');
 return '<div class="org-box" data-org-box="'+esc(id)+'" data-here="'+esc(here||'')+'">'+
  '<section class="org-sig"><span class="org-kind">'+esc(info.kind)+(info.id?' · '+esc(info.id):'')+'</span><h3>'+esc(info.title||id)+'</h3>'+
   '<p class="meta">'+esc([info.date&&/^\d{4}-\d{2}-\d{2}/.test(info.date)?displayDate(String(info.date).slice(0,10)):info.date,info.level].filter(Boolean).join(' · '))+'</p>'+
   (info.open?'<button class="link" data-open="'+esc(info.open)+'">Open the signal →</button>':'')+'<p class="org-state"><b>Now:</b> '+esc(state)+'</p></section>'+
  (orgMsg?'<p class="set-msg">'+esc(orgMsg)+'</p>':'')+
  '<form class="org-areas" data-org-areas><h4>Areas it feeds <span class="meta">('+areas.length+')</span></h4>'+
   (areas.length?'<ul>'+areas.map(a=>'<li><label><input type="checkbox" name="a" value="'+esc(a)+'"'+(orgHidden(r.a?{...r,a:''}:r,a)?'':' checked')+'> '+esc(orgLabel(a))+(a===here?' <span class="org-here">this page</span>':'')+'</label></li>').join('')+'</ul>':'<p class="meta">Not found on another page.</p>')+
   '<div class="toolbar">'+(here&&areas.length>1?'<button type="button" class="ws-btn primary" data-org-only="'+esc(here)+'">Keep only in '+esc(orgLabel(here))+'</button>':'')+
   '<button type="submit" class="ws-btn">Save areas</button>'+(r.only||(r.off||[]).length?'<button type="button" class="ws-btn ghost" data-org-all>Show in every area again</button>':'')+'</div></form>'+
  '<section class="org-aside"><h4>Set aside everywhere</h4><div class="toolbar">'+
   (r.a?'<button class="ws-btn primary" data-org-back>Bring back</button>':'<button class="ws-btn" data-org-act="archive">Archive</button><button class="ws-btn" data-org-act="hide">Hide</button>')+'</div>'+
   (r.a==='bin'?'':'<form class="org-bin" data-org-bin><input name="c" maxlength="200" placeholder="Reason, e.g. duplicate, not a bank, rumour" aria-label="Reason for binning"><button class="ws-btn" type="submit">Bin</button></form>')+'</section>'+
  '<p class="meta">'+esc(where)+'</p></div>';}
function orgOpen(id,here){show('Organise',orgPanel(id,here));orgMsg='';}
async function orgDo(id,here,change){const r={...(orgRules().get(id)||{})};delete r.desk;const info=orgInfo(id);r.t=r.t||info.title||'';r.sig=r.sig||[info.kind,info.id].filter(Boolean).join(' ');
 const next=change(r);orgMsg=await orgSave(id,next===null?null:r);render();const b=dialog.open&&dialog.querySelector('[data-org-box]');if(b)b.outerHTML=orgPanel(id,here);orgMsg='';refreshOrgSettings();}
document.addEventListener('click',e=>{const t=e.target.closest('[data-org],[data-org-only],[data-org-all],[data-org-act],[data-org-back],[data-org-settings],[data-org-clear]');if(!t)return;
 e.preventDefault();e.stopPropagation();const det=t.closest('details.wg-act');if(det)det.removeAttribute('open');
 if(t.hasAttribute('data-org-settings')){settingsPanel();const b=document.getElementById('org-box-set');if(b)b.scrollIntoView({block:'start'});return;}
 if(t.hasAttribute('data-org-clear')){const k=t.dataset.orgClear;orgSave(k,null).then(m=>{orgMsg=m;render();refreshOrgSettings();});return;}
 if(t.dataset.org!==undefined&&t.hasAttribute('data-org')){orgOpen(t.dataset.org,orgAreaId(activeRoute));return;}
 const box=t.closest('[data-org-box]');if(!box)return;const id=box.dataset.orgBox,here=box.dataset.here;
 if(t.hasAttribute('data-org-only'))orgDo(id,here,r=>{r.only=t.dataset.orgOnly;r.off=[];});
 else if(t.hasAttribute('data-org-all'))orgDo(id,here,r=>{r.only='';r.off=[];});
 else if(t.hasAttribute('data-org-act'))orgDo(id,here,r=>{r.a=t.dataset.orgAct;r.c='';});
 else if(t.hasAttribute('data-org-back'))orgDo(id,here,r=>{r.a='';r.c='';});
},true);
document.addEventListener('submit',e=>{const f=e.target.closest('[data-org-areas],[data-org-bin]');if(!f)return;e.preventDefault();e.stopPropagation();
 const box=f.closest('[data-org-box]'),id=box.dataset.orgBox,here=box.dataset.here;
 if(f.hasAttribute('data-org-bin')){const c=String(new FormData(f).get('c')||'').trim();orgDo(id,here,r=>{r.a='bin';r.c=c;});return;}
 const all=[...f.querySelectorAll('input[name=a]')].map(i=>i.value),on=all.filter(v=>f.querySelector('input[value="'+CSS.escape(v)+'"]').checked);
 if(!on.length){orgMsg='Keep at least one area, or archive, hide or bin the item instead.';box.outerHTML=orgPanel(id,here);orgMsg='';return;}
 orgDo(id,here,r=>{if(on.length===1&&all.length>1){r.only=on[0];r.off=[];}else{r.only='';r.off=all.filter(v=>!on.includes(v));}});},true);

// Settings: everything organised, with a way back
function orgSettingsSection(){const R=[...orgRules().entries()];
 const li=([k,r])=>'<li><div><span class="meta">'+esc([r.d?'Changed '+r.d:'',r.sig,r.desk&&!orgWriteBook?'by the desk':''].filter(Boolean).join(' · '))+'</span><b>'+esc(r.t||k)+'</b><p class="wg-cur-why">'+
  esc(r.a?ORG_ACT[r.a]+' everywhere'+(r.c?' · reason: '+r.c:''):r.only?'Kept only in '+orgLabel(r.only):'Taken out of '+(r.off||[]).map(orgLabel).join(', '))+'</p></div>'+
  '<div class="toolbar"><button class="ws-btn primary" data-org-clear="'+esc(k)+'">Bring back everywhere</button><button class="ws-btn ghost" data-org="'+esc(k)+'">Organise</button></div></li>';
 return '<section class="set-sec wg-cur-box" id="org-box-set"><h3>Organiser: items set aside or kept in one area <span class="meta">('+R.length+')</span></h3><p class="meta">'+
  esc(orgWriteBook?'Saved into the file, so published copies follow it.':'Kept in this browser'+(R.some(([,r])=>r.desk)?'; choices made by the desk are marked.':'.'))+'</p>'+
  (R.length?'<ul class="wk-bin-list">'+R.map(li).join('')+'</ul>':'<p>Nothing organised yet. Every item has ⋯ for its signal, the areas it feeds, and archive or bin.</p>')+'</section>';}
const settingsPanelOrg=settingsPanel;
settingsPanel=function(...a){settingsPanelOrg(...a);if(document.getElementById('org-box-set'))return;const h=settingsDialog.querySelector('.set-sec');if(h)h.insertAdjacentHTML('afterend',orgSettingsSection());else settingsDialog.insertAdjacentHTML('beforeend',orgSettingsSection());};
function refreshOrgSettings(){if(settingsDialog.open){const b=document.getElementById('org-box-set');if(b)b.outerHTML=orgSettingsSection();}}
