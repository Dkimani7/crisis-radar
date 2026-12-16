// Shell audit: would the files pass the corporate content filter, and does the single-file shell hold together?
//   node tests/shell.js <risk-monitor dir>
// Static: the reader copy (Crisis Management.html) has no file, download, archive or network code; the Workshop copy keeps such
// code inside <script id="rm-workshop"> only; both carry a Content-Security-Policy; embedded data is JSON with web links only.
// Runtime: both files opened with the network off, every main page visited and every collapsed control opened: no request
// leaves the file, no script error, no download; a non-web link is disarmed; a topic extract is plain HTML.
const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const W=process.argv[2]||path.resolve(__dirname,'..'),D=path.join(W,'dist');let fails=0;
const L=(ok,msg,extra)=>{console.log((ok?'ok   ':'FAIL ')+msg+(ok||extra===undefined?'':' '+JSON.stringify(extra).slice(0,400)));if(!ok)fails++;};
const FILE_RE=/createObjectURL|new Blob|\.download\s*=|showOpenFilePicker|showSaveFilePicker|FileReader|indexedDB|DecompressionStream|CompressionStream|JSZip/;
const NET_RE=/fetch\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource|importScripts|new Worker|serviceWorker/;
const EXEC_RE=/\beval\(|new Function\(|document\.write\(|javascript:/i;
const reader=fs.readFileSync(path.join(D,'Crisis Management.html'),'utf8'),full=fs.readFileSync(path.join(D,'Risk Monitor.html'),'utf8');
const ws=(full.match(/<script id="rm-workshop">([\s\S]*?)<\/script>/)||[])[1]||'',fullNoWs=full.replace(/<script id="rm-workshop">[\s\S]*?<\/script>/,'');
L(!FILE_RE.test(reader)&&!NET_RE.test(reader),'reader copy: no file, download, storage-database, archive or network code',(reader.match(FILE_RE)||reader.match(NET_RE)||[])[0]);
L(!EXEC_RE.test(reader),'reader copy: no eval, new Function, document.write or javascript: links',(reader.match(EXEC_RE)||[])[0]);
L(!/<script[^>]+src=|<link[^>]+href="https?:|@import|url\(\s*['"]?https?:/i.test(reader),'reader copy: no external script, stylesheet, font or image loads');
L(!/<iframe|<object|<embed|<form[^>]+action=/i.test(reader),'reader copy: no frames, plug-ins or form posts');
L(!/data:application\/|data:text\/html/i.test(reader),'reader copy: no embedded documents (only JPEG portraits as data: images)',(reader.match(/data:[a-z]+\/[a-z0-9.+-]+/gi)||[]).filter((x,i,a)=>a.indexOf(x)===i));
L(!NET_RE.test(full)&&!FILE_RE.test(fullNoWs),'Workshop copy: file code only inside the Workshop script; no network code at all');
L(!!ws&&FILE_RE.test(ws),'Workshop copy: the Workshop script is present (it saves the file and downloads copies and extracts)');
for(const [n,h] of [['reader',reader],['Workshop',full]]){const m=/<meta http-equiv="Content-Security-Policy" content="([^"]+)">/.exec(h);
 L(!!m&&/default-src 'none'/.test(m[1])&&/connect-src 'none'/.test(m[1])&&/form-action 'none'/.test(m[1])&&/img-src data:/.test(m[1]),n+' copy: Content-Security-Policy blocks connections, external loads and form posts',m&&m[1]);}
const db=JSON.parse((reader.match(/<script id="rm-db" type="application\/json">([\s\S]*?)<\/script>/)||[])[1]||'{}');
const urls=JSON.stringify(db).match(/"[a-z][a-z0-9+.-]*:[^"]{1,300}"/gi)||[],bad=urls.filter(u=>/^"(javascript|data|vbscript|file|blob):/i.test(u));
L(db.meta&&db.meta.reader===true&&bad.length===0,'reader copy: data block is a reader copy and holds web links only',bad.slice(0,3));
(async()=>{const b=await chromium.launch();
 const ROUTES=['#home','#signals','#calendar','#crisis','#crisis/incidents','#crisis/calendar','#crisis/map','#crisis/wargames','#crisis/signals','#crisis/intelligence/geopolitics','#crisis/intelligence/third%20parties','#crisis/intelligence/physical%20%26%20environmental','#crisis/incident/R107','#news','#radar'];
 for(const f of ['Crisis Management.html','Risk Monitor.html']){const ctx=await b.newContext({offline:true}),p=await ctx.newPage(),req=[],err=[];let dl=0;
  await ctx.route('**/*',r=>{const u=r.request().url();if(u.startsWith('file:'))return r.continue();req.push(u);r.abort();});
  p.on('pageerror',e=>err.push(String(e).slice(0,160)));p.on('console',m=>{if(m.type()==='error')err.push(m.text().slice(0,160));});p.on('download',()=>dl++);
  for(const r of ROUTES){await p.goto('file://'+path.join(D,f)+r);await p.waitForTimeout(250);await p.evaluate(()=>{document.querySelectorAll('details').forEach(d=>d.open=true);document.querySelectorAll('[data-me-src]').forEach(x=>x.click());});}
  L(req.length===0&&err.length===0&&dl===0,f+': '+ROUTES.length+' pages offline, every section opened: no request, no error, no download',{req:req.slice(0,3),err:err.slice(0,3),dl});
  if(f==='Crisis Management.html'){const g=await p.evaluate(()=>{const a=document.createElement('a');a.setAttribute('href','javascript:alert(1)');a.id='bad-link';document.body.append(a);render();const x=document.getElementById('bad-link');return x&&!x.hasAttribute('href');});
   L(g===true,'reader copy: a link that is not a web address is disarmed when the page renders');
   const mon=await p.evaluate(()=>typeof monRetrieve==='function'&&typeof wsTopicExtractHTML==='undefined');L(mon,'reader copy: topic retrieval present, extract (download) code absent');}
  else{await p.goto('file://'+path.join(D,f)+'?workspace#workshop');await p.waitForTimeout(500);
   const x=await p.evaluate(()=>{const h=wsTopicExtractHTML(wsTopics().filter(t=>t.status!=='retired'));return {n:h.length,script:/<script/i.test(h),img:/<img|url\(/i.test(h),csp:/Content-Security-Policy/.test(h),links:(h.match(/href="([^"]*)"/g)||[]).every(a=>/href="https?:/.test(a)),topics:wsTopics().length};});
   L(x.n>1000&&!x.script&&!x.img&&x.csp&&x.links&&x.topics>=1,'topic extract: plain HTML with its own security policy, web links only, no script or images',x);}
  await ctx.close();}
 await b.close();console.log(fails?fails+' FAILED':'all passed');process.exit(fails?1:0);})();
