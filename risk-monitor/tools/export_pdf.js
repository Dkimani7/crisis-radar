async function exportPDF(key,items=hits(key)){
 // jsPDF writer: Western European letters print as written, symbols are mapped, links stay clickable, every page carries the print date.
 try{await ensureLib('jspdf');}catch(err){alert('The PDF library could not be loaded: '+err.message);return;}
 const {jsPDF}=window.jspdf;
 const doc=new jsPDF({unit:'mm',format:'a4',compress:true});
 const clean=s=>String(s??'').replace(/€/g,'EUR ').replace(/[’‘]/g,"'").replace(/[“”]/g,'"').replace(/[–—−]/g,'-').replace(/…/g,'...').replace(/→/g,'->').replace(/↗/g,'').replace(/[ŁŃŚŹŻłńśźż]/g,c=>c.normalize('NFD')[0]).replace(/[^\x00-\xFF]/g,'');
 const W=210,M=18,CW=W-2*M,BOT=297-18,INK=[24,25,27],MUTED=[87,90,98],LINK=[16,95,82],LINE=[222,223,223];
 const printed=printedLabel();
 const asOf=key==='crisis'?(crisisTopic()==='Geopolitics'?DB.settings.geopolitics_as_of:crisisEdition.label+' | '+crisisEdition.window):edition;
 const scope=key==='radar'?'Official-source snapshot | '+scopeLabels[state.radar.scope]+' | '+topicLabels[state.radar.topic]+' | '+institutionLabels[state.radar.institution]:key==='crisis'?(crisisTopic()==='Geopolitics'?'Geopolitics intelligence snapshot':editionState()):'Illustrative data and dates';
 let y=M;
 const font=(size,style='normal',col=INK)=>{doc.setFont('helvetica',style);doc.setFontSize(size);doc.setTextColor(...col);};
 const need=h=>{if(y+h>BOT){doc.addPage();y=M;}};
 const para=(text,size,style,col,lh,indent=0)=>{font(size,style,col);doc.splitTextToSize(clean(text),CW-indent).forEach(l=>{need(lh);doc.text(l,M+indent,y,{baseline:'top'});y+=lh;});};
 const link=(label,url)=>{if(!url)return;font(8.5,'normal',MUTED);const L=doc.splitTextToSize(clean(label),CW);L.forEach(l=>{need(4);doc.text(l,M,y,{baseline:'top'});y+=3.8;});
  font(8,'normal',LINK);const u=clean(url);const fit=doc.splitTextToSize(u,CW)[0];need(4);doc.textWithLink(fit+(fit.length<u.length?'...':''),M,y,{url,baseline:'top'});y+=4.6;};
 font(20,'bold');doc.text(clean(labels[key]),M,y,{baseline:'top'});y+=9;
 para('Edition: '+asOf+'  |  '+scope,9,'normal',MUTED,4.4);
 doc.setDrawColor(...INK);doc.setLineWidth(.4);doc.line(M,y+1.5,W-M,y+1.5);y+=6;
 if(key==='crisis'&&crisisView()==='executive'&&!crisisTopic()&&!crisisIncident()){para('Threat level at edition: '+crisisThreat,11,'bold',INK,5.2);para(executiveBrief,10,'normal',INK,4.8);y+=3;}
 if(!items.length)para('No entries match the selected filters.',10,'normal',MUTED,5);
 items.forEach((x,i)=>{
  need(24);if(i){doc.setDrawColor(...LINE);doc.setLineWidth(.25);doc.line(M,y,W-M,y);y+=4;}
  para(x.title,12,'bold',INK,5.4);
  para([x.authority||x.source,x.place,x.level||x.type||(x.url?radarStage(x):''),x.date||x.stage||''].filter(Boolean).join(' | '),8.5,'normal',MUTED,4);
  y+=1;
  if(x.url&&x.documents)milestones(x).forEach(step=>para(step.label+': '+step.date+' ('+step.status+')',8.8,'normal',INK,4.2));
  if(x.text){y+=1;para(x.text,9.6,'normal',INK,4.6);}
  if(x.reason){y+=1;para('Why it matters: '+x.reason,9.6,'normal',INK,4.6);}
  if(x.documents){y+=1;para('What changes: '+x.change,9.4,'normal',INK,4.5);para('Who is affected: '+x.scope,9.4,'normal',INK,4.5);para('What to assess: '+x.assessment,9.4,'normal',INK,4.5);}
  const links=[...(x.sources||[]),...(x.documents||[]),...(x.documents&&x.url?[['Official announcement or consultation page',x.url]]:[])];
  if(links.length){y+=2;links.forEach(([label,url])=>link(label,url));}
  y+=3;
 });
 const n=doc.getNumberOfPages();
 for(let p=1;p<=n;p++){doc.setPage(p);doc.setDrawColor(...LINE);doc.setLineWidth(.25);doc.line(M,297-13,W-M,297-13);font(7.5,'normal',MUTED);
  doc.text(clean('Risk Monitor - '+labels[key]+' - '+printed),M,297-9.5);doc.text('Page '+p+' of '+n,W-M,297-9.5,{align:'right'});}
 doc.setProperties({title:clean(labels[key]+' - '+asOf),subject:printed,creator:'Risk Monitor'});
 const day=key==='crisis'?crisisEdition.date:radarEdition;
 doc.save(labels[key].toLowerCase().replaceAll(' ','-')+'-'+day+'.pdf');
}
