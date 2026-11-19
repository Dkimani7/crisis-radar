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
console.log('wrote index.html',Math.round(html.length/1024),'KB ·',db.signals.length,'signals ·',issues.length,'checks');
