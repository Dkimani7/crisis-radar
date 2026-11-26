// Workshop across areas: icon, area tabs, queues, Select all / Clear all, bin with comment, Bin under Settings, report, publish;
// then the read-only All Signals pages of S&R News, Radar and Crisis.   node tests/workshop.js <outdir>
const fs=require('fs'),os=require('os'),path=require('path');const SP=process.argv[2]||require('os').tmpdir();const W=path.join(os.tmpdir(),'rmwk-'+process.pid);fs.rmSync(W,{recursive:true,force:true});fs.mkdirSync(W);
const FILE=path.join(W,'Risk Monitor.html');fs.copyFileSync(require('path').join(__dirname,'..','dist','Risk Monitor.html'),FILE);
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1440,height:1000}});
await ctx.exposeFunction('__rmRead',()=>fs.readFileSync(FILE,'utf8'));await ctx.exposeFunction('__rmWrite',t=>{fs.writeFileSync(FILE,t);return true;});
await ctx.addInitScript(()=>{window.showOpenFilePicker=async()=>[{kind:'file',name:'Risk Monitor.html',getFile:async()=>({text:()=>window.__rmRead()}),createWritable:async()=>{let t='';return {write:async s=>{t+=s;},close:async()=>{await window.__rmWrite(t);}};},queryPermission:async()=>'granted',requestPermission:async()=>'granted'}];});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());
const L=(ok,m,x)=>console.log((ok?'PASS ':'FAIL ')+m+(x!==undefined?' '+JSON.stringify(x):''));
await p.goto('file://'+encodeURI(FILE)+'#home');await p.waitForTimeout(500);
L(await p.isVisible('#open-workshop'),'reader: Workshop icon next to the gear');
await p.click('#open-workshop');await p.waitForTimeout(900);
L(/\?workspace#workshop/.test(p.url())&&await p.isVisible('.wk-areas'),'icon opens the Workshop in editing mode',p.url());
await p.click('#ws-bar [data-ws-savefile]');await p.waitForTimeout(500);
await p.screenshot({path:SP+'/wk-crisis.png'});
for(const a of ['front','crisis','news','radar','all']){await p.click(`[data-wk-area="${a}"]`);await p.waitForTimeout(300);
 const r=await p.evaluate(()=>({rows:document.querySelectorAll('main .ws-row').length,txt:document.querySelector('main').innerText.length}));L(r.txt>500,'area '+a+' renders',r);await p.screenshot({path:SP+'/wk-'+a+'.png'});}
// news: existing queue -> archive one, select all/clear, report
await p.click('[data-wk-area="news"]');await p.click('[data-wk-queue="existing"]');await p.waitForTimeout(300);
const n0=await p.evaluate(()=>document.querySelectorAll('main .ws-row').length);
await p.click('[data-wk-all]');await p.waitForTimeout(200);L(await p.evaluate(()=>wkState.sel.size)===n0,'Select all selects every shown item',n0);
await p.click('[data-wk-none]');await p.waitForTimeout(200);L(await p.evaluate(()=>wkState.sel.size)===0,'Clear all');
const id=await p.evaluate(()=>wkLiveSec('news')[0].id);
await p.click(`[data-wk-act="archive"][data-key="news:${id}"]`);await p.waitForTimeout(600);
L(await p.evaluate(id=>wkSecAll('news').find(x=>x.id===id).ws==='Archive',id),'S&R item archived',id);
const id2=await p.evaluate(()=>wkLiveSec('news')[0].id);
await p.click(`[data-wk-act="report"][data-key="news:${id2}"]`);await p.waitForTimeout(600);
L(await p.evaluate(id=>wkSecAll('news').find(x=>x.id===id).pdfDraft,id2),'S&R item added to the report');
// radar bin via bulk with comment
await p.evaluate(()=>wkLiveSec('radar').slice(0,2).forEach(x=>{x.ws='New';}));
await p.click('[data-wk-area="radar"]');await p.click('[data-wk-queue="new"]');await p.waitForTimeout(200);
const keys=await p.evaluate(()=>wkLiveSec('radar').filter(x=>x.ws==='New').map(x=>'radar:'+x.id));
for(const k of keys)await p.check(`[data-wk-sel="${k}"]`);
await p.click('[data-wk-bulk="bin"]');await p.waitForTimeout(200);await p.fill('#wk-bin-note','TEST not relevant for Santander');await p.click('[data-wk-confirm-bin]');await p.waitForTimeout(700);
L(await p.evaluate(k=>k.every(x=>wkItem(x).x.ws==='Bin'),keys),'bulk Move to bin with one comment',keys);
// bin under settings: bring one back to the report
await p.click('#open-settings');await p.waitForTimeout(300);
L(await p.evaluate(()=>document.querySelectorAll('.wk-bin-list li').length)===2,'Bin under Settings lists the binned items');
await p.click(`[data-wk-bin-back="${keys[0]}"][data-to="report"]`);await p.waitForTimeout(700);
L(await p.evaluate(k=>{const x=wkItem(k).x;return x.ws==='Accepted'&&x.board&&x.pdfDraft;},keys[0]),'Bin → back into the report');
await p.keyboard.press('Escape');
// crisis: new queue add, existing keep
await p.click('[data-wk-area="crisis"]');await p.click('[data-wk-queue="new"]');await p.waitForTimeout(300);
const ck=await p.evaluate(()=>{const s=wsLive().find(s=>s.ws==='New');return s?'sig:'+wsKey(s):null;});
if(ck){await p.click(`[data-wk-act="add"][data-key="${ck}"]`);await p.waitForTimeout(600);L(await p.evaluate(k=>wkItem(k).x.board&&wkItem(k).x.ws==='Accepted',ck),'Crisis new update added to the dashboard',ck);}
// publish
await p.click('.wk-head [data-ws-publish]');await p.waitForTimeout(300);
await p.fill('#ws-pub-by','Test');await p.click('[data-ws-do-publish]');await p.waitForTimeout(2500);
const after=await p.evaluate(()=>({news:DB.news.length+DB.resolutionNews.length,radar:DB.radar.length,rep:pdfItems().filter(x=>x._sec).length}));
L(after.news===40&&after.radar===49&&after.rep===2,'publish: S&R loses the archived item, Radar loses 1 binned (one came back), report has 2 S&R/Radar items',after);
// reader: All Signals pages
const r=await ctx.newPage();r.on('pageerror',e=>errs.push('reader '+e.message));await r.goto('file://'+encodeURI(FILE)+'#news/signals');await r.waitForTimeout(600);
const rn=await r.evaluate(()=>({rows:document.querySelectorAll('.sec-row').length,inrep:document.querySelectorAll('.sec-row .sig-mark').length,nav:!!document.querySelector('a[href="#news/signals"][aria-current]'),ws:!!document.querySelector('[data-wk-act],[data-ws-tick]')}));
L(rn.rows===41&&rn.inrep===1&&rn.nav&&!rn.ws,'S&R All Signals: published items plus the archived one, In report marked, no editing',rn);
L(await r.evaluate(()=>secRows('news').filter(x=>x.kind==='Archived').length)===1,'archived item stays searchable in All Signals, marked Archived');await r.screenshot({path:SP+'/wk-news-signals.png'});
await r.click('.sec-row .sig-more');await r.waitForTimeout(300);L(await r.evaluate(()=>dialog.open),'Read more opens the item');await r.keyboard.press('Escape');
await r.goto('file://'+encodeURI(FILE)+'#radar/signals');await r.waitForTimeout(500);
L(await r.evaluate(()=>document.querySelectorAll('.sec-row').length)===49,'Radar All Signals');
await r.goto('file://'+encodeURI(FILE)+'#crisis/signals');await r.waitForTimeout(500);await r.evaluate(()=>{libState.mode='detail';render();});await r.waitForTimeout(200);await r.screenshot({path:SP+'/wk-crisis-signals.png'});
L(await r.evaluate(()=>document.querySelectorAll('.sig-more').length>5&&!document.querySelector('.ws-tabs')),'Crisis All Signals: read-only, Read more on rows');
const bad=errs.length;console.log(bad?'FAIL script errors '+JSON.stringify(errs):'PASS no script errors');await b.close();process.exit(bad?1:0);})();
