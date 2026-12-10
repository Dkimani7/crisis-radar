// node tests/map_panel.js <project dir> <out dir>
// Map side panel: Read more opens the full country list inside the panel; more items load as you scroll; items expand in place
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const errs=[];let fails=0;const dir=process.argv[2],out=process.argv[3];
const L=(ok,m,x)=>{if(!ok)fails++;console.log((ok?'PASS ':'FAIL ')+m+(x!==undefined?' '+JSON.stringify(x).slice(0,300):''));};
for(const f of ['dist/Crisis Management.html','index.html']){
 const p=await b.newPage({viewport:{width:1180,height:820}});p.on('pageerror',e=>errs.push(f+': '+e.message));
 await p.goto('file://'+dir+'/'+encodeURI(f)+'#crisis/map');await p.waitForTimeout(800);
 for(const c of ['Spain','United States']){
  await p.evaluate(c=>openMarketPreview(c),c);await p.waitForTimeout(200);
  const btn=await p.$('[data-mk-readmore]');L(!!btn,f+' '+c+': Read more stays in the panel (button, not a link)');
  const total=await p.evaluate(c=>mkItems(c).length,c);
  await btn.click();await p.waitForTimeout(250);
  const s=await p.evaluate(()=>({open:dialog.open,drawer:dialog.classList.contains('market-drawer'),n:dialog.querySelectorAll('.mk-list li').length,hash:location.hash}));
  L(s.open&&s.drawer&&s.hash==='#crisis/map','panel stays open on the map',s);
  L(s.n===Math.min(12,total),c+': first 12 of '+total+' listed',s.n);
  if(total>12){for(let i=0;i<10;i++){await p.evaluate(()=>{const e=dialog.querySelector('.mk-end');e.scrollIntoView({block:'end'});});await p.waitForTimeout(250);}
   const n2=await p.evaluate(()=>dialog.querySelectorAll('.mk-list li').length);L(n2===total,c+': scrolling loads the rest',[n2,total]);
   L(/All \d+ items shown/.test(await p.evaluate(()=>dialog.querySelector('.mk-end').innerText)),'end of list is marked');}
  await p.click('.mk-list li summary');await p.waitForTimeout(100);
  L(await p.evaluate(()=>dialog.querySelector('.mk-list details[open]')!==null&&dialog.open),'an item expands in place');
  if(c==='Spain'&&f.startsWith('dist')){await p.evaluate(()=>{dialog.querySelector('.mk-list details').open=false;dialog.scrollTop=0;});await p.screenshot({path:out+'/mk-panel.png'});}
  await p.evaluate(()=>dialog.close());}
 const odd=await p.evaluate(()=>mkItems('Spain').filter(o=>!/spain|spanish|santander|madrid|bbva|sabadell|caixa|unicaja|banc|vox|sánchez|feij/i.test(o.title+' '+o.text)).map(o=>o.title));
 console.log('  Spain items without an obvious Spain word:',odd.length,odd.slice(0,5));
 await p.close();}
L(errs.length===0,'no script errors',errs);await b.close();console.log(fails?fails+' FAILED':'all passed');process.exit(fails?1:0);})();
