// Calendar (header icon): one calendar for every section, with the same All Signals controls as everywhere else.
//   node tests/calendar.js <risk-monitor dir> [out dir]
// Header: a plain square calendar icon after the main navigation, before Workshop and Settings, on one row on iPad.
// Page: Crisis, S&R News and Radar dates together, each in its section colour; a date two sections share is shown once;
// section filters; records open. Controls: an item archived or taken off a section leaves the Calendar page as it leaves
// that section's calendar. Crisis Management copy: the icon opens its Crisis calendar. No script error, no request.
const path=require('path'),{chromium,devices}=require('playwright');
const W=process.argv[2]||path.resolve(__dirname,'..'),OUT=process.argv[3]||'.',D=path.join(W,'dist');let fails=0;
const L=(ok,msg,extra)=>{console.log((ok?'PASS ':'FAIL ')+msg+(ok||extra===undefined?'':' '+JSON.stringify(extra).slice(0,500)));if(!ok)fails++;};
const rowsOf=p=>p.evaluate(()=>[...document.querySelectorAll('.crisis-calendar .crisis-event-row')].map(r=>({id:r.dataset.open,cls:' '+r.className+' ',
 date:r.querySelector('.crisis-event-date').textContent.trim(),title:r.querySelector('.crisis-event-title').textContent.trim(),place:r.querySelector('.crisis-event-place').textContent.trim()})));
