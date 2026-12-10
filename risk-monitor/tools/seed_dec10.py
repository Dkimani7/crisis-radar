#!/usr/bin/env python3
"""Crisis Management refresh: the 10 December 2026 edition (window 20 Nov - 10 Dec 2026).
Researched by web search on 10 Dec 2026; every item carries its sources. Idempotent: re-running replaces the edition's rows.
Writes: Signals (R82-R101), Published edition, Editions, Publications, Events, Bank incidents, Briefs, Intelligence,
Country notes, Markets, Front page, Settings and the 2026 Signals archive."""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
import update_risk_monitor as u
WB = os.path.join(os.path.dirname(__file__), '..', 'data', 'Risk-Monitor-Data.xlsx')
ED = '2026-12-10'
PUB_AT = '2026-12-10 09:00'

# --- signals -------------------------------------------------------------------------------------------
# keys: id, head, short, date (ISO), label, sev, risk, place, countries, sc (Santander countries), impact, direct, peers,
#       topic, stage, tags, src, url, more, summary, why, inc (group, units, nature, figures, tags), pdf (order), front, assess
S = [
 dict(id='R82', head='Iran war: US tells shipowners to resume Hormuz transits as Iran claims new mine strikes; Houthi missile hits Riyadh tower; US adds Iran oil sanctions',
  short='Hormuz stays restricted; Riyadh hit; new US sanctions', date='2026-12-09', label='8–9 Dec', sev='High', risk='Geopolitics', place='Middle East',
  countries='Iran | Saudi Arabia | United States', sc='', impact='context', direct=False, topic='Geopolitics', stage='confirmed',
  tags='Iran war | Strait of Hormuz | Oil | Sanctions',
  src='CNBC', url='https://www.cnbc.com/2026/12/09/iran-trump-war-oil-hormuz.html',
  more='Al Jazeera · live blog 8 Dec | https://www.aljazeera.com/amp/news/liveblog/2026/12/8/iran-war-live-tehran-wants-real-peace-deal-missile-downed-over-riyadh\nGulf News · Riyadh attack | https://gulfnews.com/uae/middle-east-war-13-hurt-in-riyadh-attack-us-tightens-iran-sanctions-1.500776439\nBusiness Standard · US urges shipowners | https://business-standard.com/amp/world-news/take-risk-and-get-oil-through-strait-of-hormuz-us-tells-shipowners-126121000223_1.html',
  summary='A Houthi projectile struck Riyadh\'s Kingdom Centre tower on 8 December, injuring 13 people, and Saudi air defences said they intercepted two cruise missiles aimed at the city (CNBC; Gulf News). The US Treasury added Iran-related sanctions on dozens of people, vessels and entities in the UK, Moldova, Hong Kong and Singapore aimed at Iran\'s oil revenue (CNBC). The Revolutionary Guards said two tankers struck mines on an "unauthorised" southern route; Reuters has not verified similar earlier claims. At a closed-door meeting in London, US officials urged shipowners to take more risk and resume transits; industry representatives were not persuaded (Business Standard, citing the FT). The US blockade of Iranian ports and escorts along the Omani coast continue.',
  why='Energy and shipping shock with read-across to inflation, rates and credit in every Santander market. High because the war is active and widening to Saudi territory; no direct Santander exposure reported.',
  pdf=1, front=3, assess='Energy-price and shipping stress scenarios remain relevant; no Santander-specific action.'),
 dict(id='R83', head='Brent trades around $90 as Hormuz flows recover to about 53% of pre-war levels; EIA sees $85 average in 2027',
  short='Brent near $90; Hormuz at half pre-war flows', date='2026-12-08', label='4–8 Dec', sev='Watch', risk='Geopolitics', place='Global',
  countries='', sc='', impact='context', direct=False, topic='Geopolitics', stage='confirmed', tags='Oil | Brent | Hormuz',
  src='Yahoo Finance', url='https://finance.yahoo.com/energy/articles/midweek-oil-wrap-brent-crude-025001823.html',
  more='Energy News · Brent above $92 on 4 Dec | https://energynews.pro/en/brent-tops-92-after-fresh-incidents-in-the-strait-of-hormuz\nWiseVoter · oil falls on doubts over attack claims | https://wisevoter.com/world/2026/12/04/oil-falls-hormuz-attack-claims',
  summary='Brent moved between about $89.7 and $92.4 a barrel in the first week of December and settled below $92 on 4 December after Iranian attack claims could not be confirmed. Hormuz clearances averaged about 9 million barrels a day in the week to 1 December, roughly 53% of the pre-war 17.1 million. The EIA forecasts Brent at $85 on average in 2027, against $96 in 2026. Figures come from secondary market wraps; treat them as approximate.',
  why='Oil near $90 keeps inflation and rate paths higher for longer in Santander markets; the trend is easing, not escalating.'),
 dict(id='R84', head='Ukraine, US and European negotiators review draft security guarantees; Kushner warns of "significant challenges"; Paris coalition meeting on 16 December',
  short='Ukraine talks: security guarantees drafted', date='2026-12-09', label='9 Dec', sev='Watch', risk='Geopolitics', place='Europe',
  countries='Ukraine | Russia | United States', sc='', impact='context', direct=False, topic='Geopolitics', stage='confirmed', tags='Ukraine | Peace talks | Sanctions',
  src='Al Jazeera', url='https://www.aljazeera.com/news/2026/12/10/ukraine-us-and-europe-weigh-peace-talks-with-russia',
  more='Al-Monitor (Reuters) | https://www.al-monitor.com/originals/2026/12/ukraine-us-and-european-negotiators-discuss-further-peace-talks-security',
  summary='Ukrainian, US and European officials reviewed draft documents on security guarantees and a post-war "Ukraine Prosperity Plan"; Rustem Umerov said work on the guarantees will continue. US envoys Kushner and Witkoff spoke with Kremlin aide Yuri Ushakov about a large prisoner exchange, and Kushner said "significant challenges" remain. Three-way talks resumed in Abu Dhabi in November after a nine-month break. A coalition meeting with Ukraine is planned in Paris on 16 December.',
  why='A settlement path would move sanctions, energy prices and European defence spending; nothing is agreed yet.'),
 dict(id='R85', head='Spain: PP wins the 29 November election and, with Vox, holds 184 of 350 seats; Sánchez concedes; Feijóo investiture expected in January',
  short='PP–Vox majority after Spain\'s election', date='2026-11-30', label='29–30 Nov', sev='Watch', risk='Geopolitics | Countries', place='Spain',
  countries='Spain', sc='Spain', impact='indirect', direct=False, topic='Countries', stage='confirmed', tags='Spain | Election 29N | Government formation',
  src='LSE European Politics', url='https://blogs.lse.ac.uk/europpblog/2026/12/01/what-happened-in-spains-2026-general-election/',
  more='Wikipedia · results | https://en.wikipedia.org/wiki/2026_Spanish_general_election\nEl Constitucional · investiture calendar | https://www.elconstitucional.es/en/ecm/find/when-will-feijoo-investiture-be-calendar-after-29n_10920_102.html\nDemócrata · Senate president on timing | https://www.democrata.es/en/politics/rollan-relies-on-feijoo-s-investiture-between-january-15-and-20-it-s-an-ambitious-timing/\nEuronews · Feijóo profile | https://www.euronews.com/2026/11/30/alberto-nunez-feijoo-the-galician-conservative-poised-to-lead-spain-after-election-win',
  summary='The PP took 32.5% of the vote and 132–134 seats (sources differ on counting UPN), the PSOE 28.9% and 116 seats and Vox 52 seats, up 19. PP and Vox together hold about 184 seats, above the 176 needed for an absolute majority, and Sánchez conceded. The Cortes convene on 23 December; the Senate president hopes for an investiture vote between 15 and 20 January, which he called "very ambitious", and Feijóo said a vote before 6 January would be very difficult. Feijóo plans an early income-tax withholding cut.',
  why='Sets Santander\'s home-market tax and regulatory regime, including the bank levy. No government yet; Vox\'s stance on banks is less predictable than the PP\'s.',
  pdf=2, front=4, assess='The PP–Vox agreement will decide bank-tax and consumer-credit measures.'),
 dict(id='R86', head='Spain extends the bank tax to 2027 by decree with the Cortes dissolved; it must be validated within 30 working days, and a PP–Vox majority could let it fall',
  short='Bank tax extended to 2027, pending validation', date='2026-11-25', label='24–25 Nov', sev='Watch', risk='Countries', place='Spain',
  countries='Spain', sc='Spain', impact='direct', direct=True, topic='Countries', stage='confirmed', tags='Spain | Bank levy | RDL 43/2026',
  src='Ministerio de Hacienda', url='https://www.hacienda.gob.es/es-es/prensa/noticias/paginas/2026/20261124-np-impuesto-banca.aspx',
  more='Rankia · what changes after 29N | https://www.rankia.com/blog/mejores-depositos/7572110-impuesto-banca\nEstrella Digital · decree with Cortes dissolved | https://www.estrelladigital.es/espana/impuesto-banca-prorroga-2027-cortes-disueltas-decreto-ley-diputacion-permanente-constitucional/20261123234241453825.html\nOKDiario · banks expect €1.4bn a year back | https://okdiario.com/economia/santander-bbva-caixabank-sabadell-esperan-caida-del-impuesto-banca-reinvertir-1-400-millones-ano-21327710',
  summary='Spain extended the tax on banks\' net interest and fee income to 2027 by decree; it lapses unless validated within 30 working days, and the incoming PP has said it would not tax banks more than other companies. The Council of Ministers approved the royal decree-law (RDL 43/2026, BOE 25 November, per Rankia) on 24 November; the 2027 charge is payable in 2028. With the Cortes dissolved, the Diputación Permanente of Congress must validate it; no date is set (about mid-January). OKDiario reports Santander, BBVA, CaixaBank and Sabadell would free about €1.4bn a year if the tax goes.',
  why='Direct: Santander is one of the largest payers of the Spanish bank tax. The outcome turns on the validation vote and the new majority.',
  inc=('Santander', 'Banco Santander', 'Tax measure extended by decree', 'Tax for 2027; banks estimate about €1.4bn a year across the four largest', 'Tax'),
  pdf=3, front=2, assess='Model both outcomes for 2027: tax extended or lapsed.'),
 dict(id='R87', head='Santander proposes 2,308 job cuts (35% of staff) at its Spanish technology subsidiary, citing AI and fewer projects; UGT calls it disproportionate',
  short='Santander tech unit: 2,308 cuts proposed', date='2026-12-08', label='8 Dec', sev='Watch', risk='Reputational & conduct | Countries', place='Spain',
  countries='Spain', sc='Spain', impact='direct', direct=True, topic='Reputational', stage='confirmed', tags='Santander | ERE | Labour | AI',
  src='elEconomista', url='https://www.eleconomista.es/banca-finanzas/noticias/14032572/12/26/banco-santander-plantea-a-los-sindicatos-2308-despidos-en-el-ere-de-las-filiales-tecnologicas.html',
  more='elEconomista · bank cites AI | https://eleconomista.es/banca-finanzas/noticias/14034921/12/26/el-santander-atribuye-a-la-ia-y-la-reduccion-de-proyectos-el-ere-en-la-filial-tecnologica.html\nFeSMC-UGT statement | https://fesmcugt.org/sectores/financiero/noticias/actualidad/ugt-rechaza-el-despido-colectivo-de-2-308-personas-trabajadoras-en-santander-global-technology-el-35-de-la-plantilla\nEl Confidencial Digital | https://www.elconfidencialdigital.com/dinero/santander-plantea-ere-2308-empleos-filial-tecnologica/202612082212331509312.html',
  summary='In the collective-dismissal talks that began in December, Santander proposed 2,308 exits at its Spanish technology and operations subsidiary, about 35% of 6,577 staff; the impact on the Gravity unit is still to be detailed. Management cites automation and AI, lower demand and a project portfolio down 22.3% year on year in the first half. UGT rejects the plan as "absolutely disproportionate", pointing to €12.4bn of profit in nine months. The bank says it will seek voluntary departures. Sources differ on the subsidiary\'s exact name.',
  why='Direct reputational and labour risk in Santander\'s home market, framed publicly as AI replacing jobs; strikes or protests are possible during talks.',
  inc=('Santander', 'Santander technology and operations (Spain)', 'Collective dismissal proposal', '2,308 of 6,577 staff (35%)', 'Labour'),
  pdf=4, front=1, assess='Messaging on the AI rationale and voluntary exits will shape the reaction; watch for strike calls.'),
 dict(id='R88', head='Santander EGM on 15 December votes the capital increases for the Santander Brasil exchange offer, raised 5% to 0.4260 shares per unit',
  short='EGM 15 Dec on Santander Brasil buyout', date='2026-12-04', label='15 Dec', sev='Low', risk='Countries', place='Brazil · Spain',
  countries='Brazil | Spain', sc='Brazil | Spain', impact='direct', direct=True, topic='Countries', stage='confirmed', tags='Santander | Santander Brasil | EGM | Exchange offer',
  src='SEC (Form 425)', url='https://www.sec.gov/Archives/edgar/data/0001471055/000095010326017305/dp256776_425.htm',
  more='Santander · offer announcement (30 Jul) | https://www.santander.com/en/press-room/press-releases/2026/07/santander-announces-its-intention-to-launch-an-exchange-offer-to-acquire-the-outstanding-shares-of-santander-brazil\nKalkine · EGM scheduled | https://kalkinemedia.com/us/news/announcements/banco-santander-schedules-december-2026-egm-to-approve-capital-increases-for-brazil-acquisition\nKalkine · Santander Brasil officers removed | https://kalkine.com/news/announcements/banco-santander-brasil-removes-three-officers-in-december-2026',
  summary='Shareholders vote on four non-cash capital increases to acquire the Santander Brasil shares the group does not own. The offer, first priced at 0.4056 Santander shares per unit or ADS, was raised 5% to 0.4260; it is voluntary with no minimum acceptance. Santander Brasil holds its own EGM the same day on its incentive plan, and its board removed three officers effective 7 and 11 December. Santander Brasil also announced a full repurchase of Tier II financial bills on 3 December.',
  why='Completes a major group restructuring; execution and minority-shareholder risk are low but the date is fixed.'),
 dict(id='R89', head='Standard Chartered switches off online banking across parts of Asia and Africa for about 45 hours after "unusual but limited activity"; MAS and HKMA demand root cause',
  short='StanChart pauses digital banking after attack attempts', date='2026-12-07', label='5–7 Dec', sev='Watch', risk='Cyber, Fraud & AI-related risks | Peers', place='Asia · Africa',
  countries='Singapore | Hong Kong', sc='', impact='context', direct=False, peers='Standard Chartered', topic='Cyber & fraud', stage='confirmed', tags='Standard Chartered | Cyber | Outage | Regulators',
  src='Insurance Journal (Bloomberg)', url='https://www.insurancejournal.com/news/international/2026/12/07/894799.htm',
  more='The Standard (HK) | https://www.thestandard.com.hk/news/article/350592/Standard-Chartered-pauses-online-banking-services-to-tighten-security-as-mobile-app-resumes\nfinews.com | https://www.finews.com/news/english-news/74862-standard-chartered-restricts-online-banking-after-cyberattacks\nAsia Fintech | https://www.asiafintech.com/2026/12/07/standard-chartered-suspends-digital-banking-security/',
  summary='From 5 December Standard Chartered suspended internet and mobile banking in several retail markets to add security controls after "unusual but limited activity"; Downdetector data put the disruption at about 45 hours. People familiar said attempted attacks raised doubts about firewall strength. MAS is following up on root causes and the HKMA called the measures preventive and urgent. Mobile apps came back first. No breach has been disclosed; shares fell 1.65% in Hong Kong and over 3% in London.',
  why='A peer chose a long precautionary shutdown over the risk of compromise, well past Singapore\'s four-hour outage cap: a live test of the trade-off in Santander\'s own crisis playbooks.',
  inc=('Peers', 'Standard Chartered', 'Precautionary shutdown of digital banking after suspected attack attempts', 'About 45 hours; several Asian and African markets', 'Cyber'),
  pdf=5, assess='A strong wargame precedent: the decision to switch off digital channels, and the regulator\'s outage cap.'),
 dict(id='R90', head='BRED Banque Populaire (BPCE) confirms a cyberattack and data theft: identity and some IBANs of under 3% of 1.7 million customers; online banking cut for two days',
  short='BRED cyberattack exposes customer data', date='2026-12-02', label='1–3 Dec', sev='Watch', risk='Cyber, Fraud & AI-related risks | Peers', place='France',
  countries='France', sc='', impact='context', direct=False, peers='Groupe BPCE', topic='Cyber & fraud', stage='confirmed', tags='BRED | BPCE | Data breach | France',
  src='Clubic', url='https://www.clubic.com/actualite-642439-identite-et-iban-de-clients-voles-lors-d-une-cyberattaque-contre-la-bred.html',
  more='BRED · Q&A on the incident | https://www.bred.fr/securite/questions-reponses\nTechzine | https://www.techzine.eu/news/security/146243/french-bank-hit-by-cyberattack/\nFuites Infos | https://fuitesinfos.fr/article/2026-12-02-bred-banque-populaire',
  summary='BRED detected the attack on 1 December, shut its website and app, and said fewer than 3% of its more than 1.7 million customers were affected: their identity and, for some, IBANs. A local outlet put the number at about 51,000, unconfirmed by the bank. BRED says customer funds were not affected, asked customers to change passwords and warned of follow-up phishing; services were back on 3 December. CNIL was notified and a criminal complaint filed. Socram Banque, a French consumer-credit bank, separately told borrowers that loan-file data was exposed.',
  why='A French peer group\'s retail data breach with IBAN exposure: follow-on fraud risk and a template for customer communication.',
  inc=('Peers', 'BRED Banque Populaire (Groupe BPCE)', 'Customer data theft after cyberattack', 'Under 3% of 1.7 million customers; identity and some IBANs', 'Cyber'),
  pdf=6),
 dict(id='R91', head='US indictment alleges a $129 million deepfake CEO scheme: phishing via e-signature services, then AI-generated video calls to staff with wire authority; a Rhode Island bank lost about $2.7 million',
  short='$129m deepfake CEO fraud indicted', date='2026-12-05', label='Dec', sev='Watch', risk='Cyber, Fraud & AI-related risks', place='United States',
  countries='United States', sc='', impact='context', direct=False, topic='Cyber & fraud', stage='claimed', tags='Deepfake | AI fraud | Wire fraud',
  src='RembrandtAi (summary of the indictment)', url='https://rembrandtai.com/news/ceo-was-a-deepfake/',
  more='Secfolio · controls | https://secfolio.com/129m-deepfake-ceo-scam-controls-that-stop-it/',
  summary='An unsealed US indictment alleges a ring used phishing emails sent through e-signature services, then drew staff with payment authority into calls with an AI-generated CEO and an impersonated lawyer to approve wires totalling about $129 million. Named victims include a UK fintech, US companies and a Rhode Island bank (about $2.7 million); funds were allegedly moved abroad and converted to crypto. These are allegations; one defendant denies involvement. Coverage so far is secondary; check the DOJ release before citing figures.',
  why='The deepfake-plus-phishing chain targets exactly the payment-approval controls Santander and its corporate clients rely on.',
  inc=('Other', 'Several companies and a US bank', 'Alleged deepfake executive impersonation for wire fraud', 'About $129 million alleged', 'AI | Fraud'),
  pdf=7, assess='Call-back and dual-approval controls on executive payment requests are the main defence against this fraud.'),
 dict(id='R92', head='UK: Barclays and HSBC UK log multi-hour outages; AI minister suggests a second bank account as backup, Downing Street calls it a personal view',
  short='UK bank outages prompt "second account" advice', date='2026-12-08', label='30 Nov–8 Dec', sev='Low', risk='Operational | Peers', place='United Kingdom',
  countries='United Kingdom', sc='United Kingdom', impact='context', direct=False, peers='Barclays | HSBC', topic='Operational', stage='reported', tags='UK | Outages | Operational resilience',
  src='Seoul Economic Daily', url='https://en.sedaily.com/world/2026/12/08/uk-ai-minister-suggests-second-bank-account-as-outage-backup',
  more='DepositScout · UK bank outage tracker | https://depositscout.com/bank-outages\nCoventryLive · nine outages since September | https://www.coventrytelegraph.net/news/uk-world-news/bank-name-rule-money-first-34957437',
  summary='An outage tracker logged a Barclays incident of about 4.7 hours on 3 December and an HSBC UK incident of about 5.3 hours on 30 November, both rated minor. The UK AI minister said it is worth considering a second bank account in case of outages; the prime minister\'s office said this was not official advice. Press counts nine UK bank outages since September; in October a Google Cloud power fault in London hit Revolut, Lloyds and HSBC. Reports of Santander UK login and transfer problems on 10 December came from Downdetector only and are unconfirmed.',
  why='Political attention to bank outages raises the bar for Santander UK and TSB during the customer transfer planned for March 2027.'),
 dict(id='R93', head='Brazil: Copom holds the Selic at 13.75% for a second meeting and raises its inflation forecast; heavy rain kills three in São Paulo state',
  short='Selic held at 13.75%; floods in São Paulo', date='2026-12-09', label='9 Dec', sev='Low', risk='Countries | Physical & Environmental', place='Brazil',
  countries='Brazil', sc='Brazil', impact='context', direct=False, topic='Countries', stage='confirmed', tags='Brazil | Selic | Floods',
  src='The Rio Times', url='https://www.riotimesonline.com/brazil-holds-selic-lifts-inflation-forecast-copom',
  more='PAHO/WHO · natural hazards 3 Dec | https://www.paho.org/en/natural-hazards-monitoring/natural-hazards-monitoring-3-december-2026\nEl Fondo · Copom hold | https://www.el-fondo.com/en/news/copom-holds-selic-rate-at-1375-as-inflation-outlook-rises',
  summary='The Copom unanimously kept the Selic at 13.75% on 9 December, as 35 of 36 economists expected, raised its inflation forecast and said policy will stay adequately restrictive; the Focus survey sees 13.00% at end-2027. Separately, rain on 30 November–1 December caused floods and landslides in São Paulo and Minas Gerais states: three deaths in Lins and Jaú, about 200 homes affected in Socorro and 17 bridges damaged (PAHO/WHO).',
  why='High real rates keep pressure on Santander Brasil\'s credit quality; the floods are local with no reported branch impact.'),
 dict(id='R94', head='Mexico: deadly floods hit Tijuana and Baja California, hundreds rescued or evacuated; S&P keeps Mexico\'s rating but warns of a possible downgrade',
  short='Baja California floods; S&P warning on Mexico', date='2026-12-03', label='2–3 Dec', sev='Low', risk='Physical & Environmental | Countries', place='Mexico',
  countries='Mexico', sc='Mexico', impact='context', direct=False, topic='Countries', stage='confirmed', tags='Mexico | Floods | El Niño | Ratings',
  src='Euronews', url='https://www.euronews.com/video/2026/12/03/mexico-deadly-floods-hit-baja-california-forcing-hundreds-to-evacuate',
  more='Reuters via Internazionale · Tijuana floods | https://www.internazionale.it/ultime-notizie-reuters/2026/12/02/floodwaters-sweep-through-tijuana-as-pacific-storms-batter-mexico\nYahoo · WMO on El Niño into 2027 | https://www.yahoo.com/news/science/articles/supersized-el-ni-o-persist-070200875.html\nThe Rio Times · LatAm pulse 2 Dec | https://www.riotimesonline.com/latin-american-pulse-for-wednesday-december-2-2026/',
  summary='Pacific storms flooded Tijuana in early December, with water up to about 1.5 metres near waterways: 257 rescues in Tijuana and Playas de Rosarito and 231 precautionary evacuations. The WMO says the strongest El Niño since 1950 will persist into 2027, prolonging extreme-weather risk. S&P kept Mexico\'s ratings but warned of a downgrade if public finances do not stabilise.',
  why='Physical risk in a core market, with El Niño extending the season; the sovereign warning matters for Santander México\'s funding costs.'),
 dict(id='R95', head='Chile central bank governor Rosanna Costa to step down in February 2027; Argentina\'s peso at a 12-month low as Mercado Pago wins a banking licence',
  short='Chile governor exit; Argentina peso low', date='2026-12-04', label='1–4 Dec', sev='Low', risk='Countries', place='Chile · Argentina',
  countries='Chile | Argentina', sc='Chile | Argentina', impact='context', direct=False, topic='Countries', stage='confirmed', tags='Chile | Argentina | Central banks | Fintech competition',
  src='The Rio Times', url='https://www.riotimesonline.com/latin-american-pulse-for-wednesday-december-2-2026/',
  more='The Rio Times · Argentina banks and peso 4 Dec | https://www.riotimesonline.com/argentina-markets-merval-peso-friday-december-4-2026/\nThe Rio Times · Chile banks 9 Dec | https://www.riotimesonline.com/chile-markets-ipsa-peso-wednesday-december-9-2026/',
  summary='Rosanna Costa announced on 1 December that she will leave the Banco Central de Chile board in February 2027; Juan Andrés Fontaine is reportedly being considered. Chilean bank shares fell on growth worries on 1 December and rebounded by 9 December. In Argentina the peso closed at 1,621 per dollar on 4 December, its weakest in 12 months, while bank shares rose; Mercado Pago obtained a banking licence and a new central-bank charter bans lending to the Treasury. Single-outlet daily snapshots; figures approximate.',
  why='A licensed Mercado Pago is a direct digital competitor for Santander Argentina; Chile\'s leadership change is a policy-continuity watch point.'),
 dict(id='R96', head='Portugal passes its 2027 budget on 24 November with opposition amendments the government says will cause a deficit; promulgation pending',
  short='Portugal 2027 budget passed with amendments', date='2026-12-09', label='24 Nov–9 Dec', sev='Low', risk='Countries', place='Portugal',
  countries='Portugal', sc='Portugal', impact='context', direct=False, topic='Countries', stage='confirmed', tags='Portugal | Budget 2027',
  src='Portugal Resident', url='https://www.portugalresident.com/frankenstein-budget-approved-what-will-change-in-2027/',
  more='The Portugal News · Chega rejects final wording (9 Dec) | https://www.theportugalnews.com/news/2026-12-09/chega-rejects-final-wording-of-state-budget/1128674',
  summary='The 2027 State Budget passed its final vote on 24 November with PSD and CDS-PP in favour and PS, PAN and JPP abstaining, after record amendments that the government warns will produce a 2027 deficit. On 9 December Chega rejected the final wording in committee, so the amendments stand unharmonised. The budget still needs promulgation by the President.',
  why='Political noise rather than a crisis; fiscal slippage could weigh on Portuguese spreads.'),
 dict(id='R97', head='Santander named The Banker\'s World\'s Best Bank 2026 and signals the US will become its second-largest profit market after Webster',
  short='Santander: Best Bank award; US push', date='2026-12-04', label='3–4 Dec', sev='Low', risk='Reputational & conduct', place='Group',
  countries='Spain | United States', sc='Spain | United States', impact='direct', direct=True, topic='Reputational', stage='confirmed', tags='Santander | Reputation | United States',
  src='Santander', url='https://www.santander.com/en/press-room/press-releases/2026/12/santander-the-banker-awards-2026',
  more='Bloomberg · US ambitions | https://www.bloomberg.com/news/articles/2026-12-04/botin-brings-her-jpmorgan-of-europe-to-fight-dimon-on-us-turf\nSEC 6-K · US reporting change (4 Dec) | https://www.sec.gov/Archives/edgar/data/891478/000095010326018840/dp258130_6k.htm',
  summary='The Banker named Santander "Bank of the Year Global" for 2026; the release cites 190 million customers and earnings per share up 25% so far this year. Bloomberg reports Santander expects the US to become its second-largest market by profit, behind Spain. A 4 December filing says US segment reporting changes from Q4 2026 after the Webster completion, with group targets unchanged.',
  why='Positive reputation backdrop; the higher US profile also raises exposure to US political, litigation and conduct scrutiny.'),
 dict(id='R98', head='HSBC Jersey fined a record £2 million by the Jersey regulator over significant anti-money-laundering failures',
  short='HSBC Jersey £2m AML fine', date='2026-11-27', label='Late Nov', sev='Low', risk='Reputational & conduct | Peers', place='Jersey',
  countries='United Kingdom', sc='', impact='context', direct=False, peers='HSBC', topic='Peers', stage='confirmed', tags='HSBC | AML | Fine',
  src='MLex', url='https://www.mlex.com/mlex/financial-services/articles/2551587',
  summary='The Jersey Financial Services Commission fined HSBC\'s Jersey unit £2 million for significant money-laundering control failures, the largest penalty of its kind it has imposed in recent years. The exact date in late November is not confirmed in the coverage found.',
  why='Offshore AML enforcement continues after the $1.2bn Bank of America penalties in October; relevant to Santander\'s own offshore and private-banking units.',
  inc=('Peers', 'HSBC Jersey', 'AML enforcement fine', '£2 million', 'AML')),
 dict(id='R99', head='Deutsche Bank leak: no new enforcement three weeks on; the bank says the matters are old and cites €7bn spent on controls',
  short='Deutsche Bank leak: no new action yet', date='2026-12-01', label='Since 17 Nov', sev='Low', risk='Reputational & conduct | Peers', place='Germany',
  countries='Germany', sc='Germany', impact='context', direct=False, peers='Deutsche Bank', topic='Peers', stage='confirmed', tags='Deutsche Bank | Project Barracuda | Follow-up',
  src='Investing.com', url='https://www.investing.com/news/stock-market-news/deutsche-bank-says-barracuda-leak-cites-old-matters-touts-7-bln-controls-spend-5031813',
  more='MLex · "different today" | https://www.mlex.com/mlex/financial-services/articles/2550903\nFinanceFeeds · day three, Deripaska-linked network | https://financefeeds.com/deutsche-bank-leak-deripaska-epstein-trump/',
  summary='Follow-up stories added an alleged €1.7bn Deripaska-linked network to the Epstein and Trump files. Deutsche Bank says the documents describe matters up to two decades old, that it is "different today" and that it has spent about €7bn on controls. No new BaFin step linked to the leak was found; the existing BaFin transaction-monitoring orders (final 6 October) and the €8m Postbank fine are unrelated.',
  why='The leak\'s reputational tail continues; any regulator action would reopen it.'),
 dict(id='R100', head='European banks\' third-quarter record profits frame the debate on the bank tax and on job cuts; Sabadell closes the failed BBVA bid with a December dividend',
  short='Record bank profits frame tax and jobs debate', date='2026-11-19', label='Late Nov', sev='Low', risk='Peers | Countries', place='Spain',
  countries='Spain', sc='Spain', impact='context', direct=False, peers='BBVA | CaixaBank | Banco Sabadell', topic='Peers', stage='confirmed', tags='Spain | Bank profits | Sabadell | BBVA',
  src='Ara', url='https://en.ara.cat/economy/shattering-profit-records-the-new-normal-for-big-spanish-banking_1_5895167.html',
  more='Capital Madrid · Sabadell December dividend | https://www.capitalmadrid.com/2026/11/19/72799/el-sabadell-dara-carpetazo-a-la-fallida-opa-del-bbva-con-el-dividendo-de-diciembre.html',
  summary='The six Ibex-35 banks earned about €29.25bn to September, up 15%; Sabadell was the only one to fall, about 1%. Sabadell pays a €325m interim dividend (7 cents a share) on 29 December, which with a final buyback brings distributions to about €7.05bn after BBVA\'s bid failed with 25.47% acceptance.',
  why='Record profits are the political backdrop for the bank-tax decision and for unions\' response to Santander\'s job cuts.'),
 dict(id='R101', head='No confirmed cloud outage hit banks in early December: Cloudflare denies a widespread incident on 8–9 December; AWS and Azure status clear',
  short='No confirmed cloud outage in December', date='2026-12-09', label='1–9 Dec', sev='Low', risk='Third parties', place='Global',
  countries='', sc='', impact='context', direct=False, topic='Third parties', stage='confirmed', tags='Cloudflare | AWS | Azure | Concentration',
  src='Yahoo Finance', url='https://finance.yahoo.com/markets/stocks/articles/cloudflare-denies-major-disruption-even-022346492.html',
  more='Beinsure · Cloudflare status | https://beinsure.com/news/cloudflare-outage-reports-surge-as-apple-services-fail-and-net-stock-drops/\nTechRepublic · November outages timeline | https://www.techrepublic.com/article/news-november-2026-tech-outages-timeline/',
  summary='Outage reports spiked on 8–9 December and Cloudflare shares fell over 4% overnight, but the company said it was not aware of widespread severe incidents and its status page showed none; unverified posts claiming a cyberattack remain unconfirmed. AWS and Azure showed no active events. The November cluster (Microsoft 365 on 12–13 November, the JPMorgan/Zelle bug on 16 November) has no follow-up incident.',
  why='Recorded as a negative check: no supplier incident affecting Santander in the window, but market sensitivity to cloud rumours is high.'),
]

