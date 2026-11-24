// Load the research pack's datasets into the workbook's library sheets (2026 Signals, Third parties, Peer capital,
// P2R history, SREP 2026, Court cases, Supervisors, Supervisor notes). Re-running replaces those sheets only.
//   LIBS=<dir with node_modules/xlsx> node tools/merge_library.js <packdir> <org.json> <workbook in> <workbook out> [research.json]
// research.json is the researchPack block from the desk's Risk-Monitor.html: its source checks, watchlist, dates and organisation links.
const fs=require('fs'),path=require('path');
const XLSX=require(path.join(process.env.LIBS,'node_modules','xlsx'));
const RMX=require(path.join(__dirname,'..','src','dbxlsx.js'));
const [pack,orgFile,wbIn,wbOut,researchFile]=process.argv.slice(2);
const RP=researchFile?JSON.parse(fs.readFileSync(researchFile,'utf8')):{};
const read=f=>JSON.parse(fs.readFileSync(path.join(pack,f),'utf8'));
const wb=XLSX.readFile(wbIn);
const book=Object.fromEntries(wb.SheetNames.map(n=>[n,XLSX.utils.sheet_to_json(wb.Sheets[n],{header:1,raw:true,defval:null,blankrows:true})]));
const {db,issues}=RMX.fromSheets(book);
if(issues.some(i=>i.fatal))throw new Error('workbook has blocking problems');
const s=v=>v==null?'':String(v);

// 2026 Signals: every baseline item, unverified ones included and labelled as such.
const base=read('crisis-radar-baseline-2026/Crisis-Radar-Baseline-2026.json');
const log=base.map(x=>({id:s(x.id),date:s(x.date),region:s(x.region),category:s(x.category),sub:s(x.sub_category),entity:s(x.entity),headline:s(x.headline),
  crisis:s(x.crisis),severity:s(x.severity),source:s(x.source),url:s(x.url),verified:s(x.verified),
  ...(c=>c?{checkLabel:s(c[0]),checkUrl:s(c[1]),checkNote:s(c[2])}:{})(((RP.baseline||[]).find(r=>r.id===x.id)||{}).check)}));

// Third parties: the 104-provider register from the baseline workbook.
const tb=XLSX.readFile(path.join(pack,'crisis-radar-baseline-2026/Crisis-Radar-Baseline-2026.xlsx'));
const tp=XLSX.utils.sheet_to_json(tb.Sheets['Third parties'],{defval:''});
const providers=tp.map(r=>({name:s(r['Provider']),hq:s(r['HQ']),category:s(r['Category']),services:s(r['Services to banks']),clients:s(r['Notable bank clients']),
  dora:s(r['DORA CTPP (Yes/No/Unknown)']??r['DORA CTPP']),uk:s(r['UK CTP (Yes/No/Unknown)']??r['UK CTP']),incidents:s(r['2026 incidents']),note:s(r['Concentration note']),url:s(r['Source URL'])})).filter(r=>r.name);

// Supervisory capital: Santander and eight peers, P2R history for sixteen banks, SREP aggregates, appeals and court cases.
const sup=read('supervisory-capital/supervisory-data.json');
const src=n=>sup.sources[n-1]?sup.sources[n-1][0]+' | '+sup.sources[n-1][1]:'';   // source numbers start at 1
const capital=sup.banks.map(b=>({id:b.id,name:b.name,sub:s(b.sub),me:b.me?'TRUE':'FALSE',cet1:s(b.cet1),cet1Src:s(b.cet1Src),req27:s(b.req27),req26:s(b.req26),tcr27:s(b.tcr27),
  ...Object.fromEntries(['p1','p2r','ccb','sys','ccyb','oth'].map(k=>[k,s((b.parts||{})[k])])),target:s(b.target),conf:s(b.conf),sources:(b.src||[]).map(src).filter(Boolean).join('\n')}));
