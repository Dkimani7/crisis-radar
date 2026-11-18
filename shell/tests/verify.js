// End-to-end check of the Excel-driven shell.
//   LIBS=<dir with node_modules/{xlsx,jspdf}> node shell/tests/verify.js <edition.json> <workbook.xlsx> [edited.xlsx] [outdir]
// 1. Data parity: workbook uploaded through the page == the edition JSON, field for field.
// 2. Board parity: every page and the PDF are identical whether fed from the JSON or the workbook.
// 3. Refresh: an edited workbook changes what the board shows.
const {chromium} = require('playwright');
require('./_print');
const fs = require('fs'), path = require('path');
const [jsonPath, xlsxPath, editedPath, outDir = '.'] = process.argv.slice(2);
const LIBS = process.env.LIBS;
const SHELL = 'file://' + path.resolve(__dirname, '../index.html');
const lib = p => fs.readFileSync(path.join(LIBS, 'node_modules', p));

function canon(v){ if(Array.isArray(v)) return v.map(canon); if(v && typeof v==='object') return Object.fromEntries(Object.keys(v).sort().map(k=>[k, canon(v[k])])); return v; }
function diff(a, b, p='', out=[]){
  if(JSON.stringify(canon(a))===JSON.stringify(canon(b))) return out;
  if(a && b && typeof a==='object' && typeof b==='object'){ new Set([...Object.keys(a), ...Object.keys(b)]).forEach(k=>diff(a[k], b[k], p+'/'+k, out)); }
  else out.push(`${p}: ${JSON.stringify(a)} != ${JSON.stringify(b)}`);
  return out;
}

async function page(browser){
  const ctx = await browser.newContext({viewport:{width:Number(process.env.VW||1920), height:1080}, deviceScaleFactor:1, acceptDownloads:true});
  const p = await ctx.newPage();
  await p.route('https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js', r=>r.fulfill({contentType:'application/javascript', body:lib('xlsx/dist/xlsx.full.min.js')}));
  await p.route('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js', r=>r.fulfill({contentType:'application/javascript', body:lib('jspdf/dist/jspdf.umd.min.js')}));
  const errs = []; p.on('pageerror', e=>errs.push(e.message));
  await p.goto(SHELL); await p.waitForFunction(()=>window.XLSX && window.jspdf && window.CP);
  p.errs = errs; return p;
}
const PAGE_LIST = ['exec','all','geopolitics','reputational','cyber','third','countries','peers','events','brief'];
async function snapshot(p){
  const out = {};
  for(const pg of PAGE_LIST){
    await p.evaluate(h=>{ location.hash = h; }, '#'+pg); await p.waitForTimeout(60);
    out[pg] = await p.evaluate(()=>{ return document.querySelector('#main').innerText + '\n--rail--\n' + document.querySelector('#rail').innerText; });
  }
  out.pdf = await p.evaluate(()=>CP.buildPdf().output());
  return out;
}