EDITION = {
 'Edition Date': ED, 'Label': '10 December 2026', 'Window': '19 Nov – 10 Dec 2026', 'Window Start': '2026-11-19', 'As Of': '10 Dec 2026 · 09:00 CET',
 'Approval Status': 'draft',
 'Executive Brief': 'Guarded. For Santander: 2,308 tech-unit job cuts proposed, bank tax extended to 2027, Brasil buyout vote on 15 Dec, Best Bank award. The Gulf war is the only High risk; no Santander cyber or outage incident.',
 'Key Messages': 'Santander, Spain: 2,308 exits proposed at the technology unit (about 35% of staff; AI and fewer projects cited; UGT opposed), and the bank tax extended to 2027 by decree, which lapses unless validated by mid-January under an incoming PP–Vox majority. Santander, Brazil: shareholders vote on 15 December on the Santander Brasil buyout. Reputation: named World\'s Best Bank 2026 by The Banker; the US is set to become the second-largest profit market. Markets: the Gulf war is the only High risk, transmitting through oil (Brent near $90) and sanctions. Peers: Standard Chartered\'s 45-hour digital shutdown, BRED\'s data theft and a $129m deepfake CEO fraud.',
 'Summary: Executive': 'Spain, workforce: Santander has proposed 2,308 exits at its Spanish technology and operations unit, about 35% of 6,577 staff, citing automation, AI and fewer projects. Talks began in December; UGT opposes the scale. Strike threats and "jobs lost to AI" coverage are likely around each negotiating round.\nSpain, bank tax: a decree extends the tax on net interest and fee income to 2027. Congress\'s Standing Committee must validate it within 30 working days (around 12 January, to be confirmed); the incoming PP–Vox majority could let it lapse, so the 2027 charge is not yet certain.\nBrazil, transaction: shareholders vote on 15 December on the capital increases for the Santander Brasil buyout (0.4260 Santander shares per unit after a 5% increase). It is the next execution milestone; Santander Brasil holds its own EGM the same day.\nReputation and strategy: The Banker named Santander World\'s Best Bank 2026, and the group expects the US to become its second-largest profit market after Spain.\nGulf war: the conflict reached Saudi territory on 8 December and the US added Iran sanctions. Brent is near $90 and Hormuz flows are about 53% of pre-war. It reaches Santander through inflation and rates in Europe and Latin America, funding-market volatility and sanctions screening.\nPeer cyber and fraud: Standard Chartered switched off digital banking for about 45 hours, BRED lost customer identity and IBAN data, and a US indictment describes a $129m deepfake CEO payment fraud; supervisors in Singapore and Hong Kong are asking for root causes. The cases test the same controls at any bank: the authority to switch off digital channels, the customer-data breach response and call-back checks on high-value payments. No Santander-named incident.\nOutlook to mid-January: Guarded unless the Gulf war escalates further or the labour talks break down. Key dates: 15 Dec Brasil EGM · 16 Dec Ukraine talks in Paris · 23 Dec Cortes convene · mid-January bank-tax validation and investiture.',
 'Summary: Geopolitics': 'Iran war: a Houthi projectile hit Riyadh\'s Kingdom Centre on 8 December, the US added Iran oil sanctions and urged shipowners to resume Hormuz transits; flows are about 53% of pre-war and Brent trades near $90. Ukraine: negotiators reviewed draft security guarantees; Paris coalition meeting on 16 December. Spain: PP and Vox hold about 184 seats; investiture expected in January.',
 'Summary: Reputational': 'Santander: 2,308 job cuts proposed at the Spanish technology unit, with UGT opposed and AI cited as a cause; The Banker\'s World\'s Best Bank award. Peers: HSBC Jersey £2m AML fine; Deutsche Bank leak with no new enforcement.',
 'Summary: Cyber & fraud': 'Standard Chartered switched off digital banking in parts of Asia and Africa for about 45 hours after attack attempts; MAS and HKMA want the root cause. BRED (BPCE) confirmed theft of identity and IBAN data for under 3% of its customers. A US indictment alleges a $129m deepfake CEO wire-fraud scheme. No Santander-named incident.',
 'Summary: Third parties': 'No confirmed cloud or supplier outage affecting banks in the window: Cloudflare denied a widespread incident on 8–9 December and AWS and Azure were clear. No Santander supplier incident reported.',
 'Summary: Countries': 'Spain: election result and bank tax extended by decree; Santander tech-unit job cuts. Brazil: Selic held at 13.75%, floods in São Paulo state, EGM 15 Dec. Mexico: Baja California floods and an S&P warning. Chile: central bank governor to leave in February. Argentina: peso at a 12-month low; Mercado Pago licensed. Portugal: 2027 budget passed with amendments. UK: outages and "second account" advice.',
 'Summary: Peers': 'Standard Chartered digital shutdown; BRED data theft; HSBC Jersey AML fine; Barclays and HSBC UK minor outages; Deutsche Bank leak follow-up; Spanish peers\' record profits and Sabadell\'s December dividend.',
 'Summary: All signals': 'Guarded. 20 signals: one High (Gulf war, market channel), eight Watch and eleven Low. Four are Santander-specific: the technology-unit job cuts and the 2027 bank tax in Spain, the 15 December Santander Brasil vote, and The Banker award. Peer cyber and fraud cases (Standard Chartered, BRED, the deepfake CEO scheme) are the closest reference points for Santander\'s own crisis preparedness.',
}