const yrs=['2024','2025','2026','2027'];
const hist=(name,group,p)=>({name,group,...Object.fromEntries(yrs.map((y,i)=>['y'+y,s(p[i])]))});
const p2rHist=[...sup.banks.map(b=>hist(b.name,b.me?'Santander':'Core peer',b.p2r)),...sup.otherP2R.map(b=>hist(b.name,'Other peer',b.p2r))];
const S=sup.srep,A=sup.abor,as='SREP 2026 (ECB, '+sup.asOf+')',AB='Administrative Board of Review ('+A.period+')';
const srep=[
 ['asOf','Meta','Compiled on',sup.asOf,'',''],
 ['banksScored',as,'Banks scored',S.banksScored,'',''],['decisions',as,'Decisions issued',S.decisions,'',''],
 ['ocrCet1',as,'Overall CET1 requirement and guidance (average, %)',S.ocrCet1,S.ocrCet1Prev,'Pillar 1 + P2R + buffers + P2G'],
 ['p2rCet1',as,'P2R in CET1 (average, %)',S.p2rCet1,S.p2rCet1Prev,''],['p2g',as,'Pillar 2 guidance (average, %)',S.p2g,S.p2gPrev,''],
 ['ocrTotal',as,'Overall capital requirement and guidance (average, %)',S.ocrTotal,S.ocrTotalPrev,''],['score',as,'Average SREP score (1 best, 4 worst)',S.score,S.scorePrev,''],
 ['sameScorePct',as,'Banks with an unchanged score (%)',S.sameScorePct,'',''],['qmBanks',as,'Banks with qualitative measures',S.qmBanks,'',''],
 ['p2rLrBanks',as,'Banks with a P2R for leverage',S.p2rLrBanks,'',''],['p2gLrBanks',as,'Banks with a P2G for leverage',S.p2gLrBanks,'',''],
 ['ictDeficientPct',as,'Banks with ICT / cyber deficiencies (%)',S.ictDeficientPct,'',''],
 ['abor.opinions',AB,'Opinions issued',A.opinions,'',''],['abor.identical',AB,'Decision upheld unchanged',A.identical,'',''],['abor.amended',AB,'Decision amended',A.amended,'',''],
 ['abor.abrogReplaced',AB,'Abrogated and replaced',A.abrogReplaced,'',''],['abor.abrogated',AB,'Abrogated',A.abrogated,'',''],['abor.inadmissible',AB,'Inadmissible',A.inadmissible,'',''],['abor.withdrawn',AB,'Withdrawn',A.withdrawn,'',''],
 ...sup.sources.map((x,i)=>['source.'+(i+1),'Sources',String(i+1),x[0],'',x[1]])
].map(([key,section,metric,value,prev,note])=>({key,section,metric:s(metric),value:s(value),prev:s(prev),note:s(note)}));
const RES={ecb:'Supervisor won',bank:'Bank won',part:'Mixed',disc:'Withdrawn',pend:'Pending',unk:'Not stated'};
const cases=sup.cases.map(c=>({date:s(c.d),case:s(c.c),parties:s(c.p),question:s(c.t),outcome:s(c.o),result:RES[c.w]||s(c.w),peer:c.peer?'TRUE':'FALSE'}));

// Supervisors: board members and unit heads from the organigrams file (extracted by the scratch script).
const org=JSON.parse(fs.readFileSync(orgFile,'utf8'));
const people=org.rows.map(r=>({org:r.org,tier:r.tier,group:r.group,unit:r.unit,name:r.name,role:r.role,deputies:r.deputies,since:r.since,term:r.term,nat:r.nat,
  topics:r.topics,career:r.career,edu:r.edu,why:r.why,flag:r.flag,source:r.source}));
const orgs=org.tabs.map(t=>({...t,url:s(((RP.offices||[]).find(o=>o.name===t.org)||{}).url)}));
const INSTR={law:'Level 1 law',l2:'RTS / ITS / delegated act',gl:'EBA guidelines',guide:'ECB guide',cp:'Consultation',op:'Opinion / response',pol:'Policy / communication',sp:'Supervisory publication',std:'Basel standard'};
const STAGES=['Consultation or proposal','Negotiation','Political agreement','Adopted or final','Applies'],CAT=RP.categories||{};
const regs=(RP.regulations||[]).map(x=>({category:s(CAT[x.c]||x.c),instrument:s(INSTR[x.t]||x.t),date:s(x.d),authority:s(x.b),impact:s(x.i),horizon:s(x.h),stage:s(STAGES[x.s]),title:s(x.ti),ref:s(x.ref),summary:s(x.x),soWhat:s(x.so),next:s(x.nx),url:s(x.u),official:x.official?x.official[0]+' | '+x.official[1]:'',review:x.v?'TRUE':''}));
const regDates=(RP.dates||[]).map(([date,title,ref,c])=>({date:s(date),title:s(title),ref:s(ref),category:s(CAT[c]||c)}));

db.library={log,providers,capital,p2rHist,srep,cases,people,orgs,regs,regDates};
fs.writeFileSync(wbOut,RMX.writeXlsx(RMX.toSheets(db)));
console.log(Object.entries(db.library).map(([k,v])=>k+' '+v.length).join(' · '));
