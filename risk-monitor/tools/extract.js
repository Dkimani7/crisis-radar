// One-off: read every data constant out of the supplied Risk-Monitor.html (in a browser) into a JSON file.
// Risk types are resolved here with the page's own riskTypes() so the workbook holds the six crisis risks directly.
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const [src,out]=process.argv.slice(2);const b=await chromium.launch();const p=await b.newPage();await p.goto('file://'+src);await p.waitForTimeout(300);
const d=await p.evaluate(()=>{
 const rt=s=>riskTypes(s);
 const withTypes=list=>list.map(s=>({...s,_risk:rt(s)}));
 return {crisisEdition,signals:withTypes(signals),previousSignals:withTypes(previousSignals),
  news:news.filter(n=>!String(n.id).startsWith('supervisory-')),newsFromSignals:news.filter(n=>String(n.id).startsWith('supervisory-')).map(n=>n.id.slice(12)),
  resolutionNews:resolutionNews.filter(n=>!String(n.id).startsWith('resolution-')),resolutionFromRadar:resolutionNews.filter(n=>String(n.id).startsWith('resolution-')).map(n=>n.id.slice(11)),
  srbResources,ssmTopics,ssmWorkplan,radar,radarClassification,radarEvents,crisisAudiences,peerNames,peerSignals,executiveBrief,
  intelligence,geopoliticsBriefs,geopoliticsContext,archiveBriefs,scheduleLabels,additionalScheduleTopics,events,euroAreaPlaces:[...euroAreaPlaces],edition,radarEdition,
  executiveRiskTypes,executiveTopics};});
fs.writeFileSync(out,JSON.stringify(d,null,1));await b.close();})();