EVENTS_RETIRE = ['E02', 'E07', 'E08', 'E10', 'E13', 'E14', 'E15']
EH = ['Event ID', 'Record Status', 'Title', 'Display Title', 'Brief', 'Type', 'Date', 'End Date', 'Time', 'Date Label', 'Place', 'Source', 'Sources', 'Linked Signal', 'Extra Topics', 'Region']
EVENTS_NEW = [
 ['E21', 'active', 'Ukraine coalition meeting with European partners in Paris', 'Paris coalition meeting on Ukraine', 'Follows the 9 December review of draft security guarantees.', 'War milestones · scheduled', '2026-12-16', '', '', '16 Dec', 'France · Ukraine', 'Al Jazeera', 'Al Jazeera | https://www.aljazeera.com/news/2026/12/10/ukraine-us-and-europe-weigh-peace-talks-with-russia', 'R84', 'Geopolitics', ''],
 ['E22', 'active', 'Spain: new Cortes convene; the King then consults party leaders before naming a candidate', 'Spain Cortes convene', 'First step to a PP–Vox government after the 29 November election.', 'Elections · scheduled', '2026-12-23', '', '10:00', '23 Dec', 'Spain', 'El Constitucional', 'El Constitucional | https://www.elconstitucional.es/en/ecm/find/when-will-feijoo-investiture-be-calendar-after-29n_10920_102.html\nBOE · election and chambers decree | https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-20742', 'R85', 'Geopolitics', ''],
 ['E23', 'active', 'Feijóo investiture vote expected (Senate president\'s target, which he called very ambitious)', 'Feijóo investiture vote (TBC)', 'Needs 176 votes in the first round; PP and Vox hold about 184.', 'Elections · expected · Through 2027-01-20', '2027-01-15', '2027-01-20', '', '15–20 Jan 2027 (TBC)', 'Spain', 'Demócrata', 'Demócrata | https://www.democrata.es/en/politics/rollan-relies-on-feijoo-s-investiture-between-january-15-and-20-it-s-an-ambitious-timing/', 'R85', 'Geopolitics', ''],
 ['E24', 'active', 'Deadline for the Diputación Permanente to validate the decree extending the bank tax to 2027 (30 working days from publication on 25 November; date not set)', 'Bank-tax decree validation deadline (TBC)', 'If not validated, the 2027 extension lapses.', 'Budgets & fiscal dates · deadline', '2027-01-12', '', '', 'About mid-Jan 2027 (TBC)', 'Spain', 'Rankia', 'Rankia | https://www.rankia.com/blog/mejores-depositos/7572110-impuesto-banca\nMinisterio de Hacienda | https://www.hacienda.gob.es/es-es/prensa/noticias/paginas/2026/20261124-np-impuesto-banca.aspx', 'R86', '', ''],
 ['E25', 'active', 'Santander technology-unit collective dismissal: consultation period with unions on 2,308 proposed exits', 'Santander tech-unit ERE talks', 'The bank seeks voluntary exits; UGT opposes the scale.', 'Labour & union actions · ongoing', '2026-12-15', '', '', 'December', 'Spain', 'elEconomista', 'elEconomista | https://www.eleconomista.es/banca-finanzas/noticias/14032572/12/26/banco-santander-plantea-a-los-sindicatos-2308-despidos-en-el-ere-de-las-filiales-tecnologicas.html', 'R87', '', ''],
 ['E26', 'active', 'Rosanna Costa leaves the Banco Central de Chile board (resignation effective 3 February)', 'Chile central bank governor leaves', 'Resignation effective 3 February 2027; successor not yet named. A separate institutional transition, not a policy change.', 'Central banks & rates · scheduled', '2027-02-03', '', '', '3 Feb 2027', 'Chile', 'Banco Central de Chile', 'Banco Central de Chile | https://www.bcentral.cl/en/content/-/details/prensa/nota-de-prensa/presidenta-del-banco-central-presenta-su-renuncia-al-cargo-de-consejera-a-partir-del-proximo-3-de-febrero', 'R95', '', ''],
]
EVENT_UPDATES = {'E16': {'Linked Signal': 'R88', 'Brief': 'Votes the four capital increases for the Santander Brasil exchange offer (0.4260 shares per unit after a 5% increase). Santander Brasil holds its own EGM the same day.'}}

