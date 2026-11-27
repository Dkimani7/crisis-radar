// Frozen filter bar: on every list view it freezes at the top when scrolling, stays within a height budget,
// shows its status line. On Crisis Management it freezes just below the docked tab bar.
//   node tests/sticky.js <page.html> <outdir>
const {chromium}=require('playwright');const path=require('path');
const [F,OUT]=process.argv.slice(2);
const VIEWS=['#crisis','#crisis/signals','#crisis/research','#crisis/providers','#crisis/intelligence/peers','#news/ssm','#news/decisions','#radar','#radar/calendar'];
let ok=true;const log=(g,m)=>{console.log((g?'PASS ':'FAIL ')+m);if(!g)ok=false;};
(async()=>{const b=await chromium.launch();
 for(const [w,h,budget] of [[1440,900,160],[1024,768,200],[390,844,70]]){
  const p=await (await b.newContext({viewport:{width:w,height:h}})).newPage();await p.goto('file://'+F);await p.waitForTimeout(200);
  for(const v of VIEWS){
   await p.evaluate(x=>{location.hash=x;},v);await p.waitForTimeout(150);
   if(v==='#crisis/calendar'){if(!(await p.isVisible('[data-calendar-mode="month"]')))await p.click('[data-sfb-toggle]');await p.click('[data-calendar-mode="month"]');await p.waitForTimeout(120);if(await p.evaluate(()=>document.querySelector('.sticky-filter-bar').classList.contains('sfb-open')))await p.click('[data-sfb-toggle]');}
   const r=await p.evaluate(async()=>{const bar=document.querySelector('.sticky-filter-bar');if(!bar)return {none:true};
    const max=document.documentElement.scrollHeight-innerHeight;const y=Math.min(max,bar.getBoundingClientRect().top+scrollY+400);scrollTo(0,y);await new Promise(r=>setTimeout(r,120));
    const br0=bar.getBoundingClientRect();const br=br0;const head=[...document.querySelectorAll('.calendar-month>strong')][0];
    const dock=document.querySelector('.crisis-nav-dock');const absTop=br.top+scrollY;return {dock:dock?Math.round(dock.getBoundingClientRect().height):0,reachable:absTop<=max+1,scrolled:y>0,top:Math.round(br.top),h:Math.round(br.height),stuck:bar.classList.contains('is-stuck'),status:!!bar.querySelector('[data-sfb-status]'),
     headTop:head?Math.round(head.getBoundingClientRect().top):null,barBottom:Math.round(br.bottom),canScroll:max>50};});
   if(r.none){log(false,`${w}px ${v}: no filter bar`);continue;}
   if(!r.canScroll||!r.reachable){log(true,`${w}px ${v}: page too short for the bar to reach the top (bar ${r.h}px)`);continue;}
   if(false){log(true,`${w}px ${v}: page too short to scroll (bar ${r.h}px)`);continue;}
   log(r.stuck&&Math.abs(r.top-r.dock)<=1,`${w}px ${v}: bar frozen at the top${r.dock?' under the tab bar':''} (${r.top}px)`);
   log(r.h<=budget,`${w}px ${v}: bar height ${r.h}px (budget ${budget}px)`);
   if(r.headTop!==null&&w>700)log(r.headTop>=r.barBottom-1,`${w}px ${v}: calendar day headers sit below the bar (${r.headTop} ≥ ${r.barBottom})`);
   if(['#crisis/signals','#crisis/research','#radar'].includes(v))await p.screenshot({path:path.join(OUT,`sticky-${w}-${v.slice(1).replace(/\//g,'_')}.png`)});
  }
 }
 await b.close();process.exit(ok?0:1);})();
