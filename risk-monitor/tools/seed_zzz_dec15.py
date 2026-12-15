#!/usr/bin/env python3
"""Crisis Management refresh: the 15 December 2026 edition (window 10 Dec, after the 09:00 publication, – 15 Dec 2026).
Researched by web search on 15 Dec 2026; every item carries its sources. Idempotent: re-running gives the same workbook.
Runs after seed_zz_desk_630.py (sorted name), which restores the 10 December edition this edition builds on.
One story, one item (POLICY P3): stories that moved keep their Signal ID and are rewritten; carried items keep their text;
new stories get new IDs (R102–R106)."""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
import update_risk_monitor as u
WB = os.path.join(os.path.dirname(__file__), '..', 'data', 'Risk-Monitor-Data.xlsx')
ED, PREV = '2026-12-15', '2026-12-10'
PUB_AT = '2026-12-15 09:00'

# Updated or new signals. Keys as in seed_dec10.py.
S = [
 dict(id='R82', head='Iran war: Congress funds the US government to 19 March without Iran-war limits; Iran claims new mine strikes near Hormuz, which CENTCOM denies; Brent falls to its lowest close since August',
  short='Iran war: no funding limits; Brent at four-month low', date='2026-12-14', label='11–14 Dec', sev='High', risk='Geopolitics', place='Middle East',
  countries='Iran | United States | Israel', sc='', impact='context', direct=False, topic='Geopolitics', stage='confirmed',
  tags='Iran war | Strait of Hormuz | Oil | US Congress',
  src='The Hill', url='https://thehill.com/homenews/senate/6272839-senate-approves-stopgap-funding/',
  more='Latin Times · 82–14 vote, deadline 19 March | https://www.latintimes.com/senate-passes-stopgap-funding-bill-averts-shutdown-602630\nQuartz · Trump signs (12 Dec) | https://qz.com/trump-signs-stopgap-spending-bill-avert-shutdown-121426\nBloomberg · oil near August low (13 Dec) | https://www.bloomberg.com/news/articles/2026-12-13/latest-oil-market-news-and-analysis-for-dec-14\nThe National · oil rises on Hormuz attacks (14 Dec) | https://www.thenationalnews.com/business/energy/2026/12/14/oil-prices-today-hormuz-attacks/',
  summary='The Senate passed a stopgap 82–14 on 11 December, after the House voted 344–74; it funds most agencies to 19 March 2027 and carries no limits on the Iran war. Senator Kaine voted against for that reason, and the next funding fight falls to the Democratic-controlled Congress that sits in January. President Trump said on 12 December that he had signed it. Brent fell 6% on 11 December to settle at $84.77, its lowest close since August, as Bloomberg reported oversupply concerns outweighing Hormuz risk. The Revolutionary Guards claimed tankers were hit by mines near Oman\'s Musandam peninsula; US Central Command called the claims false. Brent rose about 1% on 14 December on the attack reports.',
  why='The war remains the only High risk and transmits to Santander through oil, inflation and rates. Lower oil eases the inflation channel; the funding bill removes a near-term route for Congress to limit the war until 2027.',
  pdf=1, front=4, assess='Energy-price and shipping stress scenarios remain relevant; no Santander-specific exposure reported.'),
 dict(id='R86', head='Spain\'s Standing Committee votes on 22 December on the decree extending the bank tax to 2027, a day before the new Cortes sit; the PNV vote is undecided',
  short='Bank-tax decree vote set for 22 December', date='2026-12-11', label='11 Dec', sev='Watch', risk='Countries', place='Spain',
  countries='Spain', sc='Spain', impact='direct', direct=True, topic='Countries', stage='confirmed', tags='Spain | Bank levy | RDL 43/2026 | Diputación Permanente',
  src='Moncloa.com', url='https://www.moncloa.com/2026/12/11/diputacion-permanente-decretos-22d-sanchez-3485154',
  more='elEconomista · government seeks approval on the last working day | https://www.eleconomista.es/banca-finanzas/noticias/14034420/12/26/el-gobierno-en-funciones-intenta-aprobar-el-impuesto-a-la-banca-el-ultimo-dia-habil.html\nQue.es · what lapses without validation | https://www.que.es/2026/12/07/impuesto-banca-convalidacion-congreso/\nMinisterio de Hacienda · decree (24 Nov) | https://www.hacienda.gob.es/es-es/prensa/noticias/paginas/2026/20261124-np-impuesto-banca.aspx',
  summary='The caretaker government has put the decree extending the tax on banks\' net interest and fee income to 2027 (RDL 43/2026, about €1.4bn a year earmarked for housing) to the Diputación Permanente on 22 December, the day before the new Cortes are constituted. Three other decrees go to the same session, including bereavement leave and a cap on consumer-credit costs. If the committee does not validate it, the decree lapses. The PNV has not decided its vote and is pivotal; an opinion piece in elEconomista expects PP, Vox and Junts to vote against but notes their votes may not be enough in the committee, unlike in the full chamber. The use of a decree-law for a tax is contested on constitutional grounds.',
  why='Direct: Santander is one of the largest payers of the Spanish bank tax. The 22 December vote decides whether the 2027 charge exists.',
  inc=('Santander', 'Banco Santander', 'Tax measure extended by decree; validation vote 22 Dec', 'About €1.4bn a year across the sector', 'Tax'),
  pdf=2, front=1, assess='The 2027 charge depends on the 22 December vote.'),
 dict(id='R87', head='Santander and unions resume talks on 15 December on the technology-unit collective dismissal, negotiating fewer than the 2,308 proposed exits and the terms',
  short='Tech-unit ERE talks resume 15 Dec', date='2026-12-15', label='15 Dec', sev='Watch', risk='Reputational & conduct | Countries', place='Spain',
  countries='Spain', sc='Spain', impact='direct', direct=True, topic='Reputational', stage='confirmed', tags='Santander | ERE | Labour | AI',
  src='El Nacional (ON Economia)', url='https://elnacional.cat/oneconomia/es/empresas/santander-sindicatos-rebajar-ere-condiciones-economicas-dia-15_1738935_102.html',
  more='Roams · bank proposes 2,308 exits | https://roams.es/actualidad/finanzas/santander-plantea-ere-2308-empleados-filial-tecnologica-mejoro-beneficio/\nelEconomista · 2,308 proposed (8 Dec) | https://www.eleconomista.es/banca-finanzas/noticias/14032572/12/26/banco-santander-plantea-a-los-sindicatos-2308-despidos-en-el-ere-de-las-filiales-tecnologicas.html\nFeSMC-UGT statement | https://fesmcugt.org/sectores/financiero/noticias/actualidad/ugt-rechaza-el-despido-colectivo-de-2-308-personas-trabajadoras-en-santander-global-technology-el-35-de-la-plantilla',
  summary='Santander and the unions meet on 15 December to negotiate a reduction in the 2,308 proposed exits (about 35% of staff at Santander Global Technology and Operations and Gravity) and the severance terms. The bank cites productive, technical and organisational causes, including less work after large technology projects and automation; unions reject those grounds and link the cuts to AI productivity gains. UGT says it will push for the lowest possible number and for all exits to be voluntary. No strike has been called over the ERE; the 11 November general strike was over housing.',
  why='Direct reputational and labour risk in Santander\'s home market, publicly framed as jobs lost to AI. Each negotiating round is a news point.',
  inc=('Santander', 'Santander technology and operations (Spain)', 'Collective dismissal under negotiation', '2,308 of 6,577 staff proposed (35%)', 'Labour'),
  pdf=3, front=2, assess='The number agreed and the share of voluntary exits shape the public reaction.'),
 dict(id='R88', head='Santander shareholders vote today on up to four capital increases for the Santander Brasil exchange offer; full acceptance would mean about 166 million new shares, about 1.1% of capital',
  short='EGM today on Santander Brasil buyout', date='2026-12-15', label='15 Dec', sev='Low', risk='Countries', place='Brazil · Spain',
  countries='Brazil | Spain', sc='Brazil | Spain', impact='direct', direct=True, topic='Countries', stage='confirmed', tags='Santander | Santander Brasil | EGM | Exchange offer',
  src='Cantabria Económica', url='https://www.cantabriaeconomica.com/noticias/el-santander-convoca-una-junta-extraordinaria-para-aprobar-una-ampliacion-de-capital-de-hasta-1-900-millones/',
  more='Euribor.com.es · exchange ratio raised 5% | https://www.euribor.com.es/2026/11/12/santander-mejora-un-5-el-canje-por-el-10-que-le-falta/\nSEC (Form 425) | https://www.sec.gov/Archives/edgar/data/0001471055/000095010326017305/dp256776_425.htm',
  summary='The online-only EGM, at 15:00 on second call, votes up to four non-cash capital increases (up to about €1.9bn) to acquire the roughly 10% of Santander Brasil held by minorities. At full acceptance Santander would issue about 166 million new shares, about 1.1% of its capital. The exchange ratio was raised 5% to 0.4260 Santander shares per unit or ADS; one report gives 0.4246 after dividend adjustments. The result had not been reported at the time of this edition.',
  why='Completes a major group restructuring; execution and minority-shareholder risk are low.'),
 dict(id='R102', head='Israel: the Knesset approves Gadi Eisenkot\'s government 58–50 on 10 December, ending Netanyahu\'s premiership',
  short='Eisenkot government sworn in; Netanyahu out', date='2026-12-10', label='10 Dec', sev='Watch', risk='Geopolitics', place='Israel',
  countries='Israel | Iran', sc='', impact='context', direct=False, topic='Geopolitics', stage='confirmed', tags='Israel | Government | Iran war',
  src='The Times of Israel', url='https://www.timesofisrael.com/liveblog_entry/eisenkot-officially-sworn-in-as-israels-15th-prime-minister-as-members-of-38th-government-take-oaths-of-office/',
  more='Al Jazeera · the swearing-in (11 Dec) | https://www.aljazeera.com/news/2026/12/11/the-swearing-in-was-ugly-can-eisenkot-transform-netanyahus-israel\nJerusalem Post · live updates (11 Dec) | https://www.jpost.com/israel-election-2026/2026-12-11/live-updates-917843\nAJC · the new government | https://www.ajc.org/news/israels-2026-election-what-to-know-about-gadi-eisenkots-new-government',
  summary='The Knesset approved Gadi Eisenkot\'s government 58–50 on 10 December, making him Israel\'s 15th prime minister at the head of its 38th government. It is a broad minority coalition spanning centrist, right-wing, left-wing and ultra-Orthodox parties, after the October election gave no bloc a majority. Al Jazeera reports heckling at the swearing-in and an occasionally fractious coalition. The caretaker period, in which Netanyahu could legally order further strikes on Iran, has ended.',
  why='Changes the Israeli decision-maker in the Iran war; the earlier risk of a final strike by a caretaker government falls away, but the coalition\'s stability is untested.',
  pdf=5),
 dict(id='R103', head='Brazil\'s Congress approves raising banks\' CSLL from 20% to 25% in the fiscal-adjustment bill (PL 6155/2026); the text goes to presidential sanction',
  short='Brazil: banks\' CSLL to rise to 25%', date='2026-12-11', label='10–11 Dec', sev='Watch', risk='Countries', place='Brazil',
  countries='Brazil', sc='Brazil', impact='direct', direct=True, topic='Countries', stage='confirmed', tags='Brazil | CSLL | Bank tax | PL 6155/2026',
  src='TV Senado', url='https://www12.senado.leg.br/tv/programas/noticias-1/2026/12/taxacao-de-big-techs-e-cobranca-maior-dos-bancos-senado-aprova-segundo-projeto-do-ajuste-fiscal',
  more='Reforma Tributária · Congress approves, text to sanction | https://www.reformatributaria.com/reforma-tributaria-congresso-nacional/congresso-aprova-projeto-que-tributa-titulos-isentos-eleva-csll-de-bancos-e-cria-cide-digital-texto-vai-a-sancao/\nO Liberal · Chamber concludes (11 Dec) | https://www.oliberal.com/economia/camara-aprova-projeto-que-taxa-big-techs-bancos-e-titulos-hoje-isentos-texto-vai-a-sancao-1.1203378\nForeCast Fiscal · what changes | https://forecastfiscal.com.br/news/ajuste-fiscal-camara-aprova-cide-digital-e-csll-de-25-para-bancos',
  summary='The Senate approved the fiscal-adjustment bill 47–25 on 10 December with changes; the Chamber concluded the vote early on 11 December and sent it to sanction. It raises the social contribution on net profit (CSLL) for banks from 20% to 25%, effective four months after the law is published, creates a 5% Cide-Digital on big-tech revenue and taxes LCI and LCA securities issued from 2027. Banks must opt by 31 December 2026 for the presumed-credit regime on loan losses. Febraban criticised the increase. Sanction had not been reported at the time of this edition.',
  why='Direct: raises Santander Brasil\'s tax charge from about April 2027 if sanctioned as passed.',
  inc=('Santander', 'Santander Brasil', 'Bank tax increase passed by Congress', 'CSLL 20% → 25%', 'Tax'),
  pdf=4, front=3, assess='The rate takes effect four months after publication; the loan-loss credit option closes on 31 December.'),
 dict(id='R104', head='National Australia Bank loses internet and app banking for several hours after a DDoS attack on 9 December; two other major Australian banks repel similar attacks',
  short='NAB: DDoS takes down digital banking', date='2026-12-10', label='9–10 Dec', sev='Watch', risk='Cyber, Fraud & AI-related risks | Peers', place='Australia',
  countries='Australia', sc='', impact='context', direct=False, peers='National Australia Bank', topic='Cyber & fraud', stage='confirmed', tags='NAB | DDoS | Outage',
  src='InDaily (AAP)', url='https://www.indailysa.com.au/news/just-in/2026/12/10/cyberattack-nab',
  more='Forbes Australia · no evidence of data breach | https://forbes.com.au/news/innovation/nab-confirms-outages-online-banking-app\nSBS News | https://sbs.com.au/news/article/nab-customers-experiencing-outage/35hhtyot2\nCyber Daily | https://www.cyberdaily.au/digital-transformation/14563-nab-confirms-online-services-down-nationwide',
  summary='From about 16:45 AEDT on 9 December, NAB customers lost internet banking, the mobile app and the NAB Connect business platform; the bank said a distributed denial-of-service attack caused it and services were progressively restored that night. Chief executive Andrew Irvine told shareholders at the 10 December AGM that customer accounts and data were not compromised. ABC reported that two other major banks fended off similar attacks the same day without disruption. No group has claimed the attack.',
  why='A peer\'s single shared dependency took down every digital channel at once, the day before its AGM: a reference case for Santander\'s DDoS and channel-concentration scenarios.',
  inc=('Peers', 'National Australia Bank', 'DDoS outage of digital channels', 'Several hours; no data compromised', 'Cyber'),
  pdf=6),
 dict(id='R105', head='Fed raises rates 25 bp to 4.00–4.25% on 9 December and signals two more rises in 2027; ECB expected to raise its deposit rate to 2.75% on 17 December; Bank of England call split',
  short='Fed hikes; ECB and BoE decide 17 Dec', date='2026-12-10', label='9–17 Dec', sev='Low', risk='Countries', place='Global',
  countries='United States | Euro area | United Kingdom', sc='United States | Spain | Portugal | Germany | United Kingdom', impact='indirect', direct=False, topic='Countries', stage='confirmed', tags='Rates | Fed | ECB | Bank of England',
  src='Central Banking', url='https://www.centralbanking.com/node/7978186',
  more='Global Finance · Fed hikes and signals more | https://gfmag.com/economics-policy-regulation/fed-hikes-rates-signals-for-more/\nMUFG Research · European macro (11 Dec) | https://www.mufgresearch.com/macro/european-macro-11-december-2026/\nMorningstar · ECB December preview | https://global.morningstar.com/en-gb/economy/is-ecb-done-cutting-rates-what-expect-december-2026\nEuronext (Reuters poll) · BoE | https://live.euronext.com/en/financial-news/boe-hold-rates-400-december-17-says-narrow-majority-economists-reuters-poll',
  summary='The Federal Reserve raised its target range by a quarter point to 4.00–4.25% on 9 December, its second rise in three months; Central Banking reports a unanimous vote and projections pointing to two further rises in 2027. The ECB meets on 17 December and markets fully price a 25 bp rise in the deposit rate to 2.75% (MUFG, Morningstar). For the Bank of England on the same day, a Reuters poll found 30 of 56 economists expecting a hold at 4.00% while markets priced a rise. Pablo Hernández de Cos succeeds Christine Lagarde at the ECB on 7 February.',
  why='Higher rates in the US, euro area and UK support Santander\'s net interest income and raise refinancing and credit-quality pressure on borrowers.'),
 dict(id='R106', head='Santander UK appoints José Carvalho, from HSBC, head of retail and business banking as it integrates TSB; S&P affirms its ratings with stable outlooks',
  short='Santander UK: new retail head; ratings affirmed', date='2026-12-14', label='2–14 Dec', sev='Low', risk='Reputational & conduct', place='United Kingdom',
  countries='United Kingdom', sc='United Kingdom', impact='direct', direct=True, topic='Reputational', stage='confirmed', tags='Santander UK | TSB | Leadership | Ratings',
  src='Mortgage Solutions', url='https://www.mortgagesolutions.co.uk/mortgage-news/2026/12/14/santander-uk-appoints-hsbcs-carvalho-to-mirror-global-retail-model/',
  more='Cbonds · S&P affirms Santander UK at A (2 Dec) | https://cbonds.com/news/4211257/',
  summary='Santander UK has hired José Carvalho from HSBC as head of retail and business banking, covering homes, banking and digital channels, cards and payments, business banking and Cater Allen; chief executive Mahesh Aditya linked the role to the integration of TSB and to mirroring the group\'s global retail model. S&P affirmed Santander UK at A and Santander UK Group Holdings at BBB on 2 December, both with stable outlooks.',
  why='Leadership for the TSB integration, the UK business\'s main execution risk; stable ratings.'),
]

