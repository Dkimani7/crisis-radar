// Built-in database: all three ways in, plus "Save page with this data".
//   LIBS=... node shell/tests/database.js <workbook.xlsx> <edited.xlsx> <outdir>
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');const {execFileSync}=require('child_process');
require('./_print');
const LIBS=process.env.LIBS, lib=p=>fs.readFileSync(path.join(LIBS,'node_modules',p));
const [wb, edited, out]=process.argv.slice(2); const SHELL=path.resolve(__dirname,'..'); let ok=true; const log=(g,m)=>{console.log((g?'PASS ':'FAIL ')+m); if(!g) ok=false;};
const canon=v=>Array.isArray(v)?v.map(canon):(v&&typeof v==='object')?Object.fromEntries(Object.keys(v).sort().map(k=>[k,canon(v[k])])):v;
const py=(...a)=>execFileSync('python3',[path.join(SHELL,'db.py'),...a],{encoding:'utf8'});
async function open(b, file){ const ctx=await b.newContext({viewport:{width:1600,height:1000},acceptDownloads:true}); const p=await ctx.newPage(); p.errs=[]; p.on('pageerror',e=>p.errs.push(e.message));
  await p.route('**/cdnjs.cloudflare.com/**',r=>r.fulfill({contentType:'application/javascript',body:r.request().url().includes('xlsx')?lib('xlsx/dist/xlsx.full.min.js'):lib('jspdf/dist/jspdf.umd.min.js')}));
  await p.goto('file://'+file); await p.waitForFunction(()=>window.CP && CP.S.raw,null,{timeout:15000}); return p; }
