// Workspace, end to end, in the one file: open "Risk Monitor.html?workspace" from disk, tick, edit, tag, bin, archive,
// preview, paste from Excel, and publish; the page saves into the file itself. The browser's file picker is stood in for
// by a handle onto the same file on disk.   node tests/workspace.js <outdir>
const fs=require('fs'),path=require('path'),os=require('os');
const W=path.join(os.tmpdir(),'rm-ws-'+process.pid);fs.rmSync(W,{recursive:true,force:true});fs.mkdirSync(W);
const FILE=path.join(W,'Risk Monitor.html');fs.copyFileSync(path.join(__dirname,'..','dist','Risk Monitor.html'),FILE);
const base='file://'+encodeURI(FILE)+'?workspace';
const {chromium}=require('playwright');
(async()=>{let fails=0;const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1440,height:900}});
await ctx.exposeFunction('__rmRead',()=>fs.readFileSync(FILE,'utf8'));await ctx.exposeFunction('__rmWrite',t=>{fs.writeFileSync(FILE,t);return true;});
let picks=0;await ctx.exposeFunction('__rmPicked',()=>++picks);
await ctx.addInitScript(()=>{window.showOpenFilePicker=async()=>{window.__rmPicked();return [{kind:'file',name:'Risk Monitor.html',getFile:async()=>({text:()=>window.__rmRead()}),
 createWritable:async()=>{let t='';return {write:async s=>{t+=s;},close:async()=>{await window.__rmWrite(t);}};},queryPermission:async()=>'granted',requestPermission:async()=>'granted'}];};});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());