EDITION = {
 'Edition Date': ED, 'Label': '15 December 2026', 'Window': '19 Nov – 15 Dec 2026', 'Window Start': '2026-11-19', 'As Of': '15 Dec 2026 · 09:00 CET',
 'Executive Brief': 'Guarded. For Santander: Spain\'s bank-tax decree is voted on 22 Dec and Brazil\'s Congress passed a CSLL rise for banks to 25%. The Gulf war is the only High risk; Brent is at a four-month low.',
 'Key Messages': 'Santander, Spain: the decree extending the bank tax to 2027 goes to the Standing Committee on 22 December and lapses if not validated; the PNV vote is undecided. ERE talks on the technology unit resume today to negotiate fewer than 2,308 exits. Santander, Brazil: Congress passed a rise in banks\' CSLL from 20% to 25%, effective four months after sanction; the EGM on the Santander Brasil buyout is today. Santander UK: new head of retail for the TSB integration; S&P ratings affirmed. Markets: the Fed raised to 4.00–4.25% and the ECB is expected to raise to 2.75% on 17 December. Iran war: Congress funded the government to 19 March with no war limits; Brent closed at $84.77 on 11 December. Israel: the Eisenkot government was sworn in. Peers: NAB lost digital banking for several hours in a DDoS attack.',
 'Summary: Executive': 'Spain, bank tax: the decree extending the tax on net interest and fee income to 2027 is voted by the Standing Committee on 22 December, the day before the new Cortes sit. It lapses if not validated; the PNV is undecided and pivotal.\nSpain, workforce: Santander and the unions resume ERE talks on 15 December, negotiating fewer than the 2,308 proposed exits and the terms; unions tie the cuts to AI.\nBrazil, tax: Congress passed a rise in banks\' CSLL from 20% to 25% on 11 December, effective four months after publication; sanction pending.\nBrazil, transaction: today\'s EGM votes the capital increases for the Santander Brasil buyout (about 1.1% of capital at full acceptance).\nUK: a new head of retail and business banking for the TSB integration; S&P ratings affirmed.\nMarkets: the Gulf war is the only High risk; Brent fell to $84.77 on 11 December, its lowest close since August. The Fed raised rates; the ECB and the Bank of England decide on 17 December.',
 'Summary: Geopolitics': 'Middle East conflict: Congress funded the US government to 19 March without Iran-war limits; Iran claimed new mine strikes near Hormuz, which CENTCOM denied; Brent fell to a four-month low. Israel: Eisenkot\'s government won a 58–50 confidence vote on 10 December, ending Netanyahu\'s caretaker period. Ukraine: the Paris coalition meeting is on 16 December. Spain: the Cortes sit on 23 December.',
 'Summary: Reputational': 'Santander: ERE talks on the technology unit resume, with unions linking the cuts to AI; Santander UK names a new head of retail for the TSB integration. Peers: HSBC Jersey £2m AML fine; Deutsche Bank leak with no new enforcement.',
 'Summary: Cyber & fraud': 'NAB lost internet and app banking for several hours after a DDoS attack on 9 December; two other Australian banks repelled similar attacks. Standard Chartered\'s 45-hour precautionary shutdown and BRED\'s data theft remain the other peer reference cases. No Santander-named incident.',
 'Summary: Countries': 'Spain: bank-tax decree vote on 22 December; Cortes sit on 23 December; ERE talks. Brazil: banks\' CSLL to rise to 25% if sanctioned; EGM today. United States: Fed at 4.00–4.25%; funding to 19 March. Euro area and UK: ECB and Bank of England decide on 17 December. UK: Santander UK leadership change.',
 'Summary: Peers': 'NAB DDoS outage; Standard Chartered digital shutdown; BRED data theft; HSBC Jersey AML fine; Deutsche Bank leak follow-up; Spanish peers\' record profits.',
 'Summary: All signals': 'Guarded. 24 signals: one High (Gulf war, market channel), ten Watch and thirteen Low. Seven are Santander-specific: the bank-tax vote and the ERE talks in Spain, the CSLL rise and today\'s EGM in Brazil, the Santander UK appointment, The Banker award and the Brasil-related rows carried from 10 December. NAB\'s DDoS outage joins the peer cyber reference cases.',
}

