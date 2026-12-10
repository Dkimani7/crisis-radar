#!/usr/bin/env python3
"""Physical & Environmental: researched events for the topic page (10 Dec 2026).

Writes two sheets:
  "Physical events"  one row per event or report. Kind is Incident (something happened, with stated damage or deaths)
                     or News (forecast, outlook, analysis or official warning). El Niño link says whether the source
                     itself attributes the event to El Niño, or only that it matches the El Niño forecast pattern.
  "Physical briefs"  the page's summary text: the executive summary, one line per topic and the Brazil deep dive.
Every row names its source and link. Figures that sources disagree on, or that could not be confirmed, say so in Status.
Focus: Santander markets (Spain, Portugal, UK, Poland, Germany, Brazil, Mexico, Chile, Argentina, US, Uruguay, Peru,
Colombia). Idempotent: both sheets are rewritten from these lists on every run."""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
import update_risk_monitor as u
WB = os.path.join(os.path.dirname(__file__), '..', 'data', 'Risk-Monitor-Data.xlsx')

ELN, FLD, FIRE, EQ = 'El Niño 2026–27', 'Floods, storms and landslides', 'Wildfires', 'Earthquakes'
INC, NEWS = 'Incident', 'News'
ATTR, PATTERN, NONE = 'Attributed by source', 'Matches El Niño forecast; not attributed', 'None'
OK, PRESS, PART = 'Official or humanitarian source', 'Press report', 'Figures differ or unconfirmed'

H = ['ID', 'Topic', 'Kind', 'Date', 'Date label', 'Country', 'Place', 'Santander market', 'El Niño link',
     'Headline', 'What happened', 'Impact', 'Status', 'Source', 'URL']
