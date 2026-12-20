// Key topics, Markets view (mock-up 6): node tests/markets.js <risk-monitor dir> [out dir]
// "Topics | Markets" on the Key topics tab. The matrix crosses the six topics with the edition's Santander markets (Europe, then
// Americas, in the order of the market list) and "Other" (topic signals placed in no Santander market). Every count is recomputed
// here from the data: the same new signals as the topic cards, with the map's market allocation. Colour = highest level; red
// outline = Santander named or in scope. The selected market lists its signals (Santander first) and its dates ahead. Both copies;
// the view is remembered on the device; no script error, no request, no horizontal scroll on iPad.
const path=require('path'),fs=require('fs'),{chromium,devices}=require('playwright');
const W=path.resolve(process.argv[2]||path.join(__dirname,'..')),OUT=process.argv[3]||'.',D=path.join(W,'dist');let fails=0;
const L=(ok,msg,extra)=>{console.log((ok?'PASS ':'FAIL ')+msg+(ok||extra===undefined?'':' '+JSON.stringify(extra).slice(0,600)));if(!ok)fails++;};
const expected=p=>p.evaluate(()=>{const rows=executiveSignals(),ex=exposureData('Countries'),mk=crisisEdition.markets.map(m=>m.label||m.id);
 const san=s=>s.relevance==='direct'||s.direct===true||s.direct==='TRUE'||!!s.santanderScope,lv=s=>/Critical|High/.test(s.level)?'h':/Watch|Medium/.test(s.level)?'w':'l';
 const ids={};mk.forEach(m=>{const e=ex.find(x=>x.label===m);ids[m]=new Set(e?e.rows.map(r=>r.id):[]);});const placed=new Set(Object.values(ids).flatMap(s=>[...s]));
 const topics=executiveRiskTypes.map(t=>({t,items:rows.filter(x=>matchesCrisisTopic(x,t))}));
 const cell=(m,items)=>m==='Other'?items.filter(s=>!placed.has(s.id)):items.filter(s=>ids[m].has(s.id));
 const cols=[...mk,'Other'];
 return {markets:mk,topics:topics.map(x=>x.t),strip:topics.map(x=>x.items.length),
  cells:topics.map(x=>cols.map(m=>{const c=cell(m,x.items);return {n:c.length,lv:c.length&&m!=='Other'?['h','w','l'].find(k=>c.some(s=>lv(s)===k)):'',sn:m!=='Other'&&c.some(san)};})),
  covered:topics.map(x=>new Set(cols.flatMap(m=>cell(m,x.items)).map(s=>s.id)).size===x.items.length),
  tot:cols.map(m=>new Set(topics.flatMap(x=>cell(m,x.items)).map(s=>s.id)).size),
  list:Object.fromEntries(cols.map(m=>[m,[...new Set(topics.flatMap(x=>cell(m,x.items)).map(s=>s.id))]])),
  sanIds:rows.filter(san).map(s=>s.id),edition:crisisEdition.date};});
const shown=p=>p.evaluate(()=>{const t=document.querySelector('.kt-mt');if(!t)return null;const hr=t.querySelectorAll('thead tr');
 return {groups:[...hr[0].querySelectorAll('th.grp')].map(x=>x.textContent),cols:[...hr[1].querySelectorAll('th button')].map(b=>b.dataset.ktMkt),
  sel:(t.querySelector('thead th.sel button')||{}).dataset?.ktMkt,
  rows:[...t.querySelectorAll('tbody tr:not(.kt-tot)')].map(r=>({t:r.querySelector('th').textContent,cells:[...r.querySelectorAll('td')].map(td=>({n:+(td.textContent||0),lv:['h','w','l'].find(k=>td.classList.contains(k))||'',sn:td.classList.contains('sn')}))})),
  tot:[...t.querySelectorAll('tr.kt-tot td')].map(td=>+td.textContent),
  list:[...document.querySelectorAll('.kt-mx-sig')].map(b=>({id:b.dataset.open,tag:(b.querySelector('.kt-san')||{}).textContent||''})),
  head:(document.querySelector('.kt-mx-box h3')||{}).textContent||'',dates:[...document.querySelectorAll('.kt-mx-dates .kt-dt b')].map(b=>b.textContent),
  datesBox:!!document.querySelector('.kt-mx-dates'),text:document.querySelector('#main').textContent,scrollW:document.documentElement.scrollWidth,vw:innerWidth,
  fit:t.getBoundingClientRect().right<=document.querySelector('.kt-mx').getBoundingClientRect().right+1};});
