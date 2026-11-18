// Navigation inside a sandboxed preview frame, the global country filter and the Countries dashboard.
//   LIBS=<dir with node_modules/{xlsx,jspdf}> node tests/nav_country.js <outdir>
const {chromium} = require('playwright'); const fs = require('fs'), path = require('path');
require('./_print');
const LIBS = process.env.LIBS, lib = p => fs.readFileSync(path.join(LIBS,'node_modules',p)); const out = process.argv[2] || '.';
let ok = true; const log = (g,m)=>{ console.log((g?'PASS ':'FAIL ')+m); if(!g) ok = false; };
const HTML = fs.readFileSync(path.resolve(__dirname,'../index.html'),'utf8');
async function route(p){ await p.route('**/cdnjs.cloudflare.com/**', r=>r.fulfill({contentType:'application/javascript', body:r.request().url().includes('xlsx')?lib('xlsx/dist/xlsx.full.min.js'):lib('jspdf/dist/jspdf.umd.min.js')})); }
(async()=>{
  const b = await chromium.launch();
  // 1. preview-like sandbox: page inside an iframe with srcdoc, scripts allowed, no same-origin, no top navigation
  const ctx = await b.newContext({viewport:{width:1600,height:1000}}); const p = await ctx.newPage(); await route(p); const errs = []; p.on('pageerror', e=>errs.push(e.message));
  await p.setContent(`<iframe id="f" sandbox="allow-scripts" style="width:1580px;height:980px;border:0"></iframe>`);
  await p.$eval('#f', (f, h)=>{ f.srcdoc = h; }, HTML);
  const fr = await (await p.$('#f')).contentFrame(); await fr.waitForSelector('.side a.nv');
  const pages = [['Geopolitics','Geopolitics'],['Countries','Countries'],['Cyber & fraud','Cyber & fraud'],['Peers','Peers'],['All signals','All signals'],['Executive','Executive']];
  for(const [nav, title] of pages){ await fr.click(`.side a.nv[title="${nav}"]`); await p.waitForTimeout(120);
    const t = await fr.$eval('.crumb b', x=>x.textContent); const on = await fr.$eval('.side a.nv.on', x=>x.title); log(t===title && on===nav, `sandboxed preview: clicking "${nav}" opens that page (${t})`); }
  await fr.click('.side .tools a[title="Events calendar"]'); await p.waitForTimeout(120); log((await fr.$eval('.crumb b',x=>x.textContent))==='Events calendar', 'sandboxed preview: Events calendar link works');
  await fr.click('.side .tools a[title="Data source"]'); await p.waitForTimeout(120); log((await fr.$eval('.crumb b',x=>x.textContent)).length>0 && !!(await fr.$('#wbPath, #file')), 'sandboxed preview: Data source link works');

  // 2. country filter in a normal tab
  const q = await (await b.newContext({viewport:{width:1600,height:1000}, deviceScaleFactor:1, acceptDownloads:true})).newPage(); await route(q); q.on('pageerror', e=>errs.push(e.message));
  await q.goto('file://'+path.resolve(__dirname,'../index.html')); await q.waitForFunction(()=>window.CP && CP.S.raw && window.jspdf);
  const allN = await q.evaluate(()=>CP.active().length);
  await q.selectOption('[data-country-select]', 'Spain'); await q.waitForTimeout(100);
  const sp = await q.evaluate(()=>({n:CP.scoped(CP.active()).length, every:CP.scoped(CP.active()).every(s=>[...(s.geo||[]),...(s.loc||[])].includes('Spain')), chip:!!document.querySelector('.geo-x'), allCount:document.querySelector('.side a.nv[title="All signals"] .c').textContent}));
  log(sp.n===9 && sp.every && sp.chip && sp.allCount==='9', `selecting Spain filters the board: ${sp.n} of ${allN} signals, side counts follow (All signals = ${sp.allCount})`);
  for(const pg of ['all','geopolitics','reputational','cyber','peers']){ await q.evaluate(g=>CP.go(g), pg);
    const rows = await q.evaluate(()=>[...document.querySelectorAll('#main [data-open]')].map(x=>x.dataset.open)); const bad = await q.evaluate(ids=>ids.filter(id=>{ const s = CP.S.raw.STORIES.find(x=>x.id===id); return s && ![...(s.geo||[]),...(s.loc||[])].includes('Spain'); }), rows);
    log(bad.length===0, `#${pg} shows only Spain items (${new Set(rows).size} shown)`); }
  await q.evaluate(()=>CP.go('events')); const evc = await q.evaluate(()=>[...document.querySelectorAll('.cal-w [data-cal]')].length);
  log(evc>0, `events calendar narrowed to Spain (${evc} items visible)`);
  await q.screenshot({path:path.join(out,'shell-spain-events.png')});
  await q.evaluate(()=>CP.go('exec')); await q.screenshot({path:path.join(out,'shell-spain-exec.png')});

  // 3. Countries dashboard: pins + chips with counts; clicking selects
  await q.click('.geo-x'); await q.evaluate(()=>CP.go('countries')); await q.waitForTimeout(100);
  const dash = await q.evaluate(()=>({pins:document.querySelectorAll('.map .pin[data-country]').length, chips:[...document.querySelectorAll('.geo-chips .chip')].map(c=>c.innerText.replace(/\s+/g,' ')), list:document.querySelectorAll('#main [data-open]').length}));
  log(dash.chips.length>=13 && dash.chips.some(c=>/Spain\s*9/.test(c)) && dash.chips.some(c=>/Ukraine\s*2/.test(c)), `dashboard lists every geography with incident counts: ${dash.chips.slice(0,6).join(', ')}…`);
  log(dash.pins>=13, `map has a pin for each geography (${dash.pins})`);
  await q.screenshot({path:path.join(out,'shell-countries-dashboard.png'), fullPage:true});
  await q.click('.map .pin[data-country="United Kingdom"]'); await q.waitForTimeout(100);
  const uk = await q.evaluate(()=>({c:CP.S.country, ids:[...new Set([...document.querySelectorAll('#main [data-open]')].map(x=>x.dataset.open))]}));
  log(uk.c==='United Kingdom' && uk.ids.length===3, `clicking the UK pin selects it and lists its ${uk.ids.length} incidents`);
  await q.click('.geo-chips .chip[data-country="Ukraine"]'); await q.waitForTimeout(100);
  const ua = await q.evaluate(()=>({c:CP.S.country, n:new Set([...document.querySelectorAll('#main [data-open]')].map(x=>x.dataset.open)).size}));
  log(ua.c==='Ukraine' && ua.n===2, `clicking the Ukraine chip lists its ${ua.n} incidents`);
  await q.screenshot({path:path.join(out,'shell-countries-ukraine.png'), fullPage:true});
  await q.click('.geo-chips .chip[data-country=""]'); log(await q.evaluate(()=>CP.S.country===''), '"All" clears the filter');

  // 4. PDF keeps the original layout and ignores the screen filter
  await q.evaluate(()=>CP.setCountry('Spain'));
  const raw = await q.evaluate(()=>CP.buildPdf().output('datauristring')); const tmp = path.join(out,'_spain.pdf'); fs.writeFileSync(tmp, Buffer.from(raw.split(',')[1],'base64'));
  const txt = require('child_process').execFileSync('pdftotext',['-layout',tmp,'-']).toString();
  log(txt.includes("EDITOR'S VIEW") && txt.includes('IN THIS BRIEF') && txt.includes('WHY IT MATTERS') && txt.includes('Appendix'), 'PDF has the original sections (editor\'s view, in this brief, why it matters, appendix)');
  log(!/pitch mockup|not affiliated/i.test(txt), 'PDF carries no disclaimer');
  log(!/monday/i.test(txt) && /CRISIS BRIEF/.test(txt), 'PDF is titled Crisis Brief (no "Monday")');
  log(/Printed 13 Oct 2026 · 13:30 CEST|Printed 13 Oct 2026 - 13:30 CEST/.test(txt) && (txt.match(/Printed 13 Oct/g)||[]).length >= 3, `print date on the cover and every page footer (${(txt.match(/Printed 13 Oct/g)||[]).length}×)`);
  log((await q.evaluate(()=>document.querySelector('.side .pdf .t').textContent))==='Crisis brief PDF', 'sidebar button reads "Crisis brief PDF"');
  await q.evaluate(()=>CP.setCountry(''));
  const pdf = await q.evaluate(()=>CP.buildPdf().output('datauristring')); fs.writeFileSync(path.join(out,'Crisis-Brief_2026-10-13.pdf'), Buffer.from(pdf.split(',')[1],'base64'));
  log(errs.length===0, `no script errors ${JSON.stringify(errs)}`);
  await b.close(); process.exit(ok?0:1);
})();
