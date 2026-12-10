#!/usr/bin/env python3
"""Elections in Santander markets, and France (no Santander presence, but relevant): researched 10 Dec 2026.

1. "Events" sheet: upcoming election checkpoints (type "Elections"), shown in the Calendar and the Geopolitics checkpoints.
2. "2026 Signals" archive: 2026 results not yet recorded (category Geopolitics, sub-category Election), each with its source.
   Results already in the archive (US midterms, Brazil run-off) and the Spanish general election (edition signal R85) are not
   repeated; the US midterm row gets a source check (NPR, from AP race calls).
Idempotent: events are matched by Event ID, archive rows by headline."""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
import update_risk_monitor as u
WB = os.path.join(os.path.dirname(__file__), '..', 'data', 'Risk-Monitor-Data.xlsx')

# Event ID, title, display title, brief, type, date, end date, date label, place, source, sources (label | url)
EVENTS = [
 ('E30', 'US: new Congress convenes with Democratic majorities in both chambers', 'US Congress convenes (Democratic control)',
  'Democrats won the House and the Senate on 3 November; divided government with the White House from January.',
  'Elections · scheduled', '2027-01-03', '', '3 Jan 2027', 'United States', 'NPR',
  'NPR | https://www.kut.org/politics/2026-11-04/democrats-win-full-control-of-congress-ushering-in-a-new-era-of-divided-government'),
 ('E31', 'Brazil: Lula sworn in for a fourth term', 'Lula sworn in (Brazil)',
  'Won the 25 October run-off with about 51.8% against Flávio Bolsonaro; the real fell on the result.',
  'Elections · scheduled', '2027-01-05', '', '5 Jan 2027', 'Brazil', 'Al Jazeera',
  'Al Jazeera | https://aljazeera.com/news/2026/10/26/lula-holds-off-far-right-with-victory-in-brazil-presidential-election'),
 ('E32', 'Peru: new regional and municipal authorities take office, including Lima mayor Jeanette Alonzo', 'Peru local authorities take office',
  'Renovación Popular won Lima on 4 October; López Aliaga was barred from the post and Alonzo proclaimed mayor on 25 November.',
  'Elections · scheduled', '2027-01-01', '', '1 Jan 2027', 'Peru', 'Andina',
  'Andina | https://andina.pe/Ingles/noticia-peru-jeanette-alonzo-proclaimed-limas-mayor-for-20272030-1101387.aspx'),
 ('E33', 'France: presidential election, first round (run-off 2 May)', 'France presidential election, round 1',
  'Dates set by the Council of Ministers on 1 July 2026; Macron cannot stand. No Santander presence, but a euro-area sovereign and market risk.',
  'Elections · scheduled · Through 2027-05-02', '2027-04-18', '2027-05-02', '18 Apr and 2 May 2027', 'France', 'info.gouv.fr',
  'info.gouv.fr | https://www.info.gouv.fr/actualite/presidentielle-2027-date-a-retenir-et-informations-cles'),
 ('E34', 'Mexico: midterm elections for all 500 deputies and 17 governorships', 'Mexico midterm elections',
  'Morena leads polls (El Financiero: 46%); the INE budget was cut from the 48bn pesos requested.',
  'Elections · scheduled', '2027-06-06', '', '6 Jun 2027', 'Mexico', 'Mexico News Daily',
  'Mexico News Daily | https://mexiconewsdaily.com/politics/mexicos-2027-election-cycle-has-begun-what-to-know/'),
 ('E35', 'Argentina: open primaries (PASO), unless Congress suspends them', 'Argentina PASO primaries (may be suspended)',
  'The government wants the primaries scrapped; the Senate bill had not passed by late November.',
  'Elections · expected', '2027-08-08', '', '8 Aug 2027 (TBC)', 'Argentina', 'Buenos Aires Times',
  'Buenos Aires Times | https://batimes.com.ar/news/argentina/milei-pushes-electoral-overhaul-for-2027-election.phtml'),
 ('E36', 'Argentina: presidential and legislative elections', 'Argentina general election',
  'Milei seeks re-election; Kicillof is the likely Peronist challenger.',
  'Elections · scheduled', '2027-10-24', '', '24 Oct 2027', 'Argentina', 'La Nación',
  'La Nación | https://www.lanacion.com.ar/politica/elecciones-2027-cuando-se-vota-para-presidente-en-la-argentina-nid03082026/'),
 ('E37', 'Poland: parliamentary election (date to be set by the President, by 11 November)', 'Poland parliamentary election (by 11 Nov)',
  'Civic Coalition leads polls ahead of PiS; possible dates run from 17 October to 11 November.',
  'Elections · expected', '2027-11-11', '', 'Oct–Nov 2027 (by 11 Nov)', 'Poland', 'PolitPro',
  'PolitPro | https://politpro.eu/en/poland/election/parliament/2027-11-11'),
]
# date, region, entity, headline, crisis, severity, source, url
RESULTS = [
 ('2026-02-08', 'Portugal', 'António José Seguro / André Ventura', 'Portugal: Socialist Seguro wins the presidential run-off with about two-thirds of the vote against Chega’s Ventura',
  'First Socialist head of state in 20 years; Montenegro’s minority government continues', 'Low', 'Bloomberg', 'https://www.bloomberg.com/news/articles/2026-02-08/portugal-elects-seguro-as-president-beating-far-right-leader'),
 ('2026-03-08', 'Germany', 'Greens / CDU / AfD', 'Baden-Württemberg: Greens narrowly first (30.2%) ahead of the CDU (29.7%); AfD 18.8%',
  'First of five 2026 state votes; pressure on Merz’s coalition', 'Low', 'State of Baden-Württemberg (provisional result)', 'https://www.baden-wuerttemberg.de/de/service/presse/pressemitteilung/pid/vorlaeufiges-amtliches-ergebnis-der-landtagswahl-2026'),
 ('2026-03-11', 'Chile', 'José Antonio Kast', 'Chile: José Antonio Kast sworn in as president, the sharpest shift to the right since 1990',
  'New government pledges a hard line on crime and migration and calls itself an “emergency” government', 'Medium', 'NPR', 'https://www.npr.org/2026/03/11/nx-s1-5743653/chile-turns-right-kast-inaugurated-as-nations-most-conservative-leader-since-pinochet'),
 ('2026-03-22', 'Germany', 'CDU / SPD / AfD', 'Rhineland-Palatinate: CDU wins (31.0%) in an SPD stronghold; AfD record 19.5% in western Germany',
  'SPD losses deepen strain in the federal coalition', 'Low', 'Euronews', 'https://euronews.com/2026/03/22/election-in-rhineland-palatinate-afd-achieves-record-result-in-western-germany'),
 ('2026-03-22', 'France', 'Emmanuel Grégoire / RN', 'France municipal run-offs: Socialist Grégoire wins Paris; the far right takes Nice',
  'Political test ahead of the 2027 presidential election (no Santander presence)', 'Low', 'PBS (AP)', 'https://www.pbs.org/newshour/world/emmanuel-gregoire-becomes-new-mayor-of-paris-succeeding-fellow-socialist-anne-hidalgo'),
 ('2026-05-07', 'United Kingdom', 'Reform UK / Labour / Plaid Cymru / SNP', 'UK elections: Reform gains over 1,000 English council seats; Plaid Cymru first in Wales; SNP keeps Scotland as a minority',
  'Labour’s worst night in Wales; Starmer says he will stay on', 'Medium', 'The Irish Times', 'https://www.irishtimes.com/world/uk/2026/05/08/uk-election-results-latest-news-labour-party-reform-uk-keir-starmer-nigel-farage/'),
 ('2026-05-17', 'Spain', 'PP / PSOE / Vox', 'Andalusia: PP wins 53 seats but loses its absolute majority; PSOE’s worst result; Vox kingmaker',
  'Regional prelude to the 29 November general election', 'Low', 'Anadolu Agency', 'https://www.aa.com.tr/en/europe/spain-s-conservatives-win-andalusia-election-but-lose-absolute-majority/3940880'),
 ('2026-06-24', 'Colombia', 'Abelardo de la Espriella / Iván Cepeda', 'Colombia: Abelardo de la Espriella declared winner of the 21 June presidential run-off (49.7% to 48.7%)',
  'Right-wing outsider succeeds Petro on 7 August after a recount; Petro had questioned the count', 'Medium', 'Al Jazeera', 'https://www.aljazeera.com/news/2026/6/22/far-right-de-la-espriella-elected-colombia-president-whats-next'),
 ('2026-07-03', 'Peru', 'Keiko Fujimori / Roberto Sánchez', 'Peru: Keiko Fujimori proclaimed winner of the 7 June run-off (50.135% to 49.865%)',
  'Sánchez alleged fraud without evidence; Fujimori was due to take office in late July', 'Medium', 'Al Jazeera', 'https://www.aljazeera.com/news/2026/7/3/keiko-fujimori-officially-declared-winner-of-peru-presidential-race'),
 ('2026-09-06', 'Germany', 'AfD', 'Saxony-Anhalt: AfD wins a state election for the first time (43.8%) but short of a majority',
  'Historic AfD result; coalition-building without the AfD becomes harder', 'Medium', 'deutschland.de', 'https://www.deutschland.de/en/news/afd-wins-state-election-in-saxony-anhalt'),
 ('2026-09-20', 'Germany', 'AfD / Die Linke / CDU', 'Berlin and Mecklenburg-Vorpommern: the Left wins Berlin (25.7%); AfD leads in Mecklenburg-Vorpommern',
  'Merz under pressure after a third state defeat; Mecklenburg-Vorpommern figures differ across outlets', 'Medium', 'Axios', 'https://www.axios.com/2026/09/21/germany-election-results-afd-merz'),
 ('2026-10-04', 'Peru', 'Renovación Popular', 'Peru regional and municipal elections: Renovación Popular first in Lima (27.7%); mayor proclaimed 25 November',
  'López Aliaga barred from a second term; Jeanette Alonzo takes office 1 January 2027', 'Low', 'Andina', 'https://andina.pe/Ingles/noticia-peru-jeanette-alonzo-proclaimed-limas-mayor-for-20272030-1101387.aspx'),
]
H_EV = ['Event ID', 'Record Status', 'Title', 'Display Title', 'Brief', 'Type', 'Date', 'End Date', 'Time', 'Date Label', 'Place', 'Source', 'Sources', 'Linked Signal', 'Extra Topics', 'Region']


