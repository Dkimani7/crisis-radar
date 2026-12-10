#!/usr/bin/env python3
"""MREL and TLAC peers (Capital → MREL and TLAC → Peers). Replaces the 'MREL peers' sheet. Sourced; figures as each source states them.
Requirement is shown including the combined buffer requirement (CBR) where the source gives the CBR separately."""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
import update_risk_monitor as u
WB = os.path.join(os.path.dirname(__file__), '..', 'data', 'Risk-Monitor-Data.xlsx')
H = ['Bank', 'Cohort', 'Santander', 'Framework', 'Date', 'Ratio % RWAs', 'Requirement % RWAs', 'Requirement basis',
     'Ratio % leverage', 'Requirement % leverage', 'Source quality', 'Note', 'Sources']
P3 = 'https://www.santander.com/content/dam/santander-com/en/documentos/informe-con-relevancia-prudencial/2026/irp-2026-Informe-1Q26-en.pdf'
ROWS = [
 ['Santander', 'domestic', 'TRUE', 'MREL', '2026-03-31', '40.9', '35.6', 'Including 4.4% CBR, binding from 14 April 2026', '15.4', '11.9', 'Bank',
  'Resolution group. Requirement communicated by Banco de España in April 2026.', 'Santander Pillar 3 Q1 2026 | ' + P3],
 ['BBVA', 'domestic europe', '', 'MREL', '2025-12-31', '28.89', '27.66', '23.94% plus 3.72% CBR, from 14 April 2026', '', '8.96', 'Bank',
  'European resolution group (multiple point of entry). Ratio at December 2025; requirement notified April 2026. Subordination 13.50% of RWAs.',
  'BBVA · MREL requirement (14 Apr 2026) | https://shareholdersandinvestors.bbva.com/wp-content/uploads/2026/04/MREL-Requirement_ENG.pdf\nBBVA · new MREL requirement | https://www.bbva.com/en/economy-and-finance/bbva-significantly-exceeds-its-new-mrel-requirement/'],
 ['CaixaBank', 'domestic europe', '', 'MREL', '2026-09-30', '27.3', '', '', '', '', 'Bank',
  'Total MREL ratio from the 3Q 2026 financial report. The 2026 requirement was not found in the public sources checked.',
  'CaixaBank · 3Q 2026 financial report | https://www.caixabank.com/StaticFiles/pdfs/261030_OIR_Informe_Financiero_3T26_es.pdf'],
 ['Bankinter', 'domestic', '', 'MREL', '2025-12-31', '25.67', '', '', '', '', 'Bank',
  'Subordinated MREL 21.81%. The SRB updated the requirement in January 2026; the new level was not found in the public sources checked.',
  'Bankinter · Annual report 2025, own funds | https://www.bankinter.com/www/webcorp/swf/memoria2025/en/shareholders-equity.html'],
 ['BNP Paribas', 'europe', '', 'MREL', '2026-03-31', '29.7', '27.19', '22.32% plus 4.87% CBR (31 Mar 2026)', '', '5.91', 'Bank',
  'Subordinated MREL 26.6% against 13.50% plus CBR.',
  'BNP Paribas · 2026 MREL requirements notification (5 May 2026) | https://invest.bnpparibas/en/document/2026-mrel-requirements-notification'],
 ['UniCredit', 'europe', '', 'MREL', '2025-12-31', '30.6', '27.54', '22.67% plus 4.87% CBR, from 1 April 2026', '10.0', '6.0', 'Bank',
  'Ratio at December 2025; requirement effective 1 April 2026.',
  'UniCredit · above MREL requirements (1 Apr 2026) | https://www.emarketstorage.it/sites/default/files/comunicati/2026-04/20260401_181085.pdf'],
 ['Intesa Sanpaolo', 'europe', '', 'MREL', '2026-09-30', '37.0', '26.1', 'As stated by the bank', '', '', 'Bank',
  'Subordination 23.1% against 18%. Excluding 9M 2026 net income: 36.8% and 23.0%.',
  'Intesa Sanpaolo · results at 30 September 2026 | https://group.intesasanpaolo.com/en/investor-relations/press-releases/2026/11/20261103-ris3q26-uk'],
 ['Groupe BPCE', 'europe', '', 'MREL', '2026-06-30', '33.2', '27.77', 'Total MREL as stated by BPCE; subordinated 24.44%', '', '7.77', 'Press reprint',
  'TLAC 27.8% at June 2026 against 22.40% from 1 July 2026. Leverage requirement shown is the subordinated one. Includes novobanco from Q2 2026.',
  'Groupe BPCE · annual MREL update (May 2026) | https://newsroom-en.groupebpce.fr/news/annual-update-of-groupe-bpces-mrel-requirements-230e-53927.html\nLe Soleil · BPCE Q2 2026 results (reprint) | https://www.lesoleil.com/communiques-de-presse/2026/08/04/bpce-resultats-du-2e-trimestre-et-du-1er-semestre-2026-VZWGHX6XZZDWNOPR7SHQ4JBUHI/'],
 ['Société Générale', 'europe', '', 'TLAC', '2026-09-30', '30.1', '22.38', 'TLAC requirement as stated', '8.2', '6.75', 'Press reprint',
  'TLAC 29.7% at March 2026 against 22.4% (Pillar 3).',
  'Taiwan News · SG Q3 2026 release (reprint) | https://www.taiwannews.com.tw/en/news/6467837\nSociété Générale · Pillar 3 at 31 March 2026 | https://www.societegenerale.com/sites/default/files/documents/2026-05/pillar-3-31032026.pdf'],
 ['JPMorgan Chase', 'international', '', 'US TLAC', '2026-09-30', '27.5', '23.0', 'External TLAC, including buffers', '10.1', '8.8', 'Bank',
  'Surplus $97.6bn. Eligible long-term debt 11.7% against 10.5%.',
  'JPMorgan Chase · 10-Q Q3 2026 | https://www.sec.gov/Archives/edgar/data/0000019617/000162828026069523/jpm-20260930.htm'],
 ['Citigroup', 'international', '', 'US TLAC', '2026-09-30', '26.3', '22.5', 'External TLAC, including 2.0% G-SIB surcharge', '9.6', '8.5', 'Bank',
  'Binding constraint is long-term debt to leverage exposure (surplus $33bn).',
  'Citigroup · 10-Q Q3 2026 | https://www.sec.gov/Archives/edgar/data/0000831001/000083100126000056/c-20260930.htm'],
 ['Barclays', 'international', '', 'UK MREL', '2026-09-30', '35.2', '30.5', 'Excluding the confidential PRA buffer, as stated', '', '', 'Bank',
  'Requirement stated as 25.5% at June 2026 and 30.5% at September 2026; the reason for the change was not found in the sources checked.',
  'Barclays · Q3 2026 results announcement | https://www.sec.gov/Archives/edgar/data/0000312069/000031206926000240/bplcq326resultsannouncement.htm'],
]
book = u.read_xlsx(WB)
new = [H] + ROWS
if book.get('MREL peers') != new:
    book['MREL peers'] = new; u.write_xlsx(book, WB); print('MREL peers: %d banks.' % len(ROWS))
else:
    print('MREL peers: unchanged.')
