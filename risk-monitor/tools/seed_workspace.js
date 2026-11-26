// One-off: bring the workbook into the workspace model without changing what the main pages show.
// Every signal row becomes Accepted; this edition's signals are on the dashboard; the assessed board items are in the PDF
// (ordered by severity); and the current edition is recorded as the first publication.
//   LIBS=<dir with node_modules/xlsx> node tools/seed_workspace.js <workbook in> <workbook out>
const fs=require('fs'),path=require('path');
const XLSX=require(path.join(process.env.LIBS,'node_modules','xlsx'));
const RMX=require(path.join(__dirname,'..','src','dbxlsx.js'));
const [wbIn,wbOut]=process.argv.slice(2);
const wb=XLSX.readFile(wbIn);
const {db,issues}=RMX.fromSheets(Object.fromEntries(wb.SheetNames.map(n=>[n,XLSX.utils.sheet_to_json(wb.Sheets[n],{header:1,raw:true,defval:null,blankrows:true})])));
if(issues.some(i=>i.fatal))throw Error('blocking problems');
const cur=db.crisisEdition.date,rank=['Critical','High','Watch','Low'];
db.workspace.forEach(s=>{s.ws='Accepted';s.board=s.edition_date===cur;});
db.workspace.filter(s=>s.edition_date===cur&&s.assessment).sort((a,b)=>rank.indexOf(a.level)-rank.indexOf(b.level)||String(b.published).localeCompare(String(a.published)))
 .forEach((s,i)=>{s.pdf=true;s.pdfOrder=i+1;});
db.signals=db.workspace.filter(s=>s.edition_date===cur).map(s=>({...s}));db.hasPublication=true;
db.publications=[{at:cur+' 09:00',by:'Set-up',note:'First publication: the '+db.crisisEdition.label+' edition as it stood before the workspace.',edition:cur,
 dashboard:db.signals.filter(s=>s.board).map(s=>s.id),pdf:db.signals.filter(s=>s.pdf).sort((a,b)=>a.pdfOrder-b.pdfOrder).map(s=>s.id)}];
fs.writeFileSync(wbOut,RMX.writeXlsx(RMX.toSheets(db)));
console.log('workspace',db.workspace.length,'· dashboard',db.signals.length,'· PDF',db.publications[0].pdf.length);
