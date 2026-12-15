// Research library checks: the pack's datasets reach the page, filter, survive the Excel → Update Risk Monitor round trip, and fit a phone.
//   LIBS=<dir with node_modules/xlsx> node tests/library.js <outdir>
const {chromium}=require('playwright');const path=require('path'),fs=require('fs');
const RMX=require(path.join(__dirname,'..','src','dbxlsx.js'));
const out=process.argv[2]||'.';let fail=0;
const ok=(c,m,x)=>{console.log((c?'PASS ':'FAIL ')+m+(x!==undefined?' '+JSON.stringify(x):''));if(!c)fail++;};
(async()=>{
 const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
 const db=RMX.fromSheets(JSON.parse(html.match(/<script id="rm-db" type="application\/json">([\s\S]*?)<\/script>/)[1]).book).db;
 const L=db.library;
 ok(L.log.length===457,'2026 Signals: the 426 baseline items plus 20 from the 10 Dec refresh, less 6 exact repeats and 18 same-event copies (422), plus 12 election results and 6 items from the desk political review, plus 17 from the 15 Dec refresh (457), are in the data',L.log.length);
 ok(L.providers.length===104,'Supplier register: 104 providers',L.providers.length);
 ok(L.capital.length===29&&L.capital.some(b=>b.me==='TRUE'&&/Santander/.test(b.name)),'Peer capital: Santander and 28 peers (Spain, Europe, international)');
 ok(L.p2rHist.length===20,'P2R history: 20 banks (16 peers + 4 Spain & Portugal)',L.p2rHist.length);
 ok(L.cases.length===18&&L.people.length===62&&L.orgs.length===5,'Court cases 18, supervisors 62 (Radek Urban added to the SRB Board), organisations 5 (incl. SRB)');
 ok(L.regs.length===45&&L.regDates.length===18&&L.log.filter(x=>x.checkUrl).length===4,'Regulatory watchlist 45 + 18 dates; the desk’s 4 source checks kept (US midterms added)');
 ok(L.capital.find(b=>b.id==='bbva').sources.split('\n').every(l=>/BBVA/i.test(l)),'capital sources line up with their bank (BBVA lists only BBVA sources)');
 // round trip: workbook written from the data → Update Risk Monitor → page
 const book=await (async()=>{const {execFileSync}=require('child_process');const W=path.join(require('os').tmpdir(),'rm-lib-'+process.pid);
  fs.rmSync(W,{recursive:true,force:true});fs.mkdirSync(W,{recursive:true});fs.copyFileSync(path.join(__dirname,'..','dist','Risk Monitor.html'),path.join(W,'index.html'));fs.copyFileSync(path.join(__dirname,'..','tools','update_risk_monitor.py'),path.join(W,'update_risk_monitor.py'));
  fs.writeFileSync(path.join(W,'Risk-Monitor-Data.xlsx'),RMX.writeXlsx(RMX.toSheets(db)));execFileSync('python3',[path.join(W,'update_risk_monitor.py'),W]);
  const b=await chromium.launch();const p=await b.newPage();await p.goto('file://'+path.join(W,'index.html'));
  const r=await p.evaluate(()=>({lib:Object.fromEntries(Object.entries(DB.library).map(([k,v])=>[k,v.length])),fatal:DATA_SOURCE.issues.filter(i=>i.fatal).length}));
  await b.close();return r;})();
 ok(book.fatal===0&&book.lib.log===457&&book.lib.providers===104&&book.lib.capital===29&&book.lib.people===62&&book.lib.regs===45,'workbook → Update Risk Monitor → page keeps every library sheet',book.lib);
 const sheets=RMX.toSheets(db).filter(s=>!RMX.LIBRARY.some(l=>l[0]===s.name));
 const r2=RMX.fromSheets(Object.fromEntries(sheets.map(s=>[s.name,s.aoa])));
 ok(!r2.issues.some(i=>i.fatal)&&r2.issues.filter(i=>/section shows empty/.test(i.msg)).length===RMX.LIBRARY.length,'a workbook without the library sheets still loads (sections listed under Checks)');

 const b=await chromium.launch();
 for(const w of [1440,390]){
  const p=await b.newPage({viewport:{width:w,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto('file://'+path.join(__dirname,'..','index.html')+'#crisis/research');await p.waitForTimeout(300);
  const tag=w+'px: ';
  if(w===1440){
   ok(await p.locator('.crisis-navigation a[aria-current="page"]').first().textContent()==='All Signals','the 2026 archive opens under the All Signals tab');
   ok((await p.locator('.hl-risk').count())===9,'High-level: one row per risk type (9)');
   ok(/298 items/.test(await p.locator('[data-sfb-status]').textContent()),'frozen bar counts 298 crisis signals (32 in the 15 Dec edition plus archive items; 14 new geopolitics election items in crisis categories; archive copies of this edition shown once)');
   ok(await p.evaluate(()=>!allSignalRows().some(x=>['Supervisory','Policy','Rating action','Macro/markets','Bank disclosure'].includes(x.category))),'Crisis All Signals holds no supervisory, policy, rating, market or disclosure items');
   await p.click('.hl-risk:has-text("Third parties")');await p.waitForTimeout(350);
   ok(await p.evaluate(()=>document.getElementById('hl-drawer').classList.contains('open')&&libState.mode==='overview'&&/Third parties/.test(document.getElementById('hl-side-title').textContent)),'clicking a risk row slides in its summary on the right and stays on the high-level view');
   await p.keyboard.press('Escape');await p.waitForTimeout(300);ok(await p.evaluate(()=>!document.getElementById('hl-drawer').classList.contains('open')),'Escape closes the panel');
   await p.click('.hl-risk:has-text("Third parties")');await p.waitForTimeout(350);await p.click('[data-hl-detail]');await p.waitForTimeout(200);
   ok(await p.evaluate(()=>libState.mode==='detail'&&libState.risk==='Third parties'&&libLogHits().length===16)&&(await p.locator('.sfb-chip').count())===1,'the panel button opens its signals in detail (16, with Redsys; the Chase bug is listed once) with a chip');
   await p.click('.sfb-chip');await p.waitForTimeout(150);
   await p.fill('[data-lib-q]','Santander');await p.waitForTimeout(450);
   const n=Number((await p.locator('[data-sfb-status] .sfb-count').textContent()).split(' ')[0]);
   ok(n>10&&n<293&&await p.evaluate(()=>document.activeElement.matches('[data-lib-q]')),'search narrows the log and keeps the cursor in the box',n);
   await p.click('button[data-lib-set=mode][data-value=detail]');await p.waitForTimeout(150);
   await p.locator('.sig-row[data-kind=archive] .sig-main').first().click();await p.waitForTimeout(150);
   ok(await p.locator('#detail[open] .set-table').count()===1,'clicking a row opens the item with its verification status');
   await p.keyboard.press('Escape');
   await p.evaluate(()=>location.hash='#crisis/providers');await p.waitForTimeout(250);
   ok((await p.locator('.lib-table tbody tr').count())===104,'Supplier register lists 104 providers');
   await p.click('.lib-kpi:has-text("DORA critical ICT")');await p.waitForTimeout(150);
   const d=await p.locator('.lib-table tbody tr').count();ok(d>0&&d<104,'DORA tile filters the register',d);
   await p.evaluate(()=>location.hash='#crisis/intelligence/peers');await p.waitForTimeout(250);
   ok((await p.locator('.lib-stack-row').count())===11&&(await p.locator('.lib-stack-row.me').count())===1,'Peers view has the capital stack (ECB banks with a published split, 11) with Santander highlighted');
   ok(await p.locator('.lib-capital table').count()===2,'Peers view has the capital table and the P2R history table');
   ok(await p.locator('.lib-dossier .lib-record').count()>0,'Peers view has the results dossier');
   await p.selectOption('[data-exposure-entity]','BBVA');await p.waitForTimeout(250);
   ok((await p.locator('.lib-stack-row').count())===1&&/BBVA/.test(await p.locator('.lib-stack-row').textContent()),'selecting BBVA shows BBVA’s capital row');
   for(const [h,sel,label] of [['#news/capital','.srep-out .srep-card','Capital: SREP 2026 outcomes'],['#news/capital','.lib-stack-row','Capital: peer capital stack'],['#news/decisions','.abor-card','Decisions (ABOR Review): 18 court cases as cards'],['#news/organisations','.lib-person','Organigrams: people']]){
    await p.evaluate(h=>location.hash=h,h);await p.waitForTimeout(200);const c=await p.locator(sel).count();ok(c>0,'S&R News · '+label,c);}
   await p.evaluate(()=>location.hash='#radar/monitoring');await p.waitForTimeout(200);
   ok(/63 records/.test(await p.locator('main').innerText()),'Regulatory watchlist reads 45 items + 18 dates from the workbook');
   await p.evaluate(()=>location.hash='#news/organisations');await p.waitForTimeout(200);
   await p.click('[data-lib-org="Banco de España"]');await p.waitForTimeout(150);
   await p.locator('.lib-person').first().click();await p.waitForTimeout(150);
   ok(await p.locator('#detail[open]').count()===1,'a person opens their profile');
  }
  for(const h of ['#crisis/research','#crisis/providers','#crisis/intelligence/peers','#news/capital','#news/decisions','#news/organisations','#radar/monitoring']){
   await p.evaluate(h=>location.hash=h,h);await p.waitForTimeout(250);
   const sw=await p.evaluate(()=>document.documentElement.scrollWidth);ok(sw<=w,tag+h+' has no sideways scroll',sw);}
  await p.screenshot({path:path.join(out,'library-'+w+'.png')});
  ok(errs.length===0,tag+'no script errors',errs);await p.close();
 }
 await b.close();console.log(fail?fail+' failed':'all passed');process.exit(fail?1:0);
})();
