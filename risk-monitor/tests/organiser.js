// node tests/organiser.js <project dir> <out dir>
// Organiser: every item on every Crisis page has ⋯ → its signal, the areas it feeds, "Keep only in this area", take it out of areas,
// Archive / Hide / Bin (with a reason) everywhere; Settings lists them to bring back. Reader copy: this browser. Workshop: saved into the file.
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const errs=[];const dir=process.argv[2],out=process.argv[3];let fails=0;
const L=(ok,msg,x)=>{if(!ok)fails++;console.log((ok?'PASS ':'FAIL ')+msg+(x!==undefined?' '+JSON.stringify(x).slice(0,400):''));};
const ctx=await b.newContext({viewport:{width:1440,height:1000}});
const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
const base='file://'+dir+'/'+encodeURI('dist/Crisis Management.html');
const go=async h=>{await p.evaluate(h=>{if(dialog.open)dialog.close();location.hash=h;},h);await p.waitForTimeout(450);};
await p.goto(base+'#crisis/incidents');await p.waitForTimeout(800);await p.evaluate(()=>localStorage.removeItem('risk-monitor.organiser'));await p.reload();await p.waitForTimeout(800);await p.evaluate(()=>executiveRiskTypes.forEach(t=>KT_VIEW[t]='intel'));
const has=(h,id)=>p.evaluate(async([h,id])=>{if(dialog.open)dialog.close();location.hash=h;await new Promise(r=>setTimeout(r,450));return [...document.querySelectorAll('#main [data-org-id]')].some(e=>e.dataset.orgId===id);},[h,id]);
// every section: items carry ⋯
const pages={'#crisis/incidents':'.incident-brief','#crisis/signals':'.sig-row','#crisis/calendar':'li','#crisis/intelligence/geopolitics':'article,li','#crisis/intelligence/cyber%2C%20fraud%20%26%20ai-related%20risks':'.brief-card'};
for(const [h,sel] of Object.entries(pages)){await go(h);const n=await p.evaluate(()=>({items:document.querySelectorAll('#main [data-org-id]').length,btn:document.querySelectorAll('#main .org-btn').length}));L(n.items>0&&n.btn>0,h+': items carry ⋯',n);}
await go('#crisis/wargames');L(await p.evaluate(()=>document.querySelectorAll('.wg-act-menu [data-org]').length>0),'Wargames: ⋯ menu has "Signal and areas"');
// R107 (Redsys): signal and areas
L(await has('#crisis/intelligence/third%20parties','R107'),'R107 appears in Key topics › Third parties');
await go('#crisis/incidents');
await p.click('#main [data-org-id="R107"] .org-btn');await p.waitForTimeout(500);
const d=await p.evaluate(()=>({kind:dialog.querySelector('.org-kind').textContent,areas:[...dialog.querySelectorAll('.org-areas label')].map(l=>l.textContent.trim()),open:!!dialog.querySelector('[data-open="R107"]')}));
L(/Crisis signal · R107/.test(d.kind)&&d.open,'organiser shows the signal behind the item',d);
L(d.areas.some(a=>/Incidents › In focus.*this page/.test(a))&&d.areas.some(a=>/All Signals/.test(a))&&d.areas.some(a=>/Key topics › Third parties/.test(a))&&d.areas.length>=3,'organiser lists every area the item feeds',d.areas);
await p.click('[data-org-only]');await p.waitForTimeout(500);
L(await p.evaluate(()=>/Kept only in Incidents › In focus/.test(dialog.innerText)),'Keep only in this area');
await p.evaluate(()=>dialog.open&&dialog.close());
L(await has('#crisis/incidents','R107'),'kept in Incidents › In focus');
L(!(await has('#crisis/signals','R107'))&&!(await has('#crisis/intelligence/third%20parties','R107'))&&!(await has('#crisis/incidents?group=Santander','R107')),'left out of All Signals, Key topics and the other Incidents groups');
await go('#crisis/intelligence/third%20parties');L(await p.evaluate(()=>/kept in another area/.test((document.querySelector('.org-note')||{}).textContent||'')),'page notes items kept elsewhere');
// take out of one area only (uncheck), via the panel
await go('#crisis/incidents');await p.click('#main [data-org-id="R107"] .org-btn');await p.waitForTimeout(500);
await p.click('[data-org-all]');await p.waitForTimeout(500);
L(await has('#crisis/intelligence/third%20parties','R107'),'Show in every area again brings it back');
await go('#crisis/incidents');await p.click('#main [data-org-id="R107"] .org-btn');await p.waitForTimeout(500);
await p.evaluate(()=>{const i=[...dialog.querySelectorAll('.org-areas input')].find(i=>i.value==='#crisis/signals');i.checked=false;});await p.click('.org-areas button[type=submit]');await p.waitForTimeout(500);await p.evaluate(()=>dialog.open&&dialog.close());
L(!(await p.evaluate(()=>orgScan()&&!orgHidden(orgRules().get('R107'),'#crisis/signals')))&&await has('#crisis/intelligence/third%20parties','R107')&&await has('#crisis/incidents','R107'),'unticking one area takes it out of that area only');
// bin with a reason → gone everywhere; Settings brings back
await go('#crisis/signals');const sid=await p.evaluate(()=>document.querySelector('#main .sig-row[data-org-id]').dataset.orgId);
await p.click('#main .sig-row[data-org-id="'+sid+'"] .org-btn');await p.waitForTimeout(500);await p.fill('.org-bin input','duplicate');await p.click('.org-bin button');await p.waitForTimeout(500);await p.evaluate(()=>dialog.open&&dialog.close());
L(!(await has('#crisis/signals',sid)),'Bin removes it everywhere',sid);
const st=await p.evaluate(()=>JSON.parse(localStorage.getItem('risk-monitor.organiser')||'{}'));L(st[sid]&&st[sid].a==='bin'&&st[sid].c==='duplicate'&&st.R107&&st.R107.off.includes('#crisis/signals'),'reader copy keeps choices in this browser',st);
await p.evaluate(()=>settingsPanel());await p.waitForTimeout(400);
const set=await p.evaluate(()=>document.getElementById('org-box-set').innerText);L(/Binned everywhere · reason: duplicate/.test(set)&&/Taken out of All Signals/.test(set),'Settings lists organised items',set.slice(0,300));
await p.click('[data-org-clear="'+sid+'"]');await p.waitForTimeout(500);await p.evaluate(()=>settingsDialog.close());
L(await has('#crisis/signals',sid),'Bring back everywhere');
// Wargames: keep only in one Wargames topic → counts follow
await p.evaluate(()=>localStorage.removeItem('risk-monitor.organiser'));await go('#crisis/wargames');
const w=await p.evaluate(()=>{const all=wgIncidents(),o=all.find(o=>(o.t2||[]).length>1);return o?{id:orgWgId(o),t:o.t2.map(x=>x.split('›')[0])}:null;});
if(w){await p.evaluate(async w=>{await orgSave(w.id,{only:'wg:'+w.t[0],off:[]});render();},w);
 const left=await p.evaluate(w=>{const o=wgIncidents().find(o=>orgWgId(o)===w.id);return o?o.t2.map(x=>x.split('›')[0]):null;},w);
 L(left&&left.length===1&&left[0]===w.t[0],'Wargames: kept only in one topic',{w,left});}
