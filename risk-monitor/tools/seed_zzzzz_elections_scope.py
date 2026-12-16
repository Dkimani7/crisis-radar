#!/usr/bin/env python3
"""Key topics › Geopolitics › Elections keeps election items only (desk feedback, 16 Dec 2026).
"Santander footprint: political and banking risk" was a bank-tax and policy watch (Spain levy, UK surcharge, Brazil CSLL,
Argentina BCRA law, Colombia surcharge, Chile CMF consultation). It is not geopolitics, so the brief is removed. Nothing is lost:
each item is already a dated row in the 2026 archive (All Signals; Policy items also feed Regulatory Radar) or a Calendar date:
Spain levy R431 · Brazil CSLL R460/R470 · Argentina R459 · Colombia R462 · Chile R464 · France R461 · Peru R463 · UK surcharge E42.
Runs after seed_zz_desk_630.py, which restores the desk's Briefs sheet. Idempotent."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import update_risk_monitor as u
WB = os.path.join(HERE, '..', 'data', 'Risk-Monitor-Data.xlsx')
OUT = 'Santander footprint: political and banking risk'


def main():
    book = u.read_xlsx(WB)
    B = book['Briefs']
    keep = [B[0]] + [r for r in B[1:] if str(r[1]) != OUT]
    if len(keep) != len(B):
        book['Briefs'] = keep
        u.write_xlsx(book, WB)
    print('Elections scope: %d brief(s) removed' % (len(B) - len(keep)))


if __name__ == '__main__':
    main()