INCIDENTS = [
 ['BV10', 'active', 'Standard Chartered', 'Internet and mobile banking suspended in several Asian and African retail markets for about 45 hours after "unusual but limited activity"; MAS and HKMA following up; no breach disclosed', '5 Dec 2026', '5–7 Dec', 'Singapore · Hong Kong · Asia · Africa', 'Attempted intrusion, Precautionary shutdown', 'Shows the cost of a long precautionary shutdown versus a four-hour regulatory outage cap.', 'Crisis Pulse', 'Insurance Journal (Bloomberg) | https://www.insurancejournal.com/news/international/2026/12/07/894799.htm\nThe Standard | https://www.thestandard.com.hk/news/article/350592/Standard-Chartered-pauses-online-banking-services-to-tighten-security-as-mobile-app-resumes', 'R89'],
 ['BV11', 'active', 'BRED Banque Populaire (Groupe BPCE)', 'Identity data and some IBANs of under 3% of more than 1.7 million customers stolen; website and app shut 1–3 December; CNIL notified, criminal complaint filed', '1 Dec 2026', '1 Dec', 'France', 'Intrusion, Data breach', 'IBAN exposure enables follow-on payment fraud and phishing.', 'Crisis Pulse', 'Clubic | https://www.clubic.com/actualite-642439-identite-et-iban-de-clients-voles-lors-d-une-cyberattaque-contre-la-bred.html\nBRED Q&A | https://www.bred.fr/securite/questions-reponses', 'R90'],
 ['BV12', 'active', 'Socram Banque', 'Consumer-credit bank told borrowers that data from their loan application files was exposed in a cyberattack; scale not given', 'Dec 2026', 'Early Dec', 'France', 'Data breach', 'Second French lender breach in a week.', 'Crisis Pulse', 'Beinsure | https://beinsure.com/news/bred-banque-populaire-cyberattack/', ''],
]

