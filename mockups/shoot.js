// Screenshot every mockup: node mockups/shoot.js
const {chromium}=require('playwright');const path=require('path');
const dir=__dirname;
const pages=[['executive',1440],['executive-dark',1440],['geopolitics',1440],['cyber',1440],['countries',1440],['brief',1680],['mobile',390],['index',1440]];
(async()=>{const b=await chromium.launch();
for(const [n,w] of pages){const p=await b.newPage({viewport:{width:w,height:900},deviceScaleFactor:n==='index'?1:2});
await p.goto('file://'+path.join(dir,n+'.html'));await p.waitForLoadState('networkidle');await p.evaluate(()=>document.fonts.ready);
if(n==='mobile'){const h=await p.evaluate(()=>document.documentElement.scrollHeight);await p.setViewportSize({width:w,height:h});}
await p.screenshot({path:path.join(dir,'shots',n+'.png'),fullPage:true});await p.close();console.log(n);}
await b.close();})();
