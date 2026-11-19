// Every view of the original index2.html and the rebuilt page, compared text-for-text.
//   node tests/parity.js <original.html> <new.html>   (prints only the lines that differ)
const {chromium}=require('playwright');
const [A,B]=process.argv.slice(2);
const VIEWS=['home','crisis','crisis/breakdown','crisis/calendar','crisis/intelligence/geopolitics','crisis/intelligence/reputational','crisis/intelligence/cyber%20%26%20fraud','crisis/intelligence/third%20parties','crisis/intelligence/countries','crisis/intelligence/peers','crisis/incident/R45','crisis/incident/R02','crisis/report','news','radar','radar/calendar'];
const TABS=['Geopolitics','Reputational','Cyber & fraud','Third parties','Countries','Peers','Bank incidents','Events calendar','Edition history'];
(async()=>{const b=await chromium.launch();let bad=0;const errs=[];
 const grab=async(file)=>{const p=await (await b.newContext({viewport:{width:1440,height:900}})).newPage();p.on('pageerror',e=>errs.push(file.split('/').pop()+': '+e.message));
  await p.route('**/cdnjs.cloudflare.com/**',r=>r.abort());const out={};
  for(const v of VIEWS){await p.goto('file://'+file+'#'+v);await p.waitForTimeout(120);out[v]=await p.evaluate(()=>document.querySelector('main').innerText);}
  for(const t of TABS){await p.goto('file://'+file+'#crisis/breakdown');await p.waitForTimeout(80);const btn=await p.$(`[data-tab="${t}"]`);if(!btn){out['tab:'+t]='(no tab)';continue;}await btn.click();await p.waitForTimeout(80);out['tab:'+t]=await p.evaluate(()=>document.querySelector('main').innerText);}
  out.footer=await p.evaluate(()=>document.querySelector('footer').innerText);return out;};
 const o=await grab(A),n=await grab(B);
 for(const k of Object.keys(o)){const x=o[k].split('\n'),y=n[k].split('\n');if(o[k]===n[k]){console.log('same  ',k);continue;}
  bad++;console.log('DIFF  ',k);const sx=new Set(x),sy=new Set(y);x.filter(l=>!sy.has(l)).slice(0,6).forEach(l=>console.log('    - '+l.slice(0,150)));y.filter(l=>!sx.has(l)).slice(0,6).forEach(l=>console.log('    + '+l.slice(0,150)));}
 console.log('errors',JSON.stringify(errs));await b.close();})();
