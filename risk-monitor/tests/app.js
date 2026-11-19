// Behaviour tests for the rebuilt Risk Monitor page.
//   LIBS=<dir with node_modules/{xlsx,jspdf}> node tests/app.js <outdir>
const {chromium}=require('playwright');const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const ROOT=path.resolve(__dirname,'..'),OUT=process.argv[2]||'.',LIBS=process.env.LIBS,lib=p=>fs.readFileSync(path.join(LIBS,'node_modules',p));
const XLSX=require(path.join(LIBS,'node_modules','xlsx'));
let ok=true;const log=(g,m)=>{console.log((g?'PASS ':'FAIL ')+m);if(!g)ok=false;};
const libs=async p=>p.route('**/cdnjs.cloudflare.com/**',r=>r.fulfill({contentType:'application/javascript',body:r.request().url().includes('xlsx')?lib('xlsx/dist/xlsx.full.min.js'):lib('jspdf/dist/jspdf.umd.min.js')}));
(async()=>{const b=await chromium.launch();const errs=[];
 // 1. sandboxed preview: every top tab and sub-view works
 const q=await (await b.newContext({viewport:{width:1440,height:900}})).newPage();q.on('pageerror',e=>errs.push(e.message));
 await q.setContent('<iframe id=f sandbox="allow-scripts" style="width:1420px;height:880px;border:0"></iframe>');
 await q.$eval('#f',(f,h)=>f.srcdoc=h,fs.readFileSync(path.join(ROOT,'index.html'),'utf8'));
 const fr=await (await q.$('#f')).contentFrame();await fr.waitForSelector('#nav a');
 for(const [sel,expect] of [['#nav a[href="#crisis"]','Crisis Management'],['a[href="#crisis/breakdown"]','Incident signals'],['a[href="#crisis/calendar"]','Crisis schedule'],['#nav a[href="#news"]','Supervisory News'],['#nav a[href="#radar"]','Regulatory Radar'],['a[href="#radar/calendar"]','Regulatory calendar'],['#nav a[href="#home"]','Coming up']]){
  await fr.click(sel);await q.waitForTimeout(150);const t=await fr.evaluate(()=>document.querySelector('main').innerText);log(t.includes(expect),`sandboxed preview: ${sel} shows "${expect}"`);}
 await fr.click('#nav a[href="#crisis"]');await fr.click('a[href^="#crisis/intelligence/"]');await q.waitForTimeout(150);
 log((await fr.evaluate(()=>document.querySelector('main').innerText)).includes('intelligence'),'sandboxed preview: topic intelligence link works');
 // 2. normal tab: settings panel
 const ctx=await b.newContext({viewport:{width:1440,height:900},acceptDownloads:true});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await libs(p);
 await p.goto('file://'+path.join(ROOT,'index.html'));await p.waitForSelector('#nav a');
 await p.click('[data-settings]');await p.waitForSelector('dialog.settings-drawer[open]');
 const panel=await p.evaluate(()=>{const d=document.querySelector('dialog');const r=d.getBoundingClientRect();return {txt:d.innerText,right:Math.round(r.right),w:Math.round(r.width),vw:innerWidth};});
 log(panel.right===panel.vw&&panel.w<=520,`gear opens a panel on the right (${panel.w}px wide, flush right)`);
 log(/Showing[\s\S]*Upload Excel/i.test(panel.txt)&&/Upload Excel[\s\S]*Checks[\s\S]*What is loaded[\s\S]*Actions[\s\S]*How to publish/.test(panel.txt),'panel shows: source, upload, checks, what is loaded, actions, how-to');
 log(panel.txt.includes('27 rows in this edition')&&panel.txt.includes('29 in earlier editions'),'panel lists what is loaded (27 signals this edition, 29 earlier)');
 log(panel.txt.includes('End Nov (TBC)'),'panel shows the workbook check (Events row 9 date)');
 await p.screenshot({path:path.join(OUT,'rm-settings-panel.png')});
 // download workbook from the page, check it, then edit it and upload
 const [dl]=await Promise.all([p.waitForEvent('download'),p.click('[data-xlsx-download]')]);const xp=path.join(OUT,'rm-downloaded.xlsx');await dl.saveAs(xp);
 const wb=XLSX.readFile(xp,{cellDates:true});log(['README','Signals','Editions','Country notes','Markets','Events','Bank incidents','Front page','Intelligence','Briefs','News','Radar','Radar events','Settings'].every(s=>wb.SheetNames.includes(s)),'downloaded workbook has README + 13 data sheets');
 const sh=XLSX.utils.sheet_to_json(wb.Sheets.Signals,{header:1});log(sh[0].slice(0,19).join('|')==='Signal ID|Headline|First Publication Date|Summary|Why It Matters|Source|Source URL|Severity|Risk Type|Signal Theme|Countries|Santander Countries|Santander Impact|Santander Entity|Santander Direct|Santander Role / Exposure|Peers|Peer Group|Third Parties','Signals sheet starts with the 18-field taxonomy, in order');
 // edit: make R59 Critical (Spain), change the front headline, add a new signal row
 const rows=XLSX.utils.sheet_to_json(wb.Sheets.Signals,{defval:''});const target=rows.find(r=>r['Signal ID']==='R50'&&r['Edition Date']==='2026-11-19'); target.Severity='Critical'; // R50 is a Spain signal
 rows.push({...target,'Signal ID':'R99',Headline:'TEST: new signal added in Excel',Severity:'Watch','Santander Countries':'Portugal',Countries:'Portugal'});
 wb.Sheets.Signals=XLSX.utils.json_to_sheet(rows,{header:sh[0]});
 const st=XLSX.utils.sheet_to_json(wb.Sheets.Settings,{defval:''});st.find(r=>r.Key==='front_headline').Value='TEST headline from Excel.';wb.Sheets.Settings=XLSX.utils.json_to_sheet(st);
 const ep=path.join(OUT,'rm-edited.xlsx');XLSX.writeFile(wb,ep);
 await p.setInputFiles('#xlsx-file',ep);await p.waitForFunction(()=>document.querySelector('.set-msg')&&/Loaded/.test(document.querySelector('.set-msg').innerText));
 const after=await p.evaluate(()=>({msg:document.querySelector('.set-msg').innerText,threat:crisisThreat,n:signals.length,spain:crisisEdition.markets.find(m=>m.label==='Spain')._rag,src:DATA_SOURCE.name}));
 log(after.n===28&&after.threat==='Severe',`upload applies at once: ${after.n} signals, threat level ${after.threat}`);
 log(after.msg.includes('rm-edited.xlsx'),`panel confirms: "${after.msg.slice(0,70)}…"`);
 await p.evaluate(()=>{document.querySelector('dialog').close();go('#home');});
 log((await p.evaluate(()=>document.querySelector('main').innerText)).includes('TEST headline from Excel.'),'front page headline comes from the Settings sheet');
 await p.evaluate(()=>go('#crisis/breakdown'));await p.click('[data-tab="Countries"]');
 log((await p.evaluate(()=>document.querySelector('main').innerText)).match(/Spain\s+Red/)!==null,'market register: Spain turns Red after its R50 signal is set to Critical');
 // reload: the upload is remembered in this browser
 await p.reload();await p.waitForSelector('#nav a');log(await p.evaluate(()=>DATA_SOURCE.kind==='upload'&&signals.length===28),'reload keeps the uploaded workbook (this browser)');
 // bad file: blocking problem
 const bad=XLSX.readFile(ep);delete bad.Sheets.Editions;bad.SheetNames=bad.SheetNames.filter(s=>s!=='Editions');const bp=path.join(OUT,'rm-bad.xlsx');XLSX.writeFile(bad,bp);
 await p.click('[data-settings]');await p.setInputFiles('#xlsx-file',bp);await p.waitForFunction(()=>/was not loaded/.test((document.querySelector('.set-msg')||{}).innerText||''));
 log(await p.evaluate(()=>signals.length===28&&/Editions.*Sheet is missing/.test(document.querySelector('.set-checks').innerText)),'a workbook missing a sheet is refused, the reason is listed, the board is unchanged');
 // save page with data -> open it
 const [sp]=await Promise.all([p.waitForEvent('download'),p.click('[data-save-page]')]);const hp=path.join(OUT,'rm-saved.html');await sp.saveAs(hp);
 const p2=await (await b.newContext()).newPage();p2.on('pageerror',e=>errs.push('saved: '+e.message));await p2.goto('file://'+hp);await p2.waitForSelector('#nav a');
 log(await p2.evaluate(()=>signals.length===28&&DATA_SOURCE.kind==='embedded'&&DB.settings.front_headline==='TEST headline from Excel.'),'"Save page with this data" opens elsewhere with the new data built in');
 // back to built-in
 await p.click('[data-use-embedded]');log(await p.evaluate(()=>signals.length===27&&DATA_SOURCE.kind==='embedded'),'"Use the data built into this page" restores 27 signals');
 await p.evaluate(()=>document.querySelector('dialog').close());
 // 3. PDF export: characters, links, print date
 for(const [view,name] of [['#radar','radar'],['#crisis/breakdown','crisis']]){
  await p.evaluate(v=>go(v),view);if(view==='#crisis/breakdown'){await p.selectOption('[data-filter="level"]','');}
  const [d]=await Promise.all([p.waitForEvent('download'),p.click('[data-export]')]);const fp=path.join(OUT,'rm-export-'+name+'.pdf');await d.saveAs(fp);
  const txt=execFileSync('pdftotext',['-layout',fp,'-']).toString();
  if(name==='radar')log(txt.includes('EUR 30 billion')&&!txt.includes('-30 billion'),'PDF: "€30 billion" prints as "EUR 30 billion" (was "-30 billion")');
  if(name==='crisis'){log(/Crédit Agricole|Flávio|Sabadell|é/.test(txt),'PDF: accented letters print as written');}
  const links=(fs.readFileSync(fp,'latin1').match(/\/URI\s*\(/g)||[]).length;log(links>5,`PDF ${name}: ${links} clickable links`);
  log(/Printed \d{1,2} [A-Z][a-z]{2} \d{4}, \d\d:\d\d/.test(txt)&&/Page 1 of \d+/.test(txt),`PDF ${name}: print date and page numbers on every page`);
 }
 // 4. offline build: libraries inline, no network needed
 const po=await (await b.newContext({acceptDownloads:true})).newPage();let net=0;await po.route('**/*',r=>{if(r.request().url().startsWith('http')){net++;r.abort();}else r.continue();});po.on('pageerror',e=>errs.push('offline: '+e.message));
 await po.goto('file://'+path.join(ROOT,'index-offline.html'));await po.waitForSelector('#nav a');
 await po.evaluate(()=>go('#radar'));const [od]=await Promise.all([po.waitForEvent('download'),po.click('[data-export]')]);log(!!od&&net===0,'offline version exports a PDF with no network');
 // 5. phone width
 const pm=await (await b.newContext({viewport:{width:390,height:844}})).newPage();await pm.goto('file://'+path.join(ROOT,'index.html'));await pm.waitForSelector('#nav a');
 let wide=[];for(const v of ['#home','#crisis','#crisis/breakdown','#radar']){await pm.evaluate(x=>go(x),v);if(await pm.evaluate(()=>document.documentElement.scrollWidth>390))wide.push(v);}
 await pm.click('[data-settings]');await pm.waitForTimeout(150);await pm.screenshot({path:path.join(OUT,'rm-settings-phone.png')});
 log(!wide.length&&await pm.evaluate(()=>document.querySelector('dialog').getBoundingClientRect().width<=390),'phone width: no sideways scroll; panel fits the screen');
 log(errs.length===0,'no script errors '+JSON.stringify(errs));
 await b.close();process.exit(ok?0:1);
})();