EVENTS_RETIRE = ['E38', 'E39', 'E41']
EH = ['Event ID', 'Record Status', 'Title', 'Display Title', 'Brief', 'Type', 'Date', 'End Date', 'Time', 'Date Label', 'Place', 'Source', 'Sources', 'Linked Signal', 'Extra Topics', 'Region']
EVENTS_NEW = [
 ['E46', 'active', 'US federal funding expires again; the Democratic-controlled Congress must pass the remaining appropriations bills', 'US funding deadline (19 March)', 'The 11 December stopgap carried no Iran-war limits; Democrats take control of both chambers in January.', 'Negotiation & agreement deadlines · deadline', '2027-03-19', '', '', '19 Mar 2027', 'United States', 'Latin Times', 'Latin Times | https://www.latintimes.com/senate-passes-stopgap-funding-bill-averts-shutdown-602630', 'R82', 'Geopolitics', ''],
 ['E47', 'active', 'Brazil: banks\' CSLL rises from 20% to 25%, four months after the law is published (sanction pending; date TBC)', 'Brazil bank CSLL at 25% (TBC)', 'Passed by Congress on 11 December in PL 6155/2026; banks must choose the loan-loss presumed-credit regime by 31 December 2026.', 'Budgets & fiscal dates · expected', '2027-04-15', '', '', 'About Apr 2027 (TBC)', 'Brazil', 'Reforma Tributária', 'Reforma Tributária | https://www.reformatributaria.com/reforma-tributaria-congresso-nacional/congresso-aprova-projeto-que-tributa-titulos-isentos-eleva-csll-de-bancos-e-cria-cide-digital-texto-vai-a-sancao/', 'R103', 'Financial', ''],
]
EVENT_UPDATES = {
 'E24': {'Title': 'Spain: the Diputación Permanente votes on the decree extending the bank tax to 2027, with three other decrees', 'Display Title': 'Bank-tax decree vote',
         'Brief': 'If not validated, the 2027 extension lapses. The PNV vote is undecided.', 'Type': 'Budgets & fiscal dates · scheduled', 'Date': '2026-12-22', 'Date Label': '22 Dec',
         'Source': 'Moncloa.com', 'Sources': 'Moncloa.com | https://www.moncloa.com/2026/12/11/diputacion-permanente-decretos-22d-sanchez-3485154\nelEconomista | https://www.eleconomista.es/banca-finanzas/noticias/14034420/12/26/el-gobierno-en-funciones-intenta-aprobar-el-impuesto-a-la-banca-el-ultimo-dia-habil.html'},
 'E25': {'Brief': 'Talks resume on 15 December to negotiate fewer than 2,308 exits and the terms; UGT seeks voluntary exits only.', 'Date Label': '15 Dec',
         'Sources': 'El Nacional | https://elnacional.cat/oneconomia/es/empresas/santander-sindicatos-rebajar-ere-condiciones-economicas-dia-15_1738935_102.html\nelEconomista | https://www.eleconomista.es/banca-finanzas/noticias/14032572/12/26/banco-santander-plantea-a-los-sindicatos-2308-despidos-en-el-ere-de-las-filiales-tecnologicas.html'},
 'E17': {'Brief': 'Markets fully price a 25 bp rise in the deposit rate to 2.75% (MUFG, Morningstar). Press conference 14:15 CET.', 'Linked Signal': 'R105',
         'Sources': 'Finance Calendar | https://www.financecalendar.com/event/ecb-rate-decision-december-2026/\nMUFG Research | https://www.mufgresearch.com/macro/european-macro-11-december-2026/'},
 'E20': {'Brief': 'Reuters poll: 30 of 56 economists expect a hold at 4.00%; markets price a rise. Decision at 12:00 London.', 'Linked Signal': 'R105',
         'Sources': 'Bank of England | https://www.bankofengland.co.uk/monetary-policy/upcoming-mpc-dates\nEuronext (Reuters poll) | https://live.euronext.com/en/financial-news/boe-hold-rates-400-december-17-says-narrow-majority-economists-reuters-poll'},
 'E38': {'Brief': 'Outcome: the Senate passed a stopgap 82–14 on 11 December with no Iran-war limits; signed 12 December; funding runs to 19 March.'},
 'E39': {'Brief': 'Outcome: the Knesset approved Eisenkot\'s government 58–50 on 10 December.'},
}