BRIEFS = {
 # 'Middle East conflict' and the new Iran-war briefs are written by seed_geopolitics.py
 'Russia–Ukraine talks': {'Summary': 'Negotiators reviewed draft security guarantees and a post-war prosperity plan on 9 December; the US says significant challenges remain. Next: Paris coalition meeting on 16 December.',
  'Facts': 'November · Talks | Three-way talks resumed in Abu Dhabi after a nine-month break.\n9 Dec · Talks | Ukraine, US and European officials reviewed draft guarantee documents; Umerov said work continues.\n9 Dec · Prisoners | Kushner and Witkoff spoke with Ushakov on a large prisoner exchange.\n16 Dec · Next | Coalition meeting with Ukraine in Paris.',
  'Sources': 'Al Jazeera | https://www.aljazeera.com/news/2026/12/10/ukraine-us-and-europe-weigh-peace-talks-with-russia\nAl-Monitor (Reuters) | https://www.al-monitor.com/originals/2026/12/ukraine-us-and-european-negotiators-discuss-further-peace-talks-security'},
 'Spain general election': {'Summary': 'The PP won on 29 November; with Vox it holds about 184 of 350 seats. The Cortes convene on 23 December and an investiture vote is expected in mid-January. The bank tax was extended to 2027 by decree before the vote and must be validated.',
  'Metrics': 'PP | 32.5% · 132 seats\nPSOE | 28.9% · 117 seats (after overseas vote)\nVox | 52 seats (+19)\nPP + Vox | 184 of 350',
  'Facts': '29 Nov · Result | PP first; Sánchez conceded.\n24–25 Nov · Bank tax | Decree extends the tax to 2027; validation due within 30 working days.\n23 Dec · Cortes | New parliament convenes at 10:00 Madrid; this is not the investiture or a levy vote.\n7 Dec · Caretaker | Reuters headline: the caretaker government rejected the election winners’ demands (headline only; article not read).\n15–20 Jan · Investiture | Senate president\'s "very ambitious" target.',
  'Sources': 'LSE European Politics | https://blogs.lse.ac.uk/europpblog/2026/12/01/what-happened-in-spains-2026-general-election/\nMinisterio de Hacienda | https://www.hacienda.gob.es/es-es/prensa/noticias/paginas/2026/20261124-np-impuesto-banca.aspx\nEl Constitucional | https://www.elconstitucional.es/en/ecm/find/when-will-feijoo-investiture-be-calendar-after-29n_10920_102.html\nReuters · caretaker government (7 Dec) | https://www.reuters.com/world/spanish-caretaker-government-rejects-election-winners-demands-2026-12-07/\nBOE · election and chambers decree | https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-20742\nPolítica Electoral · seats after overseas vote | https://www.politicaelectoral.com/es/espana/eventos/elecciones-generales-29n-2026'},
}

