// Six-sheet database workbook: same board, page reader == db.py, history, download round trip, old format still loads.
//   LIBS=... node shell/tests/database_v2.js <database.xlsx> <old-format.xlsx> <two-editions.xlsx> <outdir>
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');const {execFileSync}=require('child_process');
require('./_print');
const LIBS=process.env.LIBS, lib=p=>fs.readFileSync(path.join(LIBS,'node_modules',p));
const [dbx, oldx, two, out]=process.argv.slice(2); const SHELL=path.resolve(__dirname,'..'); let ok=true; const log=(g,m)=>{console.log((g?'PASS ':'FAIL ')+m); if(!g) ok=false;};
const canon=v=>Array.isArray(v)?v.map(canon):(v&&typeof v==='object')?Object.fromEntries(Object.keys(v).sort().map(k=>[k,canon(v[k])])):v;
const same=(a,b)=>JSON.stringify(canon(a))===JSON.stringify(canon(b));
const py=f=>JSON.parse(execFileSync('python3',['-c',`import sys,json;sys.path.insert(0,'${SHELL}');import cpdb;d,i=cpdb.xlsx_to_db('${f}');print(json.dumps(d))`],{encoding:'utf8',maxBuffer:1e8}));
async function page(b){ const ctx=await b.newContext({viewport:{width:1600,height:1000},acceptDownloads:true}); const p=await ctx.newPage(); p.errs=[]; p.on('pageerror',e=>p.errs.push(e.message));
  await p.route('**/cdnjs.cloudflare.com/**',r=>r.fulfill({contentType:'application/javascript',body:r.request().url().includes('xlsx')?lib('xlsx/dist/xlsx.full.min.js'):lib('jspdf/dist/jspdf.umd.min.js')}));
  await p.goto('file://'+path.join(SHELL,'index.html')); await p.waitForFunction(()=>window.CP&&CP.S.raw); return p; }
async function load(p,f){ await p.setInputFiles('#file', f); await p.waitForFunction(()=>!CP.S.seed); await p.waitForTimeout(100); }
async function snap(p){ const o={}; for(const pg of ['exec','all','geopolitics','reputational','cyber','third','countries','peers','events','brief']){ await p.evaluate(h=>{location.hash=h}, '#'+pg); await p.waitForTimeout(40);
  o[pg]=await p.evaluate(()=>{ const m=document.querySelector('#main').cloneNode(true); m.querySelectorAll('.crumb').forEach(x=>x.remove()); return m.innerText+'\n'+document.querySelector('#rail').innerText; }); } o.pdf=await p.evaluate(()=>CP.buildPdf().output()); return o; }
(async()=>{ const b=await chromium.launch();
  const A=await page(b); await load(A, dbx); const jsDb=await A.evaluate(()=>CP.S.raw);
  log(same(jsDb, py(dbx)), 'the page reads the database workbook exactly as db.py does');
  const B=await page(b); await load(B, oldx);
  const sa=await snap(A), sb=await snap(B); const pages=Object.keys(sa).filter(k=>sa[k]!==sb[k]);
  log(pages.length===0, `same board and PDF from the new database workbook and the old workbook${pages.length?': differs on '+pages.join(', '):''}`);
  const d1=A.waitForEvent('download'); await A.evaluate(()=>{location.hash='#data'}); await A.click('[data-act=export]'); const f=await d1; const exp=path.join(out,'exported-database.xlsx'); await f.saveAs(exp);
  const C=await page(b); await load(C, exp); const back=await C.evaluate(()=>CP.S.raw);
  log(same(back, jsDb), 'Download current data as Excel, then load it again: nothing lost');
  log(same(py(exp), jsDb), 'the downloaded workbook reads the same in db.py');
  // two editions (test file)
  const H=await page(b); await load(H, two); const hd=await H.evaluate(()=>CP.S.raw);
  log(same(hd, py(two)), 'two-edition workbook: page reader matches db.py');
  log(hd.EDITION.date==='2026-10-13' && hd.STORIES.length===29, 'board shows the latest edition (13 Oct) with its 29 signals');
  const sb2=await snap(H), sa2=sa; const diffp=Object.keys(sa2).filter(k=>sa2[k]!==sb2[k]);
  log(diffp.length===0, `adding an earlier edition leaves every page and the PDF unchanged${diffp.length?': '+diffp.join(', '):''}`);
  await H.evaluate(()=>{location.hash='#history'}); await H.waitForTimeout(150);
  const fx=await H.evaluate(()=>[...document.querySelectorAll('.hfind .panel')].map(p=>p.querySelector('.hf-h').innerText.replace(/\s+/g,' ')));
  console.log('   findings:', fx.join(' | '));
  log(fx.some(t=>/Escalated 1/.test(t)) && fx.some(t=>/New this edition 2/.test(t)) && fx.some(t=>/De-escalated 1/.test(t)) && fx.some(t=>/No longer reported 1/.test(t)), 'key findings: 1 escalated, 2 new, 1 de-escalated, 1 no longer reported');
  const er=await H.$$eval('.t tbody tr',r=>r.length); log(er>=2, 'editions table lists both editions');
  await H.evaluate(()=>document.getElementById('toast').classList.remove('on')); await H.screenshot({path:path.join(out,'history.png'),fullPage:true});
  await H.click('tr.click[data-open="R19"]'); await H.waitForTimeout(300); const dh=await H.$eval('#drawer .shist',x=>x.innerText);
  log(/escalated/.test(dh) && /First seen/.test(dh), 'story R19 detail shows its history: first seen 6 Oct, escalated 13 Oct'); await H.screenshot({path:path.join(out,'history-drawer.png')});
  await H.evaluate(()=>{ document.getElementById('drawer').classList.remove('on'); location.hash='#history'; }); await H.uncheck('[data-histlatest]'); await H.waitForTimeout(100);
  log(await H.evaluate(()=>[...document.querySelectorAll('tr.click')].some(r=>r.dataset.open==='R01')), 'turning off "latest edition only" also lists the story reported only on 6 Oct');
  const d2=H.waitForEvent('download'); await H.evaluate(()=>{location.hash='#data'}); await H.click('[data-act=export]'); const f2=await d2; const exp2=path.join(out,'exported-two.xlsx'); await f2.saveAs(exp2);
  log(same(py(exp2), hd), 'downloading keeps both editions (history rows included)');
  log([A,B,C,H].every(p=>p.errs.length===0), 'no script errors '+JSON.stringify([A,B,C,H].flatMap(p=>p.errs)));
  await b.close(); process.exit(ok?0:1); })();