# id, topic, kind, date, label, country, place, link, headline, what, impact, status, source, url
R = [
 # ---- El Niño: incidents ----------------------------------------------------------------------------------------------
 ('P01', ELN, INC, '2026-11-28', '28 Nov', 'Peru', 'Piura', ATTR,
  'Peru: El Niño-linked rains flood Piura; 2,000 families affected',
  'Twelve hours of heavy rain left waist-high water in the streets of Piura city. The same system hit Ecuador, where 34 deaths and 47,000 affected people were reported.',
  '2,000 families affected in Piura', PRESS, 'Al Jazeera', 'https://www.aljazeera.com/news/2026/11/28/el-nino-linked-deluges-flood-cities-in-peru-ecuador'),
 ('P02', ELN, INC, '2026-11', 'Nov', 'Peru', 'Nationwide; Tumbes and Piura worst hit', ATTR,
  'Peru: 60-day state of emergency over El Niño rains',
  'A decree declared a 60-day state of emergency in districts across every region for imminent danger from El Niño rainfall; Tumbes and Piura were the worst hit in early November.',
  'AP: nearly half of districts; Primicias: over 70% of municipalities', PART, 'AP (via Yahoo News); Primicias',
  'https://www.primicias.ec/internacional/peru-emergencia-fenomeno-nino-municipios-lluvias-inundaciones-136308/'),
 ('P03', ELN, INC, '2026-12-05', '5 Dec', 'Peru', 'Tumbes', ATTR,
  'Peru: armed forces still pumping floodwater out of Tumbes',
  'Troops were deployed at critical points in Tumbes, including the El Beso sector and Arica avenue, with three six-inch pumps moving water to the Tumbes River.',
  'Flooding persisting a week after the rains', OK, 'El Peruano',
  'https://elperuano.pe/noticia/310397-ff-aa-continuan-trabajando-para-evacuar-aguas-acumuladas-por-lluvias-en-piura-y-tumbes'),
 ('P04', ELN, INC, '2026-11', 'Nov', 'Brazil', 'Amazon (North)', ATTR,
  'Brazil: severe Amazon drought dries up rivers and cuts off communities',
  'Rivers in the Brazilian Amazon dried up, cutting off riverside communities that depend on boats for food, water and health care. INMET had forecast drought in the North and Northeast during this El Niño.',
  'Isolated communities; river transport halted', PRESS, 'Mongabay; INMET Painel El Niño',
  'https://news.mongabay.com/short-article/2026/11/severe-drought-dries-up-rivers-cuts-off-communities-in-brazils-amazon/'),
 # ---- El Niño: news and outlook ---------------------------------------------------------------------------------------
 ('P05', ELN, NEWS, '2026-12-03', '3 Dec', 'Global', '', ATTR,
  'WMO: record-breaking El Niño set to last until at least March 2027',
  'WMO said the event is the strongest in records since 1950, near certain to persist through Dec–Feb (90% Feb–Apr, 80% Mar–May) and peaking in December–January. It estimates 49 million more people at risk of acute hunger.',
  'Peak now; effects into the second quarter of 2027', OK, 'World Meteorological Organization',
  'https://wmo.int/news/media-centre/record-breaking-el-nino-set-continue-until-least-march-2027'),
 ('P06', ELN, NEWS, '2026-11-12', '12 Nov', 'Global', '', ATTR,
  'NOAA: over 79% chance of a strong to very strong El Niño through Jan–Mar 2027',
  'The US Climate Prediction Center kept its El Niño Advisory and put the chance of a strong to very strong event through January–March above 79%.',
  'El Niño Advisory in force', OK, 'NOAA Climate Prediction Center',
  'https://www.cpc.ncep.noaa.gov/products/analysis_monitoring/enso_advisory/ensodisc.shtml'),
 ('P07', ELN, NEWS, '2026-12-08', '8 Dec', 'Americas', '', ATTR,
  'PAHO: El Niño public-health situation analysis for the Americas updated',
  'PAHO/WHO updated its analysis of the public-health risks of the 2026–2027 El Niño across the Americas, alongside its regular natural-hazards monitoring of floods and storms in the region.',
  'Region-wide health and displacement risk', OK, 'PAHO/WHO (ReliefWeb)',
  'https://reliefweb.int/report/world/public-health-situation-analysis-el-nino-americas-2026-2027-updated-8-december-2026'),
 ('P08', ELN, NEWS, '2026', '6th edition', 'Brazil', 'South, Southeast, North, Northeast', ATTR,
  'INMET: El Niño reached “very strong”; rain in the South, drought in the North',
  'INMET’s sixth El Niño panel says the event reached very strong intensity in September–October. For December–February it forecasts normal to above-normal rain in the South and Southeast and drought in the North and Northeast; severe drought already covered 16% of the Northeast, and Cemaden counted 153 municipalities in severe drought in August.',
  'Opposite risks in the two halves of the country', OK, 'INMET (Instituto Nacional de Meteorologia)',
  'https://portal.inmet.gov.br/uploads/notastecnicas/Painel-El-Ni%C3%B1o-6-Edi%C3%A7%C3%A3o.pdf'),
 ('P09', ELN, NEWS, '2026-10-28', '28 Oct', 'Brazil', 'Soy belt', ATTR,
  'Brazil: El Niño could cut soy output 9.7%, about R$33bn',
  'An analysis reported by Folha Agrícola estimates that El Niño could reduce the 2026/27 soy crop by 9.7%, worth about R$33 billion.',
  'R$33bn of crop value at risk (estimate)', PRESS, 'Folha Agrícola',
  'https://folhaagricola.com.br/2026/10/28/el-nino-pode-reduzir-producao-de-soja-em-97-e-impactar-r-33-bilhoes/'),
 ('P10', ELN, NEWS, '2026-10', 'Oct', 'Brazil', 'South; Centre-West', ATTR,
  'Aon: El Niño farm risk concentrated in the South, partly offset in the Centre-West',
  'Aon sees uneven climate risk for Brazilian agriculture: losses concentrated in the South from excess rain, partly offset by better conditions in the Centre-West.',
  'Agricultural insurance and crop losses', PRESS, 'Canal Rural',
  'https://www.canalrural.com.br/agricultura/projeto-soja-brasil/aon-ve-risco-climatico-desigual-no-agro-com-super-el-nino-e-alerta-para-safras'),
 ('P11', ELN, NEWS, '2026-10-21', '21 Oct', 'Brazil', 'Rio Grande do Sul', ATTR,
  'Rio Grande do Sul: excess rain delays soy planting',
  'Emater/RS reported soy planting behind schedule, with about a third of the area sown by mid-October, as persistent rain kept machinery out of the fields.',
  'Planting delay in Brazil’s southernmost grain state', PRESS, 'Misiones Online (citing Emater/RS)',
  'https://misionesonline.net/2026/10/21/el-nino-soja-rio-grande-do-sul/'),
 ('P12', ELN, NEWS, '2026-10-30', '30 Oct', 'Brazil', 'South; Northeast', ATTR,
  'Brazil power: southern hydro plants spilling water; weaker winds',
  'Rainfall was unusually high even for El Niño, with hydro plants in southern Brazil spilling significant volumes. El Niño was also weakening wind generation in the Northeast and South. ONS had projected reservoirs at 81–125% of the long-term average by November.',
  'Low near-term supply risk; wind output down', PRESS, 'S&P Global Commodity Insights',
  'https://www.spglobal.com/energy/en/news-research/latest-news/energy-transition/103026-brazil-renewables-navigate-rainfall-surge-weak-winds-amid-strong-el-nio'),
 ('P13', ELN, NEWS, '2026', '2026', 'Brazil', '', ATTR,
  'EPE: El Niño may raise thermal dispatch and electricity bills into early 2027',
  'The energy planning company EPE warned that El Niño could put pressure on electricity bills and on thermal generation until early 2027. Aneel had set a green tariff flag (no surcharge) for October after yellow from May to September.',
  'Tariff-flag risk for households and businesses', PRESS, 'CNN Brasil; Diário do Nordeste',
  'https://www.cnnbrasil.com.br/infra/el-nino-deve-encarecer-tarifa-de-energia-em-2027/'),
 ('P14', ELN, NEWS, '2026', 'Late 2026', 'Argentina', 'Litoral; Buenos Aires province', ATTR,
  'Argentina: national plan for El Niño floods expected from December',
  'The national government launched a coordination plan across eight provinces (Corrientes, Misiones, Formosa, Chaco, Santa Fe, Entre Ríos, Buenos Aires and the City of Buenos Aires) for Paraná and Plata basin floods expected from December. The SMN forecasts above-normal rain in the Litoral and the Pampas for December–February.',
  'Flood risk in the farm and population core', PRESS, 'Perfil',
  'https://www.perfil.com/noticias/amp/clima/el-gobierno-nacional-lanzo-un-plan-de-coordinacion-nacional-ante-el-fenomeno-de-el-nino-y-crecidas-previstas-desde-diciembre-a50.phtml'),
 ('P15', ELN, NEWS, '2026-11', 'Nov', 'Peru', 'North coast', ATTR,
  'Peru: ENFEN expects an extraordinary coastal El Niño until February',
  'The government’s El Niño commission ENFEN said the event will be of extraordinary magnitude until February, easing through June 2027. Senamhi expects the worst river overflows and flooding between December and the 2027 summer.',
  'North-coast flood season ahead', PRESS, 'Primicias; El Peruano',
  'https://www.primicias.ec/internacional/peru-emergencia-fenomeno-nino-municipios-lluvias-inundaciones-136308/'),
 # ---- Floods, storms and landslides ------------------------------------------------------------------------------------
 ('P16', FLD, INC, '2026-12-08', '8 Dec', 'Brazil', 'São Paulo state', PATTERN,
  'São Paulo: storm kills one and leaves 820,000 homes without power',
  'A storm killed one person in Tarumã and left about 820,000 homes in the São Paulo area without electricity, according to the distributor Enel.',
  '1 death; 820,000 homes without power', PRESS, 'Tasnim (citing Enel)',
  'https://www.tasnimnews.ir/en/news/2026/12/08/3767981/storm-kills-1-leaves-820-000-homes-without-power-in-brazil-s-sao-paulo/amp'),
 ('P17', FLD, INC, '2026-11-30', '30 Nov', 'Brazil', 'São Paulo state', PATTERN,
  'São Paulo state: storms kill three in Lins and Jaú',
  'Storms hit 21 municipalities in inland São Paulo state. Three people died (two in Lins, one in Jaú); in Socorro about 200 homes and two schools were affected and 17 bridges damaged. More than 350 people were displaced.',
  '3 deaths; 350+ displaced; 17 bridges damaged', OK, 'PAHO/WHO Natural Hazards Monitoring; The Rio Times',
  'https://www.paho.org/en/natural-hazards-monitoring/natural-hazards-monitoring-1-december-2026'),
 ('P18', FLD, INC, '2026-12-03', 'Oct–Dec', 'Brazil', 'Minas Gerais', PATTERN,
  'Minas Gerais: rains since October leave 3 dead and 2,700 displaced',
  'Rains since October affected 110 municipalities in Minas Gerais: three deaths, about 11,000 people affected and 2,700 displaced.',
  '3 deaths; 11,000 affected; 2,700 displaced', OK, 'PAHO/WHO Natural Hazards Monitoring',
  'https://www.paho.org/en/natural-hazards-monitoring/natural-hazards-monitoring-3-december-2026'),
 ('P19', FLD, INC, '2026-11-23', '20–23 Nov', 'Brazil', 'Rio Grande do Sul', PATTERN,
  'Rio Grande do Sul: storms kill five and displace almost 20,000',
  'Storms between 20 and 23 November killed five people (Tupanciretã), injured 265 and displaced 19,854 in Rio Grande do Sul. No source attributes the storms to El Niño, though heavy rain in the South is the pattern INMET forecast.',
  '5 deaths; 265 injured; 19,854 displaced', OK, 'PAHO/WHO Natural Hazards Monitoring',
  'https://www.paho.org/en/natural-hazards-monitoring/natural-hazards-monitoring-23-november-2026'),
 ('P20', FLD, INC, '2026-11-06', 'Early Nov', 'Brazil', 'Santa Catarina; Rio Grande do Sul', PATTERN,
  'Southern Brazil: tornadoes and storms hit Santa Catarina, including Chapecó',
  'Tornadoes and severe storms struck Santa Catarina and Rio Grande do Sul, including the city of Chapecó; municipalities declared emergencies.',
  'Reported deaths range from 2 to 4 across outlets', PART, 'Agência Brasil; Piranot',
  'https://agenciabrasil.ebc.com.br/meio-ambiente/noticia/2026-11/tornados-e-temporais-atingem-santa-catarina-e-rio-grande-do-sul'),
 ('P21', FLD, INC, '2026-02-25', '24–25 Feb', 'Brazil', 'Minas Gerais (Zona da Mata, Juiz de Fora)', NONE,
  'Minas Gerais: record rain causes deadly floods and landslides in Juiz de Fora',
  'Record rainfall in the Zona da Mata caused floods and landslides centred on Juiz de Fora.',
  'At least 30 dead (France 24, 25 Feb); Xinhua later reported 36 dead and 33 missing', PART, 'France 24; Xinhua',
  'https://www.france24.com/en/americas/20260225-brazil-floods-landslides-kill-30-record-rainfall'),
 ('P22', FLD, INC, '2026-10-13', '11–13 Oct', 'Mexico', 'Baja California (Ensenada); Guerrero', NONE,
  'Mexico: Hurricane Simon and Rachel remnants kill six',
  'Flooding from the remnants of Tropical Storm Rachel killed at least five people in Ensenada, with five more missing in Baja California; Hurricane Simon’s rain killed one in Guerrero and flooded coastal areas including Acapulco. Soldiers rescued 32 people from a camp near Ensenada.',
  '6 deaths; 5 missing', PRESS, 'Associated Press (ABC News)',
  'https://abcnews.com/International/wireStory/death-toll-rises-6-hurricane-simon-rachel-remnants-137236894'),
 ('P23', FLD, INC, '2026-10-25', '22–25 Oct', 'United Kingdom', 'UK-wide', NONE,
  'UK: Storms Austen and Boelo cut power to over 82,000 homes',
  'Two deep Atlantic lows, named Austen and Boelo, crossed the UK over four days. The Met Office says 24 October was provisionally the joint sixth-wettest day on record; more than 82,000 homes lost power across the two storms, and about 36,000 were still without power after Boelo.',
  '82,000+ homes lost power; flooding', OK, 'Met Office; LBC',
  'https://www.metoffice.gov.uk/api/assets/file/2026_07_storm_austen_boelopdf?prefix=assets'),
 # ---- Wildfires ---------------------------------------------------------------------------------------------------------
 ('P24', FIRE, INC, '2026-01-21', '1–21 Jan', 'Chile', 'Ñuble and Biobío (near Concepción)', NONE,
  'Chile: wildfires in Ñuble and Biobío kill 21; state of catastrophe',
  'Fires spread near Concepción from mid-January. The government declared a state of catastrophe for Ñuble and Biobío on 18 January and national mourning for 21 victims. CONAF put the area burned at over 61,000 hectares between 1 and 21 January; more than 50,000 people were evacuated.',
  '21 deaths; 61,000+ ha; hundreds of homes destroyed', OK, 'UN OCHA ReliefWeb (citing CONAF); Copernicus EMSR859',
  'https://reliefweb.int/disaster/wf-2026-000003-chl'),
 ('P25', FIRE, INC, '2026-07-11', '11 Jul', 'Spain', 'Southern Spain (Andalusia)', NONE,
  'Spain: wildfire in the south kills at least 12',
  'Hundreds of firefighters battled one of Spain’s deadliest wildfires in decades in southern Spain; at least 12 people died. Outlets differ on the exact location.',
  'At least 12 deaths', PRESS, 'Associated Press (Boston Globe)',
  'https://www.bostonglobe.com/2026/07/11/world/hundreds-firefighters-battle-wildfire-southern-spain-that-killed-least-12/'),
 ('P26', FIRE, NEWS, '2026-07-29', '29 Jul', 'Spain', 'Spain; Portugal', NONE,
  'Europe on track for its worst wildfire year; Spain over 200,000 hectares burned',
  'Copernicus data showed more than 200,000 hectares burned in Spain by late July, about 0.4% of its territory; Portugal had the EU’s second-highest share of land burned, about 0.3%.',
  'Spain 200,000+ ha; Portugal 0.3% of land', PRESS, 'Euronews (citing Copernicus EFFIS)',
  'https://euronews.com/my-europe/2026/07/29/wildfires-europe-on-track-for-worst-year-on-record-as-burned-area-reaches-size-of-luxembou'),
 ('P27', FIRE, NEWS, '2026-10', 'Oct', 'Brazil', 'Amazon', ATTR,
  'Amazon fires: measures disagree on whether 2026 is worse',
  'The EU Joint Research Centre’s drought report for the intertropical Americas found burned area well below average (about −64%), while other reports counted about 45% more fire hotspots. The two measures (burned area and hotspot counts) are not directly comparable.',
  'Unclear; drought raises fire risk into 2027', PART, 'EU Joint Research Centre',
  'https://publications.jrc.ec.europa.eu/repository/handle/JRC149184'),
 # ---- Earthquakes ---------------------------------------------------------------------------------------------------------
 ('P28', EQ, INC, '2026-07-19', '19 Jul', 'Peru', 'Pumpuya', NONE,
  'Peru: deadly earthquake collapses homes',
  'An earthquake in Peru, less than 48 hours after a large offshore quake in Mexico, collapsed homes in Pumpuya. A final death toll was not found.',
  'Deaths reported; toll unconfirmed', PART, 'Newsweek (AP photos)',
  'https://www.newsweek.com/deadly-earthquake-strikes-peru-as-dozens-of-quakes-hit-mexico-12215774'),
 ('P29', EQ, INC, '2026-07', 'Jul', 'Mexico', 'Offshore Chiapas (near Puerto Madero)', NONE,
  'Mexico: magnitude 7.3 offshore quake triggers tsunami warnings',
  'A magnitude 7.3 earthquake off Mexico’s Pacific coast near Puerto Madero set off tsunami warnings and dozens of aftershocks. Damage figures were not confirmed.',
  'Tsunami warnings; damage unconfirmed', PART, 'Newsweek',
  'https://www.newsweek.com/deadly-earthquake-strikes-peru-as-dozens-of-quakes-hit-mexico-12215774'),
 ('P30', EQ, INC, '2026-05', 'May', 'Chile', 'Antofagasta', NONE,
  'Chile: magnitude 6.8 earthquake in Antofagasta',
  'A magnitude 6.8 quake struck northern Chile near Antofagasta; no major damage was reported. (One report also cited “over 500 lives”, which matches the 2010 disaster, not this event.)',
  'No major damage reported', PRESS, 'Anadolu Agency',
  'https://aa.com.tr/en/world/powerful-68-magnitude-earthquake-strikes-northern-chile/3948479'),
 ('P31', EQ, INC, '2026-03-13', '13 Mar', 'Chile', 'Central Chile; felt in Mendoza (Argentina)', NONE,
  'Chile: magnitude 6.5 quake in central Chile triggers alerts in Argentina',
  'A magnitude 6.5 earthquake in central Chile was felt in Mendoza and set off warning systems in Argentina. No casualties were reported.',
  'No casualties reported', PRESS, 'Mixvale',
  'https://www.mixvale.com.br/2026/03/13/strong-6-5-magnitude-earthquake-hits-chile-and-triggers-warning-systems-in-neighboring-argentina-en/'),
 ('P32', EQ, INC, '2026-02-12', '12 Feb', 'Chile', 'Coquimbo', NONE,
  'Chile: magnitude 6.1 quake in Coquimbo; tsunami risk ruled out',
  'A magnitude 6.1 earthquake hit the Coquimbo region; authorities ruled out a tsunami.',
  'No damage reported', PRESS, 'MercoPress',
  'https://en.mercopress.com/2026/02/12/6.1-magnitude-quake-hits-chile-s-coquimbo-region-authorities-rule-out-tsunami-risk'),
]

