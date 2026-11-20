// Merge the Crisis-Radar-Complete-Pack research into the Risk Monitor workbook, using only fields the pack recorded
// (headline, why it matters, source, link, verification). Unverified rows are left out. Severities follow the desk scale:
// pack High -> Watch unless Santander is directly affected; Medium -> Watch; Low -> Low.
//   node tools/merge_pack.js <pack dir> <regulation.json> <workbook in> <workbook out> <unplaced.json out>
const fs=require('fs'),path=require('path');const XLSX=require(path.join(process.env.LIBS,'node_modules','xlsx'));
const RMX=require(path.join(__dirname,'..','src','dbxlsx.js'));
const [PACK,REGJ,WBIN,WBOUT,UNPLACED]=process.argv.slice(2);
const EN=JSON.parse(fs.readFileSync(path.join(__dirname,'pack_enrich.json'),'utf8'));   // details found by web search
const wb=XLSX.readFile(WBIN);const book=Object.fromEntries(wb.SheetNames.map(n=>[n,XLSX.utils.sheet_to_json(wb.Sheets[n],{header:1,raw:true,defval:null,blankrows:true})]));
const {db}=RMX.fromSheets(book);const ce=db.crisisEdition;
const base=JSON.parse(fs.readFileSync(path.join(PACK,'crisis-radar-baseline-2026','Crisis-Radar-Baseline-2026.json'),'utf8'));
const B=Object.fromEntries(base.map(b=>[b.id,b]));
const ok=b=>/^Yes/.test(b.verified);
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const iso=d=>{const m=String(d).match(/^(\d{4})-(\d{2})-(\d{2})/);return m?m[0]:'';};
const label=d=>{const i=iso(d);return i?(+i.slice(8))+' '+MON[+i.slice(5,7)-1]+' '+i.slice(0,4):String(d);};
const src=b=>[b.source.split(/[;/]/)[0].trim(),b.url];
const log={signalsAdded:[],sourcesAdded:0,incidents:[],news:[],radar:[],radarEvents:[]};
const MARKETS=ce.markets.map(m=>m.label);
const regionTo=r=>{const out=[];for(const m of MARKETS)if(String(r).includes(m)||(m==='United Kingdom'&&/\bUK\b/.test(r))||(m==='United States'&&/\bUS\b/.test(r)))out.push(m);return out;};

/* 1. extra sources on stories the edition already has */
const ENRICH={R45:[26,27,38,56,23,76],R71:[41,44],R48:[9,20,21],R61:[19],R62:[47,48,49,52,54],R66:[8],R69:[68],R73:[33,35,43,45]};
for(const [sid,ids] of Object.entries(ENRICH)){const s=db.signals.find(x=>x.id===sid);if(!s)continue;
 for(const i of ids){const b=B[i];if(!b||!ok(b))continue;if(s.sources.some(x=>x[1]===b.url))continue;s.sources.push([b.source.split(/[;/]/)[0].trim()+' · '+label(b.date),b.url]);log.sourcesAdded++;}}
const r66=db.signals.find(x=>x.id==='R66');
if(r66&&!/confirm/i.test(r66.text))r66.text+=' Update 19 Nov: JPMorgan confirmed that third-party vendors were hit; about 16,000 customer emails and 124 staff emails were leaked (Reuters, WSJ).';