const log=(ok,m,x)=>{console.log((ok?'PASS ':'FAIL ')+m+(x!==undefined?' '+JSON.stringify(x):''));if(!ok)fails++;};
const onDisk=()=>JSON.parse(fs.readFileSync(FILE,'utf8').match(/<script id="rm-db" type="application\/json">([\s\S]*?)<\/script>/)[1]);
// readers: the file opened plainly shows the publication, no workspace
await p.goto('file://'+encodeURI(FILE)+'#crisis/signals');await p.waitForTimeout(600);
log(await p.evaluate(()=>!RM_EDITOR_LIVE&&!document.getElementById('ws-bar')&&!document.querySelector('.ws-tabs')&&signals.length===24),'opened plainly, the file is read-only: no workspace');
await p.click('#open-settings');await p.waitForTimeout(200);
log(await p.evaluate(()=>!!document.querySelector('#settings-drawer a[href*="?workspace"]')),'the gear menu has “Open the Workshop”');
await p.click('#settings-drawer a[href*="?workspace"]');await p.waitForTimeout(900);await p.click('[data-wk-queue=in]');await p.waitForTimeout(300);
const s0=await p.evaluate(()=>({tabs:[...document.querySelectorAll('.ws-tabs button')].map(b=>b.textContent),rows:document.querySelectorAll('.ws-row').length,head:document.querySelector('.ws-head h2')?.textContent,bar:document.getElementById('ws-bar').textContent}));
log(s0.rows>=24&&/24 Crisis · 41 S&R News · 50 Radar on the page · 6 in the report/.test(s0.head)&&/Save to file/.test(s0.bar)&&/#workshop/.test(p.url()),'the Workshop opens in the same file with the published selection',s0);
await p.screenshot({path:(process.argv[2]||os.tmpdir())+'/ed1.png'});
await p.click('#ws-bar [data-ws-savefile]');await p.waitForTimeout(600);
log(picks===1&&/Saved into Risk Monitor.html/.test(await p.textContent('#ws-status')),'Save to file asks once which file, then saves into it',picks);
// untick dashboard on a low item, tick PDF on another
const k=await p.evaluate(()=>wsLive().find(s=>s.level==='Low'&&s.board).edition_date+'|'+wsLive().find(s=>s.level==='Low'&&s.board).id);
await p.click(`[data-wk-act=exclude][data-key="sig:${k}"]`);await p.waitForTimeout(700);
log(await p.evaluate(k=>!wsRow(k).board,k)&&/Saved/.test(await p.textContent('#ws-status')),'un-including takes it off the page and saves',k);
const k2=await p.evaluate(()=>{const s=wsLive().find(s=>s.board&&!s.pdf);return s.edition_date+'|'+s.id;});
await p.check(`[data-wk-report="sig:${k2}"]`);await p.waitForTimeout(700);
log(await p.evaluate(k=>wsRow(k).pdf&&wsRow(k).pdfOrder===7,k2),'ticking PDF adds it to the report at the end',k2);
// topics: create within the taxonomy, no code
await p.click('[data-wk-tool=topics]');await p.waitForTimeout(200);
await p.fill('[data-ws-topic-form] [name=name]','Hormuz shipping');await p.selectOption('[data-ws-topic-form] [name=parent]','Geopolitics');await p.fill('[data-ws-topic-form] [name=description]','Shipping and oil through the Strait');
await p.click('[data-ws-topic-form] button[type=submit]');await p.waitForTimeout(700);
log(await p.evaluate(()=>wsTopics().some(t=>t.name==='Hormuz shipping'&&t.parent==='Geopolitics')&&/Hormuz shipping/.test(document.querySelector('main').innerText)),'new topic created under an established topic');
await p.fill('[data-ws-topic-form] [name=name]','Geopolitics');await p.selectOption('[data-ws-topic-form] [name=parent]','Cyber, Fraud & AI-related risks');await p.click('[data-ws-topic-form] button[type=submit]');await p.waitForTimeout(700);
log(/Not saved/.test(await p.textContent('#ws-status'))&&await p.evaluate(()=>!wsTopics().some(t=>t.name==='Geopolitics')),'an established topic name is refused',await p.textContent('#ws-status'));
await p.fill('[data-ws-topic-form] [name=name]','Old topic');await p.selectOption('[data-ws-topic-form] [name=parent]','Cyber, Fraud & AI-related risks');await p.click('[data-ws-topic-form] button[type=submit]');await p.waitForTimeout(700);
await p.click('[data-ws-topic-act=retire][data-name="Old topic"]');await p.waitForTimeout(700);
log(await p.evaluate(()=>wsTopics().find(t=>t.name==='Old topic').status==='retired'),'topic retired, not deleted');
await p.click('[data-wk-tool=""]');await p.waitForTimeout(200);
log(await p.evaluate(()=>[...document.querySelectorAll('main button')].some(b=>b.textContent.trim().startsWith('Hormuz shipping'))&&![...document.querySelectorAll('main button')].some(b=>b.textContent.trim().startsWith('Old topic'))),'topic pills show active topics only');
// edit: short headline, desk topic, note
await p.click(`[data-ws-edit="${k2}"]`);await p.waitForTimeout(200);
await p.fill(`[data-ws-form="${k2}"] [name="Short Headline"]`,'TEST short headline');await p.check(`[data-ws-form="${k2}"] input[name=deskTopic][value="Hormuz shipping"]`);await p.fill(`[data-ws-form="${k2}"] [name="Desk Note"]`,'TEST editor note');
await p.click(`[data-ws-form="${k2}"] button[type=submit]`);await p.waitForTimeout(700);
log(await p.evaluate(k=>{const s=wsRow(k);return s.shortTitle==='TEST short headline'&&s.deskTopics[0]==='Hormuz shipping'&&s.deskNote==='TEST editor note';},k2),'edit panel saves headline, desk topic and note');
log(await p.evaluate(k=>wsRow(k).areas.includes('Geopolitics'),k2),'tagging links the item to the parent topic');
// tag button on another row
const kT=await p.evaluate(k=>{const s=wsLive().find(s=>s.board&&(s.edition_date+'|'+s.id)!==k);return s.edition_date+'|'+s.id;},k2);
await p.click(`[data-ws-edit="${kT}"]`);await p.waitForTimeout(200);await p.check(`[data-ws-form="${kT}"] input[name=deskTopic][value="Hormuz shipping"]`);
await p.click(`[data-ws-form="${kT}"] button[type=submit]`);await p.waitForTimeout(700);
log(await p.evaluate(k=>wsRow(k).deskTopics.includes("Hormuz shipping"),kT),"Tag button assigns a topic from the list",kT);
// rename carries over to tagged items
await p.click('[data-wk-tool=topics]');await p.waitForTimeout(200);await p.click('[data-ws-topic-edit="Hormuz shipping"]');await p.waitForTimeout(200);
await p.fill('[data-ws-topic-edit-form] [name=name]','Hormuz and Red Sea shipping');await p.click('[data-ws-topic-edit-form] button[type=submit]');await p.waitForTimeout(700);
log(await p.evaluate(([a,b])=>wsRow(a).deskTopics.includes('Hormuz and Red Sea shipping')&&wsRow(b).deskTopics.includes('Hormuz and Red Sea shipping'),[k2,kT]),"renaming updates tagged items");
await p.click('[data-wk-tool=""]');await p.waitForTimeout(200);
// bin with note: new material only; the bin lives under Settings
const k3=await p.evaluate(()=>{const s=wsLive().find(s=>!s.board);s.ws='New';return s.edition_date+'|'+s.id;});
await p.click('[data-wk-queue=new]');await p.waitForTimeout(200);
await p.click(`[data-wk-act=bin][data-key="sig:${k3}"]`);await p.waitForTimeout(200);await p.click('[data-wk-confirm-bin]');await p.waitForTimeout(200);
log(await p.evaluate(()=>dialog.open),'bin asks for a reason first');
await p.fill('#wk-bin-note','TEST: duplicate of an existing story');await p.click('[data-wk-confirm-bin]');await p.waitForTimeout(700);
log(await p.evaluate(k=>wsRow(k).ws==='Bin'&&/duplicate/.test(wsRow(k).deskNote),k3),'binned with the note',k3);
await p.click('#open-settings');await p.waitForTimeout(300);const binDbg=await p.evaluate(()=>({open:settingsDialog.open,bin:document.querySelector('.wk-binbox')?.innerHTML||'none',items:wkBinItems().map(i=>i.key+' '+i.x.deskNote)}));log(/TEST: duplicate/.test(binDbg.bin),'the Bin under Settings shows the item and why',/TEST: duplicate/.test(binDbg.bin)?undefined:binDbg);
await p.keyboard.press('Escape');await p.waitForTimeout(200);
await p.click('[data-wk-queue=in]');await p.waitForTimeout(200);
// archive
await p.click('[data-wk-queue=all]');await p.waitForTimeout(200);
const k4=await p.evaluate(()=>{const s=wsLive().find(s=>!s.board&&s.ws==='Accepted');return s.edition_date+'|'+s.id;});
await p.click(`[data-wk-act=archive][data-key="sig:${k4}"]`);await p.waitForTimeout(700);log(await p.evaluate(k=>wsRow(k).ws==='Archive',k4),'archive keeps the item out of the workspace',k4);
// main pages unchanged before publishing
log(await p.evaluate(()=>signals.length===24&&!signals.some(s=>s.shortTitle==='TEST short headline')),'main pages still show the last publication');
// preview dashboard + pdf
await p.click('[data-ws-preview=dashboard]');await p.waitForTimeout(400);
const pv=await p.evaluate(()=>({bar:document.getElementById('ws-bar').textContent,n:signals.length,route:activeRoute,stamp:document.querySelector('main .edition')?.textContent}));
log(pv.n===23&&/Preview of the draft/.test(pv.bar),'preview shows the whole site with the draft selection',pv);
await p.screenshot({path:(process.argv[2]||os.tmpdir())+'/ed2.png'});
await p.click('#ws-bar [data-ws-exit]');await p.waitForTimeout(300);log(await p.evaluate(()=>signals.length===24),'leaving the preview restores the published pages');
await p.click('[data-ws-preview=pdf]');await p.waitForTimeout(300);
log(await p.evaluate(()=>document.querySelectorAll('#detail .rs-item').length===7&&/Preview · not yet published/.test(document.querySelector('#detail .rs-stamp').textContent)),'PDF preview: 7 items, marked as not yet published');
await p.screenshot({path:(process.argv[2]||os.tmpdir())+'/ed3.png'});
await p.click('#detail [data-dismiss-dialog]');
// topics across the ribbon, bulk ticking, reasons on suggestions
await p.click('[data-ws-topic="Geopolitics"]');await p.waitForTimeout(200);
const geo=await p.evaluate(()=>({rows:document.querySelectorAll('.ws-row').length,all:wsLive().filter(s=>(s.areas||[]).includes('Geopolitics')).length,pills:document.querySelectorAll('[data-ws-topic]').length}));
log(geo.rows===geo.all&&geo.pills>=10,'topic tabs: Geopolitics shows only its items; one tab per ribbon topic',geo);
await p.click('[data-wk-all]');await p.waitForTimeout(200);await p.click('[data-wk-bulk=include]');await p.waitForTimeout(800);
log(await p.evaluate(()=>wsLive().filter(s=>(s.areas||[]).includes('Geopolitics')).every(s=>s.board)),'Select all + Include puts the whole key topic on the page');
await p.click('[data-ws-topic="All"]');await p.waitForTimeout(200);
const sug=await p.evaluate(()=>{const s=wsLive().find(x=>x.ws==='Accepted'&&!x.board&&['High','Critical'].includes(x.level));if(!s)return null;s.ws='New';wkState.queue='new';render();const t=document.querySelector('main').innerText.match(/Suggested · [^\n]*/)?.[0]||'';wkState.queue='existing';render();return t;});
log(sug===null||/Suggested · (High|Critical)/.test(sug),'suggestions show their reason',sug);
// front page picks
const k5=await p.evaluate(()=>{const s=wsLive().find(s=>s.board&&!s.frontOrder&&s.level==='High');return s.edition_date+'|'+s.id;});
await p.click(`[data-ws-edit="${k5}"]`);await p.waitForTimeout(200);await p.check(`[data-ws-form="${k5}"] input[name=front]`);await p.click(`[data-ws-form="${k5}"] button[type=submit]`);await p.waitForTimeout(800);
log(await p.evaluate(k=>wsRow(k).frontOrder===5&&wsFront().length===5,k5),'More → Lead story adds it at the end of the front-page list');
await p.click('[data-wk-area=front]');await p.waitForTimeout(200);await p.click(`.ws-front [data-ws-front-move="${k5}"][data-dir="-1"]`);await p.waitForTimeout(800);await p.click('[data-wk-area=crisis]');await p.waitForTimeout(200);
log(await p.evaluate(k=>wsRow(k).frontOrder===4,k5),'↑ moves it up the front page');
// what changes
await p.click('.wk-head [data-ws-diff]');await p.waitForTimeout(200);
const diff=await p.evaluate(()=>document.querySelector('#detail .ws-diff').innerText);
log(/taken off the dashboard/i.test(diff)&&/added to the dashboard/i.test(diff)&&/changed/i.test(diff)&&/front page/i.test(diff),'What changes lists additions, removals and edits since the publication');
await p.click('#detail [data-dismiss-dialog]');
// current publication
await p.click('[data-wk-tool=current]');await p.waitForTimeout(200);
log(await p.evaluate(()=>document.querySelectorAll('.ws-row,.sig-row').length===24&&/Desk refresh/.test(document.querySelector('.ws-current').innerText)),'Current publication lists exactly what readers see, with the stamp');
await p.click('[data-wk-tool=""]');await p.waitForTimeout(200);
// paste new news from Excel
await p.click('[data-wk-tool=excel]');await p.waitForTimeout(200);
const sigHead=await p.evaluate(()=>RM_BOOK.Signals[0]);
const tsv=['Signal ID','Edition Date','Headline','Severity','Risk Type','Summary','Source','First Publication Date','Not a column'].join('\t')+'\n'+['R999','26/11/2026','TEST pasted story about Hormuz','High','Geopolitics','"A pasted line,\nwith a line break."','Test source','2026-11-26','x'].join('\t');
await p.selectOption('[data-ws-paste-form] [name=sheet]','Signals');await p.fill('[data-ws-paste-form] [name=rows]',tsv);
await p.click('[data-ws-paste-form] button[type=submit]');await p.waitForTimeout(1800);
const pasted=await p.evaluate(()=>{const s=wsAll().find(x=>x.id==='R999');return s&&{ws:s.ws,date:s.edition_date,text:s.text,level:s.level,extra:RM_BOOK.Signals[0].includes('Not a column')};});
log(pasted&&pasted.ws==='New'&&pasted.date==='2026-11-26'&&/line break/.test(pasted.text)&&!pasted.extra,'Paste from Excel adds new news to the workspace as New (dates read day first)',pasted);
log(onDisk().book.Editions.some(r=>r[0]==='2026-11-26'||r.includes('2026-11-26')),'a new edition date gets its Editions row');
await p.click('[data-wk-tool=excel]');await p.waitForTimeout(200);
await p.click('[data-ws-copy-sheet="Topics"]');await p.waitForTimeout(300);
log(/Copied Topics/.test(await p.textContent('#ws-status')),'Copy to Excel copies a sheet');
await p.click('[data-wk-tool=""]');await p.waitForTimeout(200);
// publish
await p.click('.wk-head [data-ws-publish]');await p.waitForTimeout(200);
await p.fill('#ws-pub-by','Test Publisher');await p.fill('#ws-pub-date','2026-11-26');await p.fill('#ws-pub-time','14:05');await p.fill('#ws-pub-note','TEST publication');await p.fill('#ws-pub-headline','TEST front headline');
await p.click('[data-ws-do-publish]');await p.waitForTimeout(4500);
const after=await p.evaluate(()=>({n:signals.length,stamp:editionState(),pub:(DB.publications||[]).length,short:!!signals.find(s=>s.shortTitle==='TEST short headline')}));
log(after.n>=24&&after.short&&/26 Nov 2026, 14:05 by Test Publisher/.test(after.stamp)&&after.pub===4,'publish freezes the selection and stamps it (name, date, time)',after);
log(/Test Publisher/.test(fs.readFileSync(FILE,'utf8'))&&fs.readdirSync(W).length===1,'publishing saves into Risk Monitor.html itself (the reader copy goes to downloads)',fs.readdirSync(W));
const rp=await ctx.newPage();rp.on('pageerror',e=>errs.push('reader: '+e.message));await rp.goto('file://'+encodeURI(FILE)+'#home');await rp.waitForTimeout(500);
const rd=await rp.evaluate(()=>({stamp:document.querySelector('main .edition').innerText,head:document.querySelector('main .feature:not(.dark) h1')?.innerText,lead:document.querySelectorAll('main .feature:not(.dark) p').length,dormant:!RM_EDITOR_LIVE&&!document.getElementById('ws-bar')&&!document.querySelector('.ws-tabs,[data-ws-tick]'),r999:!!wsAll||true}));
log(/26 Nov 2026, 14:05 by Test Publisher/.test(rd.stamp)&&rd.head==='TEST front headline'&&rd.lead===5&&rd.dormant,'the same file, opened plainly, shows the new publication read-only',rd);
log(await rp.evaluate(()=>!(DB.workspace||[]).some(s=>s.ws==='Bin')&&!allSignalRows().some(x=>/TEST pasted story/.test(x.src&&x.src.title||x.headline||''))),'readers see no binned items and no unpublished drafts');
await rp.close();
// versions: view the first publication, restore it as the draft
await p.goto(base+'#workshop');await p.waitForTimeout(900);await p.click('[data-wk-tool=publications]');await p.waitForTimeout(400);
const nv=await p.evaluate(()=>document.querySelectorAll('[data-ws-view]').length);log(nv===4,'Publications keeps every version (set-up, 10 Dec refresh, 15 Dec refresh, test)',nv);
await p.click('[data-ws-view="202611190900"]');await p.waitForTimeout(500);
log(await p.evaluate(()=>signals.length===35&&/Viewing the publication of 19 Nov 2026/.test(document.getElementById('ws-bar').innerText)),'View shows the first publication’s selection');
await p.click('#ws-bar [data-ws-exit]');await p.waitForTimeout(300);await p.click('[data-wk-tool=publications]');await p.waitForTimeout(300);
await p.click('[data-ws-restore-version="202611190900"]');await p.waitForTimeout(200);await p.click('[data-ws-confirm-restore]');await p.waitForTimeout(1200);
log(await p.evaluate(()=>wsDraft().length>=33),'Restore as draft brings back that publication’s selection');
// not connected (new session): changes are kept in the browser, survive a reload, then save into the file
await p.evaluate(()=>{wsHandleCache=null;});
const kk=await p.evaluate(()=>{const s=wsLive().find(s=>!s.pdf&&s.board);return s.edition_date+'|'+s.id;});
await p.evaluate(()=>{wsHandleCache=null;});await p.evaluate(async k=>{wsHandleCache=null;const s=wsRow(k);wsApplyChanges(RM_BOOK,[{edition:s.edition_date,id:s.id,set:{'Desk Note':'TEST kept in browser'}}]);wsState.unsaved=true;wsKeepInBrowser();},kk);
await p.reload();await p.waitForTimeout(900);
log(await p.evaluate(k=>wsRow(k).deskNote==='TEST kept in browser'&&/restored from this browser/.test(document.getElementById('ws-bar').innerText),kk),'unsaved changes come back after a reload, with a notice');
await p.click('#ws-bar [data-ws-savefile]');await p.waitForTimeout(800);
log(/TEST kept in browser/.test(fs.readFileSync(FILE,'utf8'))&&await p.evaluate(()=>!localStorage.getItem('risk-monitor.unsaved')),'Save to file writes them into the file and clears the browser copy');
log(!/fetch\(|createObjectURL|new Blob|\.download\s*=/.test(fs.readFileSync(FILE,'utf8').replace(/<script id="rm-workshop">[\s\S]*?<\/script>/,'')),'outside the Workshop script, the saved file has no download or network code');
log(errs.length===0,'no script errors',errs);await b.close();fs.rmSync(W,{recursive:true,force:true});console.log(fails?fails+' failed':'all passed');process.exit(fails?1:0);})();
