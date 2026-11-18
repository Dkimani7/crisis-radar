// node mockups/shoot-vision.js
const {chromium}=require('playwright');const path=require('path');
const pages=[['vision-command',1600],['vision-reading',1600],['vision-geopolitics',1600],['vision-third-parties',1600],['vision-countries',1600],['vision-brief',1680]];
(async()=>{const b=await chromium.launch();
for(const [n,w] of pages){const p=await b.newPage({viewport:{width:w,height:1000},deviceScaleFactor:2});
await p.goto('file://'+path.join(__dirname,n+'.html'));await p.waitForLoadState('networkidle');await p.evaluate(()=>document.fonts.ready);
await p.screenshot({path:path.join(__dirname,'shots',n+'.png'),fullPage:true});await p.close();console.log(n);}
await b.close();})();