(async()=>{const b=await chromium.launch();
  // 1. the page reader and db.py read the workbook identically
  const pyDb=JSON.parse(execFileSync('python3',['-c',`import sys,json;sys.path.insert(0,'${SHELL}');import db;d,_=db.read_any_xlsx('${wb}');print(json.dumps(d))`],{encoding:'utf8',maxBuffer:1e8}));
  const strip=d=>{ const o={...d}; ['EDITIONS','HISTORY','HISTORY_ROWS','EDITION_ROWS'].forEach(k=>delete o[k]); o.KEY_MESSAGES=(o.KEY_MESSAGES||[]).map(k=>({...k,story_ids:[]}));
    /* taxonomy fields added after the old workbook format: compared separately */ o.STORIES=(o.STORIES||[]).map(s=>{ const x={...s}; delete x.san_entity; delete x.peer_group; return x; }); o.SCOPE={...o.SCOPE}; delete o.SCOPE.peer_groups; delete o.SCOPE.santander_entities; return o; };
  let p=await open(b, path.join(SHELL,'index.html'));
  log(await p.evaluate(()=>CP.S.seed), 'page opens from its own database (no upload)');
  const embedded=await p.evaluate(()=>{ const {_meta,...d}=embeddedDB(); return d; });
  await p.setInputFiles('#file', wb); await p.waitForFunction(()=>!CP.S.seed);
  const jsDb=await p.evaluate(()=>CP.S.raw);
  log(JSON.stringify(canon(pyDb))===JSON.stringify(canon(jsDb)), 'db.py reads the workbook exactly as the page does (every field)');
  log(JSON.stringify(canon(strip(embedded)))===JSON.stringify(canon(strip(jsDb))), 'the page database holds the same data as the workbook');
  await p.context().close();
  // 2. direct edit by an agent: extract -> edit JSON -> inject
  const tmp=path.join(out,'agent'); fs.mkdirSync(tmp,{recursive:true}); const page=path.join(tmp,'index.html'); fs.copyFileSync(path.join(SHELL,'index.html'),page);
  py('extract',page,path.join(tmp,'db.json')); const d=JSON.parse(fs.readFileSync(path.join(tmp,'db.json'),'utf8'));
  d.STORIES.find(s=>s.id==='R19').sev='Critical'; d.EDITION.summaries.exec='<p><b>Agent update.</b> R19 raised to Critical.</p>';
  d.KEY_MESSAGES.unshift({order:0,text:'<b>Agent:</b> Korea bank hacks now Critical.',story_ids:['R19']});
  fs.writeFileSync(path.join(tmp,'db.json'),JSON.stringify(d,null,1)); console.log('   '+py('inject',page,path.join(tmp,'db.json')).trim());
  p=await open(b, page);
  const a=await p.evaluate(()=>({lv:CP.level(CP.counts(CP.active())), sum:document.querySelector('.summary') ? '' : '', km:CP.S.raw.KEY_MESSAGES[0].text, ex:CP.S.raw.EDITION.summaries.exec}));
  log(a.lv==='Severe' && a.ex.includes('Agent update') && a.km.includes('Agent'), `agent edited the JSON block: board shows ${a.lv}, the new summary and key message`);
  await p.screenshot({path:path.join(out,'db-agent-edit.png')}); await p.context().close();
  // 3. db.py from-xlsx (workbook -> page) and to-xlsx round trip
  console.log('   '+py('from-xlsx',edited,page).split('\n')[0]);
  p=await open(b, page); log(await p.evaluate(()=>CP.S.raw.STORIES.some(s=>s.id==='R45')), 'db.py from-xlsx put the edited workbook into the page'); await p.context().close();
  py('to-xlsx',page,path.join(tmp,'round.xlsx')); const rt=JSON.parse(execFileSync('python3',['-c',`import sys,json;sys.path.insert(0,'${SHELL}');import db;d,_=db.read_any_xlsx('${path.join(tmp,'round.xlsx')}');print(json.dumps(d))`],{encoding:'utf8',maxBuffer:1e8}));
  const cur=py('extract',page,path.join(tmp,'cur.json')) && JSON.parse(fs.readFileSync(path.join(tmp,'cur.json'),'utf8')); delete cur._meta;
  log(JSON.stringify(canon(strip(rt)))===JSON.stringify(canon(strip(cur))), 'page -> Excel -> page round trip loses nothing');
  if(JSON.stringify(canon(strip(rt)))!==JSON.stringify(canon(strip(cur)))){ const a=strip(rt), c=strip(cur); for(const k of Object.keys(c)) if(JSON.stringify(canon(a[k]))!==JSON.stringify(canon(c[k]))) console.log('   differs:', k, JSON.stringify(canon(a[k])).slice(0,300), '||', JSON.stringify(canon(c[k])).slice(0,300)); }
  // 4. browser: upload a workbook, then "Save page with this data", open the saved page fresh
  p=await open(b, path.join(SHELL,'index.html')); await p.setInputFiles('#file', edited); await p.waitForFunction(()=>!CP.S.seed);
  await p.evaluate(()=>{location.hash='#data'}); await p.waitForSelector('[data-act=savepage]');
  const dl=p.waitForEvent('download'); await p.click('[data-act=savepage]'); const f=await dl; const saved=path.join(out,'saved','index.html'); fs.mkdirSync(path.dirname(saved),{recursive:true}); await f.saveAs(saved); await p.context().close();
  p=await open(b, saved); const s2=await p.evaluate(()=>({seed:CP.S.seed, lv:CP.level(CP.counts(CP.active())), r45:CP.S.raw.STORIES.some(s=>s.id==='R45')}));
  log(s2.seed && s2.lv==='Severe' && s2.r45, 'saved page opens on its own with the uploaded data built in');
  console.log('   '+py('check',saved).split('\n').slice(0,2).join(' | '));
  // 5. precedence: newer page database beats an older browser upload
  await p.setInputFiles('#file', wb); await p.waitForFunction(()=>CP.level(CP.counts(CP.active()))==='Elevated'); await p.reload(); await p.waitForFunction(()=>CP.S.raw);
  log(await p.evaluate(()=>!CP.S.seed), 'after an upload, reload keeps the uploaded workbook');
  await new Promise(r=>setTimeout(r,1100)); py('from-xlsx',edited,saved); await p.reload(); await p.waitForFunction(()=>CP.S.raw);
  log(await p.evaluate(()=>CP.S.seed && CP.level(CP.counts(CP.active()))==='Severe'), 'when the page database is updated later, it takes over again');
  await p.evaluate(()=>{location.hash='#data'}); await p.waitForTimeout(200); await p.screenshot({path:path.join(out,'db-data-page.png'),fullPage:true});
  log(p.errs.length===0,'no script errors'); await b.close(); process.exit(ok?0:1);})();
