// node tests/quality.js <project dir> <out dir>
// One quality gate for both dashboards. Five areas:
//  A. Deduplication        – no item twice in any list (workbook, signals, Wargames, All Signals, map panel, incidents)
//  B. Management reporting – the two-line position, PDF, front page and threat level agree with the signals
//  C. Shell robustness     – no file or network code in reader copies; storage blocked; all routes at 3 widths; rapid navigation
//  D. Refresh discipline   – every seed script run twice on a copy changes nothing; the updater gives the same book twice
//  E. Scope of information – sources, dates and topic rules: every item is in scope, sourced and in the right Wargames topic
//  (F. Physical page · G. Crisis Management frozen bar)
//  H. Information policy    – POLICY.md §9: briefs, KPIs, checkpoints, sourcing, relevance lenses, no hard-coded overrides
// Writes <out dir>/quality-report.md and exits 1 on any failure.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const ROOT=path.resolve(process.argv[2]||path.join(__dirname,'..')),OUT=path.resolve(process.argv[3]||'.');
const FILES=[['Risk Monitor','index.html'],['Crisis Management','dist/Crisis Management.html'],['Risk Monitor (shared file)','dist/Risk Monitor.html']];
const res=[];let section='';const S=n=>{section=n;console.log('\n## '+n);};
const L=(ok,msg,detail)=>{res.push({section,ok,msg,detail});console.log((ok?'PASS ':'FAIL ')+msg+(!ok&&detail!==undefined?'\n     '+JSON.stringify(detail).slice(0,600):''));};
const norm=t=>String(t||'').toLowerCase().replace(/^[^:]{0,24}:\s*/,'').replace(/[^a-z0-9à-ÿ]+/g,' ').trim().slice(0,70);
const dups=a=>{const seen=new Map(),d=[];a.forEach(x=>{const k=norm(x);if(!k)return;if(seen.has(k))d.push(x);else seen.set(k,1);});return d;};
(async()=>{
const b=await chromium.launch();
const open=async(file,hash,vp={width:1440,height:1000},init)=>{const ctx=await b.newContext({viewport:vp});if(init)await ctx.addInitScript(init);const p=await ctx.newPage();const errs=[],net=[];
 p.on('pageerror',e=>errs.push(e.message));p.on('request',r=>{if(!/^(file|data|about|blob):/.test(r.url()))net.push(r.url());});
 await p.goto('file://'+path.join(ROOT,file).split('/').map(encodeURIComponent).join('/').replace(/%3A/g,':')+(hash||'#crisis'));await p.waitForTimeout(900);await p.evaluate(()=>{if(typeof KT_VIEW!=='undefined')executiveRiskTypes.forEach(t=>KT_VIEW[t]='intel');if(typeof render==='function')render();});await p.waitForTimeout(200);return {p,ctx,errs,net};};

/* ---------- A. Deduplication ---------- */
S('A. Deduplication');
{const {p,ctx,errs}=await open('index.html','#crisis');
 const d=await p.evaluate(()=>{const R={};const book=RM_BOOK,rec=n=>rmRecords(book,n);
  const sig=rec('Signals'),k=new Map();sig.forEach(r=>{const key=r['Signal ID']+'|'+(rmAsDate(r['Edition Date'])||'');k.set(key,(k.get(key)||0)+1);});
  R.sigRowDup=[...k].filter(([,n])=>n>1).map(([x])=>x);
  R.pubIds=rec('Published edition').map(r=>r['Signal ID']);
  R.liveIds=signals.map(s=>s.id);R.liveTitles=signals.map(s=>s.shortTitle||s.title);
  R.events=rec('Events').map(r=>r['Event ID']);R.victims=rec('Bank incidents').map(r=>r['Incident ID']||r['ID']||r['Victim ID']).filter(Boolean);
  R.wgRows=rec('Wargame incidents').map(r=>r.Headline);
  R.archive=rec('2026 Signals').filter(r=>!/^Fitch upgrades to AA- from A\+/.test(r.Headline)).map(r=>[r.Headline,r.URL].join(' || '));   // allowed: one Fitch action listed for two banks (BNP Paribas, Crédit Agricole)
  const all=allSignalRows();R.allUrlDup=(()=>{const m=new Map(),o=[];all.forEach(x=>{const u=x.kind==='edition'?((x.src.sources||[])[0]||[])[1]:x.src.url;if(!u)return;const key=u.replace(/[?#].*$/,'').replace(/\/$/,'');const h=(x.kind==='edition'?(x.src.shortTitle||x.src.title):x.src.headline)||'',w=new Set(h.toLowerCase().match(/[a-z0-9à-ÿ$€£]{4,}/g)||[]);if(m.has(key)){const [id,w2]=m.get(key);let n=0;w.forEach(t=>{if(w2.has(t))n++;});if(id!==x.id&&n/Math.max(1,Math.min(w.size,w2.size))>=0.6)o.push(key+' :: '+h);}else m.set(key,[x.id,w]);});return o;})();
  R.allTitles=all.map(x=>x.kind==='edition'?(x.src.shortTitle||x.src.title):x.src.headline);
  const wg=wgIncidents();R.wgTopic={};WG_NAV().forEach(w=>{const rows=w[0]==='fin'?wg.filter(o=>wgMoney(o)):wg.filter(o=>wgInTopic(o,w[0]));R.wgTopic[w[1]]=rows.map(o=>o.title);});
  R.wgKeys=wg.map(o=>o.key);
  R.map={};crisisEdition.markets.forEach(m=>{R.map[m.label]=mkItems(m.label).map(o=>o.title);});
  return R;});
 const uniq=a=>a.length===new Set(a).size;
 L(d.sigRowDup.length===0,'workbook: one Signals row per signal and edition',d.sigRowDup);
 L(uniq(d.pubIds),'workbook: published edition lists each signal once',d.pubIds);
 L(uniq(d.liveIds)&&dups(d.liveTitles).length===0,'page: '+d.liveIds.length+' signals on the dashboard, no repeated ID or headline',dups(d.liveTitles));
 L(uniq(d.events),'workbook: event IDs unique ('+d.events.length+')');
 L(uniq(d.victims),'workbook: bank-incident IDs unique ('+d.victims.length+')');
 L(dups(d.wgRows).length===0,'workbook: researched Wargames cases unique ('+d.wgRows.length+')',dups(d.wgRows));
 L(dups(d.archive.map(x=>x)).length===0,'workbook: 2026 archive has no repeated headline + link ('+d.archive.length+')',dups(d.archive));
 L(d.allUrlDup.length===0,'All Signals: no story appears twice under the same source link',d.allUrlDup);
 const at=dups(d.allTitles);L(at.length===0,'All Signals: no repeated headline across edition, earlier editions and archive ('+d.allTitles.length+')',at);
 L(uniq(d.wgKeys),'Wargames: every event listed once ('+d.wgKeys.length+')');
 for(const [t,rows] of Object.entries(d.wgTopic)){const x=dups(rows);L(x.length===0,'Wargames · '+t+': '+rows.length+' events, no repeats',x);}
 const md=Object.entries(d.map).map(([c,r])=>[c,dups(r)]).filter(([,x])=>x.length);L(md.length===0,'Map panel: no repeats in any country list ('+Object.keys(d.map).length+' countries)',md);
 await p.evaluate(()=>{location.hash='#crisis/incidents'});await p.waitForTimeout(500);
 const inc=await p.evaluate(()=>[...document.querySelectorAll('#main .incident-brief h3')].map(h=>h.textContent));L(dups(inc).length===0,'Incidents page: no repeated card ('+inc.length+')',dups(inc));
 L(errs.length===0,'no script errors',errs);await ctx.close();}

/* ---------- B. Alignment with management reporting ---------- */
S('B. Alignment with management reporting');
for(const [name,file] of FILES.slice(0,2)){const {p,ctx,errs}=await open(file,'#crisis',{width:1024,height:900});
 const m=await p.evaluate(()=>{const e=document.querySelector('.crisis-executive-summary > p'),lh=parseFloat(getComputedStyle(e).lineHeight);
  const high=signals.filter(s=>/High|Critical/.test(s.level));
  return {lines:Math.round(e.getBoundingClientRect().height/lh),brief:executiveBrief,label:[...document.querySelectorAll('#main p > strong')].filter(s=>s.textContent.trim()==='Executive summary').length,
   details:!!document.querySelector('.crisis-executive-summary details'),high:high.map(s=>s.id),highText:high.map(s=>[s.shortTitle,s.title,s.text].join(' ')),pdf:pdfItems().map(x=>x.id),dash:signals.map(s=>s.id),
   threat:crisisThreat,ed:crisisEdition.date,win:crisisEdition.window,winStart:rmAsDate((rmRecords(RM_BOOK,'Editions').find(r=>rmAsDate(r['Edition Date'])===crisisEdition.date)||{})['Window Start'])||'',
   dates:signals.map(s=>[s.id,String(s.published||'').slice(0,10)]),front:(typeof frontLeads==='function'?frontLeads():[]).map(x=>x.id),
   events:crisisEdition.events.filter(e=>e.recordStatus!=='retired').map(e=>e.id),cp:(rmRecords(RM_BOOK,'Front page').find(r=>/checkpoint/i.test(r.Type||r.Kind||''))||{}),
   alltext:JSON.stringify(signals),keytiles:[...document.querySelectorAll('.crisis-topic')].map(t=>[t.querySelector('h3').innerText,+t.querySelector('strong').innerText]),
   riskCount:k=>0};});
 L(m.lines<=2&&!m.details,name+': the position is two lines, without a long edition summary',[m.lines,m.details]);
 L(m.label===0,name+': no "Executive summary" label inside cards');
 const nums=(m.brief.match(/\d[\d,.]*\d|\d/g)||[]).filter(n=>n.length>=3&&!/^20\d\d$/.test(n));L(nums.every(n=>m.alltext.includes(n)),name+': every figure in the position appears in the signals ('+nums.join(', ')+')',nums.filter(n=>!m.alltext.includes(n)));
 L(m.high.every(id=>m.pdf.includes(id)),name+': every High or Critical signal is in the PDF report',m.high.filter(id=>!m.pdf.includes(id)));
 L(m.high.length===0||/High risk|High signal|only High/i.test(m.brief),name+': the position names the High risk',m.brief);
 L(m.pdf.every(id=>m.dash.includes(id))&&new Set(m.pdf).size===m.pdf.length,name+': PDF items are all on the dashboard, once each',m.pdf);
 L(m.threat==='Guarded'||m.high.length>0,name+': threat level consistent with severities ('+m.threat+')');
 const ws=String(m.winStart);L(m.dates.every(([,d])=>!d||(d>=ws&&d<=m.ed)),name+': every edition signal is dated inside the window '+ws+' → '+m.ed,m.dates.filter(([,d])=>d&&(d<ws||d>m.ed)));
 const tiles=m.keytiles;L(tiles.length===6&&tiles.every(([,n])=>n<=m.dash.length),name+': six key topics, counts within the edition',tiles);
 await p.goto(p.url().split('#')[0]+'#crisis/incidents?group=ALL');await p.waitForTimeout(500);
 const ic=await p.evaluate(()=>{const reps=incidentReports(),pdf=new Set(pdfItems().map(x=>x.id)),cards=[...document.querySelectorAll('.incident-brief')];
  return cards.map((c,i)=>{const it=(reps[i]||{}).item||{},h=c.querySelector('h3').textContent,l=(c.querySelector('.geopolitics-summary')?.textContent||'').trim(),src=String(it.text||'').replace(/\s+/g,' ');
   const core=l.replace(/^[^:]{0,60}: /,'').replace(/…$|\.$/,'').slice(0,60);return {h,l,same:h===(it.shortTitle||it.title),fromText:!!core&&src.toLowerCase().includes(core.toLowerCase()),mark:!!c.querySelector('.sig-mark'),inPdf:pdf.has(it.id)};});});
 const pf={};for(const k of ['all','edition','30','90','ytd']){await p.goto(p.url().split('#')[0]+'#crisis/incidents?group=ALL'+(k==='all'?'':'&period='+k));await p.waitForTimeout(350);
  pf[k]=await p.evaluate(k=>{const per=incPeriod(),rg=per[2],cards=document.querySelectorAll('.incident-brief').length,all=incidentReports();
   const keep=all.filter(r=>incInPeriod(r.item,per));const bad=keep.filter(r=>rg&&!incUpdates(r.item).some(([f,t])=>t>=rg[0]&&f<=rg[1])).map(r=>r.item.id);
   const dropped=all.filter(r=>!keep.includes(r)).filter(r=>incUpdates(r.item).some(([f,t])=>rg&&t>=rg[0]&&f<=rg[1])).map(r=>r.item.id);
   const late=all.filter(r=>incLastUpdate(r.item)>crisisEdition.date).map(r=>r.item.id);
   return {key:per[0],cards,keep:keep.length,total:all.length,bad,dropped,late,sel:document.querySelector('[data-inc-period]')?.value,links:[...document.querySelectorAll('.incident-subnav a')].every(a=>k==='all'||a.getAttribute('href').includes('period='+k))};},k);}
 L(Object.entries(pf).every(([k,v])=>v.key===k&&v.sel===k&&v.cards===v.keep&&!v.bad.length&&!v.dropped.length&&v.links),name+': Incidents period filter keeps exactly the incidents reported or updated in the period, and the group tabs keep the period',Object.fromEntries(Object.entries(pf).map(([k,v])=>[k,v.cards+'/'+v.total])));
 L(pf.all.cards===pf.all.total&&pf.edition.cards<=pf['30'].cards&&pf['30'].cards<=pf['90'].cards&&pf['90'].cards<=pf.ytd.cards,name+': wider periods never show fewer incidents');
 L(!pf.all.late.length,name+': no incident is dated after the edition',pf.all.late);
 const imper=/^(Prepare|Model|Use|Check|Track|Keep|Watch|Monitor|Review|Consider|Ensure|Assess|Confirm|Engage|Escalate)\b/;
 L(ic.length>0&&ic.every(x=>x.l&&!imper.test(x.l)),name+': each incident card says what happened, not what to do',ic.filter(x=>!x.l||imper.test(x.l)).map(x=>x.h+' → '+x.l));
 L(ic.every(x=>x.fromText),name+': the incident line is taken from the incident\'s own sourced text',ic.filter(x=>!x.fromText).map(x=>x.h+' → '+x.l));
 L(ic.every(x=>x.same&&x.mark===x.inPdf)&&ic.some(x=>x.mark),name+': "In report" shows on exactly the incident cards that are in the PDF',ic.filter(x=>!x.same||x.mark!==x.inPdf).map(x=>x.h));
 L(errs.length===0,name+': no script errors',errs);await ctx.close();}

/* ---------- C. Shell robustness ---------- */
S('C. Shell robustness');
{const FORBID=[/\bfetch\s*\(/,/XMLHttpRequest/,/FileReader/,/new Blob\b/,/createObjectURL/,/showOpenFilePicker|showSaveFilePicker/,/DecompressionStream/,/WebSocket/,/sendBeacon/,/\bimport\s*\(/,/<script[^>]+src=/i,/<link[^>]+href=["']https?:/i,/@import/,/url\(\s*['"]?https?:/i,/data:application\/(pdf|zip|vnd)/];
 for(const [name,file] of FILES){let html=fs.readFileSync(path.join(ROOT,file),'utf8');const isEditor=file==='index.html';
  const isEd=/<script id="rm-workshop">/.test(html);if(isEd)html=html.replace(/<script id="rm-workshop">[\s\S]*?<\/script>/,'');
  const hit=FORBID.filter(r=>r.test(html)).map(String);L(hit.length===0,name+(isEd?' (outside the Workshop script)':'')+': no file, download or network code',hit);
  const db=/<script id="rm-db" type="application\/json">([\s\S]*?)<\/script>/.exec(html);let okj=false,meta={};try{const j=JSON.parse(db[1]);okj=!!j.book;meta=j.meta||{};}catch(e){}
  L(okj,name+': embedded data block is valid JSON');
  if(!isEd)L(!/id="rm-workshop"/.test(fs.readFileSync(path.join(ROOT,file),'utf8'))&&meta.reader===true,name+': reader copy (no Workshop, read-only)');
  if(file.includes('Crisis'))L(meta.scope==='crisis',name+': scoped to Crisis Management');}
 // storage blocked, every crisis route, three widths, no external requests
 const block=()=>{for(const k of ['getItem','setItem','removeItem','clear','key'])Storage.prototype[k]=function(){throw new DOMException('blocked','SecurityError');};};
 for(const [name,file] of FILES.slice(0,2))for(const [w,h,init,label] of [[1440,1000,null,'1440px'],[1024,1366,block,'1024px, storage blocked'],[390,844,block,'390px, storage blocked']]){
  const {p,ctx,errs,net}=await open(file,'#crisis',{width:w,height:h},init);
  const routes=await p.$$eval('#main nav a[href^="#crisis"]',as=>[...new Set(as.map(a=>a.getAttribute('href')))]);
  const extra=['#crisis/intelligence/geopolitics','#crisis/wargames','#crisis/map','#crisis/signals'];const bad=[];
  for(const r of [...new Set([...routes,...extra])]){await p.evaluate(x=>{location.hash=x},r);await p.waitForTimeout(250);
   const s=await p.evaluate(()=>({n:document.querySelector('#main').innerText.length,wide:document.documentElement.scrollWidth>innerWidth+1}));if(s.n<300||s.wide)bad.push([r,s]);}
  L(bad.length===0,name+' · '+label+': '+(routes.length+extra.length)+' routes render, no sideways scroll',bad);
  L(errs.length===0,name+' · '+label+': no script errors',errs);
  L(net.length===0,name+' · '+label+': no network requests',net.slice(0,5));
  if(w===1440){ // rapid navigation and opening/closing panels
   const tabs=await p.$$('#main nav a[href^="#crisis"]');for(let i=0;i<40;i++){const t=tabs[i%tabs.length];await t.click({timeout:2000}).catch(()=>{});}
   await p.evaluate(()=>{location.hash='#crisis/map'});await p.waitForTimeout(300);
   for(const c of ['Spain','Brazil','United Kingdom']){await p.evaluate(c=>openMarketPreview(c),c);await p.evaluate(()=>{const b=dialog.querySelector('[data-mk-readmore]');if(b)b.click();});await p.evaluate(()=>dialog.close());}
   await p.evaluate(()=>{location.hash='#crisis/wargames'});await p.waitForTimeout(300);
   for(const w of await p.$$eval('[data-wg-topic]',a=>a.map(x=>x.dataset.wgTopic)))await p.click('[data-wg-topic="'+w+'"]').catch(()=>{});
   L(errs.length===0,name+': 40 rapid tab switches, map panels and Wargames topics without errors',errs);}
  await ctx.close();}
 // carve-out cannot reach other areas
 {const {p,ctx}=await open('dist/Crisis Management.html','#news');const h=await p.evaluate(()=>location.hash);
  const links=await p.$$eval('#main a[href^="#"]',as=>as.map(a=>a.getAttribute('href')).filter(h=>!/^#crisis/.test(h)&&h!=='#'));
  L(/^#crisis/.test(h)&&links.length===0,'Crisis Management: other areas redirect to Crisis and are not linked',{h,links:links.slice(0,5)});await ctx.close();}
}

/* ---------- D. Refresh discipline ---------- */
S('D. Refresh without recreation');
{const W=path.join(OUT,'quality-refresh');fs.rmSync(W,{recursive:true,force:true});fs.mkdirSync(path.join(W,'tools'),{recursive:true});fs.mkdirSync(path.join(W,'data'));
 for(const f of fs.readdirSync(path.join(ROOT,'tools')).filter(f=>f.endsWith('.py')))fs.copyFileSync(path.join(ROOT,'tools',f),path.join(W,'tools',f));
 fs.copyFileSync(path.join(ROOT,'data','Risk-Monitor-Data.xlsx'),path.join(W,'data','Risk-Monitor-Data.xlsx'));
 const snap=()=>JSON.parse(execFileSync('python3',['-c',`import sys,json,hashlib;sys.path.insert(0,sys.argv[1]);import update_risk_monitor as u
b=u.read_xlsx(sys.argv[2]);print(json.dumps({k:[len(v),hashlib.sha1(json.dumps(v,default=str,sort_keys=True).encode()).hexdigest()] for k,v in b.items()}))`,path.join(W,'tools'),path.join(W,'data','Risk-Monitor-Data.xlsx')],{encoding:'utf8'}));
 const s0=snap();const seeds=fs.readdirSync(path.join(W,'tools')).filter(f=>/^seed_.*\.py$/.test(f)).sort();
 const run=()=>seeds.map(f=>{try{return [f,execFileSync('python3',[path.join(W,'tools',f)],{encoding:'utf8'}).trim().split('\n').pop()];}catch(e){return [f,'ERROR '+String(e.stdout||e.message).slice(0,200)];}});
 const r1=run(),s1=snap(),r2=run(),s2=snap();
 const diff=(a,b)=>Object.keys({...a,...b}).filter(k=>JSON.stringify(a[k])!==JSON.stringify(b[k])).map(k=>[k,a[k]&&a[k][0],b[k]&&b[k][0]]);
 L(r1.every(([,o])=>!/^ERROR/.test(o)),'all '+seeds.length+' seed scripts run',r1.filter(([,o])=>/^ERROR/.test(o)));
 L(diff(s0,s1).length===0,'running every seed on the committed workbook adds nothing (already applied)',diff(s0,s1));
 L(diff(s1,s2).length===0,'running every seed a second time changes nothing (no rows recreated)',diff(s1,s2));
 // the updater: same workbook in, same book out, twice
 const U=path.join(W,'desk');fs.mkdirSync(U);fs.copyFileSync(path.join(ROOT,'dist','Risk Monitor.html'),path.join(U,'index.html'));fs.copyFileSync(path.join(W,'data','Risk-Monitor-Data.xlsx'),path.join(U,'Risk-Monitor-Data.xlsx'));fs.copyFileSync(path.join(W,'tools','update_risk_monitor.py'),path.join(U,'update_risk_monitor.py'));
 const book=()=>{const h=fs.readFileSync(path.join(U,'index.html'),'utf8');const j=JSON.parse(/<script id="rm-db" type="application\/json">([\s\S]*?)<\/script>/.exec(h)[1]);return JSON.stringify(j.book);};
 execFileSync('python3',[path.join(U,'update_risk_monitor.py'),U]);const b1=book();execFileSync('python3',[path.join(U,'update_risk_monitor.py'),U]);const b2=book();
 L(b1===b2,'the updater gives the same data twice in a row (no duplicate rows on refresh)');
 const counts=JSON.parse(b1),sig=counts.Signals.length;L(sig===JSON.parse(b2).Signals.length,'Signals rows stable across refreshes ('+(sig-1)+')');}

/* ---------- E. Scope of information ---------- */
S('E. Scope of information');
{const {p,ctx,errs}=await open('index.html','#crisis/wargames');
 const e=await p.evaluate(()=>{const http=u=>/^https?:\/\//.test(String(u||''));const O={};
  O.noSrc=signals.filter(s=>!(s.sources||[]).some(x=>http(x[1]))).map(s=>s.id);
  O.ev=crisisEdition.events.filter(x=>x.recordStatus!=='retired'&&!x.source&&!(x.sources||[]).length).map(x=>x.id);
  O.cur=rmRecords(RM_BOOK,'Wargame incidents').filter(r=>!r.Source||!http(r.URL)).map(r=>r.Headline);
  O.claims=rmRecords(RM_BOOK,'Wargame incidents').filter(r=>/\bclaim(s|ed)?\b|offered|advertised|for sale/i.test(r['What happened'])&&!/unverified|not verified|unconfirmed|not confirmed|bank confirm|confirmed|disclosed/i.test(Object.values(r).join(' '))).map(r=>r.Headline);
  const wg=wgIncidents(),T=k=>wg.filter(o=>wgInTopic(o,k));
  O.geoBad=T('geo').filter(o=>!o.curated&&(WGR.cyber.test(o.title)||/\b(app|online banking|IT|cloud|software|outage|Microsoft|ransomware|data)\b/i.test(o.title)||!WGR.geo.test(o.title+' '+(o.what||'')))).map(o=>o.title);
  O.cyberBad=T('cyber').filter(o=>!o.curated&&!(WGR.cyber.test(o.title+' '+(o.what||'')+' '+(o.cat||'')+' '+(o.allocReason||''))||/\b(theft|stolen|intrusion|attack)\b/i.test(o.allocReason||''))).map(o=>o.title);
  O.outBad=T('outage').filter(o=>!o.curated&&!(WGR.outage.test(o.title+' '+(o.what||'')+' '+(o.cat||'')+' '+(o.allocReason||''))||/closed branches|suspended .*services|shutdown|down for|took .* down|showed customers/i.test(o.allocReason||''))).map(o=>o.title);
  O.notInc=wg.filter(o=>!o.curated&&(WGR.notIncident.test(o.title)||/^(Supervisory|Policy) /.test(o.cat||'')||(o.cat&&WGR.notIncidentSub.test(o.cat)))).map(o=>o.title);
  O.undated=wg.filter(o=>!/^\d{4}/.test(String(o.date))).map(o=>o.title);
  O.old=wg.filter(o=>!o.curated&&/^\d{4}/.test(o.date)&&String(o.date)<'2025').map(o=>o.title+' ('+o.date+')');
  O.unverifiedArch=wg.filter(o=>o.arch!==undefined&&!/Verified/.test(o.attention||'')&&!/Unverified/.test(o.attention||'')).length;
  O.darkweb=T('cyber').filter(o=>/dark ?web|forum|for sale|offers? .* records/i.test(o.title+' '+(o.what||''))).map(o=>o.title);
  O.topics=Object.fromEntries(WG_NAV().map(w=>[w[1],(w[0]==='fin'?wg.filter(o=>wgMoney(o)):T(w[0])).length]));
  const al=wgAlloc();O.unrev=wg.filter(o=>!o.curated&&!o.reviewed).map(o=>o.key+' '+o.title);
  O.allocBad=[...al].filter(([k,a])=>!['Include','Exclude','Duplicate'].includes(a.d)||(a.d==='Include'&&!a.topics.length)||!a.reason).map(([k])=>k);
  O.excludedShown=wg.filter(o=>al.has(o.key)&&al.get(o.key).d!=='Include').map(o=>o.key);
  O.dupOf=[...al].filter(([k,a])=>a.d==='Duplicate'&&!/\b(R\d+|BV\d+|a:\d+|signal|bank incident|researched|case)\b/i.test(a.reason)).map(([k])=>k);
  const first=t=>String(t||'').toLowerCase().split(/[\s(,:–-]/)[0];O.dups=[];
  for(let i=0;i<wg.length;i++)for(let j=i+1;j<wg.length;j++){const x=wg[i],y=wg[j],d=Math.abs(new Date(x.date)-new Date(y.date))/864e5;if(first(x.title).length>3&&first(x.title)===first(y.title)&&d<=3)O.dups.push(x.key+' ~ '+y.key);}
  O.arkea=(wg.find(o=>/Arkéa/.test(o.title))||{}).topics||[];O.arkeaDate=(wg.find(o=>/Arkéa/.test(o.title))||{}).date;
  O.liq=T('liquidity').filter(o=>!/fail|closed|licen[cs]e|interven|liquidat|bankrupt|run\b|resolution|frozen|guarantor/i.test(o.title+' '+(o.what||''))).map(o=>o.title);
  O.third=T('third').filter(o=>!/provider|vendor|third[- ]party|outsourc|cloud|platform|law firm|Redsys|Cloudflare|Microsoft|Google|EY\b|marketing|tooling/i.test(o.title+' '+(o.what||'')+' '+(o.allocReason||''))).map(o=>o.title);
  return O;});
 L(e.noSrc.length===0,'every edition signal has a source link',e.noSrc);
 L(e.ev.length===0,'every active calendar checkpoint names a source',e.ev);
 L(e.cur.length===0,'every researched Wargames case has a source and a link',e.cur);
 L(e.claims.length===0,'every "claimed / for sale" case says whether it is verified',e.claims);
 L(e.geoBad.length===0,'Wargames · Geopolitics holds only geopolitical events (no cyber, outages or tech)',e.geoBad);
 L(e.cyberBad.length===0,'Wargames · Cyber holds only cyber events',e.cyberBad);
 L(e.outBad.length===0,'Wargames · IT outage holds only outages',e.outBad);
 L(e.notInc.length===0,'Wargames holds incidents only: no supervisory, policy, statistics or "no incident" items',e.notInc);
 L(e.darkweb.length>=4,'Wargames · Cyber covers data offered on the dark web / hacker forums ('+e.darkweb.length+')',e.darkweb);
 L(e.old.length===0,'Wargames desk items are from 2025 or later (older ones only as researched cases)',e.old);
 L(e.undated.length===0,'every Wargames event has a date',e.undated);
 L(e.unverifiedArch===0,'every archive item carries its verification status');
 L(Object.values(e.topics).every(n=>n>0),'every Wargames topic has events',e.topics);
 L(e.unrev.length===0,'every Wargames item has a reviewed allocation (Wargame allocation sheet or a researched case)',e.unrev);
 L(e.allocBad.length===0,'every allocation row has a valid decision, topics when included, and a reason',e.allocBad);
 L(e.excludedShown.length===0,'excluded and duplicate items stay off Wargames',e.excludedShown);
 L(e.dupOf.length===0,'every Duplicate row names the item it repeats',e.dupOf);
 L(e.dups.length===0,'no event listed twice (same institution within 3 days)',e.dups);
 {const open_=JSON.parse(require('child_process').execFileSync('python3',[require('path').join(ROOT,'tools','find_duplicates.py')]).toString()||'[]');
  L(open_.length===0,'archive: no unreviewed near-duplicates (same institution within 3 days with the same amount or mostly the same words)',open_);}
 L(['cyber','fraud','third'].every(k=>e.arkea.includes(k))&&e.arkeaDate==='2026-11-04','Crédit Mutuel Arkéa sits under Cyber, Fraud and Third party, dated 4 Nov 2026 (confirmation)',[e.arkea,e.arkeaDate]);
 L(e.liq.length===0,'Liquidity holds only failures, interventions, licence losses or runs',e.liq);
 L(e.third.length===0,'Third party holds only events where a provider failed or was the way in',e.third);
 console.log('  topic sizes:',JSON.stringify(e.topics));
 L(errs.length===0,'no script errors',errs);await ctx.close();}

/* ---------- F. Physical & Environmental ---------- */
S('F. Physical & Environmental');
for(const [name,file] of [['Crisis Management','dist/Crisis Management.html'],['Risk Monitor','index.html']]){
 const {p,ctx,errs,net}=await open(file,'#crisis/intelligence/physical%20%26%20environmental');
 const f=await p.evaluate(()=>{const rows=phRows(),T=PH_TOPICS,M=new Set(PH_MARKETS),txt=document.querySelector('#main').innerText;
  const topics=[...document.querySelectorAll('.ph-topic')].map(s=>({t:s.dataset.phTopic,cols:[...s.querySelectorAll('.ph-col>h4')].map(h=>h.textContent)}));
  return {topics,rows:rows.length,bad:rows.filter(x=>!/^https?:\/\//.test(x.url)||!x.source||!['Incident','News'].includes(x.kind)||!T.includes(x.topic)||!/^20\d\d/.test(x.date)||!x.head||!x.what).map(x=>x.id),
   inc:T.map(t=>rows.filter(x=>x.topic===t&&x.kind==='Incident').length),news:rows.filter(x=>x.topic===T[0]&&x.kind==='News').length,
   focus:rows.filter(x=>M.has(x.country)||['Global','Americas'].includes(x.country)).length,brazil:rows.filter(x=>x.country==='Brazil').length,
   brazilCards:document.querySelectorAll('.ph-brazil-grid article').length,falseNone:/records no physical/i.test(txt),
   dupHeads:rows.map(x=>x.head).filter((h,i,a)=>a.indexOf(h)!==i),shown:document.querySelectorAll('.ph-item').length,
   marketFlag:rows.filter(x=>x.market!==M.has(x.country)).map(x=>x.id)};});
 L(f.topics[0]&&f.topics[0].t.startsWith('El Niño'),name+': El Niño is the first Physical topic',f.topics.map(t=>t.t));
 L(f.topics.length>=4&&f.topics.every(t=>t.cols.length===2&&/^Real incidents/.test(t.cols[0])&&/^News/.test(t.cols[1])),name+': every topic splits Real incidents and News & outlook',f.topics);
 L(f.inc.every(n=>n>0)&&f.news>0,name+': every topic has real incidents; El Niño has news too',[f.inc,f.news]);
 L(f.bad.length===0,name+': every physical row has a topic, kind, date, headline, text, source and link',f.bad);
 L(f.shown===f.rows,name+': every researched row is shown ('+f.rows+')',[f.shown,f.rows]);
 L(f.focus/f.rows>=0.9,name+': Santander-market focus ('+f.focus+' of '+f.rows+' rows in Santander markets or region-wide)',f.focus);
 L(f.marketFlag.length===0,name+': the Santander market flag matches the country',f.marketFlag);
 L(f.brazil>=10&&f.brazilCards>=4,name+': Brazil deep dive ('+f.brazil+' rows, '+f.brazilCards+' brief cards)',[f.brazil,f.brazilCards]);
 L(!f.falseNone,name+': no "records no physical incidents" line on a page that lists incidents');
 L(f.dupHeads.length===0,name+': no physical event listed twice',f.dupHeads);
 await p.evaluate(()=>location.hash='#crisis/intelligence/physical%20%26%20environmental?country=Peru');await p.waitForTimeout(500);
 const peru=await p.evaluate(()=>[...document.querySelectorAll('.ph-item .ph-when span')].map(s=>s.textContent));
 L(peru.length>0&&peru.every(c=>c==='Peru'),name+': the country filter keeps only that country',peru);
 L(net.length===0,name+': Physical page makes no network requests',net);
 L(errs.length===0,name+': no script errors on the Physical page',errs);await ctx.close();}

/* ---------- G. Crisis Management frozen bar ---------- */
S('G. Crisis Management frozen tab bar');
for(const [name,file,want] of [['Crisis Management','dist/Crisis Management.html',true],['Risk Monitor (shared file)','dist/Risk Monitor.html',false]]){
 const {p,ctx,errs}=await open(file,'#crisis/signals',{width:1024,height:768});await p.evaluate(()=>scrollTo(0,1500));await p.waitForTimeout(200);
 const g=await p.evaluate(()=>{const d=document.querySelector('.dock-gear'),h=document.getElementById('open-settings');return {dock:document.querySelector('.crisis-nav-dock').getBoundingClientRect().top,dg:!!d&&d.getBoundingClientRect().top<70,hg:!!h.offsetParent};});
 if(want){L(g.dock===0&&g.dg&&!g.hg,name+': tab bar stays frozen at the top with the settings button in it; header button hidden',g);
  await p.click('.dock-gear');await p.waitForTimeout(300);L(await p.evaluate(()=>!!document.querySelector('dialog[open]')),name+': the settings button in the bar opens Settings');}
 else L(!g.dg&&g.hg,name+': unchanged, settings button stays in the header',g);
 L(errs.length===0,name+': no script errors',errs);await ctx.close();}

/* ---------- H. Information policy (POLICY.md §9) ---------- */
S('H. Information policy (POLICY.md)');
for(const [name,file] of FILES.slice(0,2)){const {p,ctx,errs}=await open(file,'#crisis/intelligence/geopolitics');
 const h=await p.evaluate(()=>{const R={},rec=n=>rmRecords(RM_BOOK,n),lines=v=>String(v||'').split('\n').map(x=>x.trim()).filter(Boolean);
  R.briefBad=rec('Briefs').filter(b=>!String(b.Summary||'').trim()||!(lines(b.Metrics).length+lines(b.Facts).length)
   ||lines(b.Facts).some(f=>!/^[^|]+ · [^|]+ \| \S/.test(f))||!lines(b.Sources).length||lines(b.Sources).some(x=>!/ \| https?:\/\//.test(x))).map(b=>b.Title);
  const me=rec('Briefs').find(b=>b.Title==='Middle East conflict')||{},m=String(me.Metrics||''),f=String(me.Facts||'');
  R.meKpi=['Brent','Hormuz','talks|Diplomacy'].filter(k=>!new RegExp(k,'i').test(m));
  R.meFacts=[/Riyadh|attack/i,/Sanction/i,/Mediation|offer|Doha|talks/i,/Oil/].filter(r=>!r.test(f)).map(String);
  R.threads=(()=>{const b=rec('Briefs').find(x=>x.Title==='Middle East conflict'),gone=rec('Briefs').filter(x=>/^Iran war:/.test(x.Title)).map(x=>x.Title);if(!b)return ['no Middle East conflict brief'];return [...gone,...['United States','Iran','Israel'].filter(a=>lines(b.Facts).filter(l=>l.startsWith(a+' :: ')).length<2),...(lines(b.Sources).length<2?['sources']:[])];})();
  const cp=[...document.querySelectorAll('.gcp .gcp-chip')].map(x=>x.textContent);R.cp=[cp.includes('Election'),cp.some(c=>c==='War'||c==='Deadline')];
  R.evNoSrc=rec('Events').filter(e=>e['Record Status']==='active'&&!/https?:\/\//.test(String(e.Sources||''))).map(e=>e['Event ID']);
  R.archBad=rec('2026 Signals').filter(r=>!/^https?:\/\//.test(String(r.URL||''))||!/^(Yes|Unverified)/.test(String(r.Verified||''))).map(r=>r.ID);
  R.overrides=typeof geopoliticsUpdates==='object'?Object.keys(geopoliticsUpdates):[];
  R.summary=(()=>{const d=document.createElement('div');KT_VIEW_FORCE='summary';try{d.innerHTML=crisisIntel('Geopolitics');}finally{KT_VIEW_FORCE='';}return (d.querySelector('.topic-exec p')||{}).textContent===String(DB.settings.topic_summary_geopolitics||'');})();
  const orig=id=>{const s=[...signals,...previousSignals].find(x=>x.id===id);return s&&(s.shortTitle||s.title);};
  const ar=mkItems('Argentina').map(o=>o.title);R.arChile=ar.filter(t=>/governor/i.test(t)&&/Chile/i.test(t));
  const hidden=rec('Relevance extracts').filter(r=>r.Show==='No'&&crisisEdition.markets.some(m=>m.label===r.Lens));
  R.hiddenShown=hidden.filter(r=>{const k=String(r.Key),t=k.startsWith('s:')?orig(k.slice(2)):(libRows('log').find(x=>String(x.id)===k.slice(2))||{}).headline;return t&&mkItems(r.Lens).some(o=>o.title===t);}).map(r=>r.Key+'|'+r.Lens);
  R.topicSum=executiveRiskTypes.filter(t=>t!==physicalTopic&&!DB.settings['topic_summary_'+t.toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,'')]);
  R.france=rec('Events').some(e=>e['Record Status']==='active'&&e.Place==='France'&&/^Elections/.test(e.Type));
  return R;});
 L(h.briefBad.length===0,name+': every Geopolitics brief has a summary, metrics or facts, dated "D Mon · tag | text" facts and linked sources',h.briefBad);
 L(!h.meKpi.length&&!h.meFacts.length,name+': Middle East brief carries the §8.2 KPIs and dated attack, sanctions, talks and oil facts',[h.meKpi,h.meFacts]);
 L(h.threads.length===0,name+': one Middle East conflict brief with United States, Iran and Israel angles (dated facts, sources); no separate Iran war briefs',h.threads);
 L(h.cp[0]&&h.cp[1],name+': Geopolitics checkpoints include an election and a war or negotiation date',h.cp);
 L(h.evNoSrc.length===0,name+': every active event has a source link',h.evNoSrc);
 L(h.archBad.length===0,name+': every 2026 archive row has a URL and a Yes/Unverified status',h.archBad.slice(0,20));
 L(h.topicSum.length===0,name+': every Key topics page summary comes from the workbook (Settings or Physical briefs), not built-in copy',h.topicSum);
 L(h.overrides.length===0&&h.summary,name+': no hard-coded brief overrides; the page summary comes from Settings',[h.overrides,h.summary]);
 L(h.arChile.length===0,name+': Argentina drawer carries no Chile-only story (relevance lens)',h.arChile);
 L(h.hiddenShown.length===0,name+': items marked Show=No are absent from that market',h.hiddenShown);
 L(h.france,name+': France (watched, no presence) presidential election is on the calendar');
 await p.evaluate(()=>{location.hash='#crisis/incidents'});await p.waitForTimeout(500);
 const sc=await p.evaluate(()=>[...document.querySelectorAll('#main .incident-brief h3')].filter(x=>/Standard Chartered/i.test(x.textContent)).length);
 L(sc<=1,name+': a bank incident is not repeated in a second incident group (Standard Chartered: '+sc+')');
 L(errs.length===0,name+': no script errors',errs);await ctx.close();}

/* Key topics tab */
for(const [name,file] of FILES.slice(0,2)){const {p,ctx,errs}=await open(file,'#crisis');
 await p.click('[data-key-topics]');await p.waitForTimeout(500);
 const k=await p.evaluate(()=>({cur:[...document.querySelectorAll('.crisis-navigation a[aria-current]')].map(a=>a.textContent),n:document.querySelectorAll('.kt-strip a').length,on:document.querySelector('.kt-strip a[aria-current] b')?.textContent}));
 L(k.cur.join()==='Key topics'&&k.n===6&&!!k.on,name+': Key topics tab opens a topic page with the six-topic switcher',k);
 await p.click('.kt-strip a:nth-child(5)');await p.waitForTimeout(500);
 const o=await p.evaluate(()=>document.querySelector('.kt-strip a[aria-current] b')?.textContent);L(o==='Operational',name+': the switcher changes the topic view',o);
 L(errs.length===0,name+': no script errors',errs);await ctx.close();}

await b.close();
const fails=res.filter(r=>!r.ok);
const md=['# Quality check','',new Date().toISOString().slice(0,16).replace('T',' ')+' UTC · '+res.length+' checks · '+(fails.length?fails.length+' failed':'all passed'),''];
let cur='';for(const r of res){if(r.section!==cur){cur=r.section;md.push('','## '+cur,'');}md.push('- '+(r.ok?'✅':'❌')+' '+r.msg+(!r.ok&&r.detail!==undefined?'  \n  `'+JSON.stringify(r.detail).slice(0,400)+'`':''));}
fs.writeFileSync(path.join(OUT,'quality-report.md'),md.join('\n')+'\n');
console.log('\n'+res.length+' checks · '+(fails.length?fails.length+' FAILED':'all passed')+' · report: '+path.join(OUT,'quality-report.md'));process.exit(fails.length?1:0);})();
