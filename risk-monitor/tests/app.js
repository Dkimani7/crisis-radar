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
 for(const [sel,txt] of [['#nav a[href="#crisis"]','Key topics'],['a[href="#crisis/research"]','Board material'],['#nav a[href="#crisis"]','Key topics'],['a[href="#crisis/providers"]','Supplier register'],['a[href="#crisis/calendar"]','Crisis calendar'],['#nav a[href="#news"]','S&R News'],['#nav a[href="#radar"]','Regulatory Radar'],['#nav a[href="#home"]','Coming up']]){
  await fr.click(sel);await q.waitForTimeout(150);log((await fr.evaluate(()=>document.querySelector('main').innerText)).includes(txt),`sandboxed preview: ${sel} opens (“${txt}”)`);}
 // 2. crisis risks
 const ctx=await b.newContext({viewport:{width:1440,height:900},acceptDownloads:true});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+path.join(ROOT,'index.html')+'#crisis');await p.waitForSelector('.crisis-topic h3');await p.evaluate(()=>executiveRiskTypes.forEach(t=>KT_VIEW[t]='intel'));
 const tiles=await p.$$eval('.crisis-topic',x=>x.map(t=>t.querySelector('h3').innerText+'='+t.querySelector('strong').innerText));
 log(tiles.join('|')==='Geopolitics=4|Reputational & conduct=5|Cyber, Fraud & AI-related risks=11|Third parties=2|Operational=2|Physical & Environmental=2',`Key topics are the six crisis risks, counted on the published dashboard: ${tiles.join(', ')}`);
 log(await p.evaluate(()=>signals.length===32&&DB.hasPublication&&pdfItems().length===8&&/Published 15 Dec 2026, 09:00 by Desk refresh/.test(editionState())),'main pages show the last publication: 32 on the dashboard (R83 folded into R82), 8 in the PDF, with its stamp');
 log(await p.evaluate(()=>!RM_EDITOR_LIVE&&!document.getElementById('ws-bar')&&!document.querySelector('[data-ws-tick],.ws-tabs')),'opened as a file, the page is read-only: the built-in editor stays dormant');
 log(await p.evaluate(R=>signals.concat(previousSignals).every(s=>s.areas.every(a=>R.includes(a)||['Countries','Peers'].includes(a))),RISKS),'every signal stores only the six crisis risks (plus Countries / Peers)');
 // 3. settings drawer
 await p.click('#open-settings');await p.waitForSelector('#settings-drawer[open]');await p.waitForTimeout(400);
 const panel=await p.evaluate(()=>{const d=document.getElementById('settings-drawer');const r=d.getBoundingClientRect();return {t:d.innerText,right:Math.round(r.right),vw:innerWidth};});
 log(panel.right===panel.vw,'gear opens the drawer on the right');
 log(/Showing[\s\S]*Workshop[\s\S]*Open the Workshop[\s\S]*Checks[\s\S]*What is loaded[\s\S]*How to publish/i.test(panel.t),'drawer: showing, the workspace link, checks, what is loaded, how-to');
 log(panel.t.includes('32 rows in this edition')&&panel.t.includes('SSM priority items'),'drawer lists what is loaded, including News and SSM');
 await p.screenshot({path:path.join(OUT,'rm-drawer.png')});
 log(await p.evaluate(()=>!document.querySelector('input[type=file],[data-xlsx-download],[data-save-page]')),'drawer has no upload or download: the page handles no files');
 const xp=path.join(OUT,'rm-supplied.xlsx');fs.copyFileSync(path.join(ROOT,'data','Risk-Monitor-Data.xlsx'),xp);
 const sheetXml=require('child_process').execFileSync('python3',['-c','import zipfile,sys;z=zipfile.ZipFile(sys.argv[1]);print(z.read("xl/worksheets/sheet2.xml").decode()[:3000])',xp],{encoding:'utf8'});log(sheetXml.includes('state="frozen"'),'supplied workbook has frozen header rows');
 const wb=XLSX.readFile(xp);log(['README','Signals','Editions','Events','Bank incidents','Markets','Intelligence','Briefs','News','SSM priorities','Resources','Radar','Radar events','Settings'].every(s=>wb.SheetNames.includes(s)),`workbook sheets: ${wb.SheetNames.join(', ')}`);
 const sig=XLSX.utils.sheet_to_json(wb.Sheets.Signals,{defval:''});
 log(Object.keys(sig[0]).slice(0,19).join('|')==='Signal ID|Headline|First Publication Date|Summary|Why It Matters|Source|Source URL|Severity|Risk Type|Signal Theme|Countries|Santander Countries|Santander Impact|Santander Entity|Santander Direct|Santander Role / Exposure|Peers|Peer Group|Third Parties','Signals sheet starts with the 18-field taxonomy');
 // one file to share; the seed workbook is brought in at build time by update_risk_monitor.py (same importer as before)
 const {execFileSync}=require('child_process');const W=path.join(OUT,'rm-desk');
 log(fs.readdirSync(path.join(ROOT,'dist')).sort().join('|')==='Crisis Management.html|Risk Monitor.html','dist holds the two dashboards: Risk Monitor.html and Crisis Management.html',fs.readdirSync(path.join(ROOT,'dist')));
 fs.rmSync(W,{recursive:true,force:true});fs.mkdirSync(W,{recursive:true});fs.copyFileSync(path.join(ROOT,'dist','Risk Monitor.html'),path.join(W,'index.html'));fs.copyFileSync(path.join(ROOT,'data','Risk-Monitor-Data.xlsx'),path.join(W,'Risk-Monitor-Data.xlsx'));fs.copyFileSync(path.join(ROOT,'tools','update_risk_monitor.py'),path.join(W,'update_risk_monitor.py'));
 const run=()=>{try{return {ok:true,out:execFileSync('python3',[path.join(W,'update_risk_monitor.py'),W],{encoding:'utf8'})};}catch(e){return {ok:false,out:String(e.stdout||'')};}};
 const t=sig.find(r=>r['Signal ID']==='R50'&&r['Edition Date']==='2026-11-19');t.Severity='Critical';t['Risk Type']='Operational | Countries';
 sig.push({...t,'Signal ID':'R999',Headline:'TEST: flood closes Santander branch network',Severity:'Watch','Risk Type':'Physical & Environmental','Santander Countries':'Portugal',Countries:'Portugal','Board Material':'TRUE','Desk Assessment':'TEST: check branch continuity in Portugal.'});
 wb.Sheets.Signals=XLSX.utils.json_to_sheet(sig);
 const st=XLSX.utils.sheet_to_json(wb.Sheets.Settings,{defval:''});st.find(r=>r.Key==='front_headline').Value='TEST headline from Excel';wb.Sheets.Settings=XLSX.utils.json_to_sheet(st);
 XLSX.writeFile(wb,path.join(W,'Risk-Monitor-Data.xlsx'));   // saved the way Excel saves (shared strings)
 const r1=run();log(r1.ok&&/Updated index.html/.test(r1.out),'Update Risk Monitor writes the edition into index.html');
 const pd=await (await b.newContext({viewport:{width:1440,height:900}})).newPage();pd.on('pageerror',e=>errs.push('updated: '+e.message));
 await pd.goto('file://'+path.join(W,'index.html')+'#crisis');await pd.waitForSelector('.crisis-topic h3');
 const after=await pd.evaluate(()=>({n:signals.length,threat:crisisThreat,phys:signals.filter(s=>riskTypes(s).includes('Physical & Environmental')).length,board:executiveSignals().length}));
 log(after.n===32&&after.threat==='Guarded'&&after.phys===2&&after.board===32,`Excel edits to the workspace wait for publication: ${after.n} published, threat ${after.threat}, Physical & Environmental ${after.phys}`);
 await pd.evaluate(()=>navigate('#home'));log((await pd.evaluate(()=>document.querySelector('main').innerText)).includes('TEST headline from Excel'),'front page headline comes from Settings');
 const before=fs.readFileSync(path.join(W,'index.html'),'utf8');
 const bad=XLSX.readFile(path.join(W,'Risk-Monitor-Data.xlsx'));delete bad.Sheets.Editions;bad.SheetNames=bad.SheetNames.filter(s=>s!=='Editions');XLSX.writeFile(bad,path.join(W,'Risk-Monitor-Data.xlsx'));
 const r2=run();log(!r2.ok&&/Nothing was updated[\s\S]*Editions/.test(r2.out)&&fs.readFileSync(path.join(W,'index.html'),'utf8')===before,'a workbook missing a sheet is refused with the reason; the page is left unchanged');
 await pd.close();
 await p.evaluate(()=>document.getElementById('settings-drawer').close());
 // 4. calendar (the desk's own Month / Week / Day / Schedule views)
 await p.evaluate(()=>navigate('#crisis/calendar'));await p.waitForTimeout(150);
 for(const m of ['month','week','day','schedule']){
  const b2=p.locator(`[data-calendar-mode="${m}"]`);if(!(await b2.isVisible()))await p.click('[data-sfb-toggle]');
  await b2.click();await p.waitForTimeout(120);log(await p.evaluate(m=>crisisCalendarMode===m&&document.querySelector('main').innerText.length>500,m),`calendar ${m} view renders`);}
 const plain=await p.evaluate(()=>{navigate('#crisis');return [...document.querySelectorAll('.crisis-topic')].map(t=>getComputedStyle(t).borderTopWidth+'|'+getComputedStyle(t).backgroundImage);});
 log(plain.length===6&&plain.every(x=>x==='1px|none'),'Key topics tiles keep the desk’s plain design');
 await p.evaluate(()=>navigate('#crisis/calendar'));
 if(!(await p.locator('[data-calendar-export]').isVisible()))await p.click('[data-sfb-toggle]');
 let downloads=0;p.on('download',()=>downloads++);
 await p.click('[data-calendar-export]');await p.waitForTimeout(150);
 log(await p.evaluate(()=>dialog.open&&(document.getElementById('ics-text').value.match(/BEGIN:VEVENT/g)||[]).length>5),'Calendar (.ics) opens the supplied file link and copyable entries');
 log(await p.evaluate(()=>!document.querySelector('#detail a[href$=".ics"]')),'the calendar dialog does not link to a file that is not there');
 await p.keyboard.press('Escape');
 await p.evaluate(()=>{window.__printed=0;window.print=()=>{window.__printed++;};navigate('#crisis');});await p.click('[data-export]');await p.waitForTimeout(200);
 const pdfBtn=p.locator('dialog[open] button:has-text("Export"),dialog[open] button:has-text("Download"),dialog[open] [type=submit]').first();if(await pdfBtn.count())await pdfBtn.click();await p.waitForTimeout(200);
 log(await p.evaluate(()=>window.__printed>0&&document.querySelectorAll('#print-sheet article').length>0),'Export PDF opens the print view (Save as PDF)');
 log(downloads===0,'the page created no download files');
 const html=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
 const readerHtml=html.replace(/<script id="rm-workshop">[\s\S]*?<\/script>/,'');
 log(readerHtml!==html&&!/createObjectURL|new Blob|DecompressionStream|0x04034b50|readXlsx|data:application\/|data:text\/html|\.download\s*=|src="https?:|url\(https?:|data:image\/(?!jpeg;base64,)/.test(readerHtml.replace(/const leadershipPhotos=\{[\s\S]*?\};/,'')),'no file handling in the reader page (everything outside the Workshop): nothing opened, built or downloaded; no embedded documents; only the organigram portraits as images; no external loads');
 log(!/DecompressionStream|FileReader|readXlsx|0x04034b50|fetch\(/.test(html),'nothing in the file reads or unzips files, or calls the network (the Workshop only saves)');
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
 log(await p.evaluate(()=>[...document.querySelectorAll('.crisis-navigation a')].map(a=>a.textContent).join('|'))==='Executive view|Key topics|Incidents|Calendar|Map|Wargames|All Signals','Crisis tabs: the desk tabs plus Key topics and Wargames, All Signals last');
 // side panels close with × Close (map country preview, event, signal)
 await p.evaluate(()=>navigate('#crisis/map'));await p.waitForTimeout(200);
 await p.evaluate(()=>document.querySelector('main [data-market-preview]').dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true})));await p.waitForTimeout(200);
 const mOpen=await p.evaluate(()=>dialog.open);await p.click('#detail [data-dismiss-dialog]');await p.waitForTimeout(150);
 log(mOpen&&await p.evaluate(()=>!dialog.open),'map: the country panel opens and closes with × Close');
 await p.evaluate(()=>{navigate('#crisis/calendar');});await p.waitForTimeout(150);await p.evaluate(()=>openRecord('E02'));await p.click('#detail [data-dismiss-dialog]');await p.waitForTimeout(100);
 log(await p.evaluate(()=>!dialog.open),'event panel closes with × Close');
 await p.click('#open-settings');await p.click('#settings-drawer [aria-label^="Close"]');await p.waitForTimeout(100);
 log(await p.evaluate(()=>!document.getElementById('settings-drawer').open),'settings drawer closes with × Close');
 // Geopolitics on one page; no topic page leaves signals out
 await p.evaluate(()=>navigate('#crisis/intelligence/geopolitics'));await p.waitForTimeout(200);
 const geo=await p.evaluate(()=>{const o={b:document.querySelectorAll('.geo-group .intel-card').length,c:document.querySelectorAll('.geo-side li').length};document.querySelector('[data-kt-view="news"]').click();o.n=document.querySelectorAll('.kt-news .kt-item').length;document.querySelector('[data-kt-view="summary"]').click();o.s=document.querySelectorAll('.kt-new-band [data-kt-goto]').length;document.querySelector('[data-kt-view="intel"]').click();return o;});
 log(geo.b===11&&geo.c>0&&geo.n>0&&geo.s>0,`Geopolitics on one page: ${geo.b} briefings in full, ${geo.c} checkpoints, news tab ${geo.n} reports, ${geo.s} edition signals in the New this edition strip`);
 log(await p.evaluate(()=>intelligenceBriefs(cyberTopic).length===signals.filter(s=>matchesCrisisTopic(s,cyberTopic)).length),'Cyber, Fraud & AI page shows every cyber signal in the edition');
 await p.evaluate(()=>navigate('#crisis/incidents?group=Third%20party'));await p.waitForTimeout(150);
 log(await p.locator('a[href="#crisis/providers"]').count()>0,'Incidents → Third party links to the provider register');
 await p.evaluate(()=>navigate('#crisis/signals'));await p.waitForTimeout(150);
 const as=await p.evaluate(()=>({stats:document.querySelectorAll('.hl-stat').length,risks:document.querySelectorAll('.hl-risk').length,months:document.querySelectorAll('.hl-month').length,mode:libState.mode,year:!!document.querySelector('select[data-lib-date=year]'),risk:!!document.querySelector('select[data-lib-field=risk]'),pills:document.querySelectorAll('.sticky-filter-bar [data-tab]').length}));
 log(as.mode==='overview'&&as.stats===4&&as.risks===9&&as.months===12&&as.year&&as.risk&&as.pills===0,'All Signals opens the high-level view: 4 figures, 9 risk rows, 12 months; Risk type dropdown, no pill row',as);
 await p.selectOption('select[data-lib-date=year]','2026');await p.selectOption('select[data-lib-date=month]','11');await p.waitForTimeout(150);
 const nov=await p.evaluate(()=>({active:document.querySelector('.hl-month.active small')?.textContent,n:libLogHits().length}));
 log(nov.active==='Nov'&&nov.n>50,`November 2026 is highlighted on the month chart (${nov.n} signals)`,nov);
 await p.selectOption('select[data-lib-field=risk]','Geopolitics');await p.waitForTimeout(150);
 log(await p.evaluate(()=>libLogHits().length>0&&libLogHits().every(x=>sigRisks(x).includes('Geopolitics'))),'Risk type dropdown filters to that risk');
 await p.selectOption('select[data-lib-field=risk]','');await p.selectOption('select[data-lib-date=month]','12');await p.waitForTimeout(100);
 await p.click('button[data-lib-set=mode][data-value=detail]');await p.waitForTimeout(150);
 log(await p.evaluate(()=>document.querySelectorAll('#main .sig-row[data-kind=edition]').length>0&&document.querySelectorAll('#main .sig-row[data-kind=archive]').length>0&&document.querySelectorAll('#main .sig-row .sig-mark').length>0),'Detailed lists edition signals (PDF items marked In report) and archive items together, by severity');
 await p.click('[data-sfb-clear=all]');await p.click('button[data-lib-set=mode][data-value=overview]');
 log(await p.evaluate(()=>!/illustrative|Prototype/i.test(document.getElementById('footer').innerText)),'footer has no prototype disclaimer');
 // 6. phone width
 const pm=await (await b.newContext({viewport:{width:390,height:844}})).newPage();await pm.goto('file://'+path.join(ROOT,'index.html'));await pm.waitForSelector('#nav a');
 const wide=[];for(const v of ['#home','#crisis','#crisis/incidents','#crisis/signals','#crisis/calendar','#crisis/map','#crisis/research','#crisis/providers','#news','#news/capital','#news/capital/cet1','#news/capital/p2r','#news/decisions','#news/organisations','#radar','#radar/monitoring']){await pm.evaluate(x=>navigate(x),v);if(await pm.evaluate(()=>document.documentElement.scrollWidth>390))wide.push(v);}
 log(!wide.length,'phone width: no sideways scroll '+JSON.stringify(wide));
 log(errs.length===0,'no script errors '+JSON.stringify(errs));
 await b.close();process.exit(ok?0:1);})();
