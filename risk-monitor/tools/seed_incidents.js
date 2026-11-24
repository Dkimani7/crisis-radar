// One-off: move the incident classifications typed into the desk's Risk-Monitor.html (bundledIncidentDetails)
// into the Signals sheet's Incident columns, so the Incidents page is fed by the workbook.
//   LIBS=<dir with node_modules/xlsx> node tools/seed_incidents.js <Risk-Monitor.html> <workbook in> <workbook out>
const fs=require('fs'),path=require('path'),vm=require('vm');
const XLSX=require(path.join(process.env.LIBS,'node_modules','xlsx'));
const RMX=require(path.join(__dirname,'..','src','dbxlsx.js'));
const [html,wbIn,wbOut]=process.argv.slice(2);
const h=fs.readFileSync(html,'utf8'),a=h.indexOf('const bundledIncidentDetails='),b=h.indexOf('\n};',a)+3;
const details=vm.runInNewContext('('+h.slice(h.indexOf('{',a),b-1)+')');
const wb=XLSX.readFile(wbIn);
const book=Object.fromEntries(wb.SheetNames.map(n=>[n,XLSX.utils.sheet_to_json(wb.Sheets[n],{header:1,raw:true,defval:null,blankrows:true})]));
const {db,issues}=RMX.fromSheets(book);if(issues.some(i=>i.fatal))throw Error('blocking problems');
let n=0;for(const s of [...db.signals,...db.previousSignals]){const d=details[s.id];if(!d)continue;
 s.incidentGroup=d[0];s.incidentUnits=d[1];s.incidentNature=d[2];s.incidentFigures=d[3]||'';n++;}
fs.writeFileSync(wbOut,RMX.writeXlsx(RMX.toSheets(db)));console.log('classified',n,'signal rows across editions');
