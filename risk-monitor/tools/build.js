// Build the page shell and the folder the desk shares. The page itself has no code that opens, builds or downloads files.
//   node tools/build.js
// 1. src/app.html + the sheet-reading part of src/dbxlsx.js (the file-handling parts are left out) -> page shell.
// 2. tools/update_risk_monitor.py (standard Python) writes the workbook's sheets into the page and the Outlook calendar.
//    It is the same updater the desk double-clicks, so a rebuild on the desk's computer gives the same page.
// 3. dist/Risk Monitor/ holds everything to share: index.html, the workbook, the calendar and the updater.
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const ROOT=path.resolve(__dirname,'..'),DIST=path.join(ROOT,'dist','Risk Monitor');
const safe=s=>s.replace(/<\/script/gi,'<\\/script').replace(/<!--/g,'<\\x21--');
const pageLib=fs.readFileSync(path.join(ROOT,'src','dbxlsx.js'),'utf8').replace(/\/\*PAGE-OMIT-START[\s\S]*?\/\*PAGE-OMIT-END\*\//g,'');
if(/DecompressionStream|new Blob|createObjectURL|0x04034b50|0x06054b50/.test(pageLib))throw Error('file-handling code left in the page');
let html=fs.readFileSync(path.join(ROOT,'src','app.html'),'utf8');
html=html.replace('/*DB*/','{"book":{},"meta":{}}').replace('/*DBXLSX*/',()=>safe(pageLib));
fs.rmSync(DIST,{recursive:true,force:true});fs.mkdirSync(DIST,{recursive:true});
fs.writeFileSync(path.join(DIST,'index.html'),html);
// the workspace editor: the same page plus the workspace code; only ever served by the local helper, never shared
const editor=html.replace('</body>',()=>'<script>'+safe(fs.readFileSync(path.join(__dirname,'workspace.js'),'utf8'))+'</script></body>');
if(/fetch\(|X-Risk-Monitor|workspace editor/i.test(html))throw Error('workspace code found in the shared page');
fs.writeFileSync(path.join(DIST,'editor.html'),editor);
fs.copyFileSync(path.join(ROOT,'data','Risk-Monitor-Data.xlsx'),path.join(DIST,'Risk-Monitor-Data.xlsx'));
fs.copyFileSync(path.join(__dirname,'update_risk_monitor.py'),path.join(DIST,'update_risk_monitor.py'));
fs.writeFileSync(path.join(DIST,'Update Risk Monitor.bat'),'@echo off\r\ncd /d "%~dp0"\r\npython update_risk_monitor.py\r\nif errorlevel 9009 py update_risk_monitor.py\r\npause\r\n');
fs.writeFileSync(path.join(DIST,'Start Risk Monitor.bat'),'@echo off\r\ncd /d "%~dp0"\r\necho Starting the Risk Monitor workspace. Keep this window open while you work.\r\npython update_risk_monitor.py --serve\r\nif errorlevel 9009 py update_risk_monitor.py --serve\r\npause\r\n');
fs.writeFileSync(path.join(DIST,'Start Risk Monitor.command'),'#!/bin/sh\ncd "$(dirname "$0")"\necho "Starting the Risk Monitor workspace. Keep this window open while you work."\npython3 update_risk_monitor.py --serve\n',{mode:0o755});
fs.writeFileSync(path.join(DIST,'Update Risk Monitor.command'),'#!/bin/sh\ncd "$(dirname "$0")"\npython3 update_risk_monitor.py\nprintf "Press Enter to close. "; read x\n',{mode:0o755});
console.log(execFileSync('python3',[path.join(DIST,'update_risk_monitor.py'),DIST],{encoding:'utf8'}).trim());
for(const f of ['index.html','Risk-Monitor-Calendar.ics','risk-monitor-data.js','Risk Monitor (share copy).html'])fs.copyFileSync(path.join(DIST,f),path.join(ROOT,f));
console.log('wrote dist/Risk Monitor ·',Math.round(fs.statSync(path.join(ROOT,'index.html')).size/1024),'KB page');
