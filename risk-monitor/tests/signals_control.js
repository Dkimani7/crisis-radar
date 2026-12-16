// node tests/signals_control.js <project dir> <out dir>
// All Signals is the one place that controls every item. This test makes each kind of change there and then opens the real pages,
// one by one, to check that the change reaches every section: Front Page, Crisis Management (Executive view, every Key topic in its
// three views, every Incidents group, Calendar, Crisis All Signals in both modes, Wargames), S&R News (every page reachable from its
// navigation) and Regulatory Radar. Each change is then undone and the item checked back on every page it was on.
// Covered: archive · delete with a reason · off one section · move and send to another section · off one page · keep on one page only ·
// edit headline, summary, severity, stream · Front Page lead on and off · research-log copies follow their item · new topics
// (Crisis and S&R) reach every topic choice · section All Signals reach only their own items · the Crisis Management copy ·
// saved in this browser (reader) or into the file (Workshop) · Organiser choices carried over · bad saved data · escaped text ·
// proposed topics (the AI's first draft) feed no page until the desk approves them, approved terms are used, rejected ones never feed ·
// severity criteria edited from All Signals reach every severity label and the Workshop file · Calendars are read in their Schedule
// view, as All Signals reads them · no file or network code in the reader copies and no request leaves the page.
const fs=require('fs'),os=require('os'),path=require('path');
const {chromium}=require('playwright');
(async()=>{const dir=path.resolve(process.argv[2]||path.join(__dirname,'..')),out=process.argv[3]||os.tmpdir();let fails=0,passes=0;const t0=Date.now();
const L=(ok,msg,x)=>{if(ok)passes++;else fails++;console.log((ok?'PASS ':'FAIL ')+msg+(x!==undefined?' '+JSON.stringify(x).slice(0,500):''));};
const RM=path.join(dir,'dist','Risk Monitor.html'),CM=path.join(dir,'dist','Crisis Management.html');
const b=await chromium.launch();const errs=[],net=[];
const helpers=()=>{
 window.__wait=ms=>new Promise(r=>setTimeout(r,ms));
 window.__go=async h=>{if(window.dialog&&dialog.open)dialog.close();const before=location.hash;location.hash=h;if(location.hash===before)render();await __wait(200);};
 window.__grab=()=>{const m=document.getElementById('main');return {keys:[...new Set(asItems(m).map(asIdOf).filter(Boolean))],text:m.innerText};};
 window.__visit=async s=>{if(/calendar/.test(s.h)&&typeof crisisCalendarMode!=='undefined')crisisCalendarMode='schedule';   // read a calendar in its Schedule view, as All Signals does: every dated entry, not one month
  await __go(s.h);
  if(s.kv){const a=document.querySelector('#main [data-kt-view="'+s.kv+'"]');if(a&&a.getAttribute('aria-current')!=='page'){a.click();await __wait(180);}}
  if(s.mode){const a=document.querySelector('#main [data-lib-set="mode"][data-value="'+s.mode+'"]');if(a&&!a.classList.contains('active')){a.click();await __wait(180);}}
  return __grab();};
};
const open=async(file,hash,opts={})=>{const ctx=opts.ctx||await b.newContext({viewport:{width:1440,height:1000}});await ctx.addInitScript(helpers);
 const p=await ctx.newPage();p.on('pageerror',e=>errs.push((opts.tag||'')+e.message));
 p.on('request',r=>{const u=r.url();if(!/^(file|data|about|blob):/.test(u))net.push(u);});
 await p.goto('file://'+encodeURI(file)+(opts.q||'')+hash);await p.waitForTimeout(700);return {ctx,p};};
const nk=s=>s.h+'|'+(s.kv||s.mode||'');

// ---------- 1. reader copy: the full file, choices kept in this browser ----------
let {ctx,p}=await open(RM,'#home');
await p.evaluate(()=>{localStorage.removeItem('risk-monitor.signals');localStorage.removeItem('risk-monitor.signals.topics');localStorage.removeItem('risk-monitor.organiser');});
await p.reload();await p.waitForTimeout(700);
L(await p.evaluate(()=>Object.keys(labels).join()==='home,crisis,news,radar,signals'&&[...document.querySelectorAll('#nav a')].pop().textContent==='All Signals'),'All Signals sits next to Regulatory Radar in the main navigation');
L(await p.evaluate(()=>!/org-btn|data-org-id/.test(document.documentElement.innerHTML)&&typeof orgRules==='undefined'),'the Organiser is gone: All Signals is the only place that controls items');

// every page of every section: Crisis pages from the data, S&R News and Radar by following their own navigation links
const PAGES=await p.evaluate(async()=>{const P=[{h:'#home',sec:'front'},{h:'#crisis',sec:'crisis'}];
 executiveRiskTypes.forEach(t=>['summary','intel','news'].forEach(kv=>P.push({h:topicRoute(t),kv,sec:'crisis'})));
 CTL_INC.forEach(g=>P.push({h:'#crisis/incidents?group='+encodeURIComponent(g),sec:'crisis'}));
 P.push({h:'#crisis/calendar',sec:'crisis'},{h:'#crisis/signals',mode:'overview',sec:'crisis'},{h:'#crisis/signals',mode:'detail',sec:'crisis'},{h:'#crisis/wargames',sec:'crisis'});
 for(const start of ['#news','#radar']){const seen=new Set([start]),q=[start];
  while(q.length&&seen.size<70){const h=q.shift();await __go(h);P.push({h,sec:start.slice(1)});
   document.querySelectorAll('#main a[href^="'+start+'"]').forEach(a=>{const x=a.getAttribute('href').split('?')[0];if(/^#(news|radar)(\/[a-z0-9\/-]*)?$/.test(x)&&!seen.has(x)){seen.add(x);q.push(x);}});}}
 return P;});
L(PAGES.filter(x=>x.sec==='news').length>=15&&PAGES.filter(x=>x.sec==='radar').length>=4,'pages found by following the navigation',{all:PAGES.length,news:PAGES.filter(x=>x.sec==='news').length,radar:PAGES.filter(x=>x.sec==='radar').length});
const sweep=async(list)=>{const m=new Map();for(const s of list)m.set(nk(s),await p.evaluate(s=>__visit(s),s));return m;};
const BASE=await sweep(PAGES);
const on=(M,key)=>PAGES.filter(s=>(M.get(nk(s))||{keys:[]}).keys.includes(key));
const pagesOf=key=>on(BASE,key);
const recheck=async(list)=>sweep(list);
const wgHas=key=>p.evaluate(k=>wgIncidents().some(o=>ctlWgId(o)===k),key);
const rule=key=>p.evaluate(k=>{const r=ctlRules().get(k);return r?JSON.parse(JSON.stringify(r)):null;},key);
const titleOf=key=>p.evaluate(k=>asInfo(k).title,key);
const short=t=>String(t).slice(0,38);
// checks an item is gone from (or back on) every page it was on, by its key and by its headline
async function expectGone(key,list,msg,{text=true,title}={}){const M=await recheck(list),t=short(title||await titleOf(key));
 const still=list.filter(s=>{const g=M.get(nk(s));return g.keys.includes(key)||(text&&(BASE.get(nk(s))||{text:''}).text.includes(t)&&g.text.includes(t));});
 L(list.length>0&&!still.length,msg+' ('+list.length+' pages checked)',still.map(nk).slice(0,8));}
async function expectOn(key,list,msg){const M=await recheck(list),miss=list.filter(s=>!M.get(nk(s)).keys.includes(key));L(list.length>0&&!miss.length,msg+' ('+list.length+' pages checked)',miss.map(nk).slice(0,8));}
const sigUI=async(q)=>{await p.evaluate(()=>{asState.view='flow';asState.open='';asFs['']=AS_F0();});await p.evaluate(()=>__go('#signals'));await p.fill('[data-as-q]',q);await p.waitForTimeout(450);};
const manage=async(key,sel='#main')=>{await p.click(sel+' [data-as-manage="'+key+'"]');await p.waitForTimeout(350);return p.isVisible('[data-as-panel="'+key+'"]');};

// the items used: chosen from the data so the test follows each new edition
const K=await p.evaluate(()=>{const sc=ctlScan('crisis'),fr=ctlScan('front'),nw=ctlScan('news'),rd=ctlScan('radar'),n=k=>(sc.get(k)||new Set()).size,al=[...ctlAliases()];
 const nfs=DB.settings.news_from_signals||[],used=new Set();const take=v=>{if(v)used.add(v);return v;};
 const S1=take((signals.filter(s=>s.frontOrder&&n(s.id)>=3).sort((a,b)=>a.frontOrder-b.frontOrder)[0]||{}).id);
 const S3=take((signals.find(s=>!used.has(s.id)&&!s.frontOrder&&al.some(([,c])=>c===s.id)&&n(s.id)>=2)||{}).id);
 const S2=take((signals.find(s=>!used.has(s.id)&&!s.frontOrder&&!nfs.includes(s.id)&&n(s.id)>=2)||{}).id);
 const S4=take((signals.find(s=>!used.has(s.id)&&!s.frontOrder&&!nfs.includes(s.id))||{}).id);
 const N1=take([...nw.keys()].find(k=>/^pack-/.test(k)&&sc.has(k)&&nw.get(k).size>=1)||[...nw.keys()].find(k=>nw.get(k).size>=2));
 const F=take([...nw.keys()].find(k=>!used.has(k)&&nw.get(k).has('#news/ssm')&&nw.get(k).size>=2));
 const N2=take([...nw.keys()].find(k=>!used.has(k)&&(DB.news||[]).some(x=>x.id===k)&&nw.get(k).has('#news/ssm')));
 const RD1=take([...fr.keys()].find(k=>/^r\d+$/.test(k)));
 const RD2=take((radar.find(x=>!used.has(x.id)&&rd.has(x.id))||{}).id);
 const RD3=take([...rd.keys()].find(k=>!used.has(k)&&rd.get(k).has('#radar/calendar')&&rd.get(k).size>=2)||[...rd.keys()].find(k=>!used.has(k)&&rd.get(k).has('#radar/calendar')));
 const WG=take(wgIncidents().map(ctlWgId).find(k=>ctlIndex().has(k)&&!used.has(k)&&!/^R/.test(k)));
 const INC=take(((crisisEdition.victims||[]).find(v=>!used.has(v.id)&&n(v.id)>=2)||{}).id);
 const LOG=take([...sc.keys()].find(k=>/^A\d+$/.test(k)&&!used.has(k)&&sc.get(k).size>=1));
 return {S1,S2,S3,S4,N1,N2,F,RD1,RD2,RD3,INC,LOG,WG,alias:al.find(([,c])=>c===S3)};});
L(Object.entries(K).every(([k,v])=>!!v),'test items found in every section',K);

// ---------- 2. archive (top-level All Signals) → off every page in every section; Bring back → on them again ----------
{const k=K.S1,list=pagesOf(k),t=await titleOf(k),leads0=await p.evaluate(()=>__go('#home').then(()=>document.querySelectorAll('#main a.front-more').length));
 L(list.some(s=>s.sec==='front')&&list.some(s=>s.h.startsWith('#crisis/intelligence/'))&&list.some(s=>s.h.startsWith('#crisis/incidents')),'archive test item is on the Front Page, Key topics and Incidents',list.map(nk).slice(0,12));const wg0=await wgHas(k);
 await sigUI(k);L(await manage(k),'Manage opens the panel under the row');
 const panel=await p.evaluate(k=>{const el=document.querySelector('[data-as-panel="'+k+'"]');return {secs:[...el.querySelectorAll('[data-as-sec]')].map(i=>i.dataset.asSec),pages:el.querySelectorAll('[data-as-page]').length,front:!!el.querySelector('[data-as-front]'),send:!!el.querySelector('[data-as-send]'),edit:!!el.querySelector('[data-as-edit]')};},k);
 L(panel.secs.includes('front')&&panel.secs.includes('crisis')&&panel.pages>=3&&panel.front&&panel.send&&panel.edit,'the panel shows where it appears (sections and pages), Front Page lead, Send and Edit',panel);
 await p.click('[data-as-panel="'+k+'"] [data-as-act="archive"]');await p.waitForTimeout(500);
 L((await rule(k)||{}).a==='archive','archived: saved',await rule(k));
 L(await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('risk-monitor.signals')||'{}');return Object.values(s).some(r=>r.a==='archive');}),'reader copy: kept in this browser');
 await expectGone(k,list,'archived item is off every page it was on',{title:t});
 if(wg0)L(!(await wgHas(k)),'archived item is out of Wargames');
 L(await p.evaluate(n=>__go('#home').then(()=>document.querySelectorAll('#main a.front-more').length===n-1),leads0),'Front Page has one lead story fewer');
 L(await p.evaluate(()=>__go('#signals').then(()=>/^1\b/.test(document.querySelectorAll('.as-stats .hl-stat')[3].innerText))),'All Signals: Set aside shows 1');
 {const covered=await p.evaluate(k=>((crisisEdition.approval||{}).covers_ids||[]).includes(k),k);
  if(covered){const note=async h=>p.evaluate(h=>__go(h).then(()=>{const n=document.querySelector('.as-word-band');return n?n.innerText:'';}),h);
   const a=await note('#signals'),c=await note('#crisis/signals');
   L(a.includes(short(t).slice(0,24))&&/Archived/.test(a)&&c.includes(short(t).slice(0,24)),'approved wording: All Signals and Crisis All Signals note that the approved headline and summaries predate this change',{a:a.slice(0,160)});
   L(!(await note('#news/signals'))&&!(await note('#radar/signals')),'the note stays off S&R News and Radar, which carry no edition approval');}}
 await p.reload();await p.waitForTimeout(700);await expectGone(k,list.filter(s=>s.sec==='front'||s.h.startsWith('#crisis/incidents')),'still off after the page is reopened',{title:t});
 await p.evaluate(()=>__go('#signals'));await p.click('[data-as-view="aside"]');await p.waitForTimeout(400);
 L(await p.isVisible('[data-as-key="'+k+'"][data-as-act="back"]'),'Set aside lists it with Bring back');
 await p.click('[data-as-key="'+k+'"][data-as-act="back"]');await p.waitForTimeout(500);
 L(!(await rule(k)),'brought back: no rule left');await expectOn(k,list,'brought back on every page it was on');L(await p.evaluate(()=>__go('#signals').then(()=>!document.querySelector('.as-word-band'))),'brought back: the wording note is gone');if(wg0)L(await wgHas(k),'back in Wargames');}

// ---------- 3. delete with a reason from S&R News › All Signals; its research-log copy follows on the Crisis pages ----------
{const k=K.N1,list=pagesOf(k);
 L(list.some(s=>s.sec==='news'),'S&R item is on S&R pages',list.map(nk));
 await p.evaluate(()=>{asView.news='';return __go('#news/signals');});
 const ok=await p.isVisible('#main [data-as-manage="'+k+'"]');L(ok,'S&R All Signals (List): each row has Manage');
 if(ok){await manage(k);await p.fill('[data-as-panel="'+k+'"] .as-p-bin input','test: duplicate');await p.click('[data-as-panel="'+k+'"] .as-p-bin button');await p.waitForTimeout(500);}
 const r=await rule(k);L(r&&r.a==='bin'&&r.c==='test: duplicate','deleted with its reason',r);
 await expectGone(k,list,'deleted item is off every page, S&R and Crisis (research-log copy)');
 const logCopy=await p.evaluate(k=>[...ctlAliases()].filter(([,c])=>c===k).map(([a])=>a),k);
 L(!logCopy.length||await p.evaluate(a=>!(DB.library.log||[]).some(l=>'A'+l.id===a[0]),logCopy),'its research-log copy is out of the data as well',logCopy);
 await p.evaluate(()=>{asView.news='aside';return __go('#news/signals');});
 L(await p.isVisible('[data-as-key="'+k+'"][data-as-act="back"]'),'S&R All Signals › Set aside lists it');
 await p.click('[data-as-key="'+k+'"][data-as-act="back"]');await p.waitForTimeout(500);await p.evaluate(()=>{asView.news='';});
 await expectOn(k,list,'brought back on every page');}

// ---------- 4. off one section: a Radar item off the Front Page only ----------
{const k=K.RD1,list=pagesOf(k),fr=list.filter(s=>s.sec==='front'),rest=list.filter(s=>s.sec!=='front');
 await sigUI(k);await p.click('[data-as-row="'+k+'"] [data-as-lane="front"]');await p.waitForTimeout(500);
 L(((await rule(k))||{offSec:[]}).offSec.includes('front'),'lane: taken off the Front Page');
 await expectGone(k,fr,'off the Front Page');await expectOn(k,rest,'still on its Regulatory Radar pages');
 await sigUI(k);L(await p.evaluate(k=>document.querySelector('[data-as-row="'+k+'"] [data-as-lane="front"]').classList.contains('is-off'),k),'Flow shows the Front Page lane as off');
 await p.click('[data-as-row="'+k+'"] [data-as-lane="front"]');await p.waitForTimeout(500);await expectOn(k,fr,'lane again: back on the Front Page');}

// ---------- 5. move a Crisis signal to S&R News; withdraw ----------
{const k=K.S2,list=pagesOf(k),crisis=list.filter(s=>s.sec==='crisis');
 await sigUI(k);await manage(k);await p.selectOption('[data-as-panel="'+k+'"] [data-as-send] select','news|supervisory');await p.check('[data-as-panel="'+k+'"] [data-as-send] input[name=move]');
 await p.click('[data-as-panel="'+k+'"] [data-as-send] button[type=submit]');await p.waitForTimeout(600);
 const r=await rule(k);L(r&&r.to.length===1&&r.to[0].sec==='news'&&r.offSec.includes('crisis'),'moved: sent to S&R News, out of Crisis',r);
 await expectGone(k,crisis,'moved item is off every Crisis page');
 const nm=await recheck(PAGES.filter(s=>s.sec==='news')),inNews=PAGES.filter(s=>s.sec==='news'&&nm.get(nk(s)).keys.includes(k));
 L(inNews.some(s=>s.h==='#news'||s.h==='#news/ssm'),'moved item is on S&R News pages',inNews.map(nk));
 L(await p.evaluate(k=>{asView.news='';return __go('#news/signals').then(()=>__grab().keys.includes(k));},k),'S&R All Signals lists it (from another section)');
 // the S&R page cannot edit or delete it: only take it off S&R
 await p.evaluate(()=>{asView.news='flow';return __go('#news/signals');});await p.fill('[data-as-q]',k);await p.waitForTimeout(450);
 const sc=await p.evaluate(k=>{const row=document.querySelector('[data-as-row="'+k+'"]');return row?{crisisLane:row.querySelector('[data-as-lane="crisis"]').disabled,frontLane:row.querySelector('[data-as-lane="front"]').disabled,newsLane:row.querySelector('[data-as-lane="news"]').disabled}:null;},k);
 L(sc&&sc.crisisLane&&sc.frontLane&&!sc.newsLane,'S&R All Signals: only the S&R lane can be changed',sc);
 await manage(k);const pn=await p.evaluate(k=>{const el=document.querySelector('[data-as-panel="'+k+'"]');return {edit:!!el.querySelector('[data-as-edit]'),send:!!el.querySelector('[data-as-send]'),secs:[...el.querySelectorAll('[data-as-sec]')].map(i=>i.dataset.asSec),note:/made where it comes from/.test(el.innerText)};},k);
 L(!pn.edit&&!pn.send&&pn.secs.join()==='news'&&pn.note,'S&R panel for a Crisis item: no Edit, no Send, only S&R pages',pn);
 await p.evaluate(()=>{asView.news='';asFs.news=AS_F0();});
 await sigUI(k);await manage(k);await p.click('[data-as-panel="'+k+'"] [data-as-withdraw="0"]');await p.waitForTimeout(500);
 L(!(await rule(k)),'withdrawn: nothing left');await expectOn(k,crisis,'back on every Crisis page');
 const nm2=await recheck(inNews);L(!inNews.some(s=>nm2.get(nk(s)).keys.includes(k)),'and off the S&R pages');}

// ---------- 6. send a Radar item to Crisis › Geopolitics (copy) ----------
{const k=K.RD2;await sigUI(k);await manage(k);await p.selectOption('[data-as-panel="'+k+'"] [data-as-send] select','crisis|Geopolitics');
 await p.click('[data-as-panel="'+k+'"] [data-as-send] button[type=submit]');await p.waitForTimeout(600);
 const geoH=await p.evaluate(()=>topicRoute('Geopolitics')),geo=PAGES.filter(s=>s.h===geoH||s.h==='#crisis/signals');const M=await recheck(geo);
 L(geo.some(s=>M.get(nk(s)).keys.includes(k)),'sent Radar item shows in Crisis (Key topics › Geopolitics or Crisis All Signals)',geo.filter(s=>M.get(nk(s)).keys.includes(k)).map(nk));
 await expectOn(k,pagesOf(k),'still on its Radar pages (a copy, not a move)');
 await sigUI(k);await manage(k);await p.click('[data-as-panel="'+k+'"] [data-as-withdraw="0"]');await p.waitForTimeout(500);
 const M2=await recheck(geo);L(!geo.some(s=>M2.get(nk(s)).keys.includes(k)),'withdrawn: out of Crisis again');}

// ---------- 7. off one page (Preview), Put back ----------
{const k=K.F,list=pagesOf(k),ssm=list.filter(s=>s.h==='#news/ssm'),other=list.filter(s=>s.h!=='#news/ssm');
 await p.evaluate(()=>{asFs['']=AS_F0();asState.view='preview';asState.pv='news';asState.area.main='#news/ssm';asState.open='';return __go('#signals');});
 L(await p.evaluate(()=>document.querySelector('.as-pv-nav [aria-current]').textContent==='S&R News'&&document.querySelector('.as-place h2').textContent==='Supervision › SSM › News'),'Preview: S&R News › Supervision › SSM › News, named as in its navigation');
 await p.click('.as-place [data-as-rm="'+k+'"]');await p.waitForTimeout(500);
 await expectGone(k,ssm,'taken off this page');await expectOn(k,other,'still on its other pages');
 await p.evaluate(()=>{asState.view='preview';return __go('#signals');});L(await p.isVisible('.as-place [data-as-put="'+k+'"]'),'Preview lists it under Taken off this page');
 await p.click('.as-place [data-as-put="'+k+'"]');await p.waitForTimeout(500);await expectOn(k,ssm,'Put back: on the page again');await p.evaluate(()=>{asState.view='flow';});}

// ---------- 8. keep on one Crisis page only ----------
{const k=K.S1,list=pagesOf(k).filter(s=>s.sec==='crisis');await sigUI(k);await manage(k);
 await p.click('[data-as-panel="'+k+'"] .as-p-sec.as-crisis [data-as-only]');await p.waitForTimeout(500);
 const r=await rule(k);L(r&&r.only.length===1,'kept on one Crisis page only',r&&r.only);
 const keep=r.only[0],M=await recheck(list),areaOf=s=>p.evaluate(h=>ctlAreaId(h),s.h);
 const stay=[],gone=[];for(const s of list){(await areaOf(s))===keep?stay.push(s):gone.push(s);}
 L(stay.length>0&&stay.every(s=>M.get(nk(s)).keys.includes(k)),'on that page',stay.map(nk));
 L(gone.length>0&&gone.every(s=>!M.get(nk(s)).keys.includes(k)),'off every other Crisis page',gone.filter(s=>M.get(nk(s)).keys.includes(k)).map(nk));
 await expectOn(k,pagesOf(k).filter(s=>s.sec==='front'),'Front Page unaffected');
 await p.evaluate(()=>{localStorage.removeItem('risk-monitor.signals');ctlMem=null;ctlInvalidate();ctlReapply();render();});await expectOn(k,list,'cleared: back on every Crisis page');}

// ---------- 9. edit headline, summary and severity; the research-log copy follows; text is shown as text ----------
{const k=K.S3,[alias]=K.alias,list=pagesOf(k),t0=await titleOf(k);
 const head='<img src=x onerror="window.__xss=1">Edited headline '+Date.now().toString(36)+' <b>bold</b>';
 await sigUI(k);await manage(k);await p.fill('[data-as-panel="'+k+'"] .as-p-edit input[name=title]',head);await p.fill('[data-as-panel="'+k+'"] .as-p-edit textarea[name=text]','Edited summary for the test.');
 await p.selectOption('[data-as-panel="'+k+'"] .as-p-edit select[name=level]','Critical');await p.click('[data-as-panel="'+k+'"] .as-p-edit button[type=submit]');await p.waitForTimeout(600);
 const r=await rule(k);L(r&&r.ed&&r.ed.title===head&&r.ed.level==='Critical','edit saved',r&&r.ed);
 const M=await recheck(list),miss=list.filter(s=>M.get(nk(s)).keys.includes(k)&&!M.get(nk(s)).text.includes('Edited headline'));
 L(!miss.length,'new headline on every page that shows the item ('+list.length+')',miss.map(nk));
 L(await p.evaluate(()=>window.__xss===undefined&&!document.querySelector('img[src="x"]')),'markup typed into a headline is shown as text, never run');
 L(await p.evaluate(([k,a])=>signals.find(s=>s.id===k).level==='Critical'&&(DB.library.log||[]).find(l=>'A'+l.id===a).headline.includes('Edited headline'),[k,alias]),'severity changed; the research-log copy carries the edit');
 await sigUI(k);await manage(k);await p.click('[data-as-panel="'+k+'"] [data-as-undo]');await p.waitForTimeout(500);
 L(!(await rule(k))&&await titleOf(k)===t0,'Undo edits: original headline back');}

// ---------- 10. S&R stream: Banking Supervision → Resolution ----------
{const k=K.N2;await sigUI(k);await manage(k);await p.check('[data-as-panel="'+k+'"] input[name=stream][value=resolution]');await p.click('[data-as-panel="'+k+'"] .as-p-edit button[type=submit]');await p.waitForTimeout(600);
 L(await p.evaluate(k=>resolutionNews.some(x=>x.id===k)&&!news.some(x=>x.id===k),k),'moved to the Resolution stream in the data');
 await expectGone(k,pagesOf(k).filter(s=>s.h==='#news/ssm'),'off Supervision › SSM › News');
 await sigUI(k);await manage(k);await p.click('[data-as-panel="'+k+'"] [data-as-undo]');await p.waitForTimeout(500);await expectOn(k,pagesOf(k).filter(s=>s.h==='#news/ssm'),'Undo: back in Supervision');}

// ---------- 11. Front Page lead off and on ----------
{const lead=K.S1,newLead=K.S4,fr=PAGES.filter(s=>s.sec==='front'),hasLead=k=>p.evaluate(k=>__go('#home').then(()=>!!document.querySelector('#main a.front-more[href="#crisis/incident/'+k+'"]')),k);
 await sigUI(lead);await manage(lead);await p.click('[data-as-panel="'+lead+'"] [data-as-front]');await p.waitForTimeout(500);
 L(!(await hasLead(lead))&&((await rule(lead))||{}).front==='off','lead story taken off the Front Page');
 await expectOn(lead,pagesOf(lead).filter(s=>s.sec==='crisis').slice(0,6),'still on its Crisis pages');
 await sigUI(newLead);await manage(newLead);await p.click('[data-as-panel="'+newLead+'"] [data-as-front]');await p.waitForTimeout(500);
 L(await hasLead(newLead),'another signal made a lead story on the Front Page');
 await p.evaluate(()=>{localStorage.removeItem('risk-monitor.signals');ctlMem=null;ctlInvalidate();ctlReapply();});L(await hasLead(lead)&&!(await hasLead(newLead)),'cleared: Front Page as published');}

// ---------- 12. section All Signals: Crisis (archive an incident), Radar (off one page) ----------
{const k=K.INC,list=pagesOf(k);await p.evaluate(()=>{asView.crisis='flow';asFs.crisis=AS_F0();return __go('#crisis/signals');});await p.fill('[data-as-q]',k);await p.waitForTimeout(450);
 const lanes=await p.evaluate(()=>({crisis:document.querySelectorAll('#main .as-lane.as-crisis:not([disabled])').length,news:document.querySelectorAll('#main .as-lane.as-news:not([disabled])').length,radar:document.querySelectorAll('#main .as-lane.as-radar:not([disabled])').length}));
 L(lanes.news===0&&lanes.radar===0,'Crisis All Signals: S&R and Radar lanes cannot be changed here',lanes);
 await manage(k);L(await p.evaluate(k=>!document.querySelector('[data-as-panel="'+k+'"] [data-as-send]'),k),'Crisis panel: no Send (moving between sections is done in the main All Signals)');
 await p.click('[data-as-panel="'+k+'"] [data-as-act="archive"]');await p.waitForTimeout(500);await expectGone(k,list,'incident archived from Crisis All Signals: off every page');
 await p.evaluate(()=>{asView.crisis='aside';return __go('#crisis/signals');});await p.click('[data-as-key="'+k+'"][data-as-act="back"]');await p.waitForTimeout(500);await p.evaluate(()=>{asView.crisis='';});await expectOn(k,list,'brought back');}
{const k=K.RD3,list=pagesOf(k),cal=list.filter(s=>s.h==='#radar/calendar');await p.evaluate(()=>{asView.radar='place';asState.area.radar='#radar/calendar';return __go('#radar/signals');});
 L(await p.evaluate(()=>!document.querySelector('.as-pv-nav')&&!!document.querySelector('.as-areas.as-radar')),'Radar All Signals › Placement: its own pages only (no section switcher)');
 await p.click('.as-place [data-as-rm="'+k+'"]');await p.waitForTimeout(500);await expectGone(k,cal,'off Radar › Calendar');const rest=list.filter(s=>s.h!=='#radar/calendar');if(rest.length)await expectOn(k,rest,'still on its other Radar pages');
 await p.evaluate(()=>{asView.radar='place';return __go('#radar/signals');});await p.click('.as-place [data-as-put="'+k+'"]');await p.waitForTimeout(500);await p.evaluate(()=>{asView.radar='';});await expectOn(k,cal,'Put back');}

// ---------- 13. a research-log row of its own ----------
{const k=K.LOG,list=pagesOf(k);await sigUI(k);await manage(k);await p.click('[data-as-panel="'+k+'"] [data-as-act="archive"]');await p.waitForTimeout(500);
 await expectGone(k,list,'research-log row archived: off every page');await p.evaluate(()=>{localStorage.removeItem('risk-monitor.signals');ctlMem=null;ctlInvalidate();ctlReapply();});await expectOn(k,list,'cleared');}

// ---------- 13b. Wargames: an item archived in All Signals leaves the Wargames cases ----------
{const k=K.WG,list=pagesOf(k);L(await wgHas(k),'Wargames item found',k);
 const wgTopics=await p.evaluate(k=>{const o=wgIncidents().find(x=>ctlWgId(x)===k);return [...new Set((o.t2||[]).map(x=>x.split('›')[0]))];},k);
 const onPage=async()=>p.evaluate(async([k,ts])=>{const r=[];for(const t of ts){wgView.topic=t;await __go('#crisis/wargames');r.push(__grab().keys.includes(k));}return r;},[k,wgTopics]);
 const before=await onPage();L(before.some(Boolean),'shown on its Wargames topic pages',{wgTopics,before});
 await sigUI(k);await manage(k);await p.click('[data-as-panel="'+k+'"] [data-as-act="archive"]');await p.waitForTimeout(500);
 L(!(await wgHas(k))&&(await onPage()).every(x=>!x),'archived: out of every Wargames topic');if(list.length)await expectGone(k,list,'and off every other page');
 await p.evaluate(()=>{localStorage.removeItem('risk-monitor.signals');ctlMem=null;ctlInvalidate();ctlReapply();});L(await wgHas(k)&&(await onPage()).some(Boolean),'cleared: back in Wargames');}

// ---------- 13c. on and off for a section or page, from every view, and the same state shown in all of them ----------
const clear=()=>p.evaluate(()=>{localStorage.removeItem('risk-monitor.signals');ctlMem=null;ctlInvalidate();ctlReapply();});
const laneOf=(k,s)=>p.evaluate(([k,s])=>{const b=document.querySelector('[data-as-row="'+k+'"] [data-as-lane="'+s+'"]');return b?b.className.replace(/.*is-(on|off|na).*/,'$1')+(b.disabled?' disabled':''):'';},[k,s]);
{// add to S&R News from a Flow lane; it shows in S&R, in Preview and as ticked in the panel; untick in the panel withdraws it
 const k=K.S2;await sigUI(k);L(await laneOf(k,'news')==='na','Flow: S&R lane shows the Crisis signal is not in S&R');
 await p.click('[data-as-row="'+k+'"] [data-as-lane="news"]');await p.waitForTimeout(600);
 const r=await rule(k);L(r&&r.to.length===1&&r.to[0].sec==='news'&&!r.offSec.length,'Flow lane: added to S&R News (a copy; still in Crisis)',r&&r.to);
 await sigUI(k);L(await laneOf(k,'news')==='on','Flow: S&R lane now on');
 const nm=await recheck(PAGES.filter(s=>s.sec==='news'));L(PAGES.some(s=>s.sec==='news'&&nm.get(nk(s)).keys.includes(k)),'added item is on an S&R page');
 await expectOn(k,pagesOf(k).filter(s=>s.sec==='crisis').slice(0,5),'and still on its Crisis pages');
 const pv=await p.evaluate(k=>{asState.view='preview';asState.pv='news';return __go('#signals').then(async()=>{for(const b of document.querySelectorAll('.as-areas [data-as-area]')){b.click();await __wait(150);if(__grab().keys.includes(k)||document.querySelector('.as-place [data-as-row="'+k+'"]'))return true;}return false;});},k);
 L(pv,'Preview › S&R News lists it on its page');
 await sigUI(k);await manage(k);L(await p.evaluate(k=>document.querySelector('[data-as-panel="'+k+'"] [data-as-sec="news"]').checked,k),'panel: S&R News ticked');
 await p.click('[data-as-panel="'+k+'"] [data-as-sec="news"]');await p.waitForTimeout(600);
 L(!(await rule(k)),'panel: unticking S&R News withdraws it');const nm2=await recheck(PAGES.filter(s=>s.sec==='news'));L(!PAGES.some(s=>s.sec==='news'&&nm2.get(nk(s)).keys.includes(k)),'off every S&R page again');
 await sigUI(k);L(await laneOf(k,'news')==='na','Flow lane back to not in S&R');}
{// Front Page: a lane adds a signal as a lead story, the same lane takes it off
 const k=K.S4,lead=()=>p.evaluate(k=>__go('#home').then(()=>!!document.querySelector('#main a.front-more[href="#crisis/incident/'+k+'"]')),k);
 await sigUI(k);await p.click('[data-as-row="'+k+'"] [data-as-lane="front"]');await p.waitForTimeout(600);L(await lead()&&((await rule(k))||{}).front==='on','Front Page lane adds it as a lead story');
 await sigUI(k);await manage(k);L(await p.evaluate(k=>document.querySelector('[data-as-panel="'+k+'"] [data-as-front]').checked&&document.querySelector('[data-as-panel="'+k+'"] [data-as-sec="front"]').checked,k),'panel shows it as lead and on the Front Page');
 await p.click('[data-as-row="'+k+'"] [data-as-lane="front"]');await p.waitForTimeout(600);L(!(await lead())&&!(await rule(k)),'the same lane takes it off again');}
{// a section switched off in Flow; Preview lists it as taken off; Put back there restores that page only; the panel agrees; ticking the rest clears it
 const k=K.S1,crisis=pagesOf(k).filter(s=>s.sec==='crisis');await sigUI(k);await p.click('[data-as-row="'+k+'"] [data-as-lane="crisis"]');await p.waitForTimeout(600);
 L(((await rule(k))||{offSec:[]}).offSec.includes('crisis'),'Flow lane: off Crisis');await expectGone(k,crisis,'off every Crisis page');
 const area=await p.evaluate(h=>ctlAreaId(h),crisis[0].h);
 await p.evaluate(a=>{asState.view='preview';asState.pv='crisis';asState.area.main=a;return __go('#signals');},area);
 L(await p.isVisible('.as-place [data-as-put="'+k+'"]'),'Preview lists it under Taken off this page');
 await p.click('.as-place [data-as-put="'+k+'"]');await p.waitForTimeout(600);
 const r=await rule(k);L(r&&!r.offSec.includes('crisis')&&!r.off.includes(area)&&r.off.length>=1,'Put back: on this page, still off the other Crisis pages',r&&{off:r.off,offSec:r.offSec});
 const M=await recheck(crisis);const back=crisis.filter(s=>M.get(nk(s)).keys.includes(k));
 L(back.length>0&&back.every(s=>s.h===crisis[0].h||nk(s).startsWith(crisis[0].h)),'only that page shows it',back.map(nk));
 await sigUI(k);L(await laneOf(k,'crisis')==='on'&&await p.evaluate(k=>/Off some pages/.test(document.querySelector('[data-as-row="'+k+'"]').innerText),k),'Flow: Crisis lane on, marked Off some pages');
 await manage(k);const boxes=await p.evaluate(([k,a])=>[...document.querySelectorAll('[data-as-panel="'+k+'"] .as-p-sec.as-crisis [data-as-page]')].map(i=>[i.dataset.asPage===a,i.checked,i.dataset.asPage]),[k,area]);
 L(boxes.length>1&&boxes.every(([me,c,a])=>me===c),'panel: that page ticked, the others unticked',boxes);
 for(let i=0;i<10;i++){const b=await p.$('[data-as-panel="'+k+'"] .as-p-sec.as-crisis [data-as-page]:not(:checked)');if(!b)break;await b.click();await p.waitForTimeout(450);}
 L(!(await rule(k)),'ticking the other pages clears it');await expectOn(k,crisis,'on every Crisis page again');}
{// Key topics: the panel adds a Crisis signal to a Key topics page it is not on; unticking takes it off again
 const k=K.S2;await sigUI(k);await manage(k);const t=await p.evaluate(k=>{const i=document.querySelector('[data-as-panel="'+k+'"] [data-as-addkt]');return i?i.dataset.asAddkt:'';},k);L(!!t,'panel offers Key topics pages it is not on',t);
 await p.click('[data-as-panel="'+k+'"] [data-as-addkt="'+t+'"]');await p.waitForTimeout(700);
 const h=await p.evaluate(t=>topicRoute(t),t),kt=PAGES.filter(s=>s.h===h);const M=await recheck(kt);
 L(kt.some(s=>M.get(nk(s)).keys.includes(k)),'added to Key topics › '+t,kt.filter(s=>M.get(nk(s)).keys.includes(k)).map(nk));
 const pv=await p.evaluate(([k,h])=>{asState.view='preview';asState.pv='crisis';asState.area.main=h;return __go('#signals').then(()=>!!document.querySelector('.as-place [data-as-row="'+k+'"]'));},[k,h]);L(pv,'Preview › Key topics › '+t+' lists it');
 await sigUI(k);await manage(k);await p.click('[data-as-panel="'+k+'"] [data-as-page="'+h+'"]');await p.waitForTimeout(700);
 const M2=await recheck(kt);L(!kt.some(s=>M2.get(nk(s)).keys.includes(k))&&!(await rule(k)),'unticked: off that page and nothing left');}
{// a section's Placement and the main Preview show the same state
 const k=K.F;await p.evaluate(()=>{asView.news='place';asState.area.news='#news/ssm';return __go('#news/signals');});await p.click('.as-place [data-as-rm="'+k+'"]');await p.waitForTimeout(600);
 const pv=await p.evaluate(k=>{asFs['']=AS_F0();asState.view='preview';asState.pv='news';asState.area.main='#news/ssm';return __go('#signals').then(()=>!!document.querySelector('.as-place [data-as-put="'+k+'"]'));},k);
 L(pv,'taken off in S&R › Placement: the main Preview shows it taken off');
 await p.click('.as-place [data-as-put="'+k+'"]');await p.waitForTimeout(600);
 L(await p.evaluate(k=>{asView.news='place';asState.area.news='#news/ssm';return __go('#news/signals').then(()=>!!document.querySelector('.as-place [data-as-rm="'+k+'"]'));},k),'put back in the main Preview: live again in S&R › Placement');
 await p.evaluate(()=>{asView.news='';});await clear();}

// ---------- 13d. filters: on and off in every view, kept when switching views, one set per page ----------
{await p.evaluate(()=>{asFs['']=AS_F0();asState.view='flow';return __go('#signals');});
 const n0=await p.evaluate(()=>document.querySelector('.as-flow .sectionhead .meta').textContent);
 await p.selectOption('[data-as-f="sev"]','High');await p.waitForTimeout(300);await p.selectOption('[data-as-f="topic"]','Geopolitics');await p.waitForTimeout(400);
 const fl=await p.evaluate(()=>({meta:document.querySelector('.as-flow .sectionhead .meta').textContent,clear:(document.querySelector('[data-as-clear]')||{}).textContent||''}));
 L(fl.meta!==n0&&/2 on/.test(fl.clear),'Flow: two filters on, the list narrows and Clear filters shows them',{n0,...fl});
 const pvN=()=>p.evaluate(()=>[...document.querySelectorAll('.as-areas [data-as-area] small')].reduce((a,x)=>a+ +x.textContent,0));
 await p.click('[data-as-view="preview"]');await p.waitForTimeout(500);
 const pf=await p.evaluate(()=>({sev:document.querySelector('[data-as-f="sev"]').value,topic:document.querySelector('[data-as-f="topic"]').value,clear:!!document.querySelector('[data-as-clear]')}));
 L(pf.sev==='High'&&pf.topic==='Geopolitics'&&pf.clear,'Preview: the same filters are shown and on',pf);const nf=await pvN();
 await p.click('[data-as-view="aside"]');await p.waitForTimeout(400);L(await p.evaluate(()=>document.querySelector('[data-as-f="sev"]').value==='High'&&!!document.querySelector('[data-as-clear]')),'Set aside: the same filters are shown and on');
 await p.click('[data-as-clear]');await p.waitForTimeout(400);L(await p.evaluate(()=>!document.querySelector('[data-as-clear]')&&document.querySelector('[data-as-f="sev"]').value===''),'Clear filters turns them all off');
 await p.click('[data-as-view="preview"]');await p.waitForTimeout(500);const nAll=await pvN();L(nAll>nf,'Preview counts: fewer with filters on, all with them off',{filtered:nf,all:nAll});
 await p.click('[data-as-view="flow"]');await p.waitForTimeout(400);L(await p.evaluate(n=>document.querySelector('.as-flow .sectionhead .meta').textContent===n,n0),'Flow: back to the full list');
 await p.selectOption('[data-as-f="sec"]','news');await p.waitForTimeout(400);await p.click('[data-as-view="preview"]');await p.waitForTimeout(500);
 L(await p.evaluate(()=>document.querySelector('.as-pv-nav [aria-current]').textContent==='S&R News'),'Section filter S&R News: Preview opens on S&R News');
 await p.click('[data-as-pv="radar"]');await p.waitForTimeout(400);await p.click('[data-as-view="flow"]');await p.waitForTimeout(400);
 L(await p.evaluate(()=>document.querySelector('[data-as-f="sec"]').value==='radar'),'choosing Radar in Preview carries to the Flow section filter');
 await p.selectOption('[data-as-f="topic"]','Geopolitics');await p.waitForTimeout(300);
 const sep=await p.evaluate(()=>{asView.news='flow';return __go('#news/signals').then(()=>({topic:document.querySelector('[data-as-f="topic"]').value,clear:!!document.querySelector('[data-as-clear]'),rows:document.querySelectorAll('#main [data-as-row]').length}));});
 L(sep.topic===''&&!sep.clear&&sep.rows>0,'S&R All Signals keeps its own filters (none on)',sep);
 await p.evaluate(()=>{asFs['']=AS_F0();asView.news='';return __go('#news/signals');});await p.fill('#main [data-sec-q]','SREP');await p.waitForTimeout(500);
 await p.click('[data-as-sview="news:flow"]');await p.waitForTimeout(400);L(await p.evaluate(()=>document.querySelector('[data-as-q]').value==='SREP'),'S&R: search typed in List carries to Flow');
 await p.fill('[data-as-q]','resolution');await p.waitForTimeout(500);await p.click('[data-as-sview="news:"]');await p.waitForTimeout(400);
 L(await p.evaluate(()=>document.querySelector('#main [data-sec-q]').value==='resolution'),'and back from Flow to List');
 await p.evaluate(()=>{secState.news.q='';asFs.news=AS_F0();asView.crisis='';return __go('#crisis/signals');});
 await p.evaluate(()=>{const b=document.querySelector('#main [data-lib-set="mode"][data-value="detail"]');if(b)b.click();});await p.waitForTimeout(300);await p.fill('#main [data-lib-q]','Redsys');await p.waitForTimeout(500);
 await p.click('[data-as-sview="crisis:flow"]');await p.waitForTimeout(400);L(await p.evaluate(()=>document.querySelector('[data-as-q]').value==='Redsys'&&document.querySelectorAll('#main [data-as-row]').length>0),'Crisis: search carries from the signal list to Flow');
 await p.click('#main [data-lib-set="mode"][data-value="detail"]');await p.waitForTimeout(400);L(await p.evaluate(()=>!asView.crisis&&(document.querySelector('#main [data-lib-q]')||{}).value==='Redsys'),'and back to the signal list');
 await p.evaluate(()=>{libState.q='';asFs.crisis=AS_F0();});}

// ---------- 14. scope: a section page cannot reach another section's items ----------
{const k=K.S4;const before=await rule(k);
 await p.evaluate(()=>__go('#news/signals'));
 await p.evaluate(k=>{const m=document.getElementById('main');m.insertAdjacentHTML('beforeend','<button id="fake1" data-as-lane="crisis" data-key="'+k+'" data-as-scope="news">x</button><button id="fake2" data-as-key="'+k+'" data-as-act="archive" data-as-scope="radar">y</button><form id="fake3" data-as-edit="'+k+'" data-as-scope="news"><input name="title" value="hacked"><button>z</button></form>');},k);
 await p.click('#fake1');await p.waitForTimeout(300);await p.evaluate(()=>{const f=document.querySelector('#fake3');if(f)f.requestSubmit();});await p.waitForTimeout(300);
 L(JSON.stringify(await rule(k))===JSON.stringify(before)&&await titleOf(k)!=='hacked','S&R page: a Crisis item cannot be taken out of Crisis or edited from there');
 await p.evaluate(()=>__go('#radar/signals'));await p.evaluate(k=>document.getElementById('main').insertAdjacentHTML('beforeend','<button id="fake2" data-as-key="'+k+'" data-as-act="archive" data-as-scope="radar">y</button>'),k);await p.click('#fake2');await p.waitForTimeout(400);
 const r=await rule(k);L(!r||!r.a,'Radar page: archiving a Crisis item only takes it off Radar, never archives it',r);
 await p.evaluate(()=>{localStorage.removeItem('risk-monitor.signals');ctlMem=null;ctlInvalidate();ctlReapply();});
 for(const [h,sec] of [['#news/signals','news'],['#radar/signals','radar']]){const own=await p.evaluate(([h,sec])=>{asView[sec]='flow';asFs[sec]=AS_F0();return __go(h).then(()=>{const rows=[...document.querySelectorAll('#main [data-as-row]')].map(r=>r.dataset.asRow);return {n:rows.length,ok:rows.every(k=>asRows(sec).some(v=>v.key===k&&v.feeds.has(sec)))};});},[h,sec]);
  L(own.n>0&&own.ok,sec+' All Signals lists only items that reach '+sec,own);await p.evaluate(s=>{asView[s]='';},sec);}}

// ---------- 15. topics: a new Crisis topic and a new S&R topic reach every topic choice ----------
{const name='Test topic tankers',sr='Test SR topic';
 await p.evaluate(()=>__go('#signals'));await p.click('[data-as-topic-new]');await p.waitForTimeout(300);
 await p.fill('.as-t-form input[name=name]','Geopolitics');await p.selectOption('.as-t-form select[name=where]','crisis|Geopolitics');await p.click('.as-t-form button[type=submit]');await p.waitForTimeout(400);
 L(/established topic/.test(await p.textContent('dialog .set-msg[role=status]')),'an established topic name is refused');
 await p.fill('.as-t-form input[name=name]',name);await p.selectOption('.as-t-form select[name=where]','crisis|Geopolitics');await p.fill('.as-t-form input[name=terms]','tanker | Hormuz | shipping');await p.click('.as-t-form button[type=submit]');await p.waitForTimeout(600);
 L(await p.evaluate(n=>(DB.topics||[]).some(t=>t.name===n&&t.parent==='Geopolitics'&&t.status!=='retired'),name),'Crisis topic added to the monitored topics');
 await p.fill('.as-t-form input[name=name]',name);await p.selectOption('.as-t-form select[name=where]','crisis|Geopolitics');await p.click('.as-t-form button[type=submit]');await p.waitForTimeout(400);
 L(/already a topic/.test(await p.textContent('dialog .set-msg[role=status]')),'a duplicate topic is refused');
 await p.evaluate(()=>dialog.close());await p.evaluate(()=>__go('#signals'));
 L(await p.evaluate(n=>[...document.querySelectorAll('[data-as-f="topic"] option')].some(o=>o.value===n),name),'All Signals topic filter offers it');
 await p.selectOption('[data-as-f="topic"]',name);await p.waitForTimeout(400);L(await p.evaluate(()=>document.querySelectorAll('#main .as-row').length>0),'filtering by it finds matching items');
 await p.selectOption('[data-as-f="topic"]','');await p.waitForTimeout(300);
 L(await p.evaluate(n=>__visit({h:topicRoute('Geopolitics'),kv:'news'}).then(g=>g.text.includes(n)),name),'Key topics › Geopolitics shows it');
 await sigUI(K.S2);await manage(K.S2);L(await p.evaluate(([k,n])=>[...document.querySelectorAll('[data-as-panel="'+k+'"] input[name=tp]')].some(i=>i.value===n),[K.S2,name]),'the Edit form offers it as a topic for an item');
 await p.evaluate(()=>{asView.news='';return __go('#news/signals');});await p.click('#main [data-as-topic-new]');await p.waitForTimeout(300);
 L(await p.evaluate(()=>[...document.querySelectorAll('.as-t-form select[name=where] optgroup')].map(o=>o.label).join()==='S&R News'),'S&R All Signals: a new topic can sit in S&R News only');
 await p.fill('.as-t-form input[name=name]',sr);await p.fill('.as-t-form input[name=terms]','SREP | supervisory');await p.click('.as-t-form button[type=submit]');await p.waitForTimeout(600);await p.evaluate(()=>dialog.close());
 const chips=await p.evaluate(n=>Promise.all(['#news','#news/ssm'].map(h=>__go(h).then(()=>[...document.querySelectorAll('#main .as-tchip')].filter(c=>c.textContent.includes(n)).length))),sr);
 L(chips.some(n=>n>0),'S&R topic shows as a tag on matching S&R items',chips);
 L(await p.evaluate(n=>{asView.news='flow';return __go('#news/signals').then(()=>[...document.querySelectorAll('[data-as-f="topic"] option')].some(o=>o.value===n));},sr),'S&R All Signals topic filter offers it');
 await p.evaluate(()=>{asView.news='';return __go('#signals');});await p.click('[data-as-topic-new]');await p.waitForTimeout(300);
 await p.click('.as-t-list [data-as-topic-retire="'+name+'"]');await p.waitForTimeout(500);
 L(await p.evaluate(n=>!(DB.topics||[]).some(t=>t.name===n&&t.status!=='retired'),name),'Retire takes the topic out');await p.evaluate(()=>dialog.close());
 L(await p.evaluate(n=>__go('#signals').then(()=>![...document.querySelectorAll('[data-as-f="topic"] option')].some(o=>o.value===n)),name),'and out of the topic filter');
 await p.evaluate(()=>{localStorage.removeItem('risk-monitor.signals.topics');ctlTopicMem=null;ctlInvalidate();ctlReapply();});}

// ---------- 15b. proposed topics: the AI's first draft feeds nothing until the desk approves it (POLICY P10, §3c) ----------
{await p.evaluate(()=>{localStorage.removeItem('risk-monitor.signals.topics');ctlTopicMem=null;ctlInvalidate();ctlReapply();});
 let pr=await p.evaluate(()=>asProposals(['crisis','news','radar']).map(t=>({sec:t.sec,name:t.name,parent:t.parent,terms:t.terms})));
 if(!pr.some(t=>t.sec==='crisis')||!pr.some(t=>t.sec!=='crisis')){   // no draft in this edition's data: one is made in browser storage, read the same way
  await p.evaluate(()=>{const l=JSON.parse(localStorage.getItem('risk-monitor.signals.topics')||'[]');
   l.push({sec:'crisis',name:'Test proposed crisis',parent:'Third parties',terms:['outage'],status:'proposed'},{sec:'radar',name:'Test proposed radar',parent:'Supervisory',terms:['DORA'],status:'proposed'});
   localStorage.setItem('risk-monitor.signals.topics',JSON.stringify(l));ctlTopicMem=null;ctlInvalidate();ctlReapply();});
  pr=await p.evaluate(()=>asProposals(['crisis','news','radar']).map(t=>({sec:t.sec,name:t.name,parent:t.parent,terms:t.terms})));}
 const P=pr.find(t=>t.sec==='crisis'),Q=pr.find(t=>t.sec!=='crisis');L(!!P&&!!Q,'proposed topics are read from the data (Crisis and another section)',pr.map(t=>t.sec+': '+t.name));
 const off=n=>p.evaluate(async n=>{await __go('#signals');return {live:(DB.topics||[]).some(t=>t.name===n&&ctlTopicLive(t)),mon:monTopics().some(t=>t.name===n),term:['crisis','news','radar'].some(s=>ctlTermTopics(s).some(([x])=>x===n)),
  filter:[...document.querySelectorAll('[data-as-f="topic"] option')].some(o=>o.value===n)};},n);
 for(const t of [P,Q]){const o=await off(t.name);L(!o.live&&!o.mon&&!o.term&&!o.filter,'proposed "'+t.name+'" feeds no topic list, retrieval, tag or filter',o);}
 const ktOn=(n,parent)=>p.evaluate(([n,parent])=>Promise.all(['intel','news'].map(kv=>__visit({h:topicRoute(parent),kv}).then(g=>g.text.includes(n)))),[n,parent]);
 if(P.parent&&(await p.evaluate(x=>executiveRiskTypes.includes(x),P.parent)))L((await ktOn(P.name,P.parent)).every(x=>!x),'proposed "'+P.name+'" is not on Key topics › '+P.parent);
 await p.evaluate(()=>__go('#signals'));const band=await p.evaluate(()=>(document.querySelector('#main .as-prop-band')||{}).innerText||'');
 L(new RegExp(pr.length+' proposed topic').test(band),'All Signals shows the proposals awaiting approval',band);
 const sb=await p.evaluate(s=>{asView[s]='';return __go('#'+s+'/signals').then(()=>{const b=document.querySelector('#main .as-prop-band');if(!b)return null;b.click();return [...document.querySelectorAll('[data-as-prop-item]')].map(li=>li.dataset.sec);});},Q.sec);
 L(sb&&sb.length&&sb.every(x=>x===Q.sec),'a section All Signals lists only its own proposals',sb);await p.evaluate(()=>dialog.close());
 await p.evaluate(()=>__go('#signals'));await p.click('#main .as-prop-band');await p.waitForTimeout(400);
 const li=n=>'[data-as-prop-item][data-name="'+n.replace(/"/g,'\\"')+'"]';
 L(await p.evaluate(s=>{const e=document.querySelector(s+' .as-prop-ev');return !!e&&/Would collect|No item/.test(e.innerText);},li(P.name)),'each proposal shows what it would collect in the file');
 const terms=(P.terms||[]).slice(0,2).concat(['zzqqtest']).join(' | ');
 await p.fill(li(P.name)+' [data-as-prop-terms]',terms);await p.click(li(P.name)+' [data-as-prop="approve"]');await p.waitForTimeout(700);
 const a=await p.evaluate(n=>{const t=(DB.topics||[]).find(t=>t.name===n);return t&&{st:t.status,terms:t.terms};},P.name);
 L(a&&a.st==='active'&&a.terms.includes('zzqqtest'),'Approve: the Crisis proposal becomes a live topic, with the terms as changed',a);
 await p.click(li(Q.name)+' [data-as-prop="reject"]');await p.waitForTimeout(600);await p.evaluate(()=>dialog.close());
 L(await p.evaluate(n=>ctlTopicList().some(t=>t.name===n&&t.status==='rejected')&&!asProposals(['crisis','news','radar']).some(t=>t.name===n),Q.name),'Reject: the proposal is kept as a record and leaves the list');
 await p.reload();await p.waitForTimeout(700);
 const o1=await off(P.name),o2=await off(Q.name);L(o1.live&&o1.mon&&o1.filter&&!o2.live&&!o2.filter&&!o2.term,'after reopening: the approved topic is live everywhere, the rejected one nowhere',{o1,o2});
 if(await p.evaluate(x=>executiveRiskTypes.includes(x),P.parent))L((await ktOn(P.name,P.parent)).some(x=>x),'the approved topic is on Key topics › '+P.parent);
 await p.evaluate(()=>{localStorage.removeItem('risk-monitor.signals.topics');ctlTopicMem=null;ctlInvalidate();ctlReapply();});
 L(await p.evaluate(()=>asProposals(['crisis','news','radar']).length)===pr.length||pr.some(t=>/^Test proposed/.test(t.name)),'clearing the browser choices brings the proposals back for decision');}

// ---------- 15c. severity criteria: the wording for each level is data, edited in All Signals and shown with every severity ----------
{await p.evaluate(()=>{localStorage.removeItem('risk-monitor.signals.criteria');ctlCritMem=null;ctlInvalidate();return __go('#signals');});
 const C0=await p.evaluate(()=>ctlCriteria());L(['Critical','High','Watch','Low'].every(l=>C0[l]&&C0[l].text.length>20&&C0[l].where==='default'),'each level has a definition (default wording)');
 L(await p.evaluate(()=>['#signals','#crisis/signals','#news/signals','#radar/signals'].every(h=>{location.hash=h;render();return !!document.querySelector('#main [data-as-crit]');})),'Severity criteria opens from every All Signals page');
 await p.evaluate(()=>__go('#signals'));await p.click('#main [data-as-crit]');await p.waitForTimeout(300);
 await p.fill('[data-as-crit-form][data-level="Watch"] textarea','short');await p.click('[data-as-crit-form][data-level="Watch"] button[type=submit]');await p.waitForTimeout(300);
 L(/at least 20/.test(await p.textContent('dialog .set-msg[role=status]'))&&(await p.evaluate(()=>ctlCriteria().Watch.where))==='default','a definition that is too short is refused');
 const W='Test wording: a credible threat not yet confirmed <img src=x onerror="window.__x=1">, or a dated decision.';
 await p.fill('[data-as-crit-form][data-level="Watch"] textarea',W);await p.click('[data-as-crit-form][data-level="Watch"] button[type=submit]');await p.waitForTimeout(400);
 L(await p.evaluate(w=>ctlCriteria().Watch.text===w&&ctlCriteria().Watch.where==='browser'&&JSON.parse(localStorage.getItem('risk-monitor.signals.criteria')).Watch.text===w,W),'Save: the Watch definition is saved in this browser');
 await p.evaluate(()=>dialog.close());await p.reload();await p.waitForTimeout(700);
 const tips=await p.evaluate(async w=>{const out=[];for(const h of ['#crisis/incidents?group=ALL','#crisis/wargames']){await __go(h);out.push([...document.querySelectorAll('#main [title]')].some(e=>e.title==='Watch: '+w));}return out;},W);
 L(tips.every(Boolean),'after reopening, Watch (and research-log Medium) labels on the pages carry the new wording',tips);
 const wk=await p.evaluate(()=>{const v=[...ctlIndex().values()].map(it=>ctlView(it)).find(v=>v.kind==='signal'&&v.sev==='Watch');return v&&v.key;});
 if(wk){await sigUI(wk);await manage(wk);L(await p.evaluate(([k,w])=>{const n=document.querySelector('[data-as-panel="'+k+'"] .as-crit-note');return !!n&&n.textContent.includes(w)&&!n.querySelector('img');},[wk,W]),'the Manage panel shows the criteria of the item’s level, as text');}
 L(await p.evaluate(()=>!window.__x&&!document.querySelector('dialog img,.as-crit-note img')),'criteria text is shown as text, never as markup');
 await p.evaluate(()=>__go('#signals'));await p.click('#main [data-as-crit]');await p.waitForTimeout(300);await p.click('[data-as-crit-reset="Watch"]');await p.waitForTimeout(400);await p.evaluate(()=>dialog.close());
 L(await p.evaluate(()=>ctlCriteria().Watch.where==='default'&&!JSON.parse(localStorage.getItem('risk-monitor.signals.criteria')||'{}').Watch),'Default wording restores the original definition');
 await p.evaluate(()=>{localStorage.setItem('risk-monitor.signals.criteria','{bad');ctlCritMem=null;ctlInvalidate();});L(await p.evaluate(()=>ctlCriteria().High.where==='default'),'broken saved criteria fall back to the default wording');
 await p.evaluate(()=>{localStorage.removeItem('risk-monitor.signals.criteria');ctlInvalidate();});}

// ---------- 16. saved data that is broken, unknown or from the Organiser ----------
{await p.evaluate(()=>localStorage.setItem('risk-monitor.signals','{not json'));await p.reload();await p.waitForTimeout(700);
 L(await p.evaluate(()=>__go('#signals').then(()=>document.querySelectorAll('#main .as-row').length>0)),'broken saved data: the page still works');
 await p.evaluate(k=>localStorage.setItem('risk-monitor.signals',JSON.stringify({ZZZ999:{a:'archive'},[k]:{a:'explode',off:'#home'}})),K.S4);await p.reload();await p.waitForTimeout(700);
 L(await p.evaluate(k=>!ctlRules().has('ZZZ999')||!ctlIndex().has('ZZZ999'),K.S4)&&((await rule(K.S4))||{a:''}).a==='','unknown items and unknown actions are ignored');
 await p.evaluate(k=>{localStorage.removeItem('risk-monitor.signals');localStorage.setItem('risk-monitor.organiser',JSON.stringify({[k]:{a:'archive',d:'2026-12-15'}}));},K.S2);await p.reload();await p.waitForTimeout(700);
 L(((await rule(K.S2))||{}).a==='archive','Organiser choice carried over (archived)');
 await expectGone(K.S2,pagesOf(K.S2).filter(s=>s.sec==='crisis').slice(0,6),'and applied on the pages');
 await sigUI(K.S2);await p.evaluate(()=>__go('#signals'));await p.click('[data-as-view="aside"]');await p.waitForTimeout(300);
 await p.click('[data-as-key="'+K.S2+'"][data-as-act="back"]');await p.waitForTimeout(500);
 L(await p.evaluate(()=>localStorage.getItem('risk-monitor.organiser')===null&&localStorage.getItem('risk-monitor.signals')!==null),'the first change moves the Organiser choices to All Signals');
 await p.evaluate(()=>{localStorage.removeItem('risk-monitor.signals');});}
await ctx.close();

// ---------- 17. the Crisis Management copy ----------
{({ctx,p}=await open(CM,'#signals',{tag:'crisis copy: '}));await p.evaluate(()=>localStorage.removeItem('risk-monitor.signals'));await p.reload();await p.waitForTimeout(700);
 const v=await p.evaluate(()=>({route:activeRoute,nav:Object.keys(labels).join(),secs:asSecs().join()}));
 L(v.route==='#crisis'&&v.nav==='home,crisis'&&v.secs==='front,crisis','Crisis copy: no top-level All Signals, only Front Page and Crisis are controlled',v);
 L(await p.evaluate(()=>asProposals(['crisis','news','radar']).length===0&&!(ctlRaw||DB).topics.some(t=>ctlTopicSt(t.status)!=='active')&&__go('#crisis/signals').then(()=>!document.querySelector('.as-prop-band'))),'Crisis copy: carries only active topics, no AI proposals awaiting approval');
 const k=await p.evaluate(()=>(signals.filter(s=>s.frontOrder).sort((a,b)=>a.frontOrder-b.frontOrder)[0]||{}).id);
 await p.evaluate(()=>{asView.crisis='flow';return __go('#crisis/signals');});await p.fill('[data-as-q]',k);await p.waitForTimeout(450);
 L(await p.evaluate(()=>!document.querySelector('#main .as-lane.as-news,#main .as-lane.as-radar')&&!!document.querySelector('#main .as-lane.as-front:not([disabled])')),'Crisis copy: Front Page and Crisis lanes only');
 await manage(k);L(await p.evaluate(k=>!!document.querySelector('[data-as-panel="'+k+'"] [data-as-front]'),k),'Crisis copy: Front Page lead can be set');
 await p.click('[data-as-panel="'+k+'"] [data-as-act="archive"]');await p.waitForTimeout(500);
 const gone=await p.evaluate(k=>Promise.all(['#home','#crisis/incidents?group=ALL','#crisis/signals'].map(h=>__visit({h,mode:h==='#crisis/signals'?'detail':''}).then(g=>g.keys.includes(k)))),k);
 L(gone.every(x=>!x),'Crisis copy: archived item off the Front Page, Incidents and All Signals',gone);
 await p.evaluate(()=>localStorage.removeItem('risk-monitor.signals'));await ctx.close();}

// ---------- 18. the Workshop: choices are saved into the file, and a copy opened from that file follows them ----------
{const W=fs.mkdtempSync(path.join(os.tmpdir(),'rmsig-')),FILE=path.join(W,'Risk Monitor.html');fs.copyFileSync(RM,FILE);
 const wctx=await b.newContext({viewport:{width:1440,height:1000}});
 await wctx.exposeFunction('__rmRead',()=>fs.readFileSync(FILE,'utf8'));await wctx.exposeFunction('__rmWrite',t=>{fs.writeFileSync(FILE,t);return true;});
 await wctx.addInitScript(()=>{window.showOpenFilePicker=async()=>[{kind:'file',name:'Risk Monitor.html',getFile:async()=>({text:()=>window.__rmRead()}),createWritable:async()=>{let t='';return {write:async s=>{t+=s;},close:async()=>{await window.__rmWrite(t);}};},queryPermission:async()=>'granted',requestPermission:async()=>'granted'}];});
 ({p}=await open(FILE,'#signals',{ctx:wctx,q:'?workspace',tag:'workshop: '}));
 L(await p.evaluate(()=>RM_EDITOR_LIVE&&typeof ctlWriteBook==='function'&&ctlFileMode()),'Workshop: All Signals saves into the file');
 const k=K.S1;await sigUI(k);await manage(k);await p.click('[data-as-panel="'+k+'"] [data-as-act="archive"]');await p.waitForTimeout(700);
 const row=await p.evaluate(k=>{const S=RM_BOOK['Signal controls']||[];const h=S[0]||[];const r=S.slice(1).find(x=>x[h.indexOf('Key')]===k);return r?{a:r[h.indexOf('Action')],h:h.join('|')}:null;},k);
 L(row&&row.a==='archive','Workshop: archive written to the sheet "Signal controls"',row);
 L(await p.evaluate(()=>localStorage.getItem('risk-monitor.signals')===null),'Workshop: nothing kept in browser storage for choices');
 await p.click('[data-as-topic-new]');await p.waitForTimeout(300);await p.fill('.as-t-form input[name=name]','Test file topic');await p.selectOption('.as-t-form select[name=where]','crisis|Third parties');await p.fill('.as-t-form input[name=terms]','outage | vendor');
 await p.click('.as-t-form button[type=submit]');await p.waitForTimeout(700);await p.evaluate(()=>dialog.close());
 L(await p.evaluate(()=>{const S=RM_BOOK.Topics||[],h=(S[0]||[]).map(String);return S.slice(1).some(r=>r[h.indexOf('Topic')]==='Test file topic');}),'Workshop: a new Crisis topic is written to the Topics sheet');
 const wp=await p.evaluate(()=>asProposals(['crisis','news','radar']).map(t=>({sec:t.sec,name:t.name})));
 if(wp.length){await p.evaluate(()=>__go('#signals'));await p.click('#main .as-prop-band');await p.waitForTimeout(400);
  const c=wp.find(t=>t.sec==='crisis'),o=wp.find(t=>t!==c);
  if(c){await p.click('[data-as-prop-item][data-name="'+c.name+'"] [data-as-prop="approve"]');await p.waitForTimeout(700);
   L(await p.evaluate(n=>{const S=RM_BOOK.Topics||[],h=(S[0]||[]).map(String),r=S.slice(1).find(r=>r[h.indexOf('Topic')]===n);return !!r&&String(r[h.indexOf('Status')]).toLowerCase()==='active';},c.name),'Workshop: Approve sets the topic to active in the Topics sheet');}
  if(o){await p.click('[data-as-prop-item][data-name="'+o.name+'"] [data-as-prop="reject"]');await p.waitForTimeout(700);
   L(await p.evaluate(o=>{const S=RM_BOOK['Signal controls']||[],h=(S[0]||[]).map(String),r=S.slice(1).find(r=>r[h.indexOf('Key')]==='topic:'+o.sec+':'+o.name);if(r)return String(r[h.indexOf('Action')]).toLowerCase()==='rejected';
    const T=RM_BOOK.Topics||[],th=(T[0]||[]).map(String),t=T.slice(1).find(r=>r[th.indexOf('Topic')]===o.name);return !!t&&String(t[th.indexOf('Status')]).toLowerCase()==='rejected';},o),'Workshop: Reject is written into the file');}
  await p.evaluate(()=>dialog.close());
  L(await p.evaluate(()=>{const bk=wkReaderBook(),T=bk.Topics||[],h=(T[0]||[]).map(String),i=h.indexOf('Status'),S=bk['Signal controls']||[],sh=(S[0]||[]).map(String);
   return T.slice(1).every(r=>i<0||['','active'].includes(String(r[i]??'').trim().toLowerCase()))&&S.slice(1).every(r=>!String(r[sh.indexOf('Key')]).startsWith('topic:')||['','retired'].includes(String(r[sh.indexOf('Action')]??'').trim().toLowerCase()));}),'Workshop: a reader copy made from the file carries no proposed or rejected topics');}
 await p.evaluate(()=>__go('#signals'));await p.click('#main [data-as-crit]');await p.waitForTimeout(300);
 await p.fill('[data-as-crit-form][data-level="High"] textarea','Test file wording: a confirmed incident at a peer or provider that can reach Santander.');await p.click('[data-as-crit-form][data-level="High"] button[type=submit]');await p.waitForTimeout(600);await p.evaluate(()=>dialog.close());
 L(await p.evaluate(()=>{const S=RM_BOOK['Signal controls']||[],h=(S[0]||[]).map(String),r=S.slice(1).find(r=>r[h.indexOf('Key')]==='criteria:High');return !!r&&/^Test file wording/.test(r[h.indexOf('Comment')])&&localStorage.getItem('risk-monitor.signals.criteria')===null;}),'Workshop: severity criteria are written into the file (Signal controls, criteria:High)');
 const saved=await p.evaluate(()=>wsCommit(true));L(saved===true&&/Signal controls/.test(fs.readFileSync(FILE,'utf8')),'Workshop: saved into the file');
 const rctx=await b.newContext({viewport:{width:1440,height:1000}});const r=await open(FILE,'#home',{ctx:rctx,tag:'copy of saved file: '});
 const g=await r.p.evaluate(k=>Promise.all(['#home','#crisis/incidents?group=ALL'].map(h=>__visit({h}).then(x=>x.keys.includes(k)))).then(a=>({a,topic:(DB.topics||[]).some(t=>t.name==='Test file topic'),ls:localStorage.getItem('risk-monitor.signals')})),k);
 L(g.a.every(x=>!x)&&g.topic&&g.ls===null,'a copy opened from the saved file follows the archive and has the new topic, with nothing in browser storage',g);
 L(await r.p.evaluate(()=>/^Test file wording/.test(ctlCriteria().High.text)&&ctlCriteria().High.where==='file'),'the copy opened from the saved file uses the new High criteria');
 await rctx.close();await wctx.close();fs.rmSync(W,{recursive:true,force:true});}

// ---------- 19. security: no file or network code outside the Workshop, nothing loaded from outside ----------
for(const [f,name] of [[RM,'Risk Monitor'],[CM,'Crisis Management']]){const t=fs.readFileSync(f,'utf8'),reader=t.replace(/<script id="rm-workshop">[\s\S]*?<\/script>/,'');
 const bad=reader.match(/createObjectURL|new Blob|\.download\s*=|fetch\(|FileReader|DecompressionStream|XMLHttpRequest|new WebSocket|EventSource\(|sendBeacon|showOpenFilePicker|importScripts/g);
 L(!bad,name+': reader part has no file or network code',bad&&[...new Set(bad)]);
 L(!/<script[^>]+src=|<link[^>]+href=["']https?:|<img[^>]+src=["']https?:|@import/i.test(reader),name+': nothing loaded from outside the file');
 const csp=(t.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)||[])[1]||'';L(/default-src 'none'/.test(csp)&&!/connect-src (?!'none')/.test(csp),name+': Content-Security-Policy blocks network access',csp);}
L(!/rm-workshop/.test(fs.readFileSync(CM,'utf8')),'Crisis Management copy has no Workshop');
{const src=fs.readFileSync(path.join(dir,'tools','signals.js'),'utf8');L(!/\beval\(|new Function\(|createObjectURL|fetch\(|FileReader|document\.write/.test(src),'signals.js: no eval, file, network or document.write');}
L(!net.length,'no request left the page during the whole test',net.slice(0,5));
L(!errs.length,'no script errors',errs.slice(0,6));
console.log(fails?fails+' FAILED':'signals control: '+passes+' checks · all passed','('+Math.round((Date.now()-t0)/1000)+' s)');
await b.close();process.exit(fails?1:0);})();