def main():
    book = u.read_xlsx(WB)
    E = book['Events']; h = [str(x) for x in E[0]]
    assert h[:len(H_EV)] == H_EV, h
    have = {str(r[0]) for r in E[1:]}
    for (i, t, dt, br, ty, d, end, lab, place, src, srcs) in EVENTS:
        row = [i, 'active', t, dt, br, ty, d, end, '', lab, place, src, srcs, '', 'Geopolitics', '']
        if i in have:
            for r in E[1:]:
                if str(r[0]) == i: r[:len(row)] = row
        else:
            E.append(row)
    L = book['2026 Signals']; hl = [str(x) for x in L[0]]
    ix = {c: hl.index(c) for c in hl}
    heads = {str(r[ix['Headline']]).strip() for r in L[1:]}
    nid = max(int(r[0]) for r in L[1:] if str(r[0]).isdigit())
    added = 0
    for (d, reg, ent, head, crisis, sev, src, url) in RESULTS:
        if head in heads: continue
        nid += 1; row = [''] * len(hl)
        for c, v in (('ID', str(nid)), ('Date', d), ('Region', reg), ('Category', 'Geopolitics'), ('Sub-category', 'Election'), ('Entity', ent),
                     ('Headline', head), ('Crisis', crisis), ('Severity', sev), ('Source', src), ('URL', url), ('Verified', 'Yes')):
            row[ix[c]] = v
        L.append(row); added += 1
    for r in L[1:]:   # US midterms: confirmed against NPR (AP race calls)
        if str(r[0]) == '100':
            while len(r) < len(hl): r.append('')
            r[ix['Source check']] = 'NPR (AP race calls)'
            r[ix['Source check URL']] = 'https://www.kut.org/politics/2026-11-04/democrats-win-full-control-of-congress-ushering-in-a-new-era-of-divided-government'
            r[ix['Source check note']] = 'NPR, from AP race calls: Democrats won both chambers on 3 November (early count 54–44 in the Senate).'
    u.write_xlsx(book, WB)
    print('Elections: %d events, %d archive results added' % (len(EVENTS), added))


if __name__ == '__main__':
    main()