INCIDENTS = [
 ['BV13', 'active', 'National Australia Bank', 'Internet banking, mobile app and NAB Connect down for several hours after a DDoS attack; services restored the same night; no customer data or accounts compromised; two other major Australian banks repelled similar attacks', '9 Dec 2026', '9 Dec', 'Australia', 'DDoS', 'A single shared dependency took every digital channel down at once.', 'Crisis Pulse', 'InDaily (AAP) | https://www.indailysa.com.au/news/just-in/2026/12/10/cyberattack-nab\nForbes Australia | https://forbes.com.au/news/innovation/nab-confirms-outages-online-banking-app', 'R104'],
]

# Middle East brief: replace the lines the window settled, add the new facts, refresh summary and metrics.
ME_REPLACE = {
 'United States :: 11 Dec · Deadline |': 'United States :: 11 Dec · Funding | The Senate passed a stopgap 82–14 with no Iran-war limits; Trump said he signed it on 12 December; funding runs to 19 March.',
 'Israel :: 6 Dec · Deadline |': 'Israel :: 10 Dec · Government | The Knesset approved Eisenkot\'s government 58–50; Netanyahu leaves office and the caretaker period ends.',
}
ME_ADD = [
 'Iran :: 14 Dec · Mine claims | The Revolutionary Guards said tankers were hit by mines near Oman\'s Musandam peninsula; US Central Command called the claims false.',
 'Regional impacts and diplomacy :: 11 Dec · Oil | Brent fell 6% to settle at $84.77, its lowest close since August, on oversupply concerns (Bloomberg); it rose about 1% on 14 December on attack reports.',
 'United States :: 19 Mar · Funding | Next federal funding deadline, under a Democratic-controlled Congress.',
]
ME_SUMMARY = 'Congress funded the US government to 19 March without Iran-war limits, and Israel\'s new Eisenkot government ended Netanyahu\'s caretaker period. Hormuz shipping remains disrupted and Iran claims new mine strikes, which CENTCOM denies. Brent fell to a four-month low on oversupply concerns. Pakistan and Qatar continue to relay proposals between Iran and the US.'
ME_METRICS = 'Hormuz | Shipping disrupted; new mine claims denied by CENTCOM\nDiplomacy | Pakistan and Qatar relaying proposals\nBrent | $84.77/bbl close (11 Dec), lowest since August\nUS funding | To 19 Mar 2027, no war limits'
ME_SOURCES = ['The Hill · stopgap passes (11 Dec) | https://thehill.com/homenews/senate/6272839-senate-approves-stopgap-funding/',
 'Latin Times · 82–14 and 19 March | https://www.latintimes.com/senate-passes-stopgap-funding-bill-averts-shutdown-602630',
 'Quartz · signed (12 Dec) | https://qz.com/trump-signs-stopgap-spending-bill-avert-shutdown-121426',
 'The Times of Israel · Eisenkot sworn in (10 Dec) | https://www.timesofisrael.com/liveblog_entry/eisenkot-officially-sworn-in-as-israels-15th-prime-minister-as-members-of-38th-government-take-oaths-of-office/',
 'Bloomberg · oil near August low (13 Dec) | https://www.bloomberg.com/news/articles/2026-12-13/latest-oil-market-news-and-analysis-for-dec-14',
 'The National · Hormuz attacks and oil (14 Dec) | https://www.thenationalnews.com/business/energy/2026/12/14/oil-prices-today-hormuz-attacks/']
