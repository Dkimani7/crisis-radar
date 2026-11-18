// Select / deselect items for the PDF from the page and check the PDF follows.
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
require('./_print');
const LIBS=process.env.LIBS, lib=p=>fs.readFileSync(path.join(LIBS,'node_modules',p));
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1920,height:1080}});
await p.route('**/cdnjs.cloudflare.com/**',r=>r.fulfill({contentType:'application/javascript',body:r.request().url().includes('xlsx')?lib('xlsx/dist/xlsx.full.min.js'):lib('jspdf/dist/jspdf.umd.min.js')}));
await p.goto('file://'+path.resolve(__dirname,'../index.html')); await p.setInputFiles('#file', process.argv[2]); await p.waitForFunction(()=>CP.S.raw && !CP.S.seed);
const sel=()=>p.evaluate(()=>document.querySelector('.side .sel b').textContent);
const before=await sel();
await p.evaluate(()=>{location.hash='#third'}); await p.waitForTimeout(200);
const lbl=await p.textContent('.card [data-brieftoggle]'); await p.click('.card [data-brieftoggle]'); await p.waitForTimeout(200);
const after=await sel(); const pdfHas=await p.evaluate(()=>briefSel(CP.active()).includes('R44') && CP.buildPdf().getNumberOfPages()>=1);
console.log(`sidebar count ${before} -> ${after} after "${lbl.trim()}" on the Third parties lead; R44 in the PDF selection: ${pdfHas}`);
await p.click('.card [data-brieftoggle]'); await p.waitForTimeout(200); console.log('after removing again:', await sel());
await p.evaluate(()=>{location.hash='#brief'}); await p.waitForTimeout(300); await p.evaluate(()=>document.getElementById('toast').classList.remove('on'));
await p.screenshot({path:process.argv[3],fullPage:true}); await b.close();
console.log((before==='8'&&after==='9'&&pdfHas)?'PASS brief selection drives the PDF':'FAIL');})();