(async()=>{const b=await chromium.launch();
 for(const [file,label] of [['Risk Monitor.html','Risk Monitor'],['Crisis Management.html','Crisis Management']]){
  const c=await b.newContext({...devices['iPad Pro 11 landscape']});const p=await c.newPage();const errs=[],reqs=[];
  p.on('pageerror',e=>errs.push(String(e)));p.on('request',r=>{if(!/^(file|data):/.test(r.url()))reqs.push(r.url());});
  await p.goto('file://'+path.join(D,file)+'#crisis/intelligence/geopolitics');await p.waitForTimeout(800);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(900);
  const t0=await p.evaluate(()=>({seg:[...document.querySelectorAll('.kt-seg a')].map(a=>a.textContent+(a.getAttribute('aria-current')?'*':'')),strip:!!document.querySelector('.kt-strip'),mx:!!document.querySelector('.kt-mt')}));
  L(t0.seg.join('|')==='Topics*|Markets'&&t0.strip&&!t0.mx,label+': Key topics opens on Topics, with the six topic cards and a Topics | Markets switch',t0);
  const E=await expected(p);
  await p.click('.kt-seg a[data-kt-mode="markets"]');await p.waitForTimeout(400);let S=await shown(p);
  L(!!S&&S.groups.join('|')==='Europe|Americas',label+': markets grouped Europe, then Americas',S&&S.groups);
  const eu=['Spain','United Kingdom','Portugal','Germany'],order=[...E.markets.filter(m=>eu.includes(m)),...E.markets.filter(m=>!eu.includes(m)),'Other'];
  L(S.cols.join('|')===order.join('|'),label+': columns are the edition\'s markets in list order, then "Other" last',{shown:S.cols,expected:order});
  L(!/No market/.test(S.text)&&!S.cols.includes('Poland'),label+': no "No market" label; no market outside the edition\'s list (Poland is not in it)');
  L(S.rows.map(r=>r.t).length===6&&S.rows.every((r,i)=>E.topics[i].startsWith(r.t.replace(/ & AI$/,''))),label+': six rows, one per key topic, in the topic-card order',S.rows.map(r=>r.t));
  const bad=[];E.cells.forEach((row,i)=>row.forEach((x,j)=>{const y=S.rows[i].cells[j];if(x.n!==y.n||x.lv!==y.lv||x.sn!==y.sn)bad.push({topic:E.topics[i],col:order[j],exp:x,got:y});}));
  L(!bad.length,label+': every cell count, colour (highest level) and Santander outline matches the data',bad);
  L(E.covered.every(Boolean),label+': every new signal on a topic sits in a market column or in "Other"; none is lost');
  L(S.tot.join()===E.tot.join(),label+': "Signals per market" counts each signal once per column',{shown:S.tot,expected:E.tot});
  L(S.sel===order.find(m=>E.list[m].length)&&S.list.map(x=>x.id).sort().join()===E.list[S.sel].slice().sort().join(),label+': the first market with signals is selected; its panel lists exactly its signals',{sel:S.sel,list:S.list});
  const rank=x=>x.tag==='Named'?0:x.tag==='In scope'?1:2;
  L(S.list.every((x,i)=>!i||rank(S.list[i-1])<=rank(x))&&S.list.every(x=>(x.tag!=='')===E.sanIds.includes(x.id)),label+': Santander named first, then in scope, then the rest; tags follow the data',S.list);
  L(S.datesBox&&S.dates.length>0,label+': the selected market shows its dates ahead',S.dates);
  await p.screenshot({path:path.join(OUT,'markets-'+(label==='Risk Monitor'?'rm':'cm')+'.png')});
  await p.click('th[data-other] button');await p.waitForTimeout(300);S=await shown(p);
  L(S.sel==='Other'&&/^Other/.test(S.head)&&!S.datesBox&&S.list.map(x=>x.id).sort().join()===E.list.Other.slice().sort().join(),label+': "Other" lists the topic signals placed in no Santander market; no dates panel',{sel:S.sel,head:S.head,n:S.list.length});
  await p.click('tbody tr:nth-child(2) td:nth-child(3) button').catch(()=>{});await p.waitForTimeout(300);
  await p.reload();await p.waitForTimeout(900);S=await shown(p);
  L(!!S&&S.sel===(await p.evaluate(()=>localStorage.getItem('rm-kt-market'))),label+': Markets view and the selected market are remembered on this device',S&&S.sel);
  await p.click('.kt-mx-sig');await p.waitForTimeout(300);
  L(await p.evaluate(()=>document.getElementById('detail').open),label+': a signal in the market panel opens its record');
  await p.keyboard.press('Escape');await p.waitForTimeout(200);
  await p.click('th.kt-tp a[data-kt-to$="operational"]');await p.waitForTimeout(600);
  const t1=await p.evaluate(()=>({h:location.hash,strip:!!document.querySelector('.kt-strip'),cur:(document.querySelector('.kt-strip a[aria-current]')||{}).textContent||'',seg:(document.querySelector('.kt-seg a[aria-current]')||{}).textContent}));
  L(t1.h==='#crisis/intelligence/operational'&&t1.strip&&/^Operational/.test(t1.cur)&&t1.seg==='Topics',label+': a topic name in the matrix opens that topic in the Topics view',t1);
  const pc=await b.newContext({...devices['iPad Pro 11']});const pp=await pc.newPage();
  await pp.goto('file://'+path.join(D,file)+'#crisis/intelligence/geopolitics');await pp.waitForTimeout(800);await pp.click('.kt-seg a[data-kt-mode="markets"]');await pp.waitForTimeout(300);
  const P=await shown(pp);L(P.scrollW<=P.vw&&P.fit,label+': iPad portrait: the matrix fits the page, no sideways scroll',{scrollW:P.scrollW,vw:P.vw,fit:P.fit});
  await pp.evaluate(()=>scrollTo(0,document.querySelector('.kt-mode').getBoundingClientRect().top+scrollY-90));await pp.screenshot({path:path.join(OUT,'markets-'+(label==='Risk Monitor'?'rm':'cm')+'-portrait.png')});await pc.close();
  L(!errs.length&&!reqs.length,label+': no script error and no network request',{errs,reqs});
  await c.close();}
 const cm=fs.readFileSync(path.join(D,'Crisis Management.html'),'utf8');
 L(!/createObjectURL|new Blob|\.download=|fetch\(|FileReader|DecompressionStream/.test(cm),'Crisis Management copy: no file or network code');
 await b.close();console.log(fails?fails+' FAILED':'ALL PASS');process.exit(fails?1:0);})();