SPAIN_ADD = ['22 Dec · Bank tax | The Standing Committee votes the decree; it lapses if not validated; PNV undecided.']
SPAIN_SOURCES = ['Moncloa.com · 22 December vote | https://www.moncloa.com/2026/12/11/diputacion-permanente-decretos-22d-sanchez-3485154']

INTEL = [
 ['Cyber, Fraud & AI-related risks', 'Sector resilience', 'Peer shutdowns and breaches', 'NAB\'s DDoS outage, Standard Chartered\'s 45-hour precautionary shutdown and BRED\'s data theft.', 'R104 | R89 | R90', ''],
 ['Reputational & conduct', 'Labour relations', 'Santander technology-unit job cuts', 'Talks resume on 15 December on 2,308 proposed exits (35% of staff); unions link the cuts to AI.', 'R87', 'E25'],
]

COUNTRY = {
 'All markets': 'No Santander incident above Watch. Santander items: the 22 December vote on Spain\'s 2027 bank tax, ERE talks at the Spanish technology unit, the CSLL rise for Brazilian banks, today\'s EGM on the Santander Brasil buyout and a Santander UK leadership change.',
 'Spain': 'The bank-tax decree goes to the Standing Committee on 22 December; the Cortes sit on 23 December; investiture expected in January. ERE talks on 2,308 proposed exits resume on 15 December.',
 'Brazil': 'Congress passed PL 6155/2026 on 11 December: banks\' CSLL rises from 20% to 25% four months after publication (sanction pending). Selic 13.75%. EGMs on the exchange offer on 15 December.',
 'United States': 'Fed raised to 4.00–4.25% on 9 December. Federal funding runs to 19 March with no Iran-war limits. Webster added to the US business.',
 'United Kingdom': 'Santander UK named José Carvalho head of retail and business banking for the TSB integration; S&P affirmed ratings. Bank of England decides on 17 December (economists split between hold and rise). Finance Bill surcharge rise still a bill.',
 '_none': 'No qualifying Santander or sector news in the window (10–15 Dec 2026).',
}
MARKETS = {
 'Spain': 'Bank-tax decree vote 22 Dec; Cortes 23 Dec; tech-unit ERE talks resume 15 Dec (2,308 proposed)',
 'United Kingdom': 'New head of retail for the TSB integration; S&P affirmed; BoE decides 17 Dec',
 'United States': 'Fed at 4.00–4.25%; funding to 19 Mar; Webster integrated',
 'Brazil': 'Banks\' CSLL to 25% passed by Congress (sanction pending); EGM 15 Dec; Selic 13.75%',
}

