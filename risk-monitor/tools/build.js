// Build the single Risk Monitor file. The page has no code that downloads or builds files; its workspace saves into the file itself.
//   node tools/build.js
// 1. src/app.html + the sheet-reading part of src/dbxlsx.js (the file-handling parts are left out) + the workspace -> page.
// 2. tools/update_risk_monitor.py (standard Python, build time only) writes the seed workbook data/Risk-Monitor-Data.xlsx into it.
// 3. dist/Risk Monitor.html is the one file to share and to work in.
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const ROOT=path.resolve(__dirname,'..'),DIST=path.join(ROOT,'dist'),TMP=path.join(require('os').tmpdir(),'rm-build-'+process.pid);
const safe=s=>s.replace(/<\/script/gi,'<\\/script').replace(/<!--/g,'<\\x21--');
const pageLib=fs.readFileSync(path.join(ROOT,'src','dbxlsx.js'),'utf8').replace(/\/\*PAGE-OMIT-START[\s\S]*?\/\*PAGE-OMIT-END\*\//g,'');
if(/DecompressionStream|new Blob|createObjectURL|0x04034b50|0x06054b50/.test(pageLib))throw Error('file-handling code left in the page');
let html=fs.readFileSync(path.join(ROOT,'src','app.html'),'utf8');
// the browser enforces the no-network rule: no connections, external scripts, styles, fonts, frames or form posts; only inline code and embedded images
const CSP="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; font-src 'none'; connect-src 'none'; frame-src 'none'; worker-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'";
if(!html.includes('<meta charset="utf-8">'))throw Error('charset meta missing');
html=html.replace('<meta charset="utf-8">','<meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="'+CSP+'">');
html=html.replace('/*DB*/','{"book":{},"meta":{}}').replace('/*DBXLSX*/',()=>safe(pageLib))
 .replace('</body>',()=>'<script id="rm-workshop">'+safe(fs.readFileSync(path.join(__dirname,'workspace.js'),'utf8'))+'</script></body>');
// the reader copy (the page without the Workshop script) must carry no file-handling or network code;
// only the Workshop, on the editor's own computer, saves files (the reader copy and the bin)
const readerPart=html.replace(/<script id="rm-workshop">[\s\S]*?<\/script>/,'');
if(readerPart===html)throw Error('Workshop script marker missing');
if(/createObjectURL|new Blob|DecompressionStream|\.download\s*=|fetch\(/.test(readerPart))throw Error('file-handling or network code found in the reader page');
if(/DecompressionStream|fetch\(|FileReader/.test(html))throw Error('file-reading or network code found in the page');
fs.rmSync(TMP,{recursive:true,force:true});fs.mkdirSync(TMP,{recursive:true});
fs.writeFileSync(path.join(TMP,'index.html'),html);
fs.copyFileSync(path.join(ROOT,'data','Risk-Monitor-Data.xlsx'),path.join(TMP,'Risk-Monitor-Data.xlsx'));
console.log(execFileSync('python3',[path.join(__dirname,'update_risk_monitor.py'),TMP],{encoding:'utf8'}).trim().split('\n')[0]);
fs.rmSync(DIST,{recursive:true,force:true});fs.mkdirSync(DIST,{recursive:true});
fs.copyFileSync(path.join(TMP,'index.html'),path.join(DIST,'Risk Monitor.html'));
fs.copyFileSync(path.join(TMP,'index.html'),path.join(ROOT,'index.html'));
// the second dashboard: Crisis Management only, a reader copy (no Workshop) with meta.scope='crisis'
{const full=fs.readFileSync(path.join(TMP,'index.html'),'utf8'),tag=/(<script id="rm-db" type="application\/json">)([\s\S]*?)(<\/script>)/;
 const m=tag.exec(full);if(!m)throw Error('data block missing');const db=JSON.parse(m[2]);db.meta={...(db.meta||{}),reader:true,scope:'crisis'};delete db.meta.editor;
 // only active topics travel to the reader copy: AI-proposed topics awaiting approval, and rejected ones, stay in the desk's file
 const live=v=>['','active'].includes(String(v??'').trim().toLowerCase()),bk=db.book||{};
 if(bk.Topics&&bk.Topics.length){const i=bk.Topics[0].map(x=>String(x).trim()).indexOf('Status');bk.Topics=[bk.Topics[0],...bk.Topics.slice(1).filter(r=>i<0||live(r[i]))];}
 if(bk['Signal controls']&&bk['Signal controls'].length){const h=bk['Signal controls'][0].map(x=>String(x).trim()),ik=h.indexOf('Key'),ia=h.indexOf('Action');
  bk['Signal controls']=[bk['Signal controls'][0],...bk['Signal controls'].slice(1).filter(r=>!String(r[ik]??'').startsWith('topic:')||live(r[ia])||String(r[ia]).trim().toLowerCase()==='retired')];}
 const crisis=full.replace(tag,(x,a,b,c)=>a+JSON.stringify(db).replace(/</g,'\\u003c')+c).replace(/<script id="rm-workshop">[\s\S]*?<\/script>/,'');
 if(/createObjectURL|new Blob|\.download\s*=|fetch\(/.test(crisis))throw Error('file-handling code in the Crisis Management page');
 if(!crisis.includes('http-equiv="Content-Security-Policy"'))throw Error('security policy missing from the Crisis Management page');
 fs.writeFileSync(path.join(DIST,'Crisis Management.html'),crisis);}
fs.rmSync(TMP,{recursive:true,force:true});
for(const f of ['Risk-Monitor-Calendar.ics'])fs.rmSync(path.join(ROOT,f),{force:true});
console.log('wrote dist/Risk Monitor.html ·',Math.round(fs.statSync(path.join(DIST,'Risk Monitor.html')).size/1024),'KB · dist/Crisis Management.html ·',Math.round(fs.statSync(path.join(DIST,'Crisis Management.html')).size/1024),'KB');
