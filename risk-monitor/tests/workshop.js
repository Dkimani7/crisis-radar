// Workshop, end to end on the test-run items: Include · Bin · Archive and the Report tick in every area, Select all / Clear all,
// the Bin under Settings (bring back, CSV), More (front page), Publish → reader copy downloaded (no Workshop, no drafts),
// and the read-only All Signals pages.   node tests/workshop.js <outdir>
const fs=require('fs'),os=require('os'),path=require('path');const SP=process.argv[2]||os.tmpdir();
const W=path.join(os.tmpdir(),'rmwk-'+process.pid);fs.rmSync(W,{recursive:true,force:true});fs.mkdirSync(W);
const FILE=path.join(W,'Risk Monitor.html');fs.copyFileSync(path.join(__dirname,'..','dist','Risk Monitor.html'),FILE);
const {chromium}=require('playwright');(async()=>{let fails=0;const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1440,height:1000},acceptDownloads:true});
await ctx.exposeFunction('__rmRead',()=>fs.readFileSync(FILE,'utf8'));await ctx.exposeFunction('__rmWrite',t=>{fs.writeFileSync(FILE,t);return true;});
await ctx.addInitScript(()=>{window.showOpenFilePicker=async()=>[{kind:'file',name:'Risk Monitor.html',getFile:async()=>({text:()=>window.__rmRead()}),createWritable:async()=>{let t='';return {write:async s=>{t+=s;},close:async()=>{await window.__rmWrite(t);}};},queryPermission:async()=>'granted',requestPermission:async()=>'granted'}];});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());
const L=(ok,m,x)=>{console.log((ok?'PASS ':'FAIL ')+m+(x!==undefined?' '+JSON.stringify(x):''));if(!ok)fails++;};
const ED='2026-11-26';
await p.goto('file://'+encodeURI(FILE)+'#home');await p.waitForTimeout(500);
L(await p.isVisible('#open-workshop'),'Workshop icon next to the gear');
await p.click('#open-workshop');await p.waitForTimeout(900);
L(/\?workspace#workshop/.test(p.url())&&await p.isVisible('.wk-areas'),'icon opens the Workshop in editing mode');
await p.click('#ws-bar [data-ws-savefile]');await p.waitForTimeout(500);
const counts=await p.evaluate(()=>Object.fromEntries(['crisis','news','radar'].map(a=>[a,wkCount(a,'new')])));
L(counts.crisis===5&&counts.news===5&&counts.radar===3,'test run: 5 Crisis, 5 S&R News and 3 Radar items arrive as New',counts);
// crisis: Include, Report, Bin with comment
await p.click('[data-wk-area=crisis]');await p.click('[data-wk-queue=new]');await p.waitForTimeout(300);
L(await p.evaluate(()=>document.querySelectorAll('main .ws-row').length)===5,'New filter shows the 5 new Crisis items');
const choice=await p.evaluate(()=>[...document.querySelector('main .ws-row .wk-choice').querySelectorAll('button')].map(b=>b.textContent));
L(choice.join('|')==='Include|Bin|Archive','each item offers Include · Bin · Archive',choice);
await p.click(`[data-wk-act=include][data-key="sig:${ED}|T03"]`);await p.waitForTimeout(500);
L(await p.evaluate(()=>document.querySelectorAll('main .ws-row').length)===4,'an included item leaves the New list');
await p.click('[data-wk-queue=all]');await p.waitForTimeout(300);
await p.check(`[data-wk-report="sig:${ED}|T03"]`);await p.waitForTimeout(500);
L(await p.evaluate(k=>{const s=wsRow(k);return s.board&&s.pdf&&s.ws==='Accepted';},ED+'|T03'),'Include + Report on a Crisis item (Hormuz)');
await p.click('[data-wk-queue=new]');await p.waitForTimeout(300);await p.click(`[data-wk-act=bin][data-key="sig:${ED}|T02"]`);await p.waitForTimeout(200);await p.fill('#wk-bin-note','TEST: US outage, no Santander link');await p.click('[data-wk-confirm-bin]');await p.waitForTimeout(500);
L(await p.evaluate(k=>wsRow(k).ws==='Bin',ED+'|T02'),'Bin asks for a comment and bins the item');
await p.click(`[data-wk-act=include][data-key="sig:${ED}|T01"]`);await p.waitForTimeout(400);
// More: front page lead
await p.click('[data-wk-queue=all]');await p.waitForTimeout(200);
await p.click(`[data-ws-edit="${ED}|T03"]`);await p.waitForTimeout(200);await p.check(`[data-ws-form="${ED}|T03"] input[name=front]`);await p.click(`[data-ws-form="${ED}|T03"] button[type=submit]`);await p.waitForTimeout(600);
L(await p.evaluate(k=>!!wsRow(k).frontOrder,ED+'|T03'),'More → Lead story on the front page');
// More: incident fields
await p.click(`[data-ws-edit="${ED}|T01"]`);await p.waitForTimeout(200);
await p.selectOption(`[data-ws-form="${ED}|T01"] [name="Incident Group"]`,'Peers');await p.fill(`[data-ws-form="${ED}|T01"] [name="Incident Nature"]`,'Third-party customer data breach');await p.fill(`[data-ws-form="${ED}|T01"] [name="Incident Tags"]`,'Vendor | Data');
await p.click(`[data-ws-form="${ED}|T01"] button[type=submit]`);await p.waitForTimeout(600);
L(await p.evaluate(k=>{const s=wsRow(k);return s.incidentGroup==='Peers'&&s.incidentNature==='Third-party customer data breach'&&s.incidentTags.join()==='Vendor,Data';},ED+'|T01'),'More → incident group, nature and tags');
// Archive a new Crisis item (stays searchable)
await p.click('[data-wk-queue=new]');await p.waitForTimeout(200);await p.click(`[data-wk-act=archive][data-key="sig:${ED}|T05"]`);await p.waitForTimeout(500);
L(await p.evaluate(k=>wsRow(k).ws==='Archive',ED+'|T05'),'Archive a Crisis item');
// Reference pages: edit the peer capital stack like a spreadsheet, add a row to the watchlist
await p.click('[data-wk-area=news]');await p.click('[data-wk-tool=ref]');await p.waitForTimeout(300);
await p.click('[data-wk-ref="Peer capital"]');await p.waitForTimeout(300);
const cetCol=await p.evaluate(()=>RM_BOOK['Peer capital'][0].indexOf('CET1 %'));
await p.fill(`[data-wk-cell="1,${cetCol}"]`,'13.9');await p.press(`[data-wk-cell="1,${cetCol}"]`,'Tab');await p.waitForTimeout(700);
L(await p.evaluate(c=>String(RM_BOOK['Peer capital'][1][c])==='13.9',cetCol)&&/Saved into/.test(await p.textContent('#ws-status')),'Reference pages: a capital-stack value edited and saved');
await p.click('[data-wk-area=radar]');await p.waitForTimeout(200);await p.click('[data-wk-ref="Watchlist dates"]');await p.waitForTimeout(200);
const n0w=await p.evaluate(()=>RM_BOOK['Watchlist dates'].length);await p.click('[data-wk-ref-add]');await p.waitForTimeout(500);
await p.fill('[data-wk-cell="1,0"]','2027-02-09');await p.fill('[data-wk-cell="1,1"]','TEST IRRBB comments due');await p.press('[data-wk-cell="1,1"]','Tab');await p.waitForTimeout(700);
L(await p.evaluate(n=>RM_BOOK['Watchlist dates'].length===n+1&&RM_BOOK['Watchlist dates'][1][1]==='TEST IRRBB comments due',n0w),'Reference pages: a row added to the Radar watchlist dates');
await p.click('[data-wk-tool=""]');await p.waitForTimeout(200);
// S&R: Select all new → Include; Clear all; Archive an old item
await p.click('[data-wk-area=news]');await p.click('[data-wk-queue=new]');await p.waitForTimeout(300);
await p.click('[data-wk-all]');await p.waitForTimeout(200);L(await p.evaluate(()=>wkState.sel.size)===5,'Select all selects the 5 new S&R items');
await p.click('[data-wk-none]');await p.waitForTimeout(150);L(await p.evaluate(()=>wkState.sel.size)===0,'Clear all');
await p.click('[data-wk-all]');await p.waitForTimeout(150);await p.click('[data-wk-bulk=include]');await p.waitForTimeout(700);
L(await p.evaluate(()=>wkSecAll('news').filter(x=>x.id.startsWith('t-')).every(x=>x.board&&x.ws==='Accepted')),'bulk Include puts all 5 on the page');
await p.click('[data-wk-queue=all]');await p.waitForTimeout(300);
await p.check('[data-wk-report="news:t-srb-wp2027"]');await p.waitForTimeout(400);
await p.click('[data-wk-act=archive][data-key="news:ecb-srep-briefing"]');await p.waitForTimeout(500);
L(await p.evaluate(()=>wkSecAll('news').find(x=>x.id==='ecb-srep-briefing').ws==='Archive'),'Archive an existing S&R item');
// Radar: Include + Report one, bin another
await p.click('[data-wk-area=radar]');await p.click('[data-wk-queue=new]');await p.waitForTimeout(300);
await p.click('[data-wk-act=include][data-key="radar:t-bcbs-irrbb"]');await p.waitForTimeout(400);await p.click('[data-wk-queue=all]');await p.waitForTimeout(300);await p.check('[data-wk-report="radar:t-bcbs-irrbb"]');await p.waitForTimeout(400);
await p.click('[data-wk-queue=new]');await p.waitForTimeout(300);await p.check('[data-wk-sel="radar:t-bcbs-consequential"]');await p.click('[data-wk-bulk=bin]');await p.waitForTimeout(200);await p.fill('#wk-bin-note','TEST: technical only');await p.click('[data-wk-confirm-bin]');await p.waitForTimeout(500);
L(await p.evaluate(()=>{const r=wkSecAll('radar');return r.find(x=>x.id==='t-bcbs-irrbb').pdfDraft&&r.find(x=>x.id==='t-bcbs-consequential').ws==='Bin';}),'Radar: Include + Report, and bulk Bin with a comment');
// Bin under Settings: bring T02 back to the page; download the bin CSV
await p.click('#open-settings');await p.waitForTimeout(300);
L(await p.evaluate(()=>document.querySelectorAll('.wk-bin-list li').length)===2,'Bin under Settings lists the 2 binned items with comments');
const [csv]=await Promise.all([p.waitForEvent('download'),p.click('[data-wk-bin-csv]')]);const csvText=fs.readFileSync(await csv.path(),'utf8');
L(/technical only/.test(csvText)&&/no Santander link/.test(csvText),'Download bin with comments (CSV)',csv.suggestedFilename());
await p.click(`[data-wk-bin-back="sig:${ED}|T02"][data-to="page"]`);await p.waitForTimeout(600);
L(await p.evaluate(k=>wsRow(k).ws==='Accepted'&&wsRow(k).board,ED+'|T02'),'Bin → back to the page');
await p.keyboard.press('Escape');
// Publish → reader copy downloaded
await p.click('.wk-head [data-ws-publish]');await p.waitForTimeout(300);await p.fill('#ws-pub-by','Test');await p.fill('#ws-pub-date','2026-11-26');await p.fill('#ws-pub-time','16:30');
const dls=[];p.on('download',d=>dls.push(d));
const [dl]=await Promise.all([p.waitForEvent('download'),p.click('[data-ws-do-publish]')]);
const RC=path.join(W,dl.suggestedFilename());await dl.saveAs(RC);await p.waitForTimeout(3200);
L(dl.suggestedFilename()==='Risk Monitor 2026-11-26 16h30.html','Publish downloads the reader copy',dl.suggestedFilename());
const rcText=fs.readFileSync(RC,'utf8');
// the second dashboard: Crisis Management only
const cdl=dls.find(d=>/^Crisis Management /.test(d.suggestedFilename()));L(cdl&&cdl.suggestedFilename()==='Crisis Management 2026-11-26 16h30.html','Publish also downloads the Crisis Management dashboard',dls.map(d=>d.suggestedFilename()));
if(cdl){const CC=path.join(W,cdl.suggestedFilename());await cdl.saveAs(CC);const cText=fs.readFileSync(CC,'utf8');
 L(!/rm-workshop|createObjectURL|new Blob|\.download\s*=|showOpenFilePicker|fetch\(/.test(cText),'Crisis Management copy has no Workshop and no file or network code');
 const cp=await ctx.newPage();cp.on('pageerror',e=>errs.push('crisis copy '+e.message));await cp.goto('file://'+encodeURI(CC)+'#news');await cp.waitForTimeout(600);
 const cv=await cp.evaluate(()=>({route:activeRoute,nav:Object.keys(labels).join(),brand:document.querySelector('header .brand').textContent,out:[...document.querySelectorAll('#main a[href^="#"]')].filter(a=>!/^#crisis/.test(a.getAttribute('href'))).length,t:signals.map(s=>s.id).filter(i=>/^T0/.test(i)).sort().join()}));
 L(cv.route==='#crisis'&&cv.nav==='home,crisis'&&/^Crisis Management/.test(cv.brand)&&cv.out===0&&cv.t==='T01,T02,T03','Crisis Management copy: only Crisis pages and the Crisis front page, S&R links redirect, published items shown',cv);await cp.close();}
L(!/rm-workshop|createObjectURL|new Blob|\.download\s*=|showOpenFilePicker|fetch\(/.test(rcText),'reader copy has no Workshop and no file or network code');
L(/Test/.test(fs.readFileSync(FILE,'utf8'))&&/16:30/.test(fs.readFileSync(FILE,'utf8')),'the working file is saved with the publication');
const r=await ctx.newPage();r.on('pageerror',e=>errs.push('reader '+e.message));
await r.goto('file://'+encodeURI(RC)+'?workspace#home');await r.waitForTimeout(600);
const rd=await r.evaluate(()=>({live:RM_EDITOR_LIVE,icon:!!document.getElementById('open-workshop'),bar:!!document.getElementById('ws-bar'),stamp:document.querySelector('main .edition').innerText}));
L(!rd.live&&!rd.icon&&!rd.bar&&/26 Nov 2026, 16:30 by Test/.test(rd.stamp),'reader copy opens read-only even with ?workspace; stamped',rd);
await r.click('#open-settings');await r.waitForTimeout(200);
L(await r.evaluate(()=>!document.querySelector('.wk-binbox,[href*="workspace"]')&&!/Workshop/.test(document.getElementById('settings-drawer').innerText)),'reader copy: no Bin and no Workshop in Settings');
await r.keyboard.press('Escape');
await r.goto('file://'+encodeURI(RC)+'#news/signals');await r.waitForTimeout(500);
const ns=await r.evaluate(()=>({rows:secRows('news').length,ids:secRows('news').map(x=>x.id),inrep:document.querySelectorAll('.sec-row .sig-mark').length,arch:secRows('news').filter(x=>x.kind==='Archived').length}));
L(ns.rows===84&&ns.ids.includes('t-srb-wp2027')&&ns.inrep===1&&ns.arch===1,'S&R All Signals: the 5 new items (plus the Chile CMF consultation from the desk political review), 1 in report, the archived one still searchable (repeated SREP and Fed items removed from the archive)',{rows:ns.rows,inrep:ns.inrep,arch:ns.arch});
await r.click('.sec-row .sig-more');await r.waitForTimeout(300);L(await r.evaluate(()=>dialog.open),'Read more opens the item');await r.keyboard.press('Escape');
await r.goto('file://'+encodeURI(RC)+'#radar/signals');await r.waitForTimeout(500);
const rs=await r.evaluate(()=>secRows('radar').map(x=>x.id));L(rs.includes('t-bcbs-irrbb')&&!rs.includes('t-bcbs-consequential'),'Radar All Signals: included item shown, binned one not');
await r.goto('file://'+encodeURI(RC)+'#crisis/signals');await r.waitForTimeout(500);await r.evaluate(()=>{libState.mode='detail';render();});await r.waitForTimeout(200);
const cs=await r.evaluate(()=>({t:signals.map(s=>s.id).filter(i=>/^T0/.test(i)).sort(),more:document.querySelectorAll('.sig-more').length,rep:pdfItems().map(x=>x.id)}));
L(cs.t.join()==='T01,T02,T03'&&cs.more>5&&cs.rep.includes('T03')&&cs.rep.includes('t-bcbs-irrbb')&&cs.rep.includes('t-srb-wp2027'),'published: T01, T02, T03 on the page; the report has Crisis, S&R and Radar items',cs);
await r.screenshot({path:SP+'/wk-reader.png'});
await r.goto('file://'+encodeURI(RC)+'#crisis/signals');await r.waitForTimeout(500);
L(await r.evaluate(()=>allSignalRows().some(x=>x.id==='T05'&&x.category==='Archived')&&!signals.some(s=>s.id==='T05')),'archived Crisis item: off the page, still in All Signals');
const inc=await r.evaluate(()=>{const s=signals.find(x=>x.id==='T01');return s&&{g:s.incidentGroup,n:s.incidentNature};});L(inc&&inc.g==='Peers','incident fields published with the item',inc);
L(await r.evaluate(c=>String(RM_BOOK['Peer capital'][1][c])==='13.9'&&RM_BOOK['Watchlist dates'].some(x=>x[1]==='TEST IRRBB comments due'),cetCol),'reference edits are in the reader copy');
L(errs.length===0,'no script errors',errs);await b.close();fs.rmSync(W,{recursive:true,force:true});console.log(fails?fails+' failed':'all passed');process.exit(fails?1:0);})();