ARCH_CAT = {'Geopolitics': 'Geopolitics', 'Countries': 'Macro/markets', 'Cyber & fraud': 'Cyber', 'Reputational': 'Santander', 'Peers': 'Bank disclosure', 'Operational': 'Operational disruption', 'Third parties': 'Third party'}


def main():
    book = u.read_xlsx(WB)
    SG = book['Signals']; h = SG[0]
    col = {c: i for i, c in enumerate(h)}
    for r in SG[1:]: r += [''] * (len(h) - len(r))
    upd = {s['id']: s for s in S}
    E0 = book['Editions']; base0 = next(r for r in E0[1:] if r[0] == PREV)
    covers = [x.strip() for x in str(base0[E0[0].index('Covers IDs')]).split('|') if x.strip()]
    byid = {r[col['Signal ID']]: r for r in SG[1:] if r[col['Edition Date']] == PREV}
    prev = [byid[i][:] for i in covers if i in byid]
    SG[1:] = [r for r in SG[1:] if r[col['Edition Date']] != ED]
    for r in SG[1:]:   # the 10 December edition becomes history
        if r[col['Edition Date']] == PREV: r[col['Dashboard']] = 'FALSE'; r[col['PDF Report']] = 'FALSE'; r[col['Front Page']] = ''

    def fill(r, s):
        def put(c, v): r[col[c]] = v
        put('Signal ID', s['id']); put('Headline', s['head']); put('Short Headline', s['short']); put('First Publication Date', s['date'] + 'T09:00:00Z')
        put('Summary', s['summary']); put('Why It Matters', s['why']); put('Source', s['src']); put('Source URL', s['url']); put('Other Sources', s.get('more', ''))
        put('Severity', s['sev']); put('Risk Type', s['risk']); put('Countries', s['countries']); put('Santander Countries', s['sc'])
        put('Santander Impact', s['impact']); put('Santander Direct', 'TRUE' if s['direct'] else 'FALSE'); put('Peers', s.get('peers', ''))
        put('Peer View', 'TRUE' if s.get('peers') else 'FALSE'); put('Date Label', s['label']); put('Place', s['place'])
        put('Primary Topic', s['topic']); put('Stage', s['stage']); put('Tags', s['tags']); put('Desk Assessment', s.get('assess', ''))
        for c in ('Incident Group', 'Incident Units', 'Incident Nature', 'Incident Figures', 'Incident Tags'): put(c, '')
        if 'inc' in s:
            g, un, na, fi, tg = s['inc']; put('Incident Group', g); put('Incident Units', un); put('Incident Nature', na); put('Incident Figures', fi); put('Incident Tags', tg)
        put('Front Page', str(s['front']) if s.get('front') else '')

    new = []
    for p in prev:   # carried items keep their text; moved stories are rewritten under the same ID
        r = p[:]; r[col['Edition Date']] = ED; r[col['Dashboard']] = 'TRUE'; r[col['Workspace Status']] = 'Accepted'
        r[col['PDF Report']] = 'FALSE'; r[col['PDF Order']] = ''; r[col['Front Page']] = ''
        if r[col['Signal ID']] in upd: fill(r, upd[r[col['Signal ID']]])
        new.append(r)
    have = {r[col['Signal ID']] for r in new}
    for s in S:
        if s['id'] in have: continue
        r = [''] * len(h); fill(r, s)
        r[col['Edition Date']] = ED; r[col['Dashboard']] = 'TRUE'; r[col['Workspace Status']] = 'Accepted'
        new.append(r)
    for r in new:
        s = upd.get(r[col['Signal ID']])
        r[col['PDF Report']] = 'TRUE' if s and s.get('pdf') else 'FALSE'; r[col['PDF Order']] = str(s['pdf']) if s and s.get('pdf') else ''
    SG.extend(new)
    book['Published edition'] = [h[:]] + [r[:] for r in new]
    ids = [r[col['Signal ID']] for r in new]

    E = book['Editions']; eh = E[0]
    base = next(r for r in E[1:] if r[0] == PREV)
    E[1:] = [r for r in E[1:] if r[0] != ED]
    row = [base[i] if i < len(base) else '' for i in range(len(eh))]
    for k, v in EDITION.items(): row[eh.index(k)] = v
    row[eh.index('Approval Status')] = 'approved'; row[eh.index('Approved By')] = 'Desk refresh'; row[eh.index('Approved At (UTC)')] = '2026-12-15T08:00:00Z'
    row[eh.index('Covers IDs')] = ' | '.join(ids)
    E.append(row)

    P = book['Publications']; ph = P[0]
    P[1:] = [r for r in P[1:] if not (len(r) > ph.index('Edition Date') and r[ph.index('Edition Date')] == ED)]
    row = [''] * len(ph)
    pdf = sorted([s for s in S if s.get('pdf')], key=lambda x: x['pdf'])
    for c, v in [('Published At', PUB_AT), ('Published By', 'Desk refresh'), ('Note', 'Crisis refresh: 10–15 Dec 2026, researched 15 Dec.'), ('Edition Date', ED),
                 ('Dashboard IDs', ' | '.join(ids)), ('PDF IDs', ' | '.join(s['id'] for s in pdf))]:
        row[ph.index(c)] = v
    if 'Front IDs' in ph: row[ph.index('Front IDs')] = ' | '.join(s['id'] for s in sorted([x for x in S if x.get('front')], key=lambda x: x['front']))
    P.append(row)

    EV = book['Events']; evh = EV[0]
    for r in EV[1:]:
        r += [''] * (len(evh) - len(r))
        if r[0] in EVENTS_RETIRE: r[evh.index('Record Status')] = 'retired'
        for k, v in EVENT_UPDATES.get(r[0], {}).items(): r[evh.index(k)] = v
    at = {r[0]: i for i, r in enumerate(EV) if i}
    for e in EVENTS_NEW:
        row = [e[EH.index(c)] if c in EH else '' for c in evh]
        if e[0] in at: EV[at[e[0]]] = row
        else: EV.append(row)

    BI = book['Bank incidents']; bh = BI[0]
    BI[1:] = [r for r in BI[1:] if r[0] not in {i[0] for i in INCIDENTS}]
    for i in INCIDENTS: BI.append((i + [''] * len(bh))[:len(bh)])

    B = book['Briefs']; bfh = B[0]; ti = bfh.index('Title')
    def lines(v): return [l for l in str(v or '').split('\n') if l.strip()]
    for r in B[1:]:
        r += [''] * (len(bfh) - len(r))
        if r[ti] == 'Middle East conflict':
            F = []
            for l in lines(r[bfh.index('Facts')]):
                if l.strip() in ('Region',): continue
                k = next((k for k in ME_REPLACE if l.startswith(k)), None)
                F.append(ME_REPLACE[k] if k else l)
            for l in ME_ADD:
                if l not in F: F.append(l)
            r[bfh.index('Facts')] = '\n'.join(F)
            r[bfh.index('Summary')] = ME_SUMMARY; r[bfh.index('Metrics')] = ME_METRICS
            src = lines(r[bfh.index('Sources')])
            r[bfh.index('Sources')] = '\n'.join(src + [x for x in ME_SOURCES if x not in src])
        if r[ti] == 'Spain general election':
            F = lines(r[bfh.index('Facts')]); r[bfh.index('Facts')] = '\n'.join(F + [x for x in SPAIN_ADD if x not in F])
            src = lines(r[bfh.index('Sources')]); r[bfh.index('Sources')] = '\n'.join(src + [x for x in SPAIN_SOURCES if x not in src])

    I = book['Intelligence']; ih = I[0]
    I[1:] = [r for r in I[1:] if r[ih.index('Title')] not in {x[2] for x in INTEL}]
    for x in INTEL: I.append([x[i] if i < len(x) else '' for i in range(len(ih))])

    CN = book['Country notes']
    have = {r[0] for r in CN[1:]}
    for r in CN[1:]:
        if r[0] in COUNTRY: r[1] = COUNTRY[r[0]]
    for k, v in COUNTRY.items():
        if k not in have: CN.append([k, v])
    M = book['Markets']; mh = M[0]; mi = mh.index('Market') if 'Market' in mh else 0
    for r in M[1:]:
        r += [''] * (len(mh) - len(r))
        if r[mi] in MARKETS: r[mh.index('Desk Note')] = MARKETS[r[mi]]

    FP = book['Front page']; fh = FP[0]
    FP[1:] = [r for r in FP[1:] if not (r[fh.index('Opens')] == 'crisis')]
    FP.insert(1, ['2026-12-22', 'Crisis checkpoint', 'Spain votes on the 2027 bank-tax decree', 'crisis', 'E24'])

    ST = book['Settings']
    sets = {'geopolitics_as_of': '15 December 2026', 'front_checkpoint_label': '22 Dec', 'front_checkpoint_title': 'Spain votes on the 2027 bank-tax decree',
            'front_checkpoint_text': 'The Standing Committee of Congress votes on 22 December on the decree extending the tax on banks\' net interest and fee income to 2027, a day before the new Cortes sit. If it is not validated, the decree lapses. The PNV has not decided and is pivotal. Santander is one of the largest payers.',
            'front_headline': 'Spain\'s bank-tax vote, Brazil\'s bank tax rise and the Gulf war',
            'front_text': 'Spain. | The decree extending the bank tax to 2027 is voted on 22 December; ERE talks at Santander\'s technology unit resume.\nBrazil. | Congress passed a rise in banks\' CSLL from 20% to 25%; today\'s EGM votes the Santander Brasil buyout.\nIran war. | Congress funded the US government to 19 March with no war limits; Brent fell to a four-month low.'}
    for r in ST[1:]:
        if r[0] in sets: r[1] = sets.pop(r[0])
    for k, v in sets.items(): ST.append([k, v, ''])

    A = book['2026 Signals']; ah = A[0]
    note = lambda r: str(r[ah.index('Source check note')] if len(r) > ah.index('Source check note') else '')
    mine = {str(r[ah.index('Headline')]): i for i, r in enumerate(A) if i and note(r) == 'Dec refresh · edition ' + ED}
    n = max(int(r[0]) for r in A[1:] if str(r[0]).isdigit())
    reg = lambda s: 'Europe' if s['place'] in ('Spain', 'Germany', 'France', 'Portugal', 'United Kingdom', 'Israel', 'Europe') else ('LATAM' if any(x in s['place'] for x in ('Brazil', 'Mexico', 'Chile', 'Argentina')) else ('US' if s['place'] == 'United States' else s['place']))
    sev = {'High': 'High', 'Watch': 'Medium', 'Low': 'Low'}
    for s in S:
        old = mine.get(s['short'])
        if old is None: n += 1
        rid = str(A[old][0]) if old is not None else str(n)
        cat = 'Santander' if s['direct'] else ARCH_CAT.get(s['topic'], 'Geopolitics')
        r = [''] * len(ah)
        for c, v in [('ID', rid), ('Date', s['date']), ('Region', reg(s)), ('Category', cat), ('Sub-category', s['tags'].split(' | ')[-1]), ('Entity', s.get('peers') or ('Banco Santander' if s['direct'] else '')),
                     ('Headline', s['short']), ('Crisis', s['why']), ('Severity', sev[s['sev']]), ('Source', s['src']), ('URL', s['url']), ('Verified', 'Yes' if s['stage'] == 'confirmed' else 'Unverified'),
                     ('Source check', 'Web search 15 Dec 2026'), ('Source check note', 'Dec refresh · edition ' + ED)]:
            r[ah.index(c)] = v
        if old is not None: A[old] = r
        else: A.append(r)
    wa = book.get('Wargame allocation')
    if wa and not any(str(r[0]) == 's:R104' for r in wa[1:]):
        wa.append(['s:R104', 'Include', 'Cyber attack and ransomware | IT outage and operational failure', 'DDoS attack took NAB digital banking down for customers.', '', ED])
    u.write_xlsx(book, WB)
    print('Edition %s: %d signals (%d updated or new), %d events added, %d incidents.' % (ED, len(new), len(S), len(EVENTS_NEW), len(INCIDENTS)))

main()
