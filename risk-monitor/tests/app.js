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
 for(const [sel,txt] of [['#nav a[href="#crisis"]','Key topics'],['a[href="#crisis/calendar"]','Crisis schedule'],['#nav a[href="#news"]','S&R News'],['#nav a[href="#radar"]','Regulatory Radar'],['#nav a[href="#home"]','Coming up']]){
  await fr.click(sel);await q.waitForTimeout(150);log((await fr.evaluate(()=>document.querySelector('main').innerText)).includes(txt),`sandboxed preview: ${sel} opens (“${txt}”)`);}
 // 2. crisis risks
 const ctx=await b.newContext({viewport:{width:1440,height:900},acceptDownloads:true});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+path.join(ROOT,'index.html')+'#crisis');await p.waitForSelector('.crisis-topic h3');
 const tiles=await p.$$eval('.crisis-topic',x=>x.map(t=>t.querySelector('h3').innerText+'='+t.querySelector('strong').innerText));
 log(tiles.join('|')==='Geopolitics=5|Reputational & conduct=2|Cyber, Fraud & AI-related risks=11|Third parties=4|Operational=4|Physical & Environmental=0',`Key topics are the six crisis risks: ${tiles.join(', ')}`);
 log(await p.evaluate(R=>signals.concat(previousSignals).every(s=>s.areas.every(a=>R.includes(a)||['Countries','Peers'].includes(a))),RISKS),'every signal stores only the six crisis risks (plus Countries / Peers)');
 // 3. settings drawer
 await p.click('#open-settings');await p.waitForSelector('#settings-drawer[open]');await p.waitForTimeout(400);
 const panel=await p.evaluate(()=>{const d=document.getElementById('settings-drawer');const r=d.getBoundingClientRect();return {t:d.innerText,right:Math.round(r.right),vw:innerWidth};});
 log(panel.right===panel.vw,'gear opens the drawer on the right');
 log(/Showing[\s\S]*Upload Excel[\s\S]*Checks[\s\S]*What is loaded[\s\S]*Actions[\s\S]*How to publish/i.test(panel.t),'drawer: showing, upload, checks, what is loaded, actions, how-to');
 log(panel.t.includes('35 rows in this edition')&&panel.t.includes('SSM priority items'),'drawer lists what is loaded, including News and SSM');
 await p.screenshot({path:path.join(OUT,'rm-drawer.png')});
 const [dl]=await Promise.all([p.waitForEvent('download'),p.click('[data-xlsx-download]')]);const xp=path.join(OUT,'rm-downloaded.xlsx');await dl.saveAs(xp);
 const raw=fs.readFileSync(xp,'latin1');log(raw.includes('state="frozen"'),'downloaded workbook has frozen header rows');
 const wb=XLSX.readFile(xp);log(['README','Signals','Editions','Events','Bank incidents','Markets','Intelligence','Briefs','News','SSM priorities','Resources','Radar','Radar events','Settings'].every(s=>wb.SheetNames.includes(s)),`workbook sheets: ${wb.SheetNames.join(', ')}`);
 const sig=XLSX.utils.sheet_to_json(wb.Sheets.Signals,{defval:''});
 log(Object.keys(sig[0]).slice(0,19).join('|')==='Signal ID|Headline|First Publication Date|Summary|Why It Matters|Source|Source URL|Severity|Risk Type|Signal Theme|Countries|Santander Countries|Santander Impact|Santander Entity|Santander Direct|Santander Role / Exposure|Peers|Peer Group|Third Parties','Signals sheet starts with the 18-field taxonomy');
 // re-upload the page's own workbook: nothing changes
 await p.setInputFiles('#edition-workbook',xp);await p.waitForFunction(()=>/Loaded/.test((document.querySelector('.set-msg')||{}).innerText||''));
 log(await p.evaluate(()=>signals.length===35&&previousSignals.length===29&&crisisEdition.events.length===14),'the downloaded workbook uploads back unchanged (35 + 29 signals, 14 events)');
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
 const [sp]=await Promise.all([p.waitForEvent('download'),p.click('[data-save-page]')]);const hp=path.join(OUT,'rm-saved.html');await sp.saveAs(hp);
 const p2=await (await b.newContext()).newPage();p2.on('pageerror',e=>errs.push('saved: '+e.message));await p2.goto('file://'+hp);await p2.waitForSelector('#nav a');
 log(await p2.evaluate(()=>signals.length===36&&DATA_SOURCE.kind==='embedded'),'"Save page with this data" opens elsewhere with the data built in');
 await p.click('[data-use-embedded]');log(await p.evaluate(()=>signals.length===35),'"Use the data built into this page" restores the built-in data');
 await p.evaluate(()=>document.getElementById('settings-drawer').close());
 // 4. calendar
 await p.evaluate(()=>navigate('#crisis/calendar'));await p.click('[data-calendar-mode="month"]');await p.waitForTimeout(150);
 const cal=await p.evaluate(()=>({colored:[...document.querySelectorAll('.month-day button')].filter(x=>x.style.getPropertyValue('--c')).length,all:document.querySelectorAll('.month-day button').length,today:!!document.querySelector('.month-today .today-tag'),out:document.querySelectorAll('.month-out').length,dots:document.querySelectorAll('[data-crisis-calendar-group] .cal-dot').length}));
 log(cal.all>0&&cal.colored===cal.all&&cal.today&&cal.out>0&&cal.dots>3,`month view: ${cal.all} events coloured by group, Today marked, neighbouring days greyed, ${cal.dots} group colour keys`);
 await p.click('.month-today button');await p.waitForTimeout(200);
 log(await p.evaluate(()=>dialog.open&&dialog.classList.contains('exposure-drawer')),'event detail opens in the side panel');
 await p.keyboard.press('Escape');
 const before=await p.evaluate(()=>crisisScheduleEvents().length);await p.check('[data-calendar-core]');await p.waitForTimeout(100);const core=await p.evaluate(()=>crisisScheduleEvents().length);
 log(core<before&&core>0,`core markets only: ${before} → ${core} events`);
 log((await p.evaluate(()=>document.querySelector('[data-sfb-status]').innerText)).includes('Core markets only'),'the core-markets filter shows as a chip in the frozen bar');
 await p.uncheck('[data-calendar-core]');
 for(const m of ['day','week']){await p.click(`[data-calendar-mode="${m}"]`);await p.waitForTimeout(120);}
 const wk=await p.evaluate(()=>({cols:document.querySelectorAll('.cal-week .cal-col').length,today:!!document.querySelector('.cal-col.cal-today .cal-card'),title:document.querySelector('.cal-head h3').innerText}));
 log(wk.cols===7&&wk.today,`week view: 7 days, today's event shown (${wk.title})`);
 await p.click('.cal-col.cal-today .cal-col-head');await p.waitForTimeout(120);
 const dy=await p.evaluate(()=>({mode:crisisCalendarMode,card:!!document.querySelector('.cal-day .cal-card.big'),next:!!document.querySelector('.cal-jumps [data-cal-day]'),title:document.querySelector('.cal-head h3').innerText}));
 log(dy.mode==='day'&&dy.card&&dy.next,`day view from the week: ${dy.title.split('\n')[0]}, with event detail and next-event jump`);
 await p.click('[data-cal-step="1"]');await p.waitForTimeout(100);log(await p.evaluate(()=>calAnchor==='2026-11-20'),'day view → next day');
 await p.click('[data-calendar-mode="agenda"]');await p.waitForTimeout(100);log(await p.evaluate(()=>!!document.querySelector('.schedule')),'Schedule view lists the events');
 const col=await p.evaluate(()=>{navigate('#crisis');return [...document.querySelectorAll('.crisis-topic')].filter(t=>t.style.getPropertyValue('--rc')).length;});
 log(col===6,'Key topics tiles each carry their risk colour');
 await p.evaluate(()=>navigate('#crisis/calendar'));
 const [ics]=await Promise.all([p.waitForEvent('download'),p.click('[data-calendar-export]')]);const icp=path.join(OUT,'rm.ics');await ics.saveAs(icp);log((fs.readFileSync(icp,'utf8').match(/BEGIN:VEVENT/g)||[]).length>5,'Outlook export (.ics) has the dated events');
 // 5. map + country filter
 await p.evaluate(()=>navigate('#crisis/intelligence/countries'));await p.waitForSelector('.market-map');
 const pins=await p.$$eval('.market-map .map-pin',x=>x.length);log(pins===12,`Santander Markets map has a pin per market (${pins})`);
 await p.click('.market-map .map-pin[data-map-market="Spain"]');await p.waitForTimeout(150);
 log(await p.evaluate(()=>state.crisis.region==='Spain'&&/entity=Spain/.test(activeRoute)),'clicking the Spain pin opens Spain and sets the country filter');
 await p.evaluate(()=>navigate('#crisis/breakdown'));await p.waitForTimeout(120);
 log((await p.evaluate(()=>document.querySelector('[data-sfb-status]').innerText)).includes('Spain'),'the Spain chip stays in the frozen bar on Breakdown');
 await p.click('[data-sfb-clear="region"]');log(await p.evaluate(()=>state.crisis.region===''),'the chip × clears the country filter');
 // 6. phone width
 const pm=await (await b.newContext({viewport:{width:390,height:844}})).newPage();await pm.goto('file://'+path.join(ROOT,'index.html'));await pm.waitForSelector('#nav a');
 const wide=[];for(const v of ['#home','#crisis','#crisis/breakdown','#crisis/calendar','#crisis/intelligence/countries','#news','#radar']){await pm.evaluate(x=>navigate(x),v);if(await pm.evaluate(()=>document.documentElement.scrollWidth>390))wide.push(v);}
 log(!wide.length,'phone width: no sideways scroll '+JSON.stringify(wide));
 log(errs.length===0,'no script errors '+JSON.stringify(errs));
 await b.close();process.exit(ok?0:1);})();
