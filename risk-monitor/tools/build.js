// Build the page from the workbook (the single source of the data).
//   LIBS=<dir with node_modules/xlsx> node tools/build.js [--seed seed-db.json]
//   --seed writes data/Risk-Monitor-Data.xlsx from a data file first (used once, to create the workbook).
// Outputs: index.html (loads Excel/PDF libraries from cdnjs when needed) and index-offline.html (libraries inlined).
const fs=require('fs'),path=require('path');
const ROOT=path.resolve(__dirname,'..'),LIBS=process.env.LIBS;
const XLSX=require(path.join(LIBS,'node_modules','xlsx'));
const RMX=require(path.join(ROOT,'src','dbxlsx.js'));
const WB=path.join(ROOT,'data','Risk-Monitor-Data.xlsx');
const a=process.argv.slice(2),si=a.indexOf('--seed');
if(si>=0){const seed=JSON.parse(fs.readFileSync(a[si+1],'utf8'));XLSX.writeFile(RMX.toWorkbook(seed,XLSX),WB);console.log('wrote',path.relative(ROOT,WB));}
const {db,issues}=RMX.fromWorkbook(XLSX.readFile(WB,{cellDates:true}),XLSX);
if(issues.some(i=>i.fatal)){console.error('Workbook has blocking problems:');issues.filter(i=>i.fatal).forEach(i=>console.error(' ',i.sheet,i.row,i.col,i.msg));process.exit(1);}
issues.forEach(i=>console.log('  check:',i.sheet,i.row,i.col,i.msg));
db._meta={updated_at:new Date(fs.statSync(WB).mtime).toISOString(),source:'Risk-Monitor-Data.xlsx (built in)',issues};
const safe=s=>s.replace(/<\/script/gi,'<\\/script').replace(/<!--/g,'<\\x21--');
let html=fs.readFileSync(path.join(ROOT,'src','app.html'),'utf8');
html=html.replace('/*DB*/',()=>JSON.stringify(db).replace(/</g,'\\u003c')).replace('/*DBXLSX*/',()=>safe(fs.readFileSync(path.join(ROOT,'src','dbxlsx.js'),'utf8')));
fs.writeFileSync(path.join(ROOT,'index.html'),html);
const vendor=n=>safe(fs.readFileSync(path.join(ROOT,'..','shell','vendor',n),'utf8'));
const libs='<script>'+vendor('xlsx-0.18.5.full.min.js')+'</script>\n<script>'+vendor('jspdf-2.5.1.umd.min.js')+'</script>\n';
const at=html.indexOf('<script id="rm-db"');
fs.writeFileSync(path.join(ROOT,'index-offline.html'),html.slice(0,at)+libs+html.slice(at));
console.log('wrote index.html',Math.round(html.length/1024),'KB and index-offline.html',Math.round(fs.statSync(path.join(ROOT,'index-offline.html')).size/1024),'KB ·',db.signals.length,'signals ·',issues.length,'checks');