const schedule=async(p,h)=>{await p.evaluate(h=>{crisisCalendarMode='schedule';if(location.hash===h)render();else location.hash=h;},h);await p.waitForTimeout(600);};
(async()=>{const b=await chromium.launch();
 {const c=await b.newContext({...devices['iPad Pro 11 landscape']});const p=await c.newPage();const errs=[],reqs=[];
  p.on('pageerror',e=>errs.push(String(e)));p.on('request',r=>{if(!/^(file|data):/.test(r.url()))reqs.push(r.url());});
  await p.goto('file://'+path.join(D,'Risk Monitor.html')+'#home');await p.waitForTimeout(800);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(800);
  const h=await p.evaluate(()=>{const a=document.getElementById('open-calendar'),r=e=>e.getBoundingClientRect(),rc=a&&a.querySelector('svg rect');
   const nav=document.getElementById('nav'),brand=document.querySelector('.brand'),w=document.getElementById('open-workshop'),g=document.getElementById('open-settings');
   return {tag:a&&a.tagName,href:a&&a.getAttribute('href'),label:a&&a.getAttribute('aria-label'),square:!!rc&&rc.getAttribute('width')===rc.getAttribute('height'),
    navText:[...nav.querySelectorAll('a')].map(x=>x.textContent),order:!!(a&&w&&g)&&r(nav).right<=r(a).left&&r(a).right<=r(w).left&&r(w).right<=r(g).left,
    clear:r(brand).right<r(nav).left,oneRow:!!a&&Math.abs(r(a).top-r(g).top)<2&&Math.abs((r(nav).top+r(nav).height/2)-(r(a).top+r(a).height/2))<6,scrollW:document.documentElement.scrollWidth,vw:innerWidth};});
  L(h.tag==='A'&&h.href==='#calendar'&&h.label==='Calendar'&&h.square,'header: a plain square calendar icon links to the Calendar page',h);
  L(h.order&&h.clear&&h.oneRow&&h.scrollW<=h.vw,'header on iPad: one row; the icon sits after the main navigation and before Workshop and Settings; nothing overlaps',h);
  L(h.navText.length===5&&!h.navText.includes('Calendar'),'the main navigation keeps its five text tabs; the Calendar is reached from the icon',h.navText);
  await p.click('#open-calendar');await p.waitForTimeout(700);
  const g=await p.evaluate(()=>({route:location.hash,h1:(document.querySelector('main h1')||{}).textContent,cur:document.getElementById('open-calendar').getAttribute('aria-current'),
   chips:Object.fromEntries([...document.querySelectorAll('[data-gc-sec]')].map(b=>[b.dataset.gcSec||'all',+b.querySelector('small').textContent])),
   month:document.querySelectorAll('.crisis-day-event').length,monthDot:document.querySelectorAll('.crisis-day-event.gc-dot').length,ics:!!document.querySelector('main .calendar-ics')}));
  L(g.route==='#calendar'&&g.h1==='Calendar'&&g.cur==='page','the icon opens the Calendar page and stays dark while it is open',g);
  const C=g.chips||{};
  L(C.crisis>0&&C.news>0&&C.radar>0&&C.all<C.crisis+C.news+C.radar&&C.all>=Math.max(C.crisis,C.news,C.radar),'Crisis, S&R News and Radar dates together; a date two sections share counts once',C);
  L(g.month>0&&g.month===g.monthDot&&!g.ics,'every entry in the month view carries its section colour; no export button on this page',g);
  await p.screenshot({path:path.join(OUT,'calendar-month.png')});
  await p.click('[data-calendar-mode="schedule"]');await p.waitForTimeout(400);
  let R=await rowsOf(p);const keys=R.map(r=>r.date+'|'+r.title.toLowerCase());
  L(R.length===C.all&&!keys.some((k,i)=>keys.indexOf(k)!==i),'schedule: every date once (upcoming, past and to be confirmed)',{rows:R.length,all:C.all,dupes:keys.filter((k,i)=>keys.indexOf(k)!==i)});
  L(R.every(r=>/ gc-dot /.test(r.cls)&&/(^|· )(Crisis|S&R News|Radar)( ·|$)/.test(r.place)),'each row has its section dot and names its section in the line below the title',R.filter(r=>!/ gc-dot /.test(r.cls)).slice(0,3));
  L(R.some(r=>/ gc-news /.test(r.cls)&&/ gc2-radar /.test(r.cls)&&/S&R News · Radar/.test(r.place)),'a consultation date listed by S&R News and the Radar shows once with both colours',R.filter(r=>/ gc2-/.test(r.cls)).length);
  L(!R.some(r=>/^\d{1,2} \w{3} 2026$/.test(r.date)),'dates of the edition year read as in the Crisis calendar (no year)',R.filter(r=>/2026$/.test(r.date)).map(r=>r.date).slice(0,3));
  await p.screenshot({path:path.join(OUT,'calendar-schedule.png')});
  for(const s of ['crisis','news','radar']){await p.click('[data-gc-sec="'+s+'"]');await p.waitForTimeout(350);const r=await rowsOf(p);
   L(r.length===C[s]&&r.every(x=>x.cls.includes(' gc-'+s+' ')||x.cls.includes(' gc2-'+s+' ')||x.cls.includes(' gc3-'+s+' ')),'filter '+s+': only that section’s dates ('+r.length+')',{n:r.length,want:C[s]});}
  await p.click('[data-gc-sec=""]');await p.waitForTimeout(300);
  R=await rowsOf(p);const pick={crisis:R.find(r=>/ gc-crisis /.test(r.cls)&&/^E/.test(r.id||'')),radar:R.find(r=>/ gc-radar /.test(r.cls)&&!/ gc2-/.test(r.cls)),shared:R.find(r=>/ gc-news /.test(r.cls)&&/ gc2-radar /.test(r.cls))};
  await p.click('.crisis-calendar .crisis-event-row[data-open="'+pick.radar.id+'"]');await p.waitForTimeout(300);
  const d=await p.evaluate(()=>{const x=document.getElementById('detail');return x.open?x.querySelector('h2').textContent:'';});
  L(d===pick.radar.title,'a Radar date opens its record',{d,want:pick.radar.title});await p.keyboard.press('Escape');
  // controls: archive a Crisis event; take a Radar-only date and a shared date off the Radar
  const K=await p.evaluate(ids=>Object.fromEntries(Object.entries(ids).map(([k,id])=>[k,gcKey(id)])),{crisis:pick.crisis.id,radar:pick.radar.id,shared:pick.shared.id});
  await p.evaluate(K=>localStorage.setItem('risk-monitor.signals',JSON.stringify({[K.crisis]:{a:'archive',c:'calendar test'},[K.radar]:{offSec:['radar']},[K.shared]:{offSec:['radar']}})),K);
  await p.reload();await p.waitForTimeout(800);await schedule(p,'#calendar');R=await rowsOf(p);
  const has=t=>R.filter(r=>r.title===t);
  L(R.length>=C.all-3,'after reload with the controls set, the Calendar page reads back in Schedule view',{n:R.length});
  L(!has(pick.crisis.title).length,'an archived Crisis event leaves the Calendar page',{t:pick.crisis.title,K});
  L(!has(pick.radar.title).length,'a Radar-only date taken off the Radar leaves the Calendar page',{t:pick.radar.title,K});
  const sh=has(pick.shared.title);
  L(sh.length===1&&/ gc-news /.test(sh[0].cls)&&!/ gc2-radar /.test(sh[0].cls)&&sh[0].place.includes('S&R News')&&!sh[0].place.includes('S&R News · Radar'),'a shared date taken off the Radar stays, in S&R News colour only',sh);
  await schedule(p,'#radar/calendar');const rr=await rowsOf(p);
  L(!rr.some(r=>r.title===pick.radar.title)&&!rr.some(r=>r.title===pick.shared.title),'the Radar calendar drops the same two dates: the Calendar page follows the section calendars',{n:rr.length});
  await schedule(p,'#crisis/calendar');const cr=await rowsOf(p);
  L(!cr.some(r=>r.title===pick.crisis.title),'the Crisis calendar drops the archived event too',{n:cr.length});
  await p.evaluate(()=>localStorage.clear());
  L(!errs.length&&!reqs.length,'Risk Monitor: no script error, no request leaves the file',{errs,reqs});await c.close();}
 {const c=await b.newContext({viewport:{width:390,height:844}});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));
  for(const r of ['#home','#crisis/research','#calendar']){await p.goto('file://'+path.join(D,'Risk Monitor.html')+r);await p.waitForTimeout(700);
  const m=await p.evaluate(()=>{const a=document.getElementById('open-calendar'),n=document.getElementById('nav');return {sw:document.documentElement.scrollWidth,vw:innerWidth,icon:!!a?.offsetParent,beside:!!a&&a.getBoundingClientRect().left>=n.getBoundingClientRect().right,h1:(document.querySelector('main h1')||{}).textContent};});
  L(m.sw<=m.vw&&m.icon&&m.beside&&!errs.length,'phone width '+r+': header icons stand beside the navigation, no sideways scroll',{...m,errs});}await c.close();}
 {const c=await b.newContext({...devices['iPad Pro 11 landscape']});const p=await c.newPage();const errs=[],reqs=[];
  p.on('pageerror',e=>errs.push(String(e)));p.on('request',r=>{if(!/^(file|data):/.test(r.url()))reqs.push(r.url());});
  await p.goto('file://'+path.join(D,'Crisis Management.html')+'#crisis');await p.waitForTimeout(800);
  const a=await p.evaluate(()=>{const a=document.getElementById('open-calendar');return {href:a&&a.getAttribute('href'),shown:!!(a&&a.offsetParent)};});
  await p.click('#open-calendar');await p.waitForTimeout(600);
  const x=await p.evaluate(()=>({route:location.hash,cur:document.getElementById('open-calendar').getAttribute('aria-current'),chips:document.querySelectorAll('[data-gc-sec]').length,cal:!!document.querySelector('.crisis-calendar')}));
  L(a.href==='#crisis/calendar'&&a.shown&&x.route==='#crisis/calendar'&&x.cur==='page'&&x.cal&&!x.chips,'Crisis Management copy: the icon opens its Crisis calendar',{a,x});
  await p.evaluate(()=>{location.hash='#calendar';});await p.waitForTimeout(600);
  const y=await p.evaluate(()=>({page:document.body.dataset.page,h1:(document.querySelector('main h1')||{}).textContent,other:document.querySelectorAll('[data-gc-sec],.gc-dot').length}));
  L(y.page==='crisis'&&y.h1==='Crisis Management'&&!y.other,'Crisis Management copy: no page outside Crisis Management; the Calendar address shows Crisis Management, as #news and #signals do',y);
  L(!errs.length&&!reqs.length,'Crisis Management: no script error, no request leaves the file',{errs,reqs});await c.close();}
 await b.close();console.log(fails?fails+' FAILED':'all passed');process.exit(fails?1:0);})();