/* 2. new stories for the current edition (pack fields only) */
const NEW=[
 {ids:[17,6,18,11,31],title:'ECB 2026 SREP: CET1 requirement plus guidance rises to 11.3%; 92% of banks show ICT and cyber deficiencies; Santander and Santander Totta meet their 2027 requirements',areas:['Operational','Countries'],geos:['Spain','Portugal'],level:'Watch',direct:true,type:'Operational',place:'Euro area'},
 {ids:[71,15],title:'Spain: Policía Nacional arrests 43 people posing as bank anti-fraud departments (EUR 1.14m, about 130 victims); a further four arrested in a separate scam ring',areas:['Cyber, Fraud & AI-related risks','Countries'],geos:['Spain'],level:'Watch',type:'Cyber, Fraud & AI-related risks',place:'Spain'},
 {ids:[14],title:'Netherlands: 10 arrested over plots to attack about 700 Revolut customers whose data was obtained through fake Italian-authority requests',areas:['Cyber, Fraud & AI-related risks'],geos:['Netherlands'],level:'Watch',type:'Cyber, Fraud & AI-related risks',place:'Netherlands'},
 {ids:[60,73],title:'Brazil: the central bank counts 115 cyber incidents in the financial system in 2026, against 76 in all of 2025',areas:['Cyber, Fraud & AI-related risks','Countries'],geos:['Brazil'],level:'Watch',type:'Cyber, Fraud & AI-related risks',place:'Brazil'},
 {ids:[37],title:'UK designates five further critical third parties for financial services, bringing the total to nine',areas:['Third parties','Countries'],geos:['United Kingdom'],level:'Watch',type:'Third parties',place:'United Kingdom'},
 {ids:[46,75,67],title:'US banks: commitments to non-bank lenders reach $1.77tn, 168.8% of CET1 at eight G-SIBs; Blackstone BCRED non-accruals rise to 2.7% and only about half of repurchase requests are met',areas:['Peers','Countries'],geos:['United States'],level:'Watch',type:'Peers',place:'United States'},
 {ids:[69,70],title:'Santander raises its exchange offer for Santander Brasil minority shareholders by about 5% (to 0.4246 or 0.4260 shares per unit, reports differ; up to about €1.9bn); EGM on 15 December',areas:['Countries'],geos:['Brazil'],level:'Low',direct:true,type:'Countries',place:'Brazil'},
 {ids:[12],title:'Banco Sabadell closes the failed BBVA bid chapter with a December dividend',areas:['Peers'],geos:['Spain'],level:'Low',type:'Peers',place:'Spain'},
];
let n=74;
for(const x of NEW){const bs=x.ids.map(i=>B[i]).filter(b=>b&&ok(b));if(!bs.length)continue;const lead=bs[0];
 while(db.signals.some(s=>s.id==='R'+n)||db.previousSignals.some(s=>s.id==='R'+n))n++;const id='R'+(n++);
 const why=[...new Set(bs.map(b=>b.crisis).filter(Boolean))].join(' ');
 const s={id,title:x.title,text:bs.map(b=>b.headline+' ('+lead.source.split(/[;/]/)[0].trim()+', '+label(b.date)+').').filter((v,i,a)=>a.indexOf(v)===i).slice(0,3).join(' ').replace(/\(([^,]+), ([^)]+)\)\./g,(m,a,d)=>'('+a+', '+d+').'),
  level:x.level,source:lead.source.split(/[;/]/)[0].trim(),date:(+iso(lead.date).slice(8))+' '+MON[+iso(lead.date).slice(5,7)-1],type:x.type,areas:x.areas,geos:x.geos,place:x.place,stage:'confirmed',
  reason:why+' Severity set on the desk scale from the research pack; review before approval.',sources:bs.map(src).filter((v,i,a)=>a.findIndex(w=>w[1]===v[1])===i),tags:['Research pack 20 Nov'],relevance:x.direct?'direct':'context',
  published:iso(lead.date)+'T12:00:00Z',santanderCountries:x.geos.filter(g=>MARKETS.includes(g)),edition_date:ce.date};
 const e=EN.signals[id];if(e){if(e.title)s.title=e.title;if(e.text)s.text+=' '+e.text;if(e.stage)s.stage=e.stage;(e.sources||[]).forEach(z=>{if(!s.sources.some(w=>w[1]===z[1]))s.sources.push(z);});}
 db.signals.push(s);db.crisisAudiences[id]=[!!x.direct,x.areas.includes('Peers')];db.peerSignals[id]=x.title.includes('Sabadell')?['Banco Sabadell']:[];
 log.signalsAdded.push(id+' '+x.title.slice(0,70));}

/* 3. bank incidents: named banks, confirmed, 2026 */
const INC=[398,396,383,375,369,340,303,302,270,246,242,235,224,222,218,162,120,86,74,315];
for(const i of INC){const b=B[i];if(!b||!ok(b))continue;if([...ce.victims,...ce.retired].some(v=>(v.sources||[]).some(s=>s[1]===b.url)))continue;
 const extra=i===222?B[223]:null;
 const ei=EN.incidents[i]||{};
 ce.victims.push({id:'BV'+(100+i),title:ei.entity||b.entity,text:b.headline+'.'+(ei.text?' '+ei.text:''),date:label(b.date),place:b.region,type:b.sub_category||b.category,reason:b.crisis,source:b.source.split(/[;/]/)[0].trim(),
  sources:[src(b)].concat(extra&&ok(extra)?[src(extra)]:[]).concat(ei.sources||[]),related:null,recordStatus:'active'});log.incidents.push(b.entity+' · '+label(b.date));}

/* 4. supervisory and enforcement news */
const typeOf=b=>/speech|hearing|conference|Bruegel/i.test(b.headline+b.sub_category)?'Speech':/holds|rate|deposit rate/i.test(b.headline)?'Press conference':/letter|deadline|guid/i.test(b.headline+b.sub_category)?'Guidance':'Publication';
const NEWS=[414,408,403,387,376,371,365,345,334,325,317,299,292,288,278,279,275,253,256,251,236,226,214,209,197,198,201,175,168,154,133,134,110,93,87];
for(const i of NEWS){const b=B[i];if(!b||!ok(b))continue;if([...db.news,...db.resolutionNews].some(x=>(x.sources||[]).some(s=>s[1]===b.url)))continue;
 const en=EN.news[i]||{};
 const item={id:'pack-'+i,authority:b.entity,place:b.region,type:typeOf(b),date:label(b.date),title:b.headline,text:b.crisis+(en.text?' '+en.text:''),sources:[src(b)].concat(en.sources||[])};
 (/Single Resolution Board|SRB/.test(b.entity)?db.resolutionNews:db.news).push(item);log.news.push(label(b.date)+' · '+b.headline.slice(0,60));}
