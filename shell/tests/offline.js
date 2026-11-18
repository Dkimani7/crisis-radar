// Every network request blocked: the page must still open, load Excel, preview and export the PDF.
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
require('./_print');
const [wb,out]=process.argv.slice(2); let ok=true; const log=(g,m)=>{console.log((g?'PASS ':'FAIL ')+m); if(!g) ok=false;};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1600,height:1000},acceptDownloads:true});
const blocked=[]; await ctx.route('**/*',r=>{ const u=r.request().url(); if(u.startsWith('file:')||u.startsWith('blob:')||u.startsWith('data:')) return r.continue(); blocked.push(u); return r.abort(); });
const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+path.resolve(__dirname,'../index-offline.html')); await p.waitForFunction(()=>window.CP && CP.S.raw,null,{timeout:20000});
log(await p.evaluate(()=>!!window.XLSX && !!window.jspdf), 'Excel reader and PDF library present with no network');
log(await p.evaluate(()=>CP.S.seed && CP.level(CP.counts(CP.active()))==='Elevated'), 'opens filled from the built-in database');
await p.setInputFiles('#file', wb); await p.waitForFunction(()=>!CP.S.seed); log(true,'Excel workbook loads offline');
await p.evaluate(()=>{location.hash='#brief'}); await p.waitForFunction(()=>document.querySelectorAll('#pvpages canvas').length>0,null,{timeout:20000});
log(true, 'PDF preview renders offline: '+await p.$eval('#pvst',x=>x.textContent));
const dl=p.waitForEvent('download'); await p.click('.side .pdf'); const d=await dl; const f=path.join(out,'offline-'+d.suggestedFilename()); await d.saveAs(f); log(fs.statSync(f).size>5000,'PDF downloads offline');
await p.evaluate(()=>{location.hash='#data'}); await p.waitForSelector('[data-act=savepage]'); const d2p=p.waitForEvent('download'); await p.click('[data-act=savepage]'); const d2=await d2p; const sp=path.join(out,'offline-saved.html'); await d2.saveAs(sp);
const p2=await ctx.newPage(); await p2.goto('file://'+sp); await p2.waitForFunction(()=>window.CP && CP.S.raw && window.XLSX && window.jspdf,null,{timeout:20000}); log(true,'saved page is also self-contained');
const other=blocked.filter(u=>!/fonts\.(googleapis|gstatic)\.com/.test(u)); log(other.length===0, `only web fonts were requested (fall back to system fonts offline)${other.length?': '+other.join(', '):''}`);
log(errs.length===0,'no script errors '+JSON.stringify(errs)); await b.close(); process.exit(ok?0:1);})();
