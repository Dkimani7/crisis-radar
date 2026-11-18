// Double-click scenario: a fresh browser opens index.html with no workbook chosen.
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
require('./_print');
const LIBS=process.env.LIBS, lib=p=>fs.readFileSync(path.join(LIBS,'node_modules',p));
const out=process.argv[2]; let ok=true; const log=(g,m)=>{console.log((g?'PASS ':'FAIL ')+m); if(!g) ok=false;};
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1920,height:1080}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/cdnjs.cloudflare.com/**',r=>r.fulfill({contentType:'application/javascript',body:r.request().url().includes('xlsx')?lib('xlsx/dist/xlsx.full.min.js'):lib('jspdf/dist/jspdf.umd.min.js')}));
await p.goto('file://'+path.resolve(__dirname,'../index.html')); await p.waitForFunction(()=>window.CP && CP.S.raw,null,{timeout:15000});
log(await p.evaluate(()=>CP.S.seed), 'opens with the built-in edition, no upload needed');
for(const [h,check] of [['#exec','Elevated'],['#geopolitics','Geopolitics'],['#reputational','Reputational'],['#cyber','Attacks on banks'],['#third','IDC Frontier'],['#countries','Market register'],['#peers','Peers'],['#all','29'],['#events','Events calendar']]){
  await p.evaluate(x=>{location.hash=x},h); await p.waitForTimeout(150); const txt=await p.evaluate(()=>document.querySelector('#main').innerText); log(txt.includes(check), `page ${h} filled (${check})`); }
await p.evaluate(()=>{location.hash='#countries'}); await p.waitForTimeout(200);
log(await p.evaluate(()=>document.querySelectorAll('.map svg circle').length>1000 && document.querySelectorAll('.map .pin').length>=5), 'map drawn with market pins');
log((await p.evaluate(()=>document.querySelector('.side .sel .cnt').textContent))==='8', 'brief cart ready with 8 items');
await p.evaluate(()=>{location.hash='#exec'}); await p.waitForTimeout(200); await p.screenshot({path:path.join(out,'opens-filled.png')});
await p.setInputFiles('#file', process.argv[3]); await p.waitForFunction(()=>!CP.S.seed); log(await p.evaluate(()=>CP.level(CP.counts(CP.active())))==='Severe', 'loading a workbook replaces the built-in edition (edited copy: Severe)');
await p.reload(); await p.waitForFunction(()=>CP.S.raw); log(await p.evaluate(()=>!CP.S.seed && CP.S.source.includes('last loaded')), 'after reload it keeps the last workbook, not the built-in one');
log(errs.length===0,'no script errors '+JSON.stringify(errs)); await b.close(); process.exit(ok?0:1);})();
