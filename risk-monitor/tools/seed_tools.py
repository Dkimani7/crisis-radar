#!/usr/bin/env python3
"""Resolution tools applied (Resolution → SRM → Resolution tools). Idempotent; each row carries its source."""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
import update_risk_monitor as u
WB = os.path.join(os.path.dirname(__file__), '..', 'data', 'Risk-Monitor-Data.xlsx')
H = ['Date', 'Bank', 'Country', 'Authority', 'Tools', 'Outcome', 'Detail', 'Source', 'URL']
ROWS = [
 ['2023-03-13', 'Silicon Valley Bank UK', 'United Kingdom', 'Bank of England', 'Sale of business', 'Sold to HSBC UK for £1; deposits protected, no taxpayer support',
  'The Bank of England moved from the insolvency route to resolution because HSBC emerged as the only credible bidder; the sale took effect at 7:00 on 13 March. SVB UK had about £5.5bn of loans and £6.7bn of deposits.', 'Bank of England (s.79A report)',
  'https://www.bankofengland.co.uk/paper/2024/report-under-section-79a-of-the-banking-act-2009-on-the-transfer-of-svb-uk-to-hsbc-uk'],
 ['2022-03-01', 'Sberbank d.d.', 'Croatia', 'SRB with the Croatian National Bank', 'Sale of business', 'Shares transferred to Hrvatska Poštanska Banka',
  'Failing or likely to fail after a rapid liquidity run (27 Feb 2022). Resolution scheme adopted; the bank reopened under its new owner.', 'SRB press release',
  'https://www.srb.europa.eu/en/content/sberbank-europe-ag-croatian-and-slovenian-subsidiaries-resume-operations-after-being-sold'],
 ['2022-03-01', 'Sberbank banka d.d.', 'Slovenia', 'SRB with the Bank of Slovenia', 'Sale of business', 'Sold; resumed operations',
  'Failing or likely to fail (27 Feb 2022). Resolution scheme adopted and the bank sold; the parent Sberbank Europe AG (Austria) went into national insolvency.', 'SRB press release',
  'https://www.srb.europa.eu/en/content/sberbank-europe-ag-croatian-and-slovenian-subsidiaries-resume-operations-after-being-sold'],
 ['2017-06-07', 'Banco Popular Español', 'Spain', 'SRB with FROB', 'Sale of business | Write-down and conversion', 'Shares transferred to Banco Santander for €1',
  'Shares and Additional Tier 1 were written down and Tier 2 converted into new shares, then sold to Santander. Investors lost about €4.2bn. The SRB used the write-down and conversion power, not the bail-in tool. The SRB’s first resolution; EU courts dismissed creditors’ challenges.', 'SRB note on the effects of the decision',
  'https://www.srb.europa.eu/system/files/media/document/note_summarising_effects_07062017.pdf'],
 ['2015-12-20', 'Banif', 'Portugal', 'Banco de Portugal', 'Sale of business | Asset separation', 'Business sold to Santander Totta for €150m; problem assets to Oitante',
  'Santander Totta took over Banif’s business and most assets and liabilities; troubled assets went to Oitante, an asset management vehicle owned by the Resolution Fund and financed by a €746m loan from Santander Totta (since repaid).', 'Banco de Portugal FAQ',
  'https://www.bportugal.pt/sites/default/files/faq_banif_en.pdf'],
 ['2015-03-01', 'Heta Asset Resolution', 'Austria', 'FMA (Austria)', 'Bail-in', 'Moratorium on liabilities, then capital instruments written down',
  'The FMA imposed a moratorium on Heta’s liabilities until 31 May 2016 and wrote relevant capital instruments down to zero. Seen as the first application of the bail-in tool, though not a full BRRD case (no prior resolution plan). Heta was the wind-down unit of Hypo Alpe Adria.', 'Yale Program on Financial Stability',
  'https://newbagehot.yale.edu/node/374'],
 ['2014-08-03', 'Banco Espírito Santo', 'Portugal', 'Banco de Portugal', 'Bridge institution', 'Most of the business moved to Novo Banco, owned by the Resolution Fund',
  'Most assets and liabilities moved to a new bridge bank, Novo Banco, capitalised and owned by the Portuguese Resolution Fund; depositors and senior bondholders protected; problem assets (Espírito Santo Group, BES Angola) left in the residual BES. Approved by the Commission on 4 August.', 'BIS (Banco de Portugal governor’s statement)',
  'https://www.bis.org/review/r140808c.htm'],
]
book = u.read_xlsx(WB)
S = book.get('Resolution tools applied') or [H]
have = {(str(r[0]), str(r[1])) for r in S[1:]}
new = [r for r in ROWS if (r[0], r[1]) not in have]
if new or 'Resolution tools applied' not in book:
    book['Resolution tools applied'] = S + new
    u.write_xlsx(book, WB)
print('Resolution tools applied: added %d rows.' % len(new))
