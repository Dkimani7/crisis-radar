// Events calendar: items come from the Events sheet; adding a row in Excel adds it to the calendar.
//   LIBS=... node shell/tests/calendar.js <workbook.xlsx> <outdir>
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');const {execFileSync}=require('child_process');
require('./_print');
const LIBS=process.env.LIBS, lib=p=>fs.readFileSync(path.join(LIBS,'node_modules',p));
const [wb,out]=process.argv.slice(2); let ok=true; const log=(g,m)=>{console.log((g?'PASS ':'FAIL ')+m); if(!g) ok=false;};
(async()=>{
  // make a workbook copy with one extra event (timed) and one extra story-dated item
  const added=path.join(out,'calendar-added.xlsx');
  execFileSync('python3',['-c',`
from openpyxl import load_workbook
wb=load_workbook(${JSON.stringify(wb)}); ws=wb['Events']; h=[c.value for c in ws[1]]
new_fmt='description' in h
row={k:None for k in h}; v=dict(id='E13',status='active',group='Court & regulatory hearings',date='2026-10-22',time='10:30',tbc=False,event_status='scheduled',desc='Test hearing added in Excel: Bank of Spain briefing on sovereign exposure',country='Spain',story='R04',outlet='Test outlet',url='https://example.com/e13')
M=dict(group='type',tbc='to_be_confirmed',desc='description',story='linked_signal',outlet='source',url='source_url') if new_fmt else {}
row.update({M.get(k,k):x for k,x in v.items()})
ws.append([row[k] for k in h]); wb.save(${JSON.stringify(added)})`]);
  const b=await chromium.launch(); const ctx=await b.newContext({viewport:{width:1600,height:1100},acceptDownloads:true}); const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.route('**/cdnjs.cloudflare.com/**',r=>r.fulfill({contentType:'application/javascript',body:r.request().url().includes('xlsx')?lib('xlsx/dist/xlsx.full.min.js'):lib('jspdf/dist/jspdf.umd.min.js')}));
  await p.goto('file://'+path.resolve(__dirname,'../index.html')+'#events'); await p.waitForFunction(()=>window.CP&&CP.S.raw);
  log(await p.textContent('.cal-nav h2')==='October 2026','opens on the edition month (October 2026)');
  const oct=await p.$$eval('.cday:not(.out) .cpill',x=>x.length); log(oct>=4, `${oct} October items on the month grid`);
  log(await p.$eval('.cday.today .dn',x=>x.textContent.includes('13')),'edition day marked Today (13 Oct)');
  log((await p.$$eval('.tbcl .ag',x=>x.length))===1,'Portugal budget (date TBC) shown in the to-be-confirmed tray');
  await p.setInputFiles('#file', added); await p.waitForFunction(()=>!CP.S.seed); await p.evaluate(()=>{location.hash='#events'}); await p.waitForTimeout(200);
  const cell=await p.$eval('.cday[data-day="2026-10-22"]',x=>x.innerText); log(cell.includes('10:30') && cell.includes('Test hearing'), 'event added as a row in Excel appears on 22 Oct with its time');
  await p.click('.cday[data-day="2026-10-22"] .cpill'); await p.waitForSelector('#drawer.on .cdet');
  const det=await p.$eval('#drawer .cdet',x=>x.innerText); log(det.includes('10:30 (Madrid)') && det.includes('R04'), 'clicking it shows the detail with time and the linked signal');
  const d1=p.waitForEvent('download'); await p.click('#drawer [data-ics]'); const f1=await d1; const ics=fs.readFileSync(await f1.path(),'utf8');
  log(/DTSTART;TZID=Europe\/Madrid:20261022T103000/.test(ics) && ics.includes('BEGIN:VEVENT'), 'Add to Outlook gives a valid .ics with the Madrid time');
  await p.click('#drawer [data-act=close]'); await p.click('[data-calnav="1"]'); await p.waitForTimeout(100); log(await p.textContent('.cal-nav h2')==='November 2026','› moves to November');
  const nov=await p.$$eval('.cday:not(.out) .cpill',x=>x.map(e=>e.textContent)); log(nov.some(t=>/general strike|24-hour/i.test(t)) && nov.some(t=>/snap general election/i.test(t)), 'November shows the general strike and the snap election');
  await p.click('[data-calnav="0"]'); await p.click('[data-calgroup="Labour & union actions"]'); await p.waitForTimeout(100);
  log(!(await p.$$eval('.cday .cpill',x=>x.map(e=>e.textContent))).some(t=>/CCOO/.test(t)),'turning off a group hides its items');
  await p.click('[data-calgroup="Labour & union actions"]'); await p.check('[data-calcore]'); await p.waitForTimeout(100);
  log(!(await p.$$eval('.cday .cpill',x=>x.map(e=>e.textContent))).some(t=>/South Korea FSS/.test(t)),'core markets only hides the South Korea audit');
  await p.uncheck('[data-calcore]'); await p.click('[data-calview="agenda"]'); await p.waitForTimeout(100);
  const ag=await p.$$eval('.cal-w .agl .ag',x=>x.length); log(ag>=12, `agenda view lists ${ag} dated items`);
  const d2=p.waitForEvent('download'); await p.click('[data-icsall]'); const f2=await d2; const all=fs.readFileSync(await f2.path(),'utf8'); const n=(all.match(/BEGIN:VEVENT/g)||[]).length;
  log(n===ag, `Export to Outlook writes all ${n} dated items`);
  await p.click('[data-calview="month"]'); await p.waitForTimeout(150);
  await p.evaluate(()=>document.getElementById('toast').classList.remove('on')); await p.screenshot({path:path.join(out,'calendar-month.png')}); await p.click('.cday[data-day="2026-10-25"] .cpill'); await p.waitForTimeout(400); await p.screenshot({path:path.join(out,'calendar-detail.png')}); await p.click('#drawer [data-act=close]');
  await p.click('[data-calview="agenda"]'); await p.waitForTimeout(150); await p.screenshot({path:path.join(out,'calendar-agenda.png')});
  const ph=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2}); await ph.route('**/cdnjs.cloudflare.com/**',r=>r.abort()); await ph.goto('file://'+path.resolve(__dirname,'../index.html')+'#events'); await ph.waitForFunction(()=>window.CP&&CP.S.raw);
  log(await ph.evaluate(()=>document.documentElement.scrollWidth)<=390,'fits a phone with no sideways scroll'); await ph.screenshot({path:path.join(out,'calendar-phone.png')});
  log(errs.length===0,'no script errors '+JSON.stringify(errs)); await b.close(); process.exit(ok?0:1);})();
