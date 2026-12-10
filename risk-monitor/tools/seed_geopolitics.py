#!/usr/bin/env python3
"""Geopolitics segment, researched 10 Dec 2026 (see POLICY.md, worked example "Middle East / US").

1. "Briefs" sheet (Geopolitics page): the Middle East conflict brief is rewritten around the policy's KPIs, and three briefs are
   added: the US political debate on the Iran war, Israel's role, and two election-results round-ups (Latin America, Europe).
   Briefs are matched by Title and replaced whole (this script owns them; seed_dec10 no longer writes "Middle East conflict").
2. "Events" sheet: dated war and negotiation checkpoints (E38-E40), shown in the Calendar and the Geopolitics checkpoints.
Fact labels start "D Mon" for 2026 dates so the page can order them; later dates are written out ("Jan 2027 · ...").
Every fact is taken from a dated source listed in the same brief. Single-source claims say so in the text.
Idempotent."""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
import update_risk_monitor as u
WB = os.path.join(os.path.dirname(__file__), '..', 'data', 'Risk-Monitor-Data.xlsx')

def lines(*xs): return '\n'.join(xs)

BRIEFS = [
 ('Wars & trade', 'Middle East conflict', 'energy',
  'The US–Iran war has no settlement track: Qatar and Pakistan are relaying proposals, but direct talks have been stalled for months. '
  'Attacks on Gulf shipping are near-daily and Houthi missiles keep reaching the Riyadh area. Hormuz flows are about half of pre-war, '
  'yet Brent holds near $91 because supply is growing. The main escalation risks are a new Israeli strike while Netanyahu leads a caretaker '
  'government, wider Saudi–Houthi fighting, and a renewed Hormuz closure if the US rejects Iran’s offer; any of them would lift '
  'energy prices and shipping costs again.',
  lines('Brent | about $91/bbl (9 Dec)',
        'Brent 2026 peak | $126.41/bbl (spring)',
        'Hormuz flows | about 9 mb/d, 53% of pre-war (week to 1 Dec)',
        'US–Iran talks | stalled; mediation via Qatar and Pakistan',
        'Escalation | elevated: shipping attacks and missiles on Riyadh',
        'EIA 2027 Brent | $85/bbl average'),
  lines('9 Dec · Oil | Brent traded at about $91 (WTI about $82) as attacks on Gulf shipping continued, including an LNG tanker in the strait; US crude stocks rose in the week to 4 December.',
        '8 Dec · Riyadh | A Houthi projectile hit the Kingdom Centre tower, injuring 13; two cruise missiles were intercepted.',
        '8 Dec · Sanctions | US Treasury listed dozens of people, vessels and entities in the UK, Moldova, Hong Kong and Singapore.',
        '6 Dec · Iran offer | Deputy FM Khatibzadeh said Hormuz could reopen within two days if the US answers a proposal sent via Qatar and Pakistan; no US reply reported (single-source report, not confirmed by wire services).',
        '5 Dec · Doha Forum | Araghchi warned that “at any moment things can go out of control”; regional leaders said there is no clear exit strategy.',
        '4 Dec · Oil | Brent settled below $92 as Iranian mine claims went unverified.',
        '3 Dec · Riyadh | Debris from an intercepted Houthi cruise missile injured four people at an office tower in Olaya; more intercepts followed on 4 and 5 December.',
        '1 Dec · Mediation | Qatar said contacts with all parties continue to revive the talks, which remain stalled.',
        'Early Dec · Shipping | US officials urged shipowners in London to resume transits; industry was not persuaded.',
        'Risk · Escalation paths | A new Israeli strike, Saudi–Houthi escalation, or Iran closing Hormuz again if its offer is rejected.'),
  lines('CNBC · Riyadh and sanctions (9 Dec) | https://www.cnbc.com/2026/12/09/iran-trump-war-oil-hormuz.html',
        'PIQ Markets · Brent and shipping attacks (9 Dec) | https://piqmarkets.com/story/brent-crude-trades-at-90-89-as-hormuz-shipping-attacks-continue',
        'Yahoo Finance · oil wrap | https://finance.yahoo.com/energy/articles/midweek-oil-wrap-brent-crude-025001823.html',
        'Yahoo Finance · 2026 peak | https://finance.yahoo.com/markets/commodities/articles/brent-reverses-2022-high-strait-150448746.html',
        'Al Jazeera · Riyadh tower (3 Dec) | https://www.aljazeera.com/news/2026/12/3/four-hurt-in-saudi-arabia-as-debris-from-houthi-missile-hits-riyadh-tower',
        'AP via AJC · Doha Forum (5 Dec) | https://www.ajc.com/news/2026/12/iran-says-war-with-us-remains-volatile-as-leaders-at-doha-forum-voice-frustration/',
        'House of Saud · Khatibzadeh offer (single source) | https://houseofsaud.com/doha-forum-iran-khatibzadeh-two-day-plan/',
        'Khaleej Times · Qatar mediation | https://www.khaleejtimes.com/mena/mediator-qatar-efforts-to-revive-us-iran-talks-ongoing',
        'Business Standard · shipowners | https://business-standard.com/amp/world-news/take-risk-and-get-oil-through-strait-of-hormuz-us-tells-shipowners-126121000223_1.html')),
 ('Wars & trade', 'Iran war: US political debate', 'us',
  'Democrats take both chambers on 3 January. Jeffries and Schumer back ending the war but have not set terms. Some Democrats wanted to use the '
  '11 December funding deadline to restrict war spending. Jeffries says a joint resolution directing an end to hostilities will come early in the new '
  'Congress; a presidential veto is expected, and Democrats lack the Senate votes to break a filibuster on their own.',
  lines('House war-powers votes | passed 3 Jun (215–208) and 23 Jul (214–208)',
        'Senate | 47–49, failed (23 Jul)',
        'Funding deadline | 11 Dec 2026',
        'New Congress | 3 Jan 2027 (Democratic control)'),
  lines('4 Mar · House | A resolution to block further action without congressional approval failed 212–219.',
        '16 Apr · House | Failed again, 213–214.',
        '3 Jun · House | Passed 215–208 with four Republicans; a veto was expected.',
        '23 Jul · House | Passed 214–208 a second time; a Senate Democratic resolution failed 47–49.',
        '3 Nov · Midterms | Democrats won the House and the Senate.',
        '3 Dec · Leaders | Jeffries and Schumer backed ending the war without saying whether they would hold up a stopgap bill; Van Hollen urged using the deadline.',
        '11 Dec · Deadline | Government funding expires; some Democrats want Iran-war limits attached.',
        'Jan 2027 · Plan | A joint resolution directing an end to hostilities early in the 120th Congress; DeLauro, incoming Appropriations chair, backs cutting off funds.'),
  lines('NPR · March vote | https://www.npr.org/2026/03/04/nx-s1-5735867/with-a-vote-on-war-powers-a-split-senate-will-weigh-trumps-authorities-in-iran',
        'Al Jazeera · April vote | https://www.aljazeera.com/news/2026/4/16/us-house-votes-down-latest-effort-to-curtail-trumps-power-to-wage-iran-war',
        'NPR · June vote | https://www.npr.org/2026/06/03/nx-s1-5845102/house-iran-war-powers-vote',
        'NPR · July vote | https://www.npr.org/2026/07/23/nx-s1-5904515/congress-iran-war-powers-vote',
        'The Intercept · leaders and deadline (3 Dec) | https://theintercept.com/2026/12/03/schumer-jeffries-iran-war-end/',
        'CBS News · Democrats’ plans | https://cbsnews.com/news/iran-war-democrats-congress-trump/',
        'Al-Monitor · funding options | https://www.al-monitor.com/originals/2026/11/three-ways-democrats-could-cut-trumps-iran-war-funding')),
 ('Wars & trade', 'Iran war: Israel', '',
  'Israel and the US began striking Iran in late February. After the inconclusive 27 October election, Netanyahu leads a caretaker government, which '
  'keeps the legal power to go to war. Unity talks with Eisenkot ended without agreement on 29 November, and the 6 December formation deadline can be '
  'extended by 14 days. Netanyahu is reported to be pressing Trump to authorise new strikes; Eisenkot sees no immediate reason to attack.',
  lines('Government | caretaker since the 27 Oct election',
        'Formation deadline | 6 Dec, extendable by 14 days',
        'New-strike risk | reported (NYT, FT); not confirmed'),
  lines('28 Feb · Strikes | Israel and the US launched strikes on Iran.',
        '8 Jun · Strikes | Netanyahu ordered strikes after Iranian missile fire despite Trump asking him not to respond, then halted them after a call with Trump.',
        '25 Oct · Report | Israel Hayom, citing the NYT, reported Netanyahu could order “one last strike” even if he lost the election.',
        '27 Oct · Election | Inconclusive result; the government continues as caretaker.',
        '13 Nov · Powers | A caretaker government can legally go to war, though it would deepen domestic divisions.',
        '25 Nov · Iran claims | Caretaker defence minister Katz said Iran was developing chemical weapons; Iran denies it.',
        '29 Nov · Coalition | Likud–Yashar unity talks ended without agreement.',
        '6 Dec · Deadline | Deadline to form a government; the President can extend it by 14 days (extension not confirmed).'),
  lines('Daily Maverick · strikes begin | https://www.dailymaverick.co.za/article/2026-02-28-israel-and-us-launch-strikes-on-iran/',
        'Times of Israel · June strikes | https://timesofisrael.com/liveblog-june-8-2026',
        'Israel Hayom · NYT report | https://www.israelhayom.com/2026/10/25/netanyahu-could-order-strike-on-iran-even-if-he-loses-election/',
        'Al Jazeera · caretaker powers (13 Nov) | https://aljazeera.com/news/2026/11/13/can-netanyahu-launch-a-strike-on-iran-before-he-leaves',
        'Al Jazeera · Katz and Eisenkot (25 Nov) | https://aljazeera.com/news/2026/11/25/could-netanyahu-take-israel-into-another-war-with-iran-to-cling-to-power',
        'CP24 · talks end (29 Nov) | https://www.cp24.com/news/world/2026/11/29/israel-unity-government-prospect-fizzles-as-netanyahu-eisenkot-talks-end-without-agreement/',
        'The National · deadline | https://www.thenationalnews.com/news/mena/2026/11/25/israeli-opposition-divided-as-deadline-looms-to-form-government/')),
 ('Elections', 'US midterms', 'us',
  'Democrats won the House and the Senate on 3 November; the new Congress convenes on 3 January, setting up divided government. Reuters reported a '
  'post-election market rally on bets that divided government would curb policy shocks, while investors still flagged the deficit and interest costs. '
  'The Iran war is the first test: see “Iran war: US political debate”.',
  lines('House | Democratic control', 'Senate | 56–44 (projected)', 'New Congress | 3 Jan 2027'),
  lines('3 Nov · Election day | Democrats won both chambers (AP race calls via NPR).',
        '4 Nov · Market reaction | Reuters reported a rally, with investors citing fewer abrupt policy changes under divided government.',
        '13 Nov · Agenda | Reuters reported Democratic leaders preparing an early-January agenda, including a congressional stock-trading ban.',
        '18 Nov · Senate | Peltola projected to win Alaska, the last uncalled race, for a 56–44 majority.',
        'Jan 2027 · Veto | Measures, including reconciliation bills, still face a presidential veto (PNC).'),
  lines('NPR (AP race calls) | https://www.kut.org/politics/2026-11-04/democrats-win-full-control-of-congress-ushering-in-a-new-era-of-divided-government',
        'Reuters · Alaska projection | https://www.reuters.com/world/us/democrat-peltola-wins-alaska-securing-56-44-us-senate-majority-2026-11-18/')),
 ('Elections', '2026 results: Latin America', '',
  'Four Santander Latin American markets chose or installed a president in 2026. Chile and Colombia turned right, '
  'Peru elected Keiko Fujimori, and Lula won a fourth term in Brazil. Next: Mexico’s midterms on 6 June and Argentina’s general election on 24 October 2027.',
  lines('Brazil | Lula 51.79% (25 Oct)', 'Colombia | De la Espriella 49.7% (21 Jun)', 'Peru | Fujimori 50.135% (7 Jun)', 'Chile | Kast sworn in (11 Mar)'),
  lines('11 Mar · Chile | José Antonio Kast sworn in, the sharpest shift to the right since 1990.',
        '7 Jun · Peru | Keiko Fujimori won the run-off 50.135% to 49.865% (proclaimed 3 July).',
        '21 Jun · Colombia | Abelardo de la Espriella won the run-off 49.7% to 48.7%; took office 7 August.',
        '4 Oct · Peru | Renovación Popular won Lima; Jeanette Alonzo takes office on 1 January.',
        '25 Oct · Brazil | Lula beat Flávio Bolsonaro 51.79% to 48.21%; the real fell on the result. Sworn in 5 January.',
        'Jun 2027 · Mexico | Midterms on 6 June: all 500 deputies and 17 governorships.',
        'Oct 2027 · Argentina | General election on 24 October; PASO primaries on 8 August unless suspended.'),
  lines('NPR · Chile | https://www.npr.org/2026/03/11/nx-s1-5743653/chile-turns-right-kast-inaugurated-as-nations-most-conservative-leader-since-pinochet',
        'Al Jazeera · Peru | https://www.aljazeera.com/news/2026/7/3/keiko-fujimori-officially-declared-winner-of-peru-presidential-race',
        'Al Jazeera · Colombia | https://www.aljazeera.com/news/2026/6/22/far-right-de-la-espriella-elected-colombia-president-whats-next',
        'Andina · Lima | https://andina.pe/Ingles/noticia-peru-jeanette-alonzo-proclaimed-limas-mayor-for-20272030-1101387.aspx',
        'Brazil TSE · result | https://www.tse.jus.br/comunicacao/noticias/2026/Outubro/presidente-do-tse-anuncia-reeleicao-de-lula-e-faz-balanco-do-2o-turno-das-eleicoes-2026',
        'Mexico News Daily · 2027 cycle | https://mexiconewsdaily.com/politics/mexicos-2027-election-cycle-has-begun-what-to-know/',
        'La Nación · Argentina 2027 | https://www.lanacion.com.ar/politica/elecciones-2027-cuando-se-vota-para-presidente-en-la-argentina-nid03082026/')),
 ('Elections', '2026 results: Europe', '',
  'Populist parties gained across Santander’s European markets in 2026: the AfD won its first German state, Reform UK took over 1,000 council seats, '
  'and Vox became kingmaker in Andalusia before the PP won Spain’s general election. Portugal elected a Socialist president. '
  'France (no Santander presence) votes for president on 18 April and 2 May 2027; Poland holds parliamentary elections by 11 November 2027.',
  lines('Germany | AfD 43.8% in Saxony-Anhalt (6 Sep)', 'UK | Reform +1,000 council seats (7 May)', 'Portugal | Seguro about two-thirds (8 Feb)', 'France | presidential, 18 Apr / 2 May 2027'),
  lines('8 Feb · Portugal | Socialist Seguro beat Chega’s Ventura in the presidential run-off.',
        '8 Mar · Germany | Baden-Württemberg: Greens 30.2%, CDU 29.7%, AfD 18.8%.',
        '22 Mar · Germany | Rhineland-Palatinate: CDU 31.0%; AfD a western record of 19.5%.',
        '22 Mar · France | Municipal run-offs: Socialist Grégoire won Paris; the far right took Nice.',
        '7 May · UK | Reform gained over 1,000 English council seats; Plaid Cymru first in Wales; SNP kept Scotland as a minority.',
        '20 Jul · UK | Andy Burnham succeeded Keir Starmer as prime minister.',
        '9 Dec · France | The joint committee on the 2027 budget failed; PM Lecornu faces a divided parliament.',
        '17 May · Spain | Andalusia: PP 53 seats, short of a majority.',
        '6 Sep · Germany | Saxony-Anhalt: AfD first for the first time (43.8%), short of a majority.',
        '20 Sep · Germany | Berlin: the Left first (25.7%); AfD led Mecklenburg-Vorpommern.',
        'Apr 2027 · France | Presidential election 18 April, run-off 2 May; Macron cannot stand.',
        'Nov 2027 · Poland | Parliamentary election by 11 November.'),
  lines('Bloomberg · Portugal | https://www.bloomberg.com/news/articles/2026-02-08/portugal-elects-seguro-as-president-beating-far-right-leader',
        'Baden-Württemberg · result | https://www.baden-wuerttemberg.de/de/service/presse/pressemitteilung/pid/vorlaeufiges-amtliches-ergebnis-der-landtagswahl-2026',
        'Euronews · Rhineland-Palatinate | https://euronews.com/2026/03/22/election-in-rhineland-palatinate-afd-achieves-record-result-in-western-germany',
        'PBS (AP) · Paris | https://www.pbs.org/newshour/world/emmanuel-gregoire-becomes-new-mayor-of-paris-succeeding-fellow-socialist-anne-hidalgo',
        'The Irish Times · UK | https://www.irishtimes.com/world/uk/2026/05/08/uk-election-results-latest-news-labour-party-reform-uk-keir-starmer-nigel-farage/',
        'Anadolu Agency · Andalusia | https://www.aa.com.tr/en/europe/spain-s-conservatives-win-andalusia-election-but-lose-absolute-majority/3940880',
        'deutschland.de · Saxony-Anhalt | https://www.deutschland.de/en/news/afd-wins-state-election-in-saxony-anhalt',
        'Axios · Berlin | https://www.axios.com/2026/09/21/germany-election-results-afd-merz',
        'info.gouv.fr · France 2027 | https://www.info.gouv.fr/actualite/presidentielle-2027-date-a-retenir-et-informations-cles',
        'PolitPro · Poland | https://politpro.eu/en/poland/election/parliament/2027-11-11',
        'CNBC · UK prime minister | https://www.cnbc.com/2026/07/20/uk-prime-minister-burnham-trump-poverty-stricken-disaster.html',
        'Sénat · France budget | https://www.senat.fr/salle-de-presse/communiques-de-presse/presse/09-12-2026/budget-2027-malgre-lechec-de-la-cmp-les-choix-courageux-du-senat-doivent-desormais-guider-le-gouvernement.html')),
]

