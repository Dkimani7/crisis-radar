// One-off: move what the desk typed into Risk-Monitor_update.html (26 Nov) into the workbook:
// board assessments, short headlines, incident classifications, impact figures and risk tags, the edition assessment,
// and the region tags used by the Map's region breakdown.
//   LIBS=<dir with node_modules/xlsx> node tools/seed_update.js <Risk-Monitor_update.html> <workbook in> <workbook out>
const fs=require('fs'),path=require('path'),vm=require('vm');
const XLSX=require(path.join(process.env.LIBS,'node_modules','xlsx'));
const RMX=require(path.join(__dirname,'..','src','dbxlsx.js'));
const [html,wbIn,wbOut]=process.argv.slice(2);const h=fs.readFileSync(html,'utf8');
const obj=re=>{const m=re.exec(h);if(!m)throw Error('not found: '+re);let i=h.indexOf('{',m.index),d=0,q=null;for(let j=i;j<h.length;j++){const c=h[j];if(q){if(c==='\\'){j++;continue;}if(c===q)q=null;}else if(c==='"'||c==="'"||c==='`')q=c;else if(c==='{')d++;else if(c==='}'&&--d===0)return vm.runInNewContext('('+h.slice(i,j+1)+')');}};
const str=re=>{const m=re.exec(h);if(!m)throw Error('not found: '+re);return vm.runInNewContext(m[1]);};
const assess=obj(/const crisisAssessments=/),short=obj(/const bundledHighlights=/),details=obj(/const bundledIncidentDetails=/),impacts=obj(/const impacts=/),tags=obj(/const bundled=\{R54/);
const lead=str(/const editionAssessment=('(?:[^'\\]|\\.)*');/),more=str(/crisisEdition\.summaries\.Executive=editionAssessment\+('(?:[^'\\]|\\.)*');/);
const raw=n=>{const l=h.split('\n').find(l=>l.startsWith('let '+n+'='));return JSON.parse(l.slice(l.indexOf('=')+1).replace(/;\s*$/,''));};
const upSignals=Object.fromEntries(raw('signals').map(s=>[s.id,s])),upEvents=Object.fromEntries(raw('crisisEdition').events.map(e=>[e.id,e]));
const wb=XLSX.readFile(wbIn);
const book=Object.fromEntries(wb.SheetNames.map(n=>[n,XLSX.utils.sheet_to_json(wb.Sheets[n],{header:1,raw:true,defval:null,blankrows:true})]));
const {db,issues}=RMX.fromSheets(book);if(issues.some(i=>i.fatal))throw Error('blocking problems');
const log={board:0,incidents:0,headlines:0,regions:0};
for(const s of [...db.signals,...db.previousSignals]){
 const cur=db.signals.includes(s);
 if(cur&&assess[s.id]){s.board=true;s.assessment=assess[s.id];log.board++;}
 if(short[s.id]){s.shortTitle=short[s.id];log.headlines++;}
 const d=details[s.id];if(d){s.incidentGroup=d[0];s.incidentUnits=d[1];s.incidentNature=d[2];s.incidentFigures=impacts[s.id]||d[3]||'';s.incidentTags=tags[s.id]||[];log.incidents++;}
 const u=cur&&upSignals[s.id];if(u){if(u.region){s.region=u.region;log.regions++;}if(JSON.stringify(u.geos)!==JSON.stringify(s.geos)){s.geos=u.geos;s.place=u.place;}}
}
for(const e of db.crisisEdition.events){const u=upEvents[e.id];if(u&&u.region){e.region=u.region;log.regions++;}}
db.executiveBrief=lead;db.crisisEdition.summaries={...db.crisisEdition.summaries,Executive:lead+'\n'+more};
fs.writeFileSync(wbOut,RMX.writeXlsx(RMX.toSheets(db)));console.log(log);
