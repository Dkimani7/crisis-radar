#!/usr/bin/env python3
"""10 Dec 2026 desk edits (Risk-Monitor_630): one Middle East conflict brief and signal (R83 folded into R82),
primary 2027 CET1 requirements for Deutsche Bank, Crédit Agricole and BPCE, SRB board member, SSM evidence date.
Rows come from tools/port630_data.py, a copy of the desk-edited sheets (R83 dropped: its story is in R82 and the 2026 archive).
Named to run after the other seeds, which would otherwise restore the three separate Middle East briefs.
Peer capital rows (primary 2027 requirements) are applied by seed_peers_wider.py."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import update_risk_monitor as u
WB = os.path.join(HERE, '..', 'data', 'Risk-Monitor-Data.xlsx')


def main():
    book = u.read_xlsx(WB)
    from port630_data import SHEETS as rows
    for sheet, data in rows.items():
        assert book[sheet][0][:len(data[0])] == data[0][:len(book[sheet][0])], sheet
        book[sheet] = data
    for r in book['Settings']:
        if r and r[0] == 'ssm_reviewed': r[1] = '10 December 2026'
    u.write_xlsx(book, WB)
    print('630 port: %d sheets' % len(rows))


if __name__ == '__main__':
    main()
