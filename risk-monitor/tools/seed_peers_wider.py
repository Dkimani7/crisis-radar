#!/usr/bin/env python3
"""Peer capital: wider peer set for the CET1 view (researched 10 Dec 2026).
Adds Cohort, Framework and Source quality columns, seven more Spanish banks, Intesa Sanpaolo and Nordea,
and ten international banks. International requirements are each bank's current local CET1 requirement,
not an ECB SREP figure. 'Press report' rows were not checked against the bank's own release."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import update_risk_monitor as u
from port630_data import PEER_HEADER, PEER_ROWS  # desk's primary 2027 requirements: Deutsche Bank, Crédit Agricole, BPCE
WB = os.path.join(HERE, '..', 'data', 'Risk-Monitor-Data.xlsx')
NEW_COLS = ['Cohort', 'Framework', 'Source quality']
CNMV_CABK = 'CaixaBank SREP disclosure (CNMV) | https://www.cnmv.es/webservices/verdocumento/ver?t=%7B2c924ab5-749c-4374-b0ef-aff0aaecf0b9%7D'
CNMV_SAB = 'Banco Sabadell SREP disclosure (CNMV) | https://www.cnmv.es/webservices/verdocumento/ver?t=%7Bf37ca786-3927-453b-9508-51624bb4db27%7D'
# id, bank, profile, cet1, as of, req27, req26, p1, p2r, ccb, sys, ccyb, oth, conf, sources, cohort, framework, quality
ROWS = [
 ('caixa', 'CaixaBank', 'O-SII · ES', '12.5', 'Q3 2026 (30 Sep)', '9.47', '9.12', '4.5', '0.98', '2.5', '', '', '1.49',
  'CET1 from the 9M 2026 release, after about −20 bp from the eighth buyback. Requirement and split from the SREP disclosure; other = O-SII and countercyclical buffers combined.',
  'CaixaBank 9M 2026 results | https://www.caixabank.com/en/headlines/news/caixabank-profit-4962-million-september-2026\n' + CNMV_CABK, 'domestic', 'ECB SREP', 'Bank release'),
 ('sab', 'Banco Sabadell', 'O-SII · ES', '13.12', 'Q3 2026, fully loaded', '9.24', '8.92', '4.5', '1.125', '2.5', '0.25', '0.86', '',
  'CET1 from press reports of the 9M 2026 results. Requirement and split from the SREP disclosure.',
  'Ara, Sabadell 9M 2026 | https://en.ara.cat/economy/sabadell-earns-1-376-million-until-september-1-less_1_5893634.html\n' + CNMV_SAB, 'domestic', 'ECB SREP', 'Press report'),
 ('bkt', 'Bankinter', 'O-SII · ES', '13.2', 'Q3 2026 (30 Sep)', '9.06', '8.58', '', '', '', '', '', '',
  'CET1 from the 9M 2026 release. 2027 requirement of 9.06% from a single press report; sources give 8.47%–8.6% for 2026.',
  'Bankinter 9M 2026 results | https://www.bankinter.com/webcorporativa/sala-de-comunicacion/noticias/institucional/bankinter-obtiene-a-septiembre-un-beneficio-de-901-millones-de-euros-un-11-mas-con-mayor-impulso-comercial-y-diversificacion-de-sus-lineas-de-ingresos\nArtículo14, 2027 requirement | https://www.articulo14.es/economia/bankinter-gana-un-11-mas-y-se-acerca-a-otro-record-de-beneficios-con-una-rentabilidad-superior-al-20-20261022.html',
  'domestic', 'ECB SREP', 'Bank release'),
 ('uni', 'Unicaja', 'O-SII · ES', '15.5', 'Q3 2026', '9.07', '', '', '', '', '', '', '',
  'CET1 from press reports of the Q3 results (one report gives 15.4% fully loaded). 2027 requirement as reported from the CNMV filing.',
  'Finimize, Unicaja Q3 2026 | https://finimize.com/content/unicajas-q3-profit-rose-10-on-strong-lending\nDemócrata, 2027 requirement | https://www.democrata.es/en/economy/the-ecb-tightens-the-capital-required-from-caixabank-and-unicaja-due-to-the-increase-in-the-countercyclical-buffer/',
  'domestic', 'ECB SREP', 'Press report'),
 ('aba', 'Abanca', 'O-SII · ES', '13.3', 'Q3 2026', '8.95', '8.43', '', '', '', '', '', '',
  'CET1 from press reports of the 9M 2026 results. 2027 requirement raised by 52 bp for the countercyclical buffer.',
  'Abanca 9M 2026 (press) | https://ecosistemastartup.com/abanca-gana-579me-hasta-septiembre-un-136-menos/\nDemócrata, 2027 requirement | https://www.democrata.es/en/economy/the-ecb-raises-abanca-s-capital-requirements-for-2027/',
  'domestic', 'ECB SREP', 'Press report'),
 ('kut', 'Kutxabank', 'O-SII · ES', '21.3', 'H1 2026 (30 Jun), phased-in', '8.76', '', '', '', '', '', '', '',
  'Latest CET1 found is June 2026; the September figure was not found. 2027 requirement as reported.',
  'El Español, Kutxabank H1 2026 | https://www.elespanol.com/invertia/empresas/banca/20260723/kutxabank-aumenta-beneficio-millones-primer-semestre/1003744332069_0.html\nDemócrata, 2027 requirement | https://www.democrata.es/en/economy/kutxabank-exceeds-the-capital-requirements-set-by-the-ecb-for-2027/',
  'domestic', 'ECB SREP', 'Press report'),
 ('iber', 'Ibercaja', 'ES', '14.1', 'Q3 2026, fully loaded', '8.98', '', '', '', '', '', '', '',
  'CET1 from press reports of the 9M 2026 results. 2027 requirement raised by about 50 bp for the countercyclical buffer.',
  'Alicante Plaza, Ibercaja 9M 2026 | https://alicanteplaza.es/alicanteplaza/mercados/el-beneficio-de-ibercaja-crece-un-87-hasta-septiembre-tras-ganar-294-millones\nDemócrata, 2027 requirement | https://www.democrata.es/en/economy/the-ecb-raises-ibercaja-s-minimum-capital-requirements-by-half-a-point-due-to-the-countercyclical-buffer/',
  'domestic', 'ECB SREP', 'Press report'),
 ('isp', 'Intesa Sanpaolo', 'O-SII · IT', '13.1', 'Q3 2026 (30 Sep)', '', '9.97', '', '', '', '', '', '',
  'CET1 after deducting the 9M accrual for distribution (about 13.8% including DTA absorption). Requirement shown is for 2026.',
  'Intesa Sanpaolo results at 30 September 2026 | https://group.intesasanpaolo.com/en/investor-relations/press-releases/2026/11/20261103-ris3q26-uk',
  'europe', 'ECB SREP', 'Bank release'),
 ('nda', 'Nordea', 'O-SII · FI', '15.8', 'Q3 2026 (30 Sep)', '', '13.9', '', '', '', '', '', '',
  'Requirement in force in Q3 2026, including Nordic systemic and countercyclical buffers. P2R in CET1 rises from 0.90% to 0.96% from 2027.',
  'Nordea Q3 2026 results | https://www.finanznachrichten.de/nachrichten-2026-10/69842506-nordea-bank-abp-third-quarter-results-2026-008.htm\nNordea P2R from 2027 | https://www.nordea.com/en/press/2026-11-19/nordeas-pillar-2-capital-requirement-to-increase-to-1.70',
  'europe', 'ECB SREP', 'Bank release'),
 ('jpm', 'JPMorgan Chase', 'G-SIB · US', '13.9', 'Q3 2026, standardized', '', '11.5', '', '', '', '', '', '',
  'Current standardized CET1 requirement including buffers (stress capital buffer 2.5%, unchanged to 30 Sep 2027).',
  'JPMorgan Chase Q3 2026 earnings | https://www.jpmorganchase.com/content/dam/jpmc/jpmorgan-chase-and-co/investor-relations/documents/quarterly-earnings/2026/3rd-quarter/6c1f8114-1be4-4174-8292-f75bbb59bc21.pdf\nJPMorgan Chase capital actions | https://www.jpmorganchase.com/ir/news/2026/jpmc-dividend-increase-common-share-repurchase',
  'international', 'US Federal Reserve', 'Bank release'),
 ('bac', 'Bank of America', 'G-SIB · US', '10.9', 'Q3 2026, standardized', '', '', '', '', '', '', '', '',
  'CET1 from call coverage. Stress capital buffer stays 2.5% until October 2027; the full requirement was not confirmed.',
  'Q3 2026 call transcript | https://www.tradingkey.com/news/transcripts/262216998-tradingkey\nFederal Reserve SCB letter | https://www.federalreserve.gov/supervisionreg/files/2026-scb-actions-bank-of-america.pdf',
  'international', 'US Federal Reserve', 'Press report'),
 ('c', 'Citigroup', 'G-SIB · US', '12.8', 'Q3 2026, standardized', '', '11.6', '', '', '', '', '', '',
  'Requirement 11.6% = 4.5% minimum + 3.5% G-SIB surcharge + 3.6% stress capital buffer (10-Q); CFO cited about 120 bp above minimum.',
  'Citi Q3 2026 earnings | https://www.citigroup.com/rcs/citigpa/storage/public/Earnings/Q32026/2026psqtr3rslt.pdf\nCiti Q3 2026 transcript | https://www.citigroup.com/rcs/citigpa/storage/public/Earnings/Q32026/3q26-citigroup-earnings-transcript.pdf',
  'international', 'US Federal Reserve', 'Bank release'),
 ('wfc', 'Wells Fargo', 'G-SIB · US', '10.0', 'Q3 2026, standardized', '', '', '', '', '', '', '', '',
  'CET1 from press coverage of the Q3 results (target range 10%–10.5%). Current requirement not confirmed.',
  'Family Wealth Report, Wells Fargo Q3 2026 | https://www.familywealthreport.com/article.php/Wells-Fargo-Wealth-Management-Revenue-Rises-In-Q3-2026\nWells Fargo Q3 2026 10-Q | https://www.wellsfargo.com/assets/pdf/about/investor-relations/sec-filings/2026/third-quarter-10q.pdf',
  'international', 'US Federal Reserve', 'Press report'),
 ('gs', 'Goldman Sachs', 'G-SIB · US', '12.4', 'Q3 2026, standardized', '', '11.4', '', '', '', '', '', '',
  'CET1 from results coverage; standardized requirement of 11.4% from the June 2026 stress-test statement.',
  'Goldman Sachs 2026 CCAR statement | https://www.goldmansachs.com/pressroom/press-releases/2026/gs-statement-on-comprehensive-capital-analysis-and-review-2026-results\nQ3 2026 earnings review | https://finsee.ai/earnings/gs/2026/q3/en/',
  'international', 'US Federal Reserve', 'Press report'),
 ('ms', 'Morgan Stanley', 'G-SIB · US', '14.9', 'Q3 2026, standardized', '', '', '', '', '', '', '', '',
  'CEO cited about 300 bp of excess CET1; the requirement itself is not stated in the release.',
  'Morgan Stanley Q3 2026 earnings release | https://www.sec.gov/Archives/edgar/data/0000895421/000089542126000288/a3q26msearningsrelease.htm',
  'international', 'US Federal Reserve', 'Bank release'),
 ('hsbc', 'HSBC', 'G-SIB · UK', '13.9', 'Q3 2026 (30 Sep)', '', '', '', '', '', '', '', '',
  'Medium-term target range 14%–14.5%. PRA requirement not published in the Q3 update.',
  'HSBC 3Q 2026 update | https://www.hsbc.com/investors/results-and-announcements/all-reporting/3q-2026-quick-read',
  'international', 'UK PRA', 'Bank release'),
 ('barc', 'Barclays', 'G-SIB · UK', '14.2', 'Q3 2026 (30 Sep)', '', '', '', '', '', '', '', '',
  'CET1 from a Q3 2026 call transcript. PRA requirement not confirmed.',
  'Barclays Q3 2026 transcript | https://www.roic.ai/quote/BCS/transcripts/2026-year/3-quarter',
  'international', 'UK PRA', 'Press report'),
 ('lloy', 'Lloyds Banking Group', 'O-SII · UK', '13.3', 'Q3 2026 (30 Sep)', '', '', '', '', '', '', '', '',
  'Target to pay down to about 13.0%. PRA requirement not published in the statement.',
  'Lloyds Q3 2026 interim management statement | https://www.lloydsbankinggroup.com/assets/pdfs/investors/financial-performance/lloyds-banking-group-plc/2026/q3/2026-lbg-q3-ims.pdf',
  'international', 'UK PRA', 'Bank release'),
 ('ubs', 'UBS', 'G-SIB · CH', '14.7', 'Q3 2026 (30 Sep)', '', '', '', '', '', '', '', '',
  'Guidance about 14%. Swiss parliament is debating capitalisation of foreign subsidiaries (UBS estimate about USD 16bn more).',
  'UBS Q3 2026 report (6-K) | https://www.sec.gov/Archives/edgar/data/0001610520/000161052026000106/edgar3q26ubsgroup.htm',
  'international', 'FINMA', 'Bank release'),
 ('itau', 'Itaú Unibanco', 'D-SIB · BR', '12.7', 'Q3 2026 (30 Sep)', '', '', '', '', '', '', '', '',
  'Up from 12.3% in June. Internal reference 11.5% (single source); BCB requirement not shown.',
  'Seu Dinheiro, Itaú 3T26 | https://www.seudinheiro.com/2026/empresas/itau-itub4-com-lucro-roe-rentabilidade-banco-balanco-do-3t26-miql/',
  'international', 'BCB', 'Press report'),
]
COHORT = {'bbva': 'domestic europe', 'bnp': 'europe', 'sg': 'europe', 'ucg': 'europe', 'ing': 'europe',
          'db': 'europe', 'ca': 'europe', 'bpce': 'europe', 'san': ''}


def main():
    book = u.read_xlsx(WB)
    C = book['Peer capital']; h = C[0]
    for c in NEW_COLS:
        if c not in h: h.append(c)
    for r in C[1:]: r += [''] * (len(h) - len(r))
    ix = {c: h.index(c) for c in h}
    for r in C[1:]:
        if r[ix['Bank ID']] in COHORT:
            r[ix['Cohort']] = COHORT[r[ix['Bank ID']]]; r[ix['Framework']] = 'ECB SREP'
            if not r[ix['Source quality']]: r[ix['Source quality']] = 'Bank release'
    for r in C[1:]:
        d = PEER_ROWS.get(r[ix['Bank ID']])
        if d:
            for c, v in zip(PEER_HEADER, d):
                if c in ix: r[ix[c]] = v
    have = {r[ix['Bank ID']]: r for r in C[1:]}
    cols = ['Bank ID', 'Bank', 'Profile', 'CET1 %', 'CET1 as of', 'CET1 requirement 2027 %', 'CET1 requirement 2026 %', 'Pillar 1 %',
            'P2R in CET1 %', 'Conservation buffer %', 'G-SIB / O-SII %', 'Countercyclical %', 'Systemic risk / other %',
            'Confidence', 'Sources', 'Cohort', 'Framework', 'Source quality']
    for vals in ROWS:
        row = have.get(vals[0]) or [''] * len(h)
        for c, v in zip(cols, vals): row[ix[c]] = v
        row[ix['Santander']] = 'FALSE'
        if vals[0] not in have: C.append(row)
    u.write_xlsx(book, WB)
    print('Peer capital: %d banks' % (len(C) - 1))


if __name__ == '__main__':
    main()