BRIEFS = [
 ('summary', 'Executive summary',
  'The 2026–27 El Niño is the strongest on record since 1950 and is peaking now (WMO, 3 Dec); its effects are expected to last into the second quarter of 2027. In Santander’s markets the damage so far is concentrated in Latin America: floods in northern Peru, storms across southern and southeastern Brazil (at least nine deaths since 20 November and 820,000 homes without power in São Paulo on 8 December), and drought in the Brazilian Amazon. No source links any of these events to Santander’s branches, systems or customers.',
  'WMO; PAHO/WHO; Tasnim (Enel)'),
 ('topic:' + ELN, '', 'Strongest El Niño since 1950, peaking December–January. Real incidents so far: Peru’s north-coast floods and the Amazon drought. Outlook: heavy rain for southern Brazil, the Argentine Litoral and coastal Peru; drought in northern Brazil; pressure on Brazil’s soy crop and power tariffs.', ''),
 ('topic:' + FLD, '', 'Brazil dominates: storms in Rio Grande do Sul, Santa Catarina, São Paulo and Minas Gerais since early November. Earlier in the year: Juiz de Fora (February), Mexico’s Pacific coast (October) and UK Storms Austen and Boelo (October).', ''),
 ('topic:' + FIRE, '', 'Chile’s January fires in Ñuble and Biobío were the year’s deadliest in a Santander market (21 deaths). Spain had a record fire season by July; Amazon fire measures disagree.', ''),
 ('topic:' + EQ, '', 'Several strong quakes in Chile, Mexico and Peru; only the Peru event (19 July) caused confirmed deaths, with the toll unconfirmed. None affected banking operations in the sources found.', ''),
 ('brazil:Weather pattern', 'The pattern',
  'INMET says El Niño reached “very strong” intensity in September–October. For December–February it forecasts normal to above-normal rain in the South and Southeast and drought in the North and Northeast. Severe drought already covered 16% of the Northeast, and Cemaden counted 153 municipalities in severe drought in August.',
  'INMET Painel El Niño, 6th edition'),
 ('brazil:What has happened', 'What has happened',
  'South and Southeast: tornadoes in Santa Catarina in early November; storms in Rio Grande do Sul on 20–23 November (5 deaths, 19,854 displaced); São Paulo state on 30 November (3 deaths) and 8 December (1 death, 820,000 homes without power); Minas Gerais since October (3 deaths, 2,700 displaced). North: rivers in the Amazon dried up, cutting off communities. Sources do not formally attribute the individual storms to El Niño; they match the pattern INMET forecast.',
  'PAHO/WHO; Agência Brasil; Tasnim (Enel); Mongabay'),
 ('brazil:Agriculture', 'Agriculture',
  'One estimate puts the soy loss at 9.7%, about R$33 billion (Folha Agrícola, 28 Oct). Aon sees losses concentrated in the South, partly offset by the Centre-West. In Rio Grande do Sul, rain delayed planting (about a third sown by mid-October, Emater/RS). No bank or rural-credit renegotiation measures linked to El Niño were found.',
  'Folha Agrícola; Canal Rural (Aon); Emater/RS'),
 ('brazil:Energy', 'Energy and tariffs',
  'Near term the risk is low: southern hydro plants were spilling water in late October and ONS projected reservoirs at 81–125% of the long-term average. The pressure comes later: EPE warns of more thermal generation and higher bills into early 2027, and El Niño is weakening wind output in the Northeast and South. Aneel’s tariff flag was green in October.',
  'S&P Global; CNN Brasil (EPE); Diário do Nordeste'),
 ('brazil:Santander read-across', 'Santander read-across',
  'Brazil is a Santander market and the affected states (São Paulo, Rio Grande do Sul, Santa Catarina, Minas Gerais) are among its most populous. As of 10 December no source reports damage to Santander Brasil branches, outages caused by the weather, or customer relief measures. Power cuts like São Paulo’s on 8 December are the most direct operational exposure.',
  'Desk review of the sources above'),
]


def main():
    book = u.read_xlsx(WB)
    markets = {'Spain', 'Portugal', 'United Kingdom', 'Poland', 'Germany', 'Brazil', 'Mexico', 'Chile', 'Argentina',
               'United States', 'Uruguay', 'Peru', 'Colombia'}
    rows, seen = [H], set()
    for (i, t, k, d, lab, c, place, link, head, what, imp, st, src, url) in R:
        assert i not in seen and url.startswith('http'), i; seen.add(i)
        rows.append([i, t, k, d, lab, c, place, 'Yes' if c in markets else 'No', link, head, what, imp, st, src, url])
    book['Physical events'] = rows
    book['Physical briefs'] = [['Key', 'Title', 'Text', 'Sources']] + [list(b) for b in BRIEFS]
    u.write_xlsx(book, WB)
    print('Physical events: %d rows (%d incidents, %d news); briefs: %d' % (len(R), sum(r[2] == INC for r in R),
          sum(r[2] == NEWS for r in R), len(BRIEFS)))


if __name__ == '__main__':
    main()
