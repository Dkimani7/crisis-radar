// node tests/crisis_refresh.js <project dir> <out dir>
// Check the 10 Dec crisis refresh in both dashboards: data checks, edition, signals, every crisis page, phone width, no script errors
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const errs=[];const out=process.argv[3];let fails=0;
const L=(ok,msg,x)=>{if(!ok)fails++;console.log((ok?'PASS ':'FAIL ')+msg+(x!==undefined?' '+JSON.stringify(x).slice(0,400):''));};
for(const f of ['index.html','dist/Crisis Management.html']){
 const p=await b.newPage({viewport:{width:1440,height:1000}});p.on('pageerror',e=>errs.push(f+': '+e.message));
 await p.goto('file://'+process.argv[2]+'/'+encodeURI(f)+'#crisis');await p.waitForTimeout(700);
 // Key topics sub-nav (desk sketch, 16 Dec 2026): a topic opens on Executive summary; tabs show new counts only; no repeated topic heading; topic colour
 await p.evaluate(()=>{location.hash='#crisis/intelligence/geopolitics'});await p.waitForTimeout(400);
 const kn=await p.evaluate(()=>{const pn=document.querySelector('section.panel.kt-panel');return {first:pn&&pn.firstElementChild.matches('.kt-tabs'),tabs:[...document.querySelectorAll('.kt-tabs a')].map(a=>a.textContent),cur:(document.querySelector('.kt-tabs a[aria-current]')||{}).textContent,h2:!!(pn&&pn.querySelector(':scope > h2')),band:!!document.querySelector('.kt-new-band'),col:pn&&getComputedStyle(pn).borderTopColor,card:getComputedStyle(document.querySelector('.kt-strip a[aria-current]')).backgroundColor};});
 L(kn.first&&!kn.h2&&kn.band&&/^Executive summary/.test(kn.cur)&&kn.tabs.length===3&&kn.tabs.every(t=>/^(Executive summary|Intelligence|Signals)( \d+ new)?$/.test(t))&&kn.col===kn.card&&kn.card!=='rgb(24, 25, 27)',f+': Key topics sub-nav sits under the topic cards (Executive summary · Intelligence · Signals, new counts only); the selected card and the panel share the topic colour; no repeated heading',kn);
 await p.evaluate(()=>document.querySelector('.kt-tabs [data-kt-view="news"]').click());await p.waitForTimeout(300);
 const ks=await p.evaluate(()=>({areas:[...document.querySelectorAll('.kt-area > h3')].map(h=>h.firstChild.textContent.trim()),subs:[...document.querySelectorAll('.kt-area')][0]?[...[...document.querySelectorAll('.kt-area')][0].querySelectorAll(':scope > details.kt-item .kt-title')].map(b=>b.textContent):[],lines:document.querySelectorAll('.kt-area details.kt-item table.me-table tr.kt-sr').length}));
 L(ks.areas[0]==='Middle East conflict'&&ks.subs.includes('Regional politics')&&ks.subs.includes('Attacks & escalation (regional)')&&ks.subs.includes('Oil prices')&&ks.lines>40,f+': Signals use the Intelligence layout: area headings, a container per sub-area, the reports as dated lines inside (Middle East conflict › Regional politics, Attacks & escalation, Oil prices…)',ks);
 await p.evaluate(()=>executiveRiskTypes.forEach(t=>KT_VIEW[t]='intel'));await p.evaluate(()=>{location.hash='#crisis'});await p.waitForTimeout(500);
 const d=await p.evaluate(()=>({issues:(DATA_SOURCE.issues||[]).map(i=>[i.sheet,i.row,i.col,i.msg].join(' · ')),label:crisisEdition.label,window:crisisEdition.window,date:crisisEdition.date,n:signals.length,
  ids:signals.map(s=>s.id),high:signals.filter(s=>s.level==='High').map(s=>s.id),pdf:pdfItems().map(x=>x.id),events:crisisEdition.events.filter(e=>e.recordStatus!=='retired').map(e=>e.id),
  summary:document.querySelector('#main').innerText}));
 L(d.issues.length===0,f+': no data-check warnings',d.issues);
 L(d.date==='2026-12-15'&&d.label==='15 December 2026','edition shown is 15 December 2026',[d.label,d.window]);
 L(d.n===32&&d.ids.every(i=>/^R(82|8[4-9]|9\d|10\d|11[0-4])$/.test(i))&&['R102','R103','R104','R105','R106','R107','R108','R113'].every(i=>d.ids.includes(i)),'32 signals on the page (R82–R114; R83 folded into R82)',d.n);
 L(d.high.join()==='R82','one High signal: the Iran war (R82)',d.high);
 L(d.pdf.join()==='R82,R86,R87,R103,R102,R104,R107,R108','PDF report holds the 8 chosen items in order',d.pdf);
 L(['E16','E21','E22','E23','E24','E25'].every(e=>d.events.includes(e))&&!d.events.includes('E13'),'calendar: new checkpoints in, past ones retired',d.events);
 L(/bank-tax decree is voted on 22 Dec/.test(d.summary)&&/Redsys/.test(d.summary)&&!/2,308 tech-unit job cuts/.test(d.summary),'executive summary is the new one');
 const routes=await p.$$eval('#main nav a[href^="#crisis"]',as=>[...new Set(as.map(a=>a.getAttribute('href')))]);
 const extra=['#crisis/intelligence/geopolitics','#crisis/intelligence/cyber-fraud-ai-related-risks','#crisis/intelligence/reputational-conduct','#crisis/signals?topic=Countries'];
 for(const r of [...routes,...extra]){await p.evaluate(h=>{location.hash=h},r);await p.waitForTimeout(350);
  const t=await p.evaluate(()=>document.querySelector('#main').innerText.length);if(t<300)L(false,f+' '+r+' renders content',t);}
 console.log('  visited',routes.length+extra.length,'crisis routes in',f);
 await p.evaluate(()=>{location.hash='#crisis/intelligence/geopolitics'});await p.waitForTimeout(400);
 const g=await p.evaluate(()=>[...document.querySelectorAll('.gcp li b')].map(x=>x.textContent).join(' | '));L(/Paris|Cortes|Santander/.test(g),'Geopolitics checkpoints show the new dates',g);
 await p.evaluate(()=>{location.hash='#crisis/wargames'});await p.waitForTimeout(500);
 const w=await p.evaluate(()=>wgIncidents().filter(x=>/Standard Chartered|BRED|deepfake/i.test(JSON.stringify(x))).length);L(w>=2,'Wargames picks up the new peer incidents',w);
 await p.evaluate(()=>{location.hash='#crisis'});await p.waitForTimeout(400);await p.screenshot({path:out+'/refresh-'+(f==='index.html'?'rm':'cm')+'.png'});
 // open a signal pop-up
 await p.evaluate(()=>{location.hash='#crisis/signals'});await p.waitForTimeout(400);await p.evaluate(()=>{libState.mode='detail';libState.q='2,308';render();});await p.waitForTimeout(300);
 const opened=await p.evaluate(()=>{const b=document.querySelector('#main [data-sig-open="R87"] .sig-more');if(!b)return 'no R87 row';b.click();return dialog.open&&/2,308/.test(dialog.innerText);});L(opened===true,f+': a new signal opens its detail',opened);
 await p.evaluate(()=>navigate('#home'));await p.waitForTimeout(400);
 const fp=await p.evaluate(()=>({picks:frontPicks().map(s=>s.id),threat:frontPicks().map(frontIsThreat),hero:(document.querySelector('#main .panel.feature.dark')||{}).innerText||''}));
 const lastThreat=fp.threat.lastIndexOf(true),firstPot=fp.threat.indexOf(false);
 L(fp.picks[0]==='R107'&&lastThreat>=0&&(firstPot<0||lastThreat<firstPot),f+': front page puts actual threats (R107 Redsys, R108 Caixa) before potential disruption',fp.picks);
 await p.evaluate(()=>navigate('#crisis/incidents'));await p.waitForTimeout(400);
 const fo=await p.evaluate(()=>({tabs:[...document.querySelectorAll('.incident-subnav a')].map(a=>a.textContent),cur:(document.querySelector('.incident-subnav a[aria-current]')||{}).textContent,seq:[...document.querySelectorAll('#main .inc-focus-group, #main .incident-brief h3')].map(h=>(h.tagName==='H4'?'#':'')+h.textContent)}));
 const gS=fo.seq.findIndex(x=>/^#Santander/.test(x)),gO=fo.seq.findIndex(x=>/^#Other banks/.test(x));
 L(fo.tabs[0]==='In focus'&&fo.tabs[1]==='Santander'&&fo.cur==='In focus'&&gS===0&&gO>1&&fo.seq.slice(1,gO).some(x=>/Redsys/.test(x))&&fo.seq.slice(1,gO).some(x=>/Santander/.test(x))&&/Caixa/.test(fo.seq[gO+1]),f+': Incidents opens on "In focus" (before Santander): Santander and likely in scope first (Redsys included), then other banks led by Caixa',fo.seq);
 const st=await p.evaluate(()=>[...document.querySelectorAll('.incident-brief')].map(a=>(a.querySelector('.inc-state')||{}).textContent||'none'));
 L(st.length>0&&st.every(x=>/^(Active|Resolved|TBD)$/.test(x)),f+': every incident card carries an Active, Resolved or TBD flag',st);
 await p.evaluate(()=>navigate('#crisis/intelligence/geopolitics'));await p.waitForTimeout(400);
 const kt=await p.evaluate(()=>{const r=[...document.querySelectorAll('#main details.kt-item')],first=r.find(d=>!d.closest('.kt-monitored'));const closed=r.every(d=>!d.open);if(first)first.open=true;
  return {n:r.length,closed,heads:[...document.querySelectorAll('#main .geo-group > h3')].map(h=>h.textContent),first:first&&first.querySelector('.kt-title').textContent,more:!!(first&&[...first.querySelectorAll('summary,button,span')].some(x=>/View more/.test(x.textContent)))};});
 L(kt.n>=8&&kt.closed&&kt.heads.join('|')==='Wars & trade|Political landscape'&&kt.first==='Middle East conflict'&&kt.more,f+': Key topics opens on the overview (rows closed, grouped by section); a row opens the card, which keeps View more',kt);
 const ms=await p.evaluate(()=>{const rows=[...document.querySelectorAll('#main .me-table tr[data-angle]:not(.me-src-row)')],b=rows[0]&&rows[0].querySelector('[data-me-src]');const sub=b&&[...document.querySelectorAll('[data-me-src-row]')].find(x=>x.dataset.meSrcRow===b.dataset.meSrc);const hidden=sub&&sub.hidden;if(b)b.click();
  return {n:rows.length,linked:rows.filter(r=>r.querySelector('[data-me-src]')).length,raw:/‖/.test(document.body.innerText),hidden,opened:sub&&!sub.hidden,links:sub?sub.querySelectorAll('a[href^="http"]').length:0,rel:sub?sub.querySelectorAll('.me-rel').length:0,rated:document.querySelectorAll('.me-rel-n').length};});
 L(ms.n>=29&&ms.linked===ms.n&&!ms.raw&&ms.hidden&&ms.opened&&ms.links>0&&ms.rel===ms.links&&ms.rated===0,f+': every Middle East milestone has a sources button on the right that opens a nested list under it (outlet, headline link, reliability); every outlet is rated (references never shown as raw text)',ms);
 await p.evaluate(()=>navigate('#home'));await p.waitForTimeout(300);
 L(/Active threat/i.test(fp.hero)&&/Redsys/.test(fp.hero)&&/Next checkpoint/.test(fp.hero),f+': dark panel shows the active threat, with the next checkpoint below',fp.hero.slice(0,120));

 await p.close();
 const q=await b.newPage({viewport:{width:390,height:800}});q.on('pageerror',e=>errs.push(f+' 390: '+e.message));await q.goto('file://'+process.argv[2]+'/'+encodeURI(f)+'#crisis');await q.waitForTimeout(500);
 L(await q.evaluate(()=>document.documentElement.scrollWidth)<=390,f+': phone width, no sideways scroll');await q.close();
}
L(errs.length===0,'no script errors',errs);await b.close();console.log(fails?fails+' failed':'all passed');process.exit(fails?1:0);})();