INTEL = [
 ['Reputational & conduct', 'Labour relations', 'Santander technology-unit job cuts', 'Santander proposed 2,308 exits (35% of staff) at its Spanish technology subsidiary, citing AI and fewer projects; UGT opposes.', 'R87', 'E25'],
 ['Reputational & conduct', 'Conduct & public trust', 'World\'s Best Bank and the US profile', 'The Banker\'s award and a larger US footprint after Webster.', 'R97', ''],
 ['Reputational & conduct', 'Conduct & redress', 'Peer AML enforcement', 'HSBC Jersey fined £2 million; Deutsche Bank leak follow-up with no new enforcement.', 'R98 | R99', ''],
 ['Cyber, Fraud & AI-related risks', 'Sector resilience', 'Peer shutdowns and breaches', 'Standard Chartered\'s 45-hour precautionary shutdown and BRED\'s data theft.', 'R89 | R90', ''],
 ['Cyber, Fraud & AI-related risks', 'AI-enabled fraud', 'Deepfake executive fraud', 'US indictment alleges a $129m deepfake CEO wire-fraud scheme.', 'R91', ''],
 ['Third parties', 'Supplier resilience', 'Cloud concentration check', 'No confirmed cloud outage in the window; market sensitivity to rumours remains high.', 'R101', ''],
]