else L(false,'a Wargames event feeding two topics exists');
await p.evaluate(()=>localStorage.removeItem('risk-monitor.organiser'));
// Workshop: saved into the file
const wp=await ctx.newPage();wp.on('pageerror',e=>errs.push('workshop '+e.message));
await wp.goto('file://'+dir+'/'+encodeURI('dist/Risk Monitor.html')+'?workspace#crisis/signals');await wp.waitForTimeout(1500);await wp.evaluate(()=>executiveRiskTypes.forEach(t=>KT_VIEW[t]='intel'));
const live=await wp.evaluate(()=>typeof orgWriteBook==='function');
if(live){await wp.evaluate(()=>location.hash='#crisis/incidents');await wp.waitForTimeout(600);
 await wp.click('#main [data-org-id="R107"] .org-btn');await wp.waitForTimeout(800);await wp.click('[data-org-only]');await wp.waitForTimeout(800);
 const bk=await wp.evaluate(()=>RM_BOOK['Organiser']);L(bk&&bk.length===2&&bk[1].includes('R107')&&bk[1].includes('#crisis/incidents?group=In%20focus'),'Workshop: saved into the file (Organiser sheet)',bk);
 await wp.evaluate(async()=>{await orgSave('R107',null);});L(await wp.evaluate(()=>RM_BOOK['Organiser'].length)===1,'Workshop: Bring back removes it from the file');}
else L(true,'Workshop not live in this browser (no file access); skipped');
L(!errs.length,'no page errors',errs);
await b.close();console.log(fails?fails+' failed':'all passed');process.exit(fails?1:0);})();
