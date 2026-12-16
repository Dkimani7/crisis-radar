// Executive tone check (POLICY.md, "Writing for senior management"): every page is read as rendered text; any sentence
// that instructs the reader (starts with an imperative such as Watch, Check, Assess, Rehearse, Consider…) is reported.
// Buttons, links, form controls, navigation and the Workshop (an editing tool) are UI, not content, and are skipped.
// Usage: node tests/tone.js <risk-monitor dir> <scratch dir>
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const W=process.argv[2],SP=process.argv[3]||'/tmp';
const VERBS='Watch|Monitor|Track|Check|Ensure|Consider|Prepare|Test|Rehearse|Review|Confirm|Prove|Validate|Exercise|Ask|Keep|Use|Make sure|Look out|Expect|Prioriti[sz]e|Map|Verify|Plan|Assume|Identify|Assess|Agree|Escalate|Engage|Do not|Don’t|Avoid|Be ready|Focus|Set up|Remember|Note that|Pick|Choose|Select|Click|Tap|Open|Compare|Inject|Stress-test|Run|Simulate|Practise|Practice|Decide|Determine|Demonstrate|Establish|Document|Retain|Validate';
const RX=new RegExp('^(?:'+VERBS+')\\b');
// Labels, not instructions: rating chips ("Watch 8 Dec", "Watch Climate and nature risk" on the SSM priorities rating), the
// "Exercise brief" button text, "Open … →" link text, map attribution and "Open/…" or "Open and upcoming" (adjective).
const LABEL=[/^Watch( flags| \d| [A-Z][A-Za-z-]*( [A-Za-z&-]+){0,4}$)/,/^Exercise brief/,/^Open\b.*→$/,/^Open[\/ ](commercial|and upcoming)/,/^Map boundaries by/];
const SHOULD=/\b(management|HR|the desk|teams?|we|messaging|lines|capital planning[^,.;]*|market guidance)\s+(should|must|need to)\b|\bshould be (agreed|ready|prepared|satisfied)\b|\bshould carry\b/i;
const bad=s=>SHOULD.test(s)||(RX.test(s)&&s.split(' ').length>2||new RegExp('^(?:'+VERBS+'):').test(s))&&!LABEL.some(r=>r.test(s));
const ROUTES=['#home','#signals','#calendar','#news','#news/exec','#news/signals','#news/decisions','#news/organisations','#news/jurisdictions','#news/capital','#news/capital/cet1','#news/capital/p2r','#news/capital/news','#news/ssm/priorities','#news/ssm/exercises','#news/ssm/exercises/imis','#news/ssm/exercises/ad-hoc','#news/mrel','#news/calendar','#news/resolution','#news/recovery','#news/ssm','#news/ssm/priorities','#news/ssm/mrel','#news/ssm/calendar','#news/edis','#news/edis/news','#news/bde','#news/frob','#news/nra','#news/srb/topics','#news/srb/tools','#news/srb/dimensions','#news/srb/consultations','#news/srb/organigram','#news/srb/resolved','#news/srb/other','#radar','#radar/signals','#radar/monitoring','#radar/calendar','#crisis','#crisis/research','#crisis/incidents','#crisis/calendar','#crisis/map','#crisis/wargames','#crisis/signals','#crisis/providers','#crisis/breakdown','#crisis/report'];
(async()=>{const b=await chromium.launch();const found=new Map();const errs=[];let pages=0;
 for(const file of ['dist/Risk Monitor.html','dist/Crisis Management.html']){
  const p=await b.newPage();p.on('pageerror',e=>errs.push(file+': '+e.message));await p.setViewportSize({width:1366,height:900});
  const url='file://'+path.join(W,encodeURI(file));
  const grab=async(where)=>{pages++;const sents=await p.evaluate(()=>{const skip='button,a,label,select,option,input,textarea,nav,summary,script,style,[role=menu],.ws-btn,#workshop,.workshop,[data-ws],dialog#settingsDialog,.wg-act-menu';
    const out=[];const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
    while(n=w.nextNode()){const el=n.parentElement;if(!el||el.closest(skip)||!n.textContent.trim())continue;const cs=getComputedStyle(el);if(cs.display==='none'||cs.visibility==='hidden')continue;
     const blk=el.closest('p,li,dd,td,div,section,article,span');out.push(blk&&blk.querySelector('select')?n.textContent:(blk||el).innerText);}   // a block holding a dropdown would read out its option labels
    return [...new Set(out)].join('\n').split(/(?<=[.;!?])\s+|\n|\s·\s/).map(s=>s.trim()).filter(Boolean);});
   sents.forEach(s=>{if(bad(s)){const k=s.slice(0,160);if(!found.has(k))found.set(k,file.split('/')[1]+' '+where);}});};
  for(const r of ROUTES){await p.goto(url+r);await p.waitForTimeout(350);await grab(r);}
  // Key topics, every topic
  await p.goto(url+'#crisis');await p.waitForTimeout(300);await p.click('[data-key-topics] >> nth=0');await p.waitForTimeout(300);
  const tr=await p.evaluate(()=>[...new Set([...document.querySelectorAll('a[href^="#crisis/"]')].map(a=>a.getAttribute('href')).filter(h=>h.startsWith('#crisis/intelligence/')))]);
  for(const r of tr){await p.goto(url+r);await p.waitForTimeout(300);await grab('Key topics '+r);}
  // Wargames: each topic, each sub-area, and the first case pop-up of each topic
  await p.goto(url+'#crisis/wargames');await p.waitForTimeout(500);
  const topics=await p.evaluate(()=>[...document.querySelectorAll('[data-wg-topic]')].map(a=>a.dataset.wgTopic));
  for(const t of [...new Set(topics)]){await p.click('[data-wg-topic="'+t+'"] >> nth=0');await p.waitForTimeout(250);await grab('#crisis/wargames '+t);
   const subs=await p.evaluate(()=>[...document.querySelectorAll('[data-wg-sub]:not(:disabled)')].map(x=>x.dataset.wgSub));
   for(const s of subs){await p.click('[data-wg-sub="'+s.replace(/"/g,'\\"')+'"] >> nth=0');await p.waitForTimeout(150);await grab('#crisis/wargames '+t+' › '+s);}
   const has=await p.$('.wg-title');if(has){await has.click();await p.waitForTimeout(250);await grab('#crisis/wargames '+t+' card');await p.keyboard.press('Escape');await p.waitForTimeout(100);}}
  // every Wargames card (reference cases and desk items)
  const keys=await p.evaluate(()=>wgIncidents().map(o=>o.key));
  for(const k of keys){const txt=await p.evaluate(k=>{const o=wgIncidents().find(x=>x.key===k);const d=document.createElement('div');d.innerHTML=wgCard(o);d.querySelectorAll('button,a,summary,nav').forEach(x=>x.remove());return d.innerText;},k);
   txt.split(/(?<=[.;!?])\s+|\n/).map(s=>s.trim()).forEach(s=>{if(bad(s)&&!found.has(s.slice(0,160)))found.set(s.slice(0,160),file.split('/')[1]+' card '+k);});}
  await p.close();}
 const lines=[...found].map(([s,w])=>'- ['+w+'] '+s);
 fs.writeFileSync(path.join(SP,'tone-report.md'),'# Executive tone check\n\n'+pages+' page views; '+lines.length+' instruction-style sentences\n\n'+lines.join('\n')+'\n');
 console.log(pages+' page views checked across both files');console.log(lines.slice(0,200).join('\n'));
 console.log(lines.length?'FAIL '+lines.length+' instruction-style sentences (report: '+path.join(SP,'tone-report.md')+')':'PASS no instruction-style sentences on any page');
 console.log(errs.length?'FAIL script errors '+JSON.stringify(errs.slice(0,3)):'PASS no script errors');
 await b.close();process.exit(lines.length||errs.length?1:0);})();
