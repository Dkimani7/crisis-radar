#!/usr/bin/env python3
"""Recovery items for S&R News → Recovery (recovery plans, indicators, early intervention, failing or likely to fail). Idempotent; sourced."""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
import update_risk_monitor as u
WB = os.path.join(os.path.dirname(__file__), '..', 'data', 'Risk-Monitor-Data.xlsx')
H = ['Date', 'Topic', 'Title', 'Detail', 'Authority', 'Source', 'URL']
ROWS = [
 ['2026-06-26', 'Recovery indicators and stress', 'EBA revised SREP guidelines: recovery-plan assessment now feeds capital and liquidity scores',
  'Under EBA/GL/2026/06 the outcome of the recovery planning assessment feeds the assessment of capital and liquidity adequacy through overall recovery capacity (ORC), as well as governance; supervisors consider the liquidity ORC score when setting the liquidity and funding score.', 'EBA', 'EBA final report (EBA/GL/2026/06)',
  'https://www.eba.europa.eu/sites/default/files/2026-06/fd5fbfa1-2efb-4122-8e91-4831469d8150/Final%20Report%20on%20revised%20SREP%20and%20supervisory%20stress%20testing%20Guidelines.pdf'],
 ['2026-04-30', 'Recovery plans', 'EBA report on recovery-plan dry runs',
  'EBA/REP/2026/09: most banks that ran dry runs identified lessons and areas to improve. The EBA’s 2026 supervisory convergence priorities flag the usability and testing of recovery plans.', 'EBA', 'EBA report on recovery plan dry runs',
  'https://www.eba.europa.eu/sites/default/files/2026-04/cb94cd83-a778-450b-b61d-5758dfe55e93/Report%20on%20recovery%20plans%20dry%20runs.pdf'],
 ['2026-04-13', 'Recovery plans', 'EBA recommendations on the coverage of entities in a group recovery plan',
  'Recommendations on which group entities a group recovery plan must cover.', 'EBA', 'EBA recovery page', 'https://eba.europa.eu/regulation-and-policy/recovery'],
 ['2026-02-20', 'Failing or likely to fail', 'ECB explainer on “failing or likely to fail” updated',
  'A bank is failing or likely to fail when it is no longer financially sound and may need resolution or liquidation. The ECB assesses the banks it supervises directly; the SRB can also make the determination. It does not automatically lead to resolution; deposits are covered up to €100,000.', 'ECB Banking Supervision', 'ECB Banking Supervision',
  'https://www.bankingsupervision.europa.eu/about/banking-supervision-explained/html/banks_failing.en.html'],
 ['2023', 'Recovery indicators and stress', 'EBA guidelines on overall recovery capacity (EBA/GL/2023/06), the standing framework',
  'How supervisors score a bank’s overall recovery capacity from its recovery options, scenarios and indicators; applied by national supervisors (e.g. CSSF circular 24/851).', 'EBA', 'CSSF circular 24/851', 'https://www.cssf.lu/wp-content/uploads/cssf24_851eng.pdf'],
]
book = u.read_xlsx(WB)
S = book.get('Recovery items') or [H]
have = {(str(r[0]), str(r[2])) for r in S[1:]}
new = [r for r in ROWS if (r[0], r[2]) not in have]
if new or 'Recovery items' not in book:
    book['Recovery items'] = S + new
    u.write_xlsx(book, WB)
print('Recovery items: added %d rows.' % len(new))
