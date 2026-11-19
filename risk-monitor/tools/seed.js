// One-off: turn the constants pulled out of Risk-Monitor.html (extract.js) into the page data format.
// Signals get the six crisis risks (resolved by the page's own rules) plus the Countries / Peers views they belonged to;
// text that was typed into the page code (front page, news lead, dates) moves into settings.
const fs=require('fs');const [inp,out]=process.argv.slice(2);const d=JSON.parse(fs.readFileSync(inp,'utf8'));
const ce=d.crisisEdition, prevDate=ce.editions.find(e=>e.edition_date!==ce.date).edition_date;
const lens=a=>({countries:'Countries',peers:'Peers',Countries:'Countries',Peers:'Peers'}[a]);
const fix=(s,ed)=>{const areas=[...s._risk,...new Set((s.areas||[]).map(lens).filter(Boolean))];const o={...s,areas};delete o._risk;if(ed)o.edition_date=ed;return o;};
const signals=d.signals.map(s=>fix(s)), previousSignals=d.previousSignals.map(s=>fix(s,prevDate));
const TSE=['Brazil TSE · Official result','https://www.tse.jus.br/comunicacao/noticias/2026/Outubro/presidente-do-tse-anuncia-reeleicao-de-lula-e-faz-balanco-do-2o-turno-das-eleicoes-2026'];
const e01=[...ce.events,...ce.retired].find(e=>e.id==='E01'); if(e01&&!e01.sources.some(s=>s[1]===TSE[1])) e01.sources.push(TSE);
[...ce.victims,...ce.retired].forEach(v=>{ if(v.text) v.text=v.text.replace(/([a-z0-9)])\s+(Confirmed|Claimed|Reported|Disclosed|Unconfirmed)\b/g,'$1. $2'); });
const iso={'19 Nov':'2026-11-19','25 Nov':'2026-11-25','16 Dec':'2026-12-16','31 Dec':'2026-12-31'};
const frontDates=d.events.map(([days,label,kind,title,area,record])=>({date:iso[label],kind,title,area,record}));
const ctx={}; Object.entries(d.geopoliticsContext).forEach(([k,v])=>ctx[k]={tone:v.tone,metrics:v.metrics});
const intel={}; Object.entries(d.intelligence).forEach(([k,v])=>intel[k]=v);
const settings={news_edition:d.edition, radar_edition:d.radarEdition, news_from_signals:d.newsFromSignals, resolution_from_radar:d.resolutionFromRadar, ssm_workplan_url:d.ssmWorkplan,
 news_lead_id:'supervisory-R73', news_lead_eyebrow:'Lead update · Europe', news_lead_title:'ECB Financial Stability Review', news_lead_meta:'ECB · 18 Nov 2026',
 geopolitics_as_of:'19 November 2026', front_checkpoint_label:'19 Nov', front_checkpoint_title:'Berlin meeting on Ukraine',
 front_checkpoint_text:'US, Ukrainian and European representatives are due to meet in Berlin. On the agenda: security guarantees, economic recovery and preparations for further talks.',
 front_headline:'Deutsche Bank data leak and Hormuz shipping disruption', front_text:['Deutsche Bank. | Project Barracuda exposed about 15 million internal records. Deutsche Bank shares fell as much as 6%, and Hesse’s data protection regulator opened a probe.','Strait of Hormuz. | At least five ships struck mines on 17 November.','Santander Brasil. | Customers reported app login problems and delayed or failed Pix transfers on 15 November.'].join('\n'), ssm_reviewed:'19 November 2026',
 news_desk_title:'ECB Financial Stability Review', peer_names:d.peerNames, euro_area_places:d.euroAreaPlaces, footer:'Risk Monitor · Crisis Management data from the Crisis Pulse desk'};
const db={crisisEdition:ce,signals,previousSignals,crisisAudiences:d.crisisAudiences,peerSignals:d.peerSignals,peerNames:d.peerNames,executiveBrief:d.executiveBrief,
 news:d.news,resolutionNews:d.resolutionNews,ssmTopics:d.ssmTopics,srbResources:d.srbResources,radar:d.radar,radarClassification:d.radarClassification,radarEvents:d.radarEvents,
 intelligence:intel,geopoliticsBriefs:d.geopoliticsBriefs,geopoliticsContext:ctx,archiveBriefs:d.archiveBriefs,scheduleLabels:d.scheduleLabels,additionalScheduleTopics:d.additionalScheduleTopics,
 frontDates,euroAreaPlaces:d.euroAreaPlaces,settings};
fs.writeFileSync(out,JSON.stringify(db,null,1));
console.log('areas now:',[...new Set([...signals,...previousSignals].flatMap(s=>s.areas))].join(', '));