COUNTRY = {
 'All markets': 'No Santander incident above Watch. The Santander items are domestic: proposed job cuts at the Spanish technology unit, the bank tax extended to 2027 pending validation, and the 15 December EGM on the Santander Brasil buyout.',
 'Spain': 'PP and Vox won a majority on 29 November; investiture expected in January. The bank tax was extended to 2027 by a decree awaiting validation. Santander proposed 2,308 job cuts at its technology unit.',
 'Brazil': 'The Chamber approved raising banks’ CSLL from 20% to 25% (PL 6155/2026); the Senate has yet to vote. Selic held at 13.75% on 9 December; floods in São Paulo state killed three. Santander and Santander Brasil hold EGMs on 15 December on the exchange offer.',
 'Argentina': 'Milei promulgated the central-bank charter reform (Law 27,833) on 9 December; implementing rules are not yet known. Peso at a 12-month low of 1,621 on 4 December; Mercado Pago granted a banking licence.',
 'Mexico': 'Floods in Tijuana and Baja California; S&P kept the rating but warned of a downgrade.',
 'United States': 'Santander expects the US to become its second-largest profit market; US reporting changes from Q4 after Webster.',
 'Germany': 'Deutsche Bank leak follow-up; no new enforcement found.',
 'United Kingdom': 'Clause 7 of the Finance Bill would raise the bank corporation-tax surcharge from 3% to 6% from 1 January 2027; it was still a bill on 10 December. Barclays and HSBC UK minor outages; the AI minister\'s "second account" remark; Santander UK login reports on 10 December unconfirmed.',
 'Chile': 'Central bank governor Rosanna Costa leaves on 3 February 2027. The CMF put mortgage-provisioning changes out for consultation on 4 December.',
 'Portugal': '2027 budget passed on 24 November with opposition amendments; promulgation pending.',
 '_none': 'No qualifying Santander or sector news in the window (20 Nov–10 Dec 2026).',
}
MARKETS = {
 'Spain': 'PP–Vox majority; bank tax extended to 2027 by decree pending validation; tech-unit ERE (2,308 proposed)',
 'United Kingdom': 'Finance Bill would double the bank surcharge to 6% (not law); peer outages; TSB hearing 15 Feb 2027',
 'Portugal': '2027 budget passed with amendments; no Santander-specific news',
 'Germany': 'Deutsche Bank leak follow-up; no Santander-specific news',
 'United States': 'US to be second-largest profit market; reporting change from Q4',
 'Mexico': 'Baja California floods; S&P downgrade warning',
 'Brazil': 'Selic 13.75% held; bank CSLL rise to 25% passed the Chamber; EGM 15 Dec; São Paulo floods',
 'Chile': 'Central bank governor leaves 3 Feb 2027; CMF mortgage-provisioning consultation',
 'Argentina': 'Central-bank charter reform enacted 9 Dec; peso 12-month low; Mercado Pago licence',
 'Uruguay': 'Open Finance Bill still in Parliament (BCU); no Santander-specific news',
 'Peru': 'Rate raised to 4.50%; regional run-offs in 15 regions on 6 Dec; SBS payment-security rules',
 'Colombia': 'Rescue bill would keep a 5-point financial-sector tax surcharge (not law); stagflation warnings',
}

ARCH_CAT = {'Geopolitics': 'Geopolitics', 'Countries': 'Macro/markets', 'Cyber & fraud': 'Cyber', 'Reputational': 'Santander', 'Peers': 'Bank disclosure', 'Operational': 'Operational disruption', 'Third parties': 'Third party'}

