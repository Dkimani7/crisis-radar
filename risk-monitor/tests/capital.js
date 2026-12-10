// node tests/capital.js <project dir> <out dir>
// S&R News → Capital (after Resolution): Prudential requirements and MREL; SREP 2026 outcomes; P2R by bank; elements of the stacks can be isolated.
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const errs=[];const dir=process.argv[2],out=process.argv[3];let fails=0;
const L=(ok,msg,x)=>{if(!ok)fails++;console.log((ok?'PASS ':'FAIL ')+msg+(x!==undefined?' '+JSON.stringify(x).slice(0,300):''));};
const p=await b.newPage({viewport:{width:1180,height:820}});p.on('pageerror',e=>errs.push(e.message));
const base='file://'+dir+'/'+encodeURI('dist/Risk Monitor.html');
await p.goto(base+'#news/capital');await p.waitForTimeout(1200);
const top=await p.evaluate(()=>[...document.querySelector('.sr-nav nav,.sr-nav').querySelectorAll('a')].map(a=>a.textContent.trim()));
L(top.indexOf('Capital')===top.indexOf('Resolution')+1,'Capital sits right after Resolution',top);
L(top.includes('Prudential requirements')&&top.includes('MREL'),'Capital has Prudential requirements and MREL',top);
await p.goto(base+'#news/ssm');await p.waitForTimeout(800);
const ssm=await p.evaluate(()=>document.querySelector('.sr-nav').innerText);
L(!/Capital Requirements|MREL & TLAC/.test(ssm),'SSM no longer lists Capital Requirements or MREL & TLAC');
await p.goto(base+'#news/capital');await p.waitForTimeout(1000);
L(await p.evaluate(()=>!!document.querySelector('.srep-out .srep-avg [data-part="p2r"]')&&document.querySelectorAll('.srep-p2r-row').length>=5),'SREP outcomes: average stack and P2R by bank');
L(await p.evaluate(()=>document.querySelectorAll('.srep-out .srep-src a').length>=2),'SREP outcomes cite sources');
await p.click('.lib-capital [data-iso="p2r"]');await p.waitForTimeout(200);
const iso=await p.evaluate(()=>{const box=document.querySelector('.lib-capital');const seg=box.querySelector('[data-part="p2r"]'),oth=box.querySelector('[data-part="p1"]');return {iso:box.dataset.iso,p2r:getComputedStyle(seg).opacity,p1:getComputedStyle(oth).opacity,san:[...box.querySelectorAll('.lib-stack-row.me .lib-iso-v')].map(x=>x.textContent)};});
L(iso.iso==='p2r'&&+iso.p2r===1&&+iso.p1<.5&&/0\.93%/.test(iso.san[0]||''),'isolating P2R fades the other elements and labels each bank',iso);
await p.screenshot({path:out+'/capital.png'});
await p.click('.lib-capital [data-iso="p2r"]');await p.waitForTimeout(200);
L(await p.evaluate(()=>!document.querySelector('.lib-capital').dataset.iso),'selecting it again restores the full stack');
await p.click('.srep-avg [data-iso="p2g"]');await p.waitForTimeout(200);
L(await p.evaluate(()=>document.querySelector('.srep-avg').dataset.iso==='p2g'),'average stack elements isolate too');
for(const r of ['#news/mrel','#news/ssm/mrel']){await p.goto(base+r);await p.waitForTimeout(800);L(await p.evaluate(()=>!!document.querySelector('.mt-cards')&&/MREL and TLAC/.test(document.body.innerText)),r+' opens MREL and TLAC');}
L(!errs.length,'no script errors',errs);console.log(fails?fails+' failed':'all passed');await b.close();process.exit(fails?1:0);})();
