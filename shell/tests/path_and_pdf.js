const {chromium}=require('playwright');const fs=require('fs');const path=require('path');const crypto=require('crypto');
require('./_print');
const LIBS=process.env.LIBS, lib=p=>fs.readFileSync(path.join(LIBS,'node_modules',p));
const [wbPath, refPdf, out] = process.argv.slice(2);
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1440,height:900},acceptDownloads:true});const p=await ctx.newPage();
await p.route('https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js',r=>r.fulfill({contentType:'application/javascript',body:lib('xlsx/dist/xlsx.full.min.js')}));
await p.route('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js',r=>r.fulfill({contentType:'application/javascript',body:lib('jspdf/dist/jspdf.umd.min.js')}));
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8765/#data');await p.waitForSelector('#wbPath');
console.log('server mode:', await p.evaluate(()=>CP.S.server), '| page before load:', (await p.textContent('.sec span')).trim());
await p.fill('#wbPath', wbPath); await p.click('[data-act=loadpath]'); await p.waitForFunction(()=>CP.S.raw && !CP.S.seed);
console.log('loaded from path:', await p.evaluate(()=>CP.S.source));
await p.evaluate(()=>{location.hash='#data'}); await p.waitForTimeout(300); await p.evaluate(()=>document.getElementById('toast').classList.remove('on'));
await p.screenshot({path:path.join(out,'shell-data-path.png'),fullPage:true});
await p.evaluate(()=>{location.hash='#exec'}); await p.waitForTimeout(200);
const dl=p.waitForEvent('download'); await p.click('.side .pdf'); const d=await dl;
const f=path.join(out,'button-'+d.suggestedFilename()); await d.saveAs(f);
const h=x=>crypto.createHash('sha256').update(fs.readFileSync(x)).digest('hex');
console.log('downloaded:', d.suggestedFilename(), fs.statSync(f).size,'bytes');
console.log('sha256 button download :', h(f)); console.log('sha256 PDF sent earlier:', h(refPdf)); console.log(h(f)===h(refPdf)?'PASS identical PDF':'FAIL PDFs differ');
// reload: path remembered
const p2=await ctx.newPage(); await p2.route('**/cdnjs.cloudflare.com/**',r=>r.fulfill({contentType:'application/javascript',body:r.request().url().includes('xlsx')?lib('xlsx/dist/xlsx.full.min.js'):lib('jspdf/dist/jspdf.umd.min.js')}));
await p2.goto('http://127.0.0.1:8765/'); await p2.waitForFunction(()=>CP.S.raw && !CP.S.seed,null,{timeout:10000}); console.log('PASS reopened page auto-loads remembered path:', await p2.evaluate(()=>CP.S.path));
// bad path
await p2.evaluate(()=>{location.hash='#data'}); await p2.waitForSelector('#wbPath'); await p2.fill('#wbPath','/nope/missing.xlsx'); await p2.click('[data-act=loadpath]'); await p2.waitForTimeout(500);
console.log('bad path message:', await p2.evaluate(()=>CP.S.pathError));
console.log(errs.length?'errors '+errs:'PASS no script errors'); await b.close();})();