def main():
    book = u.read_xlsx(WB)
    SG = book['Signals']; h = SG[0]
    col = {c: i for i, c in enumerate(h)}
    ids = {s['id'] for s in S}
    # earlier editions leave the dashboard (as the October rows did); the new edition replaces them
    for r in SG[1:]:
        r += [''] * (len(h) - len(r))
        if r[col['Signal ID']] in ids and r[col['Edition Date']] == ED: r[0] = None
        elif r[col['Edition Date']] == '2026-11-19': r[col['Dashboard']] = 'FALSE'; r[col['PDF Report']] = 'FALSE'; r[col['Front Page']] = ''
    SG[1:] = [r for r in SG[1:] if r[0] is not None]
    new = []
    for s in S:
        r = [''] * len(h)
        def put(c, v): r[col[c]] = v
        put('Signal ID', s['id']); put('Headline', s['head']); put('Short Headline', s['short']); put('First Publication Date', s['date'] + 'T09:00:00Z')
        put('Summary', s['summary']); put('Why It Matters', s['why']); put('Source', s['src']); put('Source URL', s['url']); put('Other Sources', s.get('more', ''))
        put('Severity', s['sev']); put('Risk Type', s['risk']); put('Countries', s['countries']); put('Santander Countries', s['sc'])
        put('Santander Impact', s['impact']); put('Santander Direct', 'TRUE' if s['direct'] else 'FALSE'); put('Peers', s.get('peers', ''))
        put('Peer View', 'TRUE' if s.get('peers') else 'FALSE'); put('Edition Date', ED); put('Date Label', s['label']); put('Place', s['place'])
        put('Primary Topic', s['topic']); put('Stage', s['stage']); put('Tags', s['tags'])
        if 'inc' in s:
            g, un, na, fi, tg = s['inc']; put('Incident Group', g); put('Incident Units', un); put('Incident Nature', na); put('Incident Figures', fi); put('Incident Tags', tg)
        put('Dashboard', 'TRUE'); put('PDF Report', 'TRUE' if s.get('pdf') else 'FALSE'); put('PDF Order', str(s['pdf']) if s.get('pdf') else '')
        put('Front Page', str(s['front']) if s.get('front') else ''); put('Workspace Status', 'Accepted'); put('Desk Assessment', s.get('assess', ''))
        new.append(r)
    SG.extend(new)
    book['Published edition'] = [h[:]] + [r[:] for r in new]

    E = book['Editions']; eh = E[0]
    E[1:] = [r for r in E[1:] if r[0] != ED]
    E.append([EDITION.get(c, '') for c in eh])
    # a published edition is approved
    E[-1][eh.index('Approval Status')] = 'approved'; E[-1][eh.index('Approved By')] = 'Desk refresh'; E[-1][eh.index('Approved At (UTC)')] = '2026-12-10T08:00:00Z'
    E[-1][eh.index('Covers IDs')] = ' | '.join(s['id'] for s in S)

    P = book['Publications']; ph = P[0]
    P[1:] = [r for r in P[1:] if not (len(r) > 3 and r[ph.index('Edition Date')] == ED)]
    row = [''] * len(ph)
    for c, v in [('Published At', PUB_AT), ('Published By', 'Desk refresh'), ('Note', 'Crisis refresh: 20 Nov–10 Dec 2026, researched 10 Dec.'), ('Edition Date', ED),
                 ('Dashboard IDs', ' | '.join(s['id'] for s in S)), ('PDF IDs', ' | '.join(s['id'] for s in sorted([x for x in S if x.get('pdf')], key=lambda x: x['pdf'])))]:
        row[ph.index(c)] = v
    if 'Front IDs' in ph: row[ph.index('Front IDs')] = ' | '.join(s['id'] for s in sorted([x for x in S if x.get('front')], key=lambda x: x['front']))
    P.append(row)

    EV = book['Events']; evh = EV[0]
    for r in EV[1:]:
        r += [''] * (len(evh) - len(r))
        if r[0] in EVENTS_RETIRE: r[evh.index('Record Status')] = 'retired'
        if r[0] == 'E14' and r[evh.index('Date')] == 'End Nov (TBC)': r[evh.index('Date')] = '2026-11-30'   # a past, retired item: a real date
        for k, v in EVENT_UPDATES.get(r[0], {}).items(): r[evh.index(k)] = v
    at = {r[0]: i for i, r in enumerate(EV) if i}   # replace in place so other seeds' rows keep their order
    for e in EVENTS_NEW:
        row = [e[EH.index(c)] if c in EH else '' for c in evh]
        if e[0] in at: EV[at[e[0]]] = row
        else: EV.append(row)

    BI = book['Bank incidents']; bh = BI[0]
    BI[1:] = [r for r in BI[1:] if r[0] not in {i[0] for i in INCIDENTS}]
    for i in INCIDENTS: BI.append(i + [''] * (len(bh) - len(i)))

    B = book['Briefs']; bfh = B[0]
    for r in B[1:]:
        r += [''] * (len(bfh) - len(r))
        for k, v in BRIEFS.get(r[bfh.index('Title')], {}).items(): r[bfh.index(k)] = v

    I = book['Intelligence']; ih = I[0]
    I[1:] = [r for r in I[1:] if r[ih.index('Title')] not in {x[2] for x in INTEL}]
    for x in INTEL: I.append([x[i] if i < len(x) else '' for i in range(len(ih))])

    CN = book['Country notes']
    have = {r[0] for r in CN[1:]}
    for r in CN[1:]:
        if r[0] in COUNTRY: r[1] = COUNTRY[r[0]]
    for k, v in COUNTRY.items():
        if k not in have: CN.append([k, v])
    M = book['Markets']; mh = M[0]
    for r in M[1:]:
        r += [''] * (len(mh) - len(r))
        if r[0] in MARKETS: r[mh.index('Desk Note')] = MARKETS[r[0]]

    FP = book['Front page']; fh = FP[0]
    FP[1:] = [r for r in FP[1:] if not (r[fh.index('Opens')] == 'crisis')]
    FP.insert(1, ['2026-12-15', 'Crisis checkpoint', 'Santander EGM on the Santander Brasil buyout', 'crisis', 'E16'])

    ST = book['Settings']
    sets = {'geopolitics_as_of': '10 December 2026', 'front_checkpoint_label': '11 Dec', 'front_checkpoint_title': 'US funding deadline and Iran-war limits',
            'front_checkpoint_text': 'US federal funding runs out on 11 December. Some Democrats want limits on Iran-war spending attached to any stopgap bill; Jeffries and Schumer back ending the war but have not said whether they would hold up the bill. The outcome bears on the Gulf war, the only High risk in this edition, and on Hormuz shipping and energy prices.',
            'front_headline': 'Santander tech-unit job cuts, Spain\'s bank tax and the Gulf war',
            'front_text': 'Santander. | Proposed 2,308 job cuts (35% of staff) at its Spanish technology unit; UGT opposes.\nSpain. | PP and Vox won a majority; the bank tax was extended to 2027 by a decree awaiting validation.\nIran war. | A Houthi strike hit Riyadh and the US added Iran oil sanctions; Brent is near $90.'}
    for r in ST[1:]:
        if r[0] in sets: r[1] = sets.pop(r[0])
    for k, v in sets.items(): ST.append([k, v, ''])

    A = book['2026 Signals']; ah = A[0]
    note = lambda r: str(r[ah.index('Source check note')] if len(r) > ah.index('Source check note') else '')
    mine = {str(r[ah.index('Headline')]): i for i, r in enumerate(A) if i and note(r).startswith('Dec refresh')}   # rows from an earlier run keep their ID and place
    n = max(int(r[0]) for r in A[1:] if str(r[0]).isdigit())
    reg = lambda s: 'Europe' if s['place'] in ('Spain', 'Germany', 'France', 'Portugal', 'United Kingdom', 'Jersey', 'Europe') else ('LATAM' if any(x in s['place'] for x in ('Brazil', 'Mexico', 'Chile', 'Argentina')) else ('US' if s['place'] == 'United States' else s['place']))
    sev = {'High': 'High', 'Watch': 'Medium', 'Low': 'Low'}
    for s in S:
        old = mine.get(s['short'])
        if old is None: n += 1
        rid = str(A[old][0]) if old is not None else str(n)
        cat = 'Santander' if s['direct'] else ARCH_CAT.get(s['topic'], 'Geopolitics')
        if 'Physical' in s['risk'] and not s['direct']: cat = 'Macro/markets'
        r = [''] * len(ah)
        for c, v in [('ID', rid), ('Date', s['date']), ('Region', reg(s)), ('Category', cat), ('Sub-category', s['tags'].split(' | ')[-1]), ('Entity', s.get('peers') or ('Banco Santander' if s['direct'] else '')),
                     ('Headline', s['short']), ('Crisis', s['why']), ('Severity', sev[s['sev']]), ('Source', s['src']), ('URL', s['url']), ('Verified', 'Yes' if s['stage'] == 'confirmed' else 'Unverified'),
                     ('Source check', 'Web search 10 Dec 2026'), ('Source check note', 'Dec refresh · edition ' + ED)]:
            r[ah.index(c)] = v
        if old is not None: A[old] = r
        else: A.append(r)
    u.write_xlsx(book, WB)
    print('Edition %s: %d signals, %d events added, %d incidents, %d archive rows.' % (ED, len(S), len(EVENTS_NEW), len(INCIDENTS), len(S)))

main()
