// One-off: read every data constant out of the original index2.html (run in a browser) into db.json.
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const [src,out]=process.argv.slice(2);const b=await chromium.launch();const p=await b.newPage();await p.goto('file://'+src);
const d=await p.evaluate(()=>({crisisEdition,signals,previousSignals,news:news.filter(n=>!String(n.id).startsWith('supervisory-')),radar,radarClassification,radarEvents,crisisAudiences,peerSignals,peerNames,executiveBrief,executiveTopics,intelligence,geopoliticsBriefs,geopoliticsContext,archiveBriefs,scheduleLabels,additionalScheduleTopics,events,euroAreaPlaces:[...euroAreaPlaces],edition,radarEdition}));
fs.writeFileSync(out,JSON.stringify(d,null,1));await b.close();})();
