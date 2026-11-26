#!/usr/bin/env python3
"""Adds the 'Resolved banks' sheet (SRB cases) for Resolution → SRB → Resolved banks. Idempotent.
Sources: SRB cases page and press releases (links in the Source column)."""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
import update_risk_monitor as u
WB = os.path.join(os.path.dirname(__file__), '..', 'data', 'Risk-Monitor-Data.xlsx')
HEAD = ['Date', 'Bank', 'Country', 'Outcome', 'Detail', 'Source']
ROWS = [
 ['2017-06-07', 'Banco Popular Español', 'Spain', 'Resolution', 'The SRB’s first resolution action: shares and capital instruments transferred to Banco Santander.', 'SRB cases | https://www.srb.europa.eu/en/cases'],
 ['2022-03-01', 'Sberbank d.d.', 'Croatia', 'Resolution', 'Failing or likely to fail after a rapid liquidity deterioration (27 Feb 2022). Resolution scheme adopted; shares transferred to Hrvatska Poštanska Banka. Proceedings completed 13 April 2022.', 'SRB decision | https://www.srb.europa.eu/system/files/media/document/2023-12-21_SRB-Non-confidential-version-of-the-resolution-decision-in-respect-of-Sberbank-d.d.pdf'],
 ['2022-03-01', 'Sberbank banka d.d.', 'Slovenia', 'Resolution', 'Failing or likely to fail (27 Feb 2022). Resolution scheme adopted; the bank was sold and resumed operations. The SRB later found no compensation was due to shareholders.', 'SRB press release | https://www.srb.europa.eu/en/content/sberbank-europe-ag-croatian-and-slovenian-subsidiaries-resume-operations-after-being-sold'],
 ['2022-02-27', 'Sberbank Europe AG', 'Austria', 'No resolution action', 'Failing or likely to fail; no resolution action for the Austrian parent, which went into national insolvency proceedings.', 'SRB press release | https://www.srb.europa.eu/en/content/sberbank-europe-ag-croatian-and-slovenian-subsidiaries-resume-operations-after-being-sold'],
]
book = u.read_xlsx(WB)
S = book.get('Resolved banks') or [HEAD]
have = {(str(r[0]), str(r[1])) for r in S[1:]}
new = [r for r in ROWS if (r[0], r[1]) not in have]
if new or 'Resolved banks' not in book:
    book['Resolved banks'] = S + new
    u.write_xlsx(book, WB)
print('Resolved banks: added %d rows.' % len(new))
