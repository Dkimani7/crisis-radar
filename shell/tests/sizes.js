const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
require('./_print');
const LIBS=process.env.LIBS, lib=p=>fs.readFileSync(path.join(LIBS,'node_modules',p));
(async()=>{const b=await chromium.launch();
for(const [w,h,dsf] of [[1366,768,1],[1440,900,1],[1920,1080,1],[2560,1440,1],[390,844,2]]){const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:dsf});
await p.route('**/cdnjs.cloudflare.com/**',r=>r.fulfill({contentType:'application/javascript',body:r.request().url().includes('xlsx')?lib('xlsx/dist/xlsx.full.min.js'):lib('jspdf/dist/jspdf.umd.min.js')}));
await p.goto('file://'+process.argv[2]+'#third'); await p.setInputFiles('#file',process.argv[3]); await p.waitForFunction(()=>CP.S.raw && !CP.S.seed); await p.waitForTimeout(2800);
const sw=await p.evaluate(()=>document.documentElement.scrollWidth); console.log(w,'scrollWidth',sw, sw>w?'OVERFLOW':'ok');
await p.screenshot({path:path.join(process.argv[4],`size-${w}.png`)}); await p.close();}
await b.close();})();