(async()=>{
  const browser = await chromium.launch();
  const original = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
  let ok = true; const log = (good, msg) => { console.log((good?'PASS ':'FAIL ') + msg); if(!good) ok = false; };

  // A: upload the workbook through the file input
  const A = await page(browser);
  await A.setInputFiles('#file', xlsxPath); await A.waitForFunction(()=>CP.S.raw && !CP.S.seed);
  const fromXlsx = await A.evaluate(()=>CP.S.raw);
  const issuesA = await A.evaluate(()=>CP.S.issues);
  const {KEY_MESSAGES, BRIEF, PAGES, ...core} = fromXlsx;
  const EXTRA = ['why_points','stage','lead'];
  const storyExtras = Object.fromEntries(core.STORIES.map(s=>[s.id, Object.fromEntries(EXTRA.map(k=>[k, s[k]]))]));
  core.STORIES = core.STORIES.map(s=>{ const o = {...s}; EXTRA.forEach(k=>delete o[k]); return o; });
  const evExtras = Object.fromEntries(core.EVENTS.map(e=>[e.id, {time:e.time}]));
  core.EVENTS = core.EVENTS.map(e=>{ const o = {...e}; delete o.time; return o; });
  const d = diff(core, original);
  log(d.length===0, `data parity: workbook reproduces every field of the edition JSON (${original.STORIES.length} stories, ${original.STORIES.reduce((n,s)=>n+s.sources.length,0)} sources, ${original.EVENTS.length} events, ${original.BANK_VICTIMS.length} bank-attack rows)`);
  d.slice(0,15).forEach(x=>console.log('   ', x));
  log(issuesA.length===0, `validation: ${issuesA.length} issues`); issuesA.slice(0,10).forEach(i=>console.log('   ', i.where, i.msg));

  // B: same board fed straight from the JSON (plus the workbook's new key messages / brief settings)
  const B = await page(browser);
  await B.evaluate(([j, km, br, pg, ex, evx])=>{ j.STORIES.forEach(s=>Object.assign(s, ex[s.id])); j.EVENTS.forEach(e=>Object.assign(e, evx[e.id])); CP.setData(Object.assign(j, {KEY_MESSAGES:km, BRIEF:br, PAGES:pg}), [], 'edition.json'); }, [original, KEY_MESSAGES, BRIEF, PAGES, storyExtras, evExtras]);
  const sa = await snapshot(A), sb = await snapshot(B);
  for(const k of Object.keys(sa)) log(sa[k]===sb[k], `board parity: ${k === 'pdf' ? 'Crisis brief PDF bytes' : 'page #'+k} identical (JSON vs Excel)`);
  const head = await A.evaluate(()=>{ location.hash='#exec'; const c = CP.counts(CP.active()); return {level:CP.level(c), c}; });
  console.log('   threat level', head.level, JSON.stringify(head.c));

  // screenshots + PDF
  const shots = async (p, name, hash, collapsed) => { await p.evaluate(([h,c])=>{ document.body.classList.toggle('collapsed', c); document.getElementById('toast').classList.remove('on'); location.hash = h; }, [hash, collapsed]); await p.waitForTimeout(250); await p.screenshot({path:path.join(outDir, name+'.png'), fullPage:true}); };
  await A.evaluate(()=>document.fonts.ready);
  for(const [n,h,c] of [['executive','#exec',false],['executive-collapsed','#exec',true],['geopolitics','#geopolitics',false],['reputational','#reputational',false],['cyber','#cyber',false],['third-parties','#third',false],['countries','#countries',false],['peers','#peers',false],['all-signals','#all',false],['events','#events',false],['brief','#brief',false],['data','#data',false]]) await shots(A, 'shell-'+n, h, c);
  await A.evaluate(()=>{ document.body.classList.remove('collapsed'); location.hash='#exec'; CP.renderAll(); document.querySelector('.card .body[data-open]').click(); });
  await A.waitForTimeout(300); await A.screenshot({path:path.join(outDir, 'shell-drawer.png')});
  const pdf = await A.evaluate(()=>CP.buildPdf().output('datauristring'));
  fs.writeFileSync(path.join(outDir, 'Crisis-Brief_2026-10-13.pdf'), Buffer.from(pdf.split(',')[1], 'base64'));

  // C: refresh with an edited workbook
  if(editedPath){
    await A.setInputFiles('#file', editedPath); await A.waitForTimeout(400);
    const after = await A.evaluate(()=>{ const c = CP.counts(CP.active()); location.hash='#exec'; CP.renderAll();
      return {level:CP.level(c), c, km:CP.S.raw.KEY_MESSAGES.length, exec:document.querySelector('.summary').innerText.slice(0,80), rail:document.querySelector('#rail').innerText, km4:document.querySelector('.km').innerText.includes('fourth key message')}; });
    log(after.level==='Severe', `refresh: threat level now ${after.level} after R19 set to Critical`);
    log(after.km===4, `refresh: ${after.km} key messages after adding one`);
    log(after.exec.startsWith('EDITED'), `refresh: executive summary shows the edited text ("${after.exec.slice(0,40)}…")`);
    log(after.rail.includes('re-approval'), 'refresh: new story R45 flags the summary for re-approval');
    log(after.km4, 'refresh: the new key message text is on the Executive page');
    await A.screenshot({path:path.join(outDir, 'shell-after-refresh.png'), fullPage:true});
  }
  log(A.errs.length===0 && B.errs.length===0, `no script errors ${JSON.stringify(A.errs.concat(B.errs))}`);
  await browser.close();
  process.exit(ok?0:1);
})();
