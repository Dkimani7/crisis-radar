// One-off: turn the constants pulled out of the original page (extract.js) into the page data format,
// moving the text that was typed into the page code (front page, news lead, dates) into settings.
const fs=require('fs');const [inp,out]=process.argv.slice(2);const d=JSON.parse(fs.readFileSync(inp,'utf8'));
const ce=d.crisisEdition, prevDate=ce.editions.find(e=>e.edition_date!==ce.date).edition_date;
d.previousSignals.forEach(s=>s.edition_date=prevDate);
const TSE=['Brazil TSE · Official result','https://www.tse.jus.br/comunicacao/noticias/2026/Outubro/presidente-do-tse-anuncia-reeleicao-de-lula-e-faz-balanco-do-2o-turno-das-eleicoes-2026'];
const e01=[...ce.events,...ce.retired].find(e=>e.id==='E01'); if(!e01.sources.some(s=>s[1]===TSE[1])) e01.sources.push(TSE);
// bank-incident descriptions were joined without a full stop between fields
[...ce.victims,...ce.retired].forEach(v=>{ if(v.text) v.text=v.text.replace(/([a-z0-9)])\s+(Confirmed|Claimed|Reported|Disclosed|Unconfirmed)\b/g,'$1. $2'); });
const iso={'19 Nov':'2026-11-19','25 Nov':'2026-11-25','16 Dec':'2026-12-16','31 Dec':'2026-12-31'};
const frontDates=d.events.map(([days,label,kind,title,area,record])=>({date:iso[label],kind,title,area,record}));
const ctx={}; Object.entries(d.geopoliticsContext).forEach(([k,v])=>ctx[k]={tone:v.tone,metrics:v.metrics});
const settings={news_edition:d.edition, radar_edition:d.radarEdition, news_from_signals:['R73','R72','R70'],
 news_lead_id:'supervisory-R73', news_lead_eyebrow:'Lead update · Europe', news_lead_title:'ECB Financial Stability Review', news_lead_meta:'ECB · 18 Nov 2026',
 geopolitics_as_of:'19 November 2026', front_checkpoint_label:'19 Nov', front_checkpoint_title:'Berlin meeting on Ukraine',
 front_checkpoint_text:'US, Ukrainian and European representatives were expected to meet, according to the supplied edition.',
 front_headline:'Gulf escalation and a major peer leak lead the brief.', front_text:'The 19 November draft tracks two High signals. Spain’s election and Santander’s capital position are the group items to monitor.',
 news_desk_title:'ECB Financial Stability Review', executive_topics:d.executiveTopics, peer_names:d.peerNames, euro_area_places:d.euroAreaPlaces,
 footer:'Risk Monitor · Crisis Management data from the Crisis Pulse desk'};
const db={crisisEdition:ce,signals:d.signals,previousSignals:d.previousSignals,news:d.news,radar:d.radar,radarClassification:d.radarClassification,radarEvents:d.radarEvents,
 crisisAudiences:d.crisisAudiences,peerSignals:d.peerSignals,peerNames:d.peerNames,executiveBrief:d.executiveBrief,executiveTopics:d.executiveTopics,intelligence:d.intelligence,
 geopoliticsBriefs:d.geopoliticsBriefs,geopoliticsContext:ctx,archiveBriefs:d.archiveBriefs,scheduleLabels:d.scheduleLabels,additionalScheduleTopics:d.additionalScheduleTopics,
 frontDates,euroAreaPlaces:d.euroAreaPlaces,settings};
fs.writeFileSync(out,JSON.stringify(db,null,1));
console.log('lead-label mismatches',[...d.signals,...d.previousSignals].filter(s=>s.sources[0]&&s.sources[0][0]!==s.source).map(s=>s.id+': '+s.source+' / '+s.sources[0][0]).slice(0,8));