# Event ID, title, display title, brief, type, date, end date, date label, place, source, sources
EVENTS = [
 ('E38', 'US federal funding deadline: some Democrats want limits on Iran-war spending attached to any stopgap bill',
  'US funding deadline (Iran-war limits)',
  'Jeffries and Schumer back ending the war but have not said whether they would hold up a stopgap bill.',
  'Negotiation & agreement deadlines · deadline', '2026-12-11', '', '11 Dec', 'United States', 'The Intercept',
  'The Intercept | https://theintercept.com/2026/12/03/schumer-jeffries-iran-war-end/'),
 ('E39', 'Israel: latest date to form a government if the President grants the 14-day extension (TBC)',
  'Israel government-formation deadline (TBC)',
  'The 6 December deadline can be extended by 14 days; a caretaker Netanyahu government keeps war powers until a new one is sworn in.',
  'Elections · expected', '2026-12-20', '', '20 Dec (TBC)', 'Israel', 'The National',
  'The National | https://www.thenationalnews.com/news/mena/2026/11/25/israeli-opposition-divided-as-deadline-looms-to-form-government/'),
 ('E40', 'US House: joint resolution directing an end to hostilities with Iran expected early in the new Congress (date TBC)',
  'House Iran war-powers resolution (TBC)',
  'Jeffries says Democrats will put the resolution on the president’s desk; a veto is expected.',
  'War milestones · expected', '2027-01-06', '', 'Early Jan 2027 (TBC)', 'United States', 'CBS News',
  'CBS News | https://cbsnews.com/news/iran-war-democrats-congress-trump/'),
]
SUMMARY = ('topic_summary_geopolitics',
 'The US–Iran war is the main geopolitical risk: talks are stalled, Gulf shipping is attacked almost daily and Brent is near $91. '
 'Two political dates can shift it: Democrats take Congress on 3 January, and Israel’s caretaker government may strike Iran again. '
 'Exposure for Santander markets runs through energy prices and shipping costs. Elections: Spain’s investiture is due in January; France (18 April), '
 'Mexico (6 June) and Argentina (24 October) vote in 2027.',
 'Executive summary at the top of the Geopolitics page (topic_summary_<topic> works for any topic)')
