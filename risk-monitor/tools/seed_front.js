// One-off: the front page's three lead stories (Deutsche Bank leak, Hormuz, Santander Brasil) become Front Page picks 1–3,
// in the workspace and in the current publication, so the front page keeps its stories.
//   LIBS=<dir with node_modules/xlsx> node tools/seed_front.js <workbook in> <workbook out>
const fs=require('fs'),path=require('path');
const XLSX=require(path.join(process.env.LIBS,'node_modules','xlsx'));
const RMX=require(path.join(__dirname,'..','src','dbxlsx.js'));
const [wbIn,wbOut]=process.argv.slice(2);const wb=XLSX.readFile(wbIn);
const {db}=RMX.fromSheets(Object.fromEntries(wb.SheetNames.map(n=>[n,XLSX.utils.sheet_to_json(wb.Sheets[n],{header:1,raw:true,defval:null,blankrows:true})])));
const picks={R71:1,R45:2,R54:3},cur=db.crisisEdition.date;
for(const s of [...db.workspace,...db.signals])if(picks[s.id]&&s.edition_date===cur)s.frontOrder=picks[s.id];
fs.writeFileSync(wbOut,RMX.writeXlsx(RMX.toSheets(db)));console.log('front picks set on',db.workspace.filter(s=>s.frontOrder).length,'workspace rows and',db.signals.filter(s=>s.frontOrder).length,'published rows');
