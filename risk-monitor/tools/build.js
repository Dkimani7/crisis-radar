// Build the page from the workbook (the single source of the data). The page itself needs no libraries.
//   LIBS=<dir with node_modules/xlsx> node tools/build.js [--seed seed.json]
//   --seed writes data/Risk-Monitor-Data.xlsx from a data file first (used once, to create the workbook).
// SheetJS is used here only to read the workbook during the build; the page reads and writes .xlsx itself.
const fs=require('fs'),path=require('path');
const ROOT=path.resolve(__dirname,'..'),XLSX=require(path.join(process.env.LIBS,'node_modules','xlsx'));
const RMX=require(path.join(ROOT,'src','dbxlsx.js'));
const WB=path.join(ROOT,'data','Risk-Monitor-Data.xlsx');
const a=process.argv.slice(2),si=a.indexOf('--seed');
if(si>=0){fs.mkdirSync(path.dirname(WB),{recursive:true});fs.writeFileSync(WB,RMX.writeXlsx(RMX.toSheets(JSON.parse(fs.readFileSync(a[si+1],'utf8')))));console.log('wrote',path.relative(ROOT,WB));}
const wb=XLSX.readFile(WB);
const book=Object.fromEntries(wb.SheetNames.map(n=>[n,XLSX.utils.sheet_to_json(wb.Sheets[n],{header:1,raw:true,defval:null,blankrows:true})]));
const {db,issues}=RMX.fromSheets(book);
if(issues.some(i=>i.fatal)){console.error('Workbook has blocking problems:');issues.filter(i=>i.fatal).forEach(i=>console.error(' ',i.sheet,i.row,i.col,i.msg));process.exit(1);}
issues.forEach(i=>console.log('  check:',i.sheet,i.row,i.col,i.msg));
db._meta={updated_at:new Date(fs.statSync(WB).mtime).toISOString(),source:'Risk-Monitor-Data.xlsx (built in)',issues};
const safe=s=>s.replace(/<\/script/gi,'<\\/script').replace(/<!--/g,'<\\x21--');
let html=fs.readFileSync(path.join(ROOT,'src','app.html'),'utf8');
html=html.replace('/*DB*/',()=>JSON.stringify(db).replace(/</g,'\\u003c'))
 .replace('/*DBXLSX*/',()=>safe(fs.readFileSync(path.join(ROOT,'src','dbxlsx.js'),'utf8')))
 .replace('/*WORLDMAP*/null',()=>fs.readFileSync(path.join(ROOT,'src','worldmap.json'),'utf8'));
fs.writeFileSync(path.join(ROOT,'index.html'),html);
// the Outlook calendar is supplied as its own file, so the page never has to build one
const icsEsc=v=>String(v||'').replace(/[\\;,]/g,m=>'\\'+m).replace(/\r?\n/g,'\\n');
const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Risk Monitor//Crisis schedule//EN','CALSCALE:GREGORIAN'];
for(const e of db.crisisEdition.events.filter(e=>e.recordStatus!=='retired'&&/^\d{4}-\d{2}-\d{2}$/.test(e.date||''))){
 const next=new Date(Date.parse((e.endDate||e.date)+'T12:00:00Z')+864e5).toISOString().slice(0,10).replace(/-/g,'');
 const [t,b]=db.scheduleLabels[e.id]||[e.title,e.text];
 ics.push('BEGIN:VEVENT','UID:'+e.id+'-'+db.crisisEdition.date+'@risk-monitor','DTSTAMP:'+db.crisisEdition.date.replace(/-/g,'')+'T000000Z','DTSTART;VALUE=DATE:'+e.date.replace(/-/g,''),'DTEND;VALUE=DATE:'+next,'SUMMARY:'+icsEsc(t),'DESCRIPTION:'+icsEsc(b),'END:VEVENT');}
ics.push('END:VCALENDAR');fs.writeFileSync(path.join(ROOT,'Risk-Monitor-Calendar.ics'),ics.join('\r\n')+'\r\n');
console.log('wrote index.html',Math.round(html.length/1024),'KB ·',db.signals.length,'signals ·',issues.length,'checks');