H_BR = ['Group', 'Title', 'Tone', 'Summary', 'Metrics', 'Facts', 'Sources']
H_EV = ['Event ID', 'Record Status', 'Title', 'Display Title', 'Brief', 'Type', 'Date', 'End Date', 'Time', 'Date Label', 'Place', 'Source', 'Sources', 'Linked Signal', 'Extra Topics', 'Region']


def main():
    book = u.read_xlsx(WB)
    B = book['Briefs']; assert [str(x) for x in B[0]][:len(H_BR)] == H_BR, B[0]
    for b in BRIEFS:
        for f in b[5].split('\n'): assert ' | ' in f and ' · ' in f.split(' | ')[0], f
        for s in b[6].split('\n'): assert ' | http' in s, s
        row = list(b); hit = [r for r in B[1:] if str(r[1]) == b[1]]
        if hit: hit[0][:len(row)] = row
        else:
            last = max([i for i, r in enumerate(B) if i and str(r[0]) == b[0]] or [len(B) - 1])
            B.insert(last + 1, row)
    E = book['Events']; assert [str(x) for x in E[0]][:len(H_EV)] == H_EV, E[0]
    for (i, t, dt, br, ty, d, end, lab, place, src, srcs) in EVENTS:
        row = [i, 'active', t, dt, br, ty, d, end, '', lab, place, src, srcs, '', 'Geopolitics', '']
        hit = [r for r in E[1:] if str(r[0]) == i]
        if hit: hit[0][:len(row)] = row
        else: E.append(row)
    S = book['Settings']; hit = [r for r in S[1:] if str(r[0]) == SUMMARY[0]]
    if hit: hit[0][:3] = list(SUMMARY)
    else: S.append(list(SUMMARY))
    u.write_xlsx(book, WB)
    print('Geopolitics: %d briefs, %d events' % (len(BRIEFS), len(EVENTS)))


if __name__ == '__main__':
    main()
