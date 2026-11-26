// Behaviour tests for the rebuilt Risk Monitor page.
//   LIBS=<dir with node_modules/xlsx> node tests/app.js <outdir>
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const ROOT=path.resolve(__dirname,'..'),OUT=process.argv[2]||'.',XLSX=require(path.join(process.env.LIBS,'node_modules','xlsx'));
let ok=true;const log=(g,m)=>{console.log((g?'PASS ':'FAIL ')+m);if(!g)ok=false;};
const RISKS=['Geopolitics','Reputational & conduct','Cyber, Fraud & AI-related risks','Third parties','Operational','Physical & Environmental'];
(async()=>{const b=await chromium.launch();const errs=[];
 // 1. sandboxed preview navigation
 const q=await (await b.newContext({viewport:{width:1440,height:900}})).newPage();q.on('pageerror',e=>errs.push(e.message));
 await q.setContent('<iframe id=f sandbox="allow-scripts" style="width:1420px;height:880px;border:0"></iframe>');
 await q.$eval('#f',(f,h)=>f.srcdoc=h,fs.readFileSync(path.join(ROOT,'index.html'),'utf8'));
 const fr=await (await q.$('#f')).contentFrame();await fr.waitForSelector('#nav a');
 for(const [sel,txt] of [['#nav a[href="#crisis"]','Key topics'],['a[href="#crisis/calendar"]','Crisis calendar'],['a[href="#crisis/research"]','sourced items across'],['a[href="#crisis/providers"]','Supplier register'],['#nav a[href="#news"]','S&R News'],['#nav a[href="#radar"]','Regulatory Radar'],['#nav a[href="#home"]','Coming up']]){
  await fr.click(sel);await q.waitForTimeout(150);log((await fr.evaluate(()=>document.querySelector('main').innerText)).includes(txt),`sandboxed preview: ${sel} opens (“${txt}”)`);}
 // 2. crisis risks
 const ctx=await b.newContext({viewport:{width:1440,height:900},acceptDownloads:true});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+path.join(ROOT,'index.html')+'#crisis');await p.waitForSelector('.crisis-topic h3');
 const tiles=await p.$$eval('.crisis-topic',x=>x.map(t=>t.querySelector('h3').innerText+'='+t.querySelector('strong').innerText));
 log(tiles.join('|')==='Geopolitics=2|Reputational & conduct=0|Cyber, Fraud & AI-related risks=6|Third parties=2|Operational=2|Physical & Environmental=0',`Key topics are the six crisis risks, counted on the 10 board signals: ${tiles.join(', ')}`);
 log(await p.evaluate(()=>signals.length===35&&executiveSignals().length===10&&signals.filter(s=>s.board).every(s=>s.assessment)),'board view: 10 assessed board signals on the Executive view; all 35 kept');
 log(await p.evaluate(R=>signals.concat(previousSignals).every(s=>s.areas.every(a=>R.includes(a)||['Countries','Peers'].includes(a))),RISKS),'every signal stores only the six crisis risks (plus Countries / Peers)');
 // 3. settings drawer
 await p.click('#open-settings');await p.waitForSelector('#settings-drawer[open]');await p.waitForTimeout(400);
 const panel=await p.evaluate(()=>{const d=document.getElementById('settings-drawer');const r=d.getBoundingClientRect();return {t:d.innerText,right:Math.round(r.right),vw:innerWidth};});
 log(panel.right===panel.vw,'gear opens the drawer on the right');
 log(/Showing[\s\S]*Upload Excel[\s\S]*Checks[\s\S]*What is loaded[\s\S]*Actions[\s\S]*How to publish/i.test(panel.t),'drawer: showing, upload, checks, what is loaded, actions, how-to');
 log(panel.t.includes('35 rows in this edition')&&panel.t.includes('SSM priority items'),'drawer lists what is loaded, including News and SSM');
 await p.screenshot({path:path.join(OUT,'rm-drawer.png')});
 log(await p.evaluate(()=>!document.querySelector('[data-xlsx-download],[data-save-page]')),'drawer offers no generated downloads (the workbook is supplied with the page)');
 const xp=path.join(OUT,'rm-supplied.xlsx');fs.copyFileSync(path.join(ROOT,'data','Risk-Monitor-Data.xlsx'),xp);
 const raw=fs.readFileSync(xp,'latin1');log(raw.includes('state="frozen"'),'supplied workbook has frozen header rows');
 const wb=XLSX.readFile(xp);log(['README','Signals','Editions','Events','Bank incidents','Markets','Intelligence','Briefs','News','SSM priorities','Resources','Radar','Radar events','Settings'].every(s=>wb.SheetNames.includes(s)),`workbook sheets: ${wb.SheetNames.join(', ')}`);
 const sig=XLSX.utils.sheet_to_json(wb.Sheets.Signals,{defval:''});
 log(Object.keys(sig[0]).slice(0,19).join('|')==='Signal ID|Headline|First Publication Date|Summary|Why It Matters|Source|Source URL|Severity|Risk Type|Signal Theme|Countries|Santander Countries|Santander Impact|Santander Entity|Santander Direct|Santander Role / Exposure|Peers|Peer Group|Third Parties','Signals sheet starts with the 18-field taxonomy');
 // re-upload the page's own workbook: nothing changes
 await p.setInputFiles('#edition-workbook',xp);await p.waitForFunction(()=>/Loaded/.test((document.querySelector('.set-msg')||{}).innerText||''));
 log(await p.evaluate(()=>signals.length===35&&previousSignals.length===29&&crisisEdition.events.length===14),'the supplied workbook uploads back unchanged (35 + 29 signals, 14 events)');
 // edit in Excel and upload
 const t=sig.find(r=>r['Signal ID']==='R50'&&r['Edition Date']==='2026-11-19');t.Severity='Critical';t['Risk Type']='Operational | Countries';
 sig.push({...t,'Signal ID':'R99',Headline:'TEST: flood closes Santander branch network',Severity:'Watch','Risk Type':'Physical & Environmental','Santander Countries':'Portugal',Countries:'Portugal'});
 wb.Sheets.Signals=XLSX.utils.json_to_sheet(sig);
 const st=XLSX.utils.sheet_to_json(wb.Sheets.Settings,{defval:''});st.find(r=>r.Key==='front_headline').Value='TEST headline from Excel';wb.Sheets.Settings=XLSX.utils.json_to_sheet(st);
 const ep=path.join(OUT,'rm-edited.xlsx');XLSX.writeFile(wb,ep);
 await p.setInputFiles('#edition-workbook',ep);await p.waitForFunction(()=>/rm-edited/.test((document.querySelector('.set-msg')||{}).innerText||''));
 const after=await p.evaluate(()=>({n:signals.length,threat:crisisThreat,phys:signals.filter(s=>riskTypes(s).includes('Physical & Environmental')).length}));
 log(after.n===36&&after.threat==='Severe'&&after.phys===1,`upload applies at once: ${after.n} signals, threat ${after.threat}, Physical & Environmental ${after.phys}`);
 await p.evaluate(()=>{document.getElementById('settings-drawer').close();navigate('#home');});
 log((await p.evaluate(()=>document.querySelector('main').innerText)).includes('TEST headline from Excel'),'front page headline comes from Settings');
 await p.reload();await p.waitForSelector('#nav a');log(await p.evaluate(()=>DATA_SOURCE.kind==='upload'&&signals.length===36),'reload keeps the uploaded workbook (this browser)');
 const bad=XLSX.readFile(ep);delete bad.Sheets.Editions;bad.SheetNames=bad.SheetNames.filter(s=>s!=='Editions');const bp=path.join(OUT,'rm-bad.xlsx');XLSX.writeFile(bad,bp);
 await p.click('#open-settings');await p.setInputFiles('#edition-workbook',bp);await p.waitForFunction(()=>/was not loaded/.test((document.querySelector('.set-msg')||{}).innerText||''));
 log(await p.evaluate(()=>signals.length===36&&/Editions.*Sheet is missing/.test(document.querySelector('.set-checks').innerText)),'a workbook missing a sheet is refused with the reason; board unchanged');
 await p.click('[data-use-embedded]');log(await p.evaluate(()=>signals.length===35),'"Use the data built into this page" restores the built-in data');
 await p.evaluate(()=>document.getElementById('settings-drawer').close());
 // 4. calendar (the desk's own Month / Week / Day / Schedule views)
 await p.evaluate(()=>navigate('#crisis/calendar'));await p.waitForTimeout(150);
 for(const m of ['month','week','day','schedule']){
  const b2=p.locator(`[data-calendar-mode="${m}"]`);if(!(await b2.isVisible()))await p.click('[data-sfb-toggle]');
  await b2.click();await p.waitForTimeout(120);log(await p.evaluate(m=>crisisCalendarMode===m&&document.querySelector('main').innerText.length>500,m),`calendar ${m} view renders`);}
 const col=await p.evaluate(()=>{navigate('#crisis');return [...document.querySelectorAll('.crisis-topic')].filter(t=>t.style.getPropertyValue('--rc')).length;});
 log(col===6,'Key topics tiles each carry their risk colour');
 await p.evaluate(()=>navigate('#crisis/calendar'));
 if(!(await p.locator('[data-calendar-export]').isVisible()))await p.click('[data-sfb-toggle]');
 let downloads=0;p.on('download',()=>downloads++);
 await p.click('[data-calendar-export]');await p.waitForTimeout(150);
 log(await p.evaluate(()=>dialog.open&&(document.getElementById('ics-text').value.match(/BEGIN:VEVENT/g)||[]).length>5),'Calendar (.ics) opens the supplied file link and copyable entries');
 log((fs.readFileSync(path.join(ROOT,'Risk-Monitor-Calendar.ics'),'utf8').match(/BEGIN:VEVENT/g)||[]).length>5,'Risk-Monitor-Calendar.ics is supplied next to the page with the dated events');
 await p.keyboard.press('Escape');
 await p.evaluate(()=>{window.__printed=0;window.print=()=>{window.__printed++;};navigate('#crisis');});await p.click('[data-export]');await p.waitForTimeout(200);
 const pdfBtn=p.locator('dialog[open] button:has-text("Export"),dialog[open] button:has-text("Download"),dialog[open] [type=submit]').first();if(await pdfBtn.count())await pdfBtn.click();await p.waitForTimeout(200);
 log(await p.evaluate(()=>window.__printed>0&&document.querySelectorAll('#print-sheet article').length>0),'Export PDF opens the print view (Save as PDF)');
 log(downloads===0,'the page created no download files');
 const html=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
 log(!/createObjectURL|data:application\/|data:text\/html|\.download\s*=|src="https?:|url\(https?:/.test(html)&&/Content-Security-Policy/.test(html),'no smuggling patterns: no generated files, no embedded documents, no external loads; security policy set');
 // 5. map and country
 await p.evaluate(()=>navigate('#crisis/map'));await p.waitForTimeout(200);
 const mk=await p.evaluate(()=>({svg:!!document.querySelector('main svg'),markets:crisisEdition.markets.filter(m=>document.querySelector('main').innerText.includes(m.label.replace('United States','USA').replace('United Kingdom','UK'))).length}));
 log(mk.svg&&mk.markets>=10,`Map shows the Santander markets (${mk.markets} labelled)`);
 await p.evaluate(()=>navigate('#crisis/map?country=Spain'));await p.waitForTimeout(200);
 log((await p.evaluate(()=>document.querySelector('main').innerText)).includes('Spain'),'a market opens from the map route');
 // incidents now include the merged bank incidents
 await p.evaluate(()=>navigate('#crisis/incidents?group=ALL'));await p.waitForTimeout(150);
 const inc=await p.evaluate(()=>(document.querySelector('main').innerText.match(/All incidents\s*·\s*(\d+)/)||[])[1]);
 log(Number(inc)>19,`Incidents lists the merged bank incidents (${inc} reports)`);
 log(await p.evaluate(()=>!/illustrative|Prototype/i.test(document.getElementById('footer').innerText)),'footer has no prototype disclaimer');
 // 6. phone width
 const pm=await (await b.newContext({viewport:{width:390,height:844}})).newPage();await pm.goto('file://'+path.join(ROOT,'index.html'));await pm.waitForSelector('#nav a');
 const wide=[];for(const v of ['#home','#crisis','#crisis/incidents','#crisis/signals','#crisis/calendar','#crisis/map','#crisis/research','#crisis/providers','#news','#news/capital','#news/decisions','#news/organisations','#radar','#radar/monitoring']){await pm.evaluate(x=>navigate(x),v);if(await pm.evaluate(()=>document.documentElement.scrollWidth>390))wide.push(v);}
 log(!wide.length,'phone width: no sideways scroll '+JSON.stringify(wide));
 log(errs.length===0,'no script errors '+JSON.stringify(errs));
 await b.close();process.exit(ok?0:1);})();
