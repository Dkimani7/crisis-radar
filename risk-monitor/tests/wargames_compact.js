// node tests/wargames_compact.js <project dir> <out dir>
// Wargames: one line per event (title only, pop-up kept); ⋯ Archive / Hide / Bin with a reason; Settings lists them to bring back.
// Reader copy keeps the choice in the browser; the Workshop saves it into the file ("Wargame curation" sheet).
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const errs=[];const dir=process.argv[2],out=process.argv[3];let fails=0;
const L=(ok,msg,x)=>{if(!ok)fails++;console.log((ok?'PASS ':'FAIL ')+msg+(x!==undefined?' '+JSON.stringify(x).slice(0,300):''));};
const ctx=await b.newContext({viewport:{width:1440,height:1000}});
const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
const url='file://'+dir+'/'+encodeURI('dist/Crisis Management.html')+'#crisis/wargames';
await p.goto(url);await p.waitForTimeout(800);await p.evaluate(()=>localStorage.removeItem('risk-monitor.wargames.curation'));await p.reload();await p.waitForTimeout(800);
const rows=()=>p.evaluate(()=>[...document.querySelectorAll('.wg-compact .wg-line:not(.wg-th)')].map(r=>({h:r.getBoundingClientRect().height,t:r.querySelector('.wg-title').textContent})));
let r=await rows();
L(r.length>0,'event lines render',r.length);
L(r.every(x=>x.h<=48),'every line is one line high (≤48px)',Math.max(...r.map(x=>x.h)));
L(await p.evaluate(()=>!document.querySelector('.wg-compact .mini,.wg-compact .wg-more,.wg-compact .wg-brief-line')),'no description or Read more on the lines');
await p.screenshot({path:out+'/wg-compact.png'});
// pop-up still opens on the title
await p.click('.wg-compact .wg-line:not(.wg-th) .wg-title');await p.waitForTimeout(200);
L(await p.evaluate(()=>dialog.open&&dialog.innerText.length>100),'clicking a title opens the pop-up');
await p.evaluate(()=>dialog.close());
// Hide the first, Archive the second, Bin the third with a reason
const total=await p.evaluate(()=>wgIncidents().length);
const first=r[0].t,second=r[1].t,third=r[2].t;
const act=async(i,what)=>{await p.click('.wg-compact .wg-line:not(.wg-th) >> nth='+i+' >> summary');await p.waitForTimeout(100);await p.click('.wg-compact .wg-line:not(.wg-th) >> nth='+i+' >> [data-wg-cur="'+what+'"]');await p.waitForTimeout(250);};
await act(0,'hide');await act(0,'archive');
await p.click('.wg-compact .wg-line:not(.wg-th) >> nth=0 >> summary');await p.fill('.wg-compact .wg-line:not(.wg-th) >> nth=0 >> .wg-bin-form input','Duplicate of the Reuters item');
await p.screenshot({path:out+'/wg-menu.png'});
await p.click('.wg-compact .wg-line:not(.wg-th) >> nth=0 >> .wg-bin-form button');await p.waitForTimeout(250);
r=await rows();
L(![first,second,third].some(t=>r.some(x=>x.t===t)),'the three items leave the list');
L(await p.evaluate(()=>wgIncidents().length)===total-3,'incident count drops by 3');
L(/3 events archived, hidden or binned/.test(await p.evaluate(()=>document.querySelector('.wg-cur-note')?.innerText||'')),'a note points to Settings');
// Settings
await p.click('[data-wg-cur-open]');await p.waitForTimeout(250);
const s=await p.evaluate(()=>{const b=document.getElementById('wg-cur-box');return b?{t:b.innerText,n:b.querySelectorAll('[data-wg-cur-back]').length,c:b.querySelector('[data-wg-cur-note] input')?.value}:null;});
L(s&&s.n===3&&/Archived \(1\)/.test(s.t)&&/Hidden \(1\)/.test(s.t)&&/Binned \(1\)/.test(s.t),'Settings lists archived, hidden and binned',s&&s.t.slice(0,200));
L(s&&s.c==='Duplicate of the Reuters item','the bin reason is shown and editable',s&&s.c);
await p.screenshot({path:out+'/wg-settings.png'});
// edit the reason, then persist across reload
await p.fill('[data-wg-cur-note] input','Duplicate; not a bank');await p.click('[data-wg-cur-note] button');await p.waitForTimeout(200);
await p.reload();await p.waitForTimeout(800);
L(await p.evaluate(()=>wgCurAll().size)===3&&await p.evaluate(()=>[...wgCurAll().values()].find(v=>v.a==='bin').c)==='Duplicate; not a bank','choices and the reason survive a reload');
// bring back the hidden one
await p.evaluate(()=>settingsPanel());await p.waitForTimeout(200);
await p.click('#wg-cur-box [data-wg-cur-back] >> nth=0');await p.waitForTimeout(250);
L(await p.evaluate(()=>wgCurAll().size)===2&&await p.evaluate(()=>wgIncidents().length)===total-2,'Bring back returns an item to the list');
L(await p.evaluate(()=>document.querySelectorAll('#wg-cur-box [data-wg-cur-back]').length)===2,'Settings updates in place');
await p.evaluate(()=>settingsDialog.close());
// phone width: one line, ⋯ still reachable
const ph=await ctx.newPage();ph.on('pageerror',e=>errs.push('phone: '+e.message));await ph.setViewportSize({width:390,height:844});await ph.goto(url);await ph.waitForTimeout(800);
const pr=await ph.evaluate(()=>{const rs=[...document.querySelectorAll('.wg-compact .wg-line:not(.wg-th)')];return {n:rs.length,max:Math.max(...rs.map(r=>r.getBoundingClientRect().height)),act:rs.every(r=>r.querySelector('.wg-act summary').getBoundingClientRect().width>0),wide:document.documentElement.scrollWidth}});
L(pr.n>0&&pr.max<=60&&pr.act&&pr.wide<=390,'phone: compact lines with ⋯, no sideways scroll',pr);
await ph.screenshot({path:out+'/wg-phone.png'});
// Workshop: saved into the file's book
const w=await b.newPage({viewport:{width:1440,height:1000}});w.on('pageerror',e=>errs.push('workshop: '+e.message));
await w.goto('file://'+dir+'/index.html?workspace#crisis/wargames');await w.waitForTimeout(1000);
const wt=await w.evaluate(()=>document.querySelector('.wg-compact .wg-line:not(.wg-th) .wg-title').textContent);
await w.click('.wg-compact .wg-line:not(.wg-th) >> nth=0 >> summary');await w.fill('.wg-compact .wg-line:not(.wg-th) >> nth=0 >> .wg-bin-form input','Not a bank');
await w.click('.wg-compact .wg-line:not(.wg-th) >> nth=0 >> .wg-bin-form button');await w.waitForTimeout(400);
const bk=await w.evaluate(()=>RM_BOOK['Wargame curation']);
L(bk&&bk.length===2&&bk[1][1]==='bin'&&bk[1][2]==='Not a bank'&&bk[1][4]===wt,'Workshop: bin is written into the file with its reason',bk);
await w.evaluate(()=>settingsPanel());await w.waitForTimeout(200);
L(/Saved into the file/.test(await w.evaluate(()=>document.getElementById('wg-cur-box').innerText)),'Workshop Settings says it is saved into the file');
await w.click('#wg-cur-box [data-wg-cur-back]');await w.waitForTimeout(300);
L(await w.evaluate(()=>RM_BOOK['Wargame curation'].length)===1,'Workshop: Bring back removes it from the file');
L(errs.length===0,'no script errors',errs);
await b.close();console.log(fails?fails+' FAILED':'all passed');process.exit(fails?1:0);})();
