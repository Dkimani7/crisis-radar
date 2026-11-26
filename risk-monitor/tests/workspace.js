// Workspace editor, end to end: start the local helper on a copy of the shared folder, then tick, edit, bin, archive,
// preview and publish in the editor, and check the workbook and the shared page.   node tests/workspace.js <outdir>
const {spawn}=require('child_process'),fs=require('fs'),path=require('path'),os=require('os');
const W=path.join(os.tmpdir(),'rm-ws-'+process.pid);fs.rmSync(W,{recursive:true,force:true});fs.cpSync(path.join(__dirname,'..','dist','Risk Monitor'),W,{recursive:true});
const srv=spawn('python3',[path.join(W,'update_risk_monitor.py'),W,'--serve'],{env:{...process.env,RM_NO_BROWSER:'1'}});
let base='';srv.stdout.on('data',d=>{const m=/http:\/\/127\.0\.0\.1:\d+\//.exec(String(d));if(m)base=m[0];});
const {chromium}=require('playwright');
(async()=>{for(let i=0;i<50&&!base;i++)await new Promise(r=>setTimeout(r,100));let fails=0;const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.dismiss());
const log=(ok,m,x)=>{console.log((ok?'PASS ':'FAIL ')+m+(x!==undefined?' '+JSON.stringify(x):''));if(!ok)fails++;};
await p.goto(base+'#crisis/signals');await p.waitForTimeout(700);
const s0=await p.evaluate(()=>({tabs:[...document.querySelectorAll('.ws-tabs button')].map(b=>b.textContent),rows:document.querySelectorAll('.ws-row').length,head:document.querySelector('.ws-head h2')?.textContent,bar:document.getElementById('ws-bar').textContent}));
log(s0.rows>30&&/35 on the dashboard · 10 in the PDF/.test(s0.head),'workspace opens with the published selection',s0);
await p.screenshot({path:(process.argv[2]||os.tmpdir())+'/ed1.png'});
// untick dashboard on a low item, tick PDF on another
const k=await p.evaluate(()=>wsLive().find(s=>s.level==='Low'&&s.board).edition_date+'|'+wsLive().find(s=>s.level==='Low'&&s.board).id);
await p.click(`[data-ws-tick=board][data-key="${k}"]`);await p.waitForTimeout(700);
log(await p.evaluate(k=>!wsRow(k).board,k)&&/Saved/.test(await p.textContent('#ws-status')),'unticking Dashboard saves to the workbook',k);
const k2=await p.evaluate(()=>{const s=wsLive().find(s=>s.board&&!s.pdf);return s.edition_date+'|'+s.id;});
await p.click(`[data-ws-tick=pdf][data-key="${k2}"]`);await p.waitForTimeout(700);
log(await p.evaluate(k=>wsRow(k).pdf&&wsRow(k).pdfOrder===11,k2),'ticking PDF adds it to the report at the end',k2);
// edit: short headline, desk topic, note
await p.click(`[data-ws-edit="${k2}"]`);await p.waitForTimeout(200);
await p.fill(`[data-ws-form="${k2}"] [name="Short Headline"]`,'TEST short headline');await p.fill(`[data-ws-form="${k2}"] [name="Desk Topics"]`,'Hormuz shipping');await p.fill(`[data-ws-form="${k2}"] [name="Desk Note"]`,'TEST editor note');
await p.click(`[data-ws-form="${k2}"] button[type=submit]`);await p.waitForTimeout(700);
log(await p.evaluate(k=>{const s=wsRow(k);return s.shortTitle==='TEST short headline'&&s.deskTopics[0]==='Hormuz shipping'&&s.deskNote==='TEST editor note';},k2),'edit panel saves headline, desk topic and note');
// bin with note
const k3=await p.evaluate(()=>{const s=wsLive().find(s=>!s.board);return s.edition_date+'|'+s.id;});
await p.click(`[data-ws-bin="${k3}"]`);await p.waitForTimeout(200);await p.click('[data-ws-confirm-bin]');await p.waitForTimeout(200);
log(await p.evaluate(()=>dialog.open),'bin asks for a reason first');
await p.fill('#ws-bin-note','TEST: duplicate of an existing story');await p.click('[data-ws-confirm-bin]');await p.waitForTimeout(700);
log(await p.evaluate(k=>wsRow(k).ws==='Bin'&&/duplicate/.test(wsRow(k).deskNote),k3),'binned with the note',k3);
await p.click('[data-ws-tab=bin]');await p.waitForTimeout(200);log(await p.evaluate(()=>/Why binned: TEST/.test(document.querySelector('main').innerText)),'Bin tab shows the item and why');
await p.click('[data-ws-tab=workspace]');await p.waitForTimeout(200);
// archive
const k4=await p.evaluate(()=>{const s=wsLive().find(s=>!s.board&&s.ws==='Accepted');return s.edition_date+'|'+s.id;});
await p.click(`[data-ws-archive="${k4}"]`);await p.waitForTimeout(700);log(await p.evaluate(k=>wsRow(k).ws==='Archive',k4),'archive keeps the item out of the workspace',k4);
// main pages unchanged before publishing
log(await p.evaluate(()=>signals.length===35&&!signals.some(s=>s.shortTitle==='TEST short headline')),'main pages still show the last publication');
// preview dashboard + pdf
await p.click('[data-ws-preview=dashboard]');await p.waitForTimeout(400);
const pv=await p.evaluate(()=>({bar:document.getElementById('ws-bar').textContent,n:signals.length,route:activeRoute,stamp:document.querySelector('main .edition')?.textContent}));
log(pv.n===34&&/Preview of the draft/.test(pv.bar),'preview shows the whole site with the draft selection',pv);
await p.screenshot({path:(process.argv[2]||os.tmpdir())+'/ed2.png'});
await p.click('#ws-bar [data-ws-exit]');await p.waitForTimeout(300);log(await p.evaluate(()=>signals.length===35),'leaving the preview restores the published pages');
await p.click('[data-ws-preview=pdf]');await p.waitForTimeout(300);
log(await p.evaluate(()=>document.querySelectorAll('#detail .rs-item').length===11&&/Preview · not yet published/.test(document.querySelector('#detail .rs-stamp').textContent)),'PDF preview: 11 items, marked as not yet published');
await p.screenshot({path:(process.argv[2]||os.tmpdir())+'/ed3.png'});
await p.click('#detail [data-dismiss-dialog]');
// publish
await p.click('.ws-head [data-ws-publish]');await p.waitForTimeout(200);
await p.fill('#ws-pub-by','Test Publisher');await p.fill('#ws-pub-date','2026-11-26');await p.fill('#ws-pub-time','14:05');await p.fill('#ws-pub-note','TEST publication');
await p.click('[data-ws-do-publish]');await p.waitForTimeout(2500);
const after=await p.evaluate(()=>({n:signals.length,stamp:editionState(),pub:(DB.publications||[]).length,short:!!signals.find(s=>s.shortTitle==='TEST short headline')}));
log(after.n===34&&after.short&&/26 Nov 2026, 14:05 by Test Publisher/.test(after.stamp)&&after.pub===2,'publish freezes the selection and stamps it (name, date, time)',after);
const html=fs.readFileSync(path.join(W,'index.html'),'utf8');log(/Test Publisher/.test(html)&&!/fetch\(|X-Risk-Monitor/.test(html),'index.html is rebuilt with the publication and still has no editor code');
 log(fs.readdirSync(path.join(W,'backups')).length>0,'a backup of the workbook is kept before saving');
 log(errs.length===0,'no script errors',errs);await b.close();srv.kill();console.log(fails?fails+' failed':'all passed');process.exit(fails?1:0);})();