db.news.sort((a,b)=>new Date(b.date.replace(/ ·.*/,''))-new Date(a.date.replace(/ ·.*/,'')));

/* 5. regulation radar */
const REG=JSON.parse(fs.readFileSync(REGJ,'utf8'));const CAT=Object.fromEntries(REG.CATS.map(c=>[c.id,c.name]));
const words=t=>new Set((t.toLowerCase().match(/[a-z0-9]{4,}/g)||[]));
const near=(a,b)=>{const A=words(a),Bw=words(b);let k=0;A.forEach(w=>Bw.has(w)&&k++);return k/Math.max(1,Math.min(A.size,Bw.size));};
const pd=(txt,re)=>{const m=String(txt||'').match(re);if(!m)return null;const d=new Date(m[1]+' 12:00 UTC');return isNaN(d)?null:d.toISOString().slice(0,10);};
const DAT=/(\d{1,2} (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\w* \d{4})/;
REG.I.forEach((x,k)=>{
 const DUP={'Consultation: reclassifying investment firms as credit institutions':'r1','Consultation: RTS on operational risk management':'r5','Guidelines on the management of ESG risks':'r6','Liquidity and funding in resolution: consolidated guidance':'r4'};
 if(DUP[x.ti]){const r=db.radar.find(y=>y.id===DUP[x.ti]);if(r&&!r.documents.some(d=>d[1]===x.u))r.documents.push([x.ref||REG.TYPES[x.t],x.u]);return;}
 const place=/Single Resolution/.test(x.b)?'Banking Union':/Banco de España/.test(x.b)?'Spain':/Basel/.test(x.b)?'Global':'European Union';
 const r={id:'rr'+(k+1),place,authority:x.b,title:x.ti,close:null,final:null,apply:null,text:x.x+(x.nx?' Next: '+x.nx+'.':''),url:x.u,
  change:x.x,scope:CAT[x.c]+' · '+REG.TYPES[x.t]+(x.ref?' · '+x.ref:''),assessment:x.so,documents:[[x.ref||REG.TYPES[x.t],x.u]]};
 if(x.t==='cp'){r.start=x.d;r.close=pd(x.nx,new RegExp('clos\\w* '+DAT.source,'i'))||null;}
 else if(x.s>=3){r.final=x.d;r.apply=pd(x.nx,new RegExp('(?:appl\\w*|in force)[^·]*?'+DAT.source,'i'));if(!r.apply&&x.s===4)r.apply=x.d;}
 else r.start=x.d;
 db.radar.push(r);db.radarClassification[r.id]={topic:x.c==='res'?'resolution':'supervisory',audience:['si','small'],label:REG.impName[x.i]+' impact for Santander'+(x.v?' · to verify':'')};
 log.radar.push(x.d+' · '+x.ti.slice(0,60));});
for(const [d,t,ref,c] of REG.DATES){if(db.radarEvents.some(e=>e.title===t))continue;
 const sig=w=>new Set((w.toLowerCase().match(/[a-z0-9]{4,}/g)||[]).filter(x=>!['with','from','final','rules','consultation','closes','applies','guidelines','regulation','directive'].includes(x)));
 const tw=sig(t+' '+ref);const m=REG.I.filter(x=>x.c===c).map(x=>{const xw=sig(x.ti+' '+(x.ref||'')+' '+(x.nx||''));let k=0;tw.forEach(w=>xw.has(w)&&k++);return [k,x];}).sort((a,b)=>b[0]-a[0])[0];
 const ai=/AI Act/.test(t)&&REG.I.find(x=>/^AI Act/.test(x.ti));
 const doc=m&&m[0]>=2?[m[1].ref||REG.TYPES[m[1].t],m[1].u]:ai?[ai.ref||REG.TYPES[ai.t],ai.u]:undefined;
 db.radarEvents.push({topic:c==='res'?'resolution':'supervisory',when:label(d),order:d,kind:'Deadline',title:t,detail:ref,document:doc});log.radarEvents.push(d+' · '+t);}

/* 6. write workbook; list what has no home on the page */
fs.writeFileSync(WBOUT,RMX.writeXlsx(RMX.toSheets(db)));
const used=new Set([...Object.values(ENRICH).flat(),...NEW.flatMap(x=>x.ids),...INC,223,...NEWS]);
const unplaced=base.filter(b=>!used.has(b.id));
fs.writeFileSync(UNPLACED,JSON.stringify(unplaced));
console.log(JSON.stringify({sourcesAdded:log.sourcesAdded,signalsAdded:log.signalsAdded,incidents:log.incidents.length,news:log.news.length,radar:log.radar.length,radarEvents:log.radarEvents.length,unplaced:unplaced.length},null,1));
