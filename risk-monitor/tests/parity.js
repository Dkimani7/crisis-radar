// Every view of the supplied Risk-Monitor.html and the rebuilt page, compared text-for-text.
// The additions (filter-bar status, calendar view buttons and core switch, risk chips, markets map) are hidden before reading so only real differences show.
//   node tests/parity.js <original.html> <new.html>
const {chromium}=require('playwright');
const [A,B]=process.argv.slice(2);
const ROUTES=['#home','#crisis','#crisis/breakdown','#crisis/calendar','#crisis/report','#crisis/incident/R45','#crisis/incident/R02','#news','#radar','#radar/calendar'];
(async()=>{const b=await chromium.launch();const errs=[];
 const grab=async(file)=>{const p=await (await b.newContext({viewport:{width:1440,height:900}})).newPage();p.on('pageerror',e=>errs.push(file.split('/').pop()+': '+e.message));
  const read=()=>p.evaluate(()=>{const hide=[...document.querySelectorAll('[data-sfb-status],.sfb-views,.sfb-check,.market-map,.risk-chips,.cal-modes')];hide.forEach(x=>x.style.display='none');const t=document.querySelector('main').innerText;hide.forEach(x=>x.style.display='');return t;});
  const go=async h=>{await p.evaluate(x=>{location.hash=x;},h);await p.waitForTimeout(140);};
  await p.goto('file://'+file);await p.waitForTimeout(250);const out={};
  for(const r of ROUTES){await go(r);out[r]=await read();}
  await go('#crisis');const links=await p.$$eval('main a[href^="#crisis/"]',a=>[...new Set(a.map(x=>x.getAttribute('href')))]);
  for(const l of links){await go(l);out[l]=await read();}
  await go('#crisis/breakdown');const tabs=await p.$$eval('[data-tab]',x=>x.map(t=>t.dataset.tab));
  for(const t of tabs){await go('#crisis/breakdown');await p.click(`[data-tab="${t}"]`);await p.waitForTimeout(80);out['tab:'+t]=await read();}
  await go('#news');for(const s of ['supervisory','resolution']){await p.evaluate(s=>navigate(s==="resolution"?"#news/resolution":"#news"),s);await p.waitForTimeout(120);out['news:'+s]=await read();
   const nt=await p.$$eval('[data-tab]',x=>x.map(t=>t.dataset.tab));for(const t of nt){await p.click(`[data-tab="${t}"]`);await p.waitForTimeout(60);out['news:'+s+':'+t]=await read();}}
  await go('#crisis/calendar');const m=await p.$('[data-calendar-mode="month"]');if(m){await m.click();await p.waitForTimeout(100);out['calendar:month']=await read();}
  out.footer=await p.evaluate(()=>document.querySelector('footer').innerText);return out;};
 const o=await grab(A),n=await grab(B);let same=0;
 for(const k of Object.keys(o)){if(o[k]===n[k]){same++;continue;}const x=o[k].split('\n'),y=(n[k]||'(missing)').split('\n');const sx=new Set(x),sy=new Set(y);
  console.log('DIFF  ',k);x.filter(l=>!sy.has(l)).slice(0,5).forEach(l=>console.log('    - '+l.slice(0,160)));y.filter(l=>!sx.has(l)).slice(0,5).forEach(l=>console.log('    + '+l.slice(0,160)));}
 console.log(`${same} of ${Object.keys(o).length} views identical`);console.log('errors',JSON.stringify(errs));await b.close();})();
