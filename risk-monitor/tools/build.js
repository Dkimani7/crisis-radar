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
fs.rmSync(TMP,{recursive:true,force:true});
for(const f of ['Risk-Monitor-Calendar.ics'])fs.rmSync(path.join(ROOT,f),{force:true});
console.log('wrote dist/Risk Monitor.html ·',Math.round(fs.statSync(path.join(DIST,'Risk Monitor.html')).size/1024),'KB');
