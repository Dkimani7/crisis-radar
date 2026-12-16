#!/usr/bin/env python3
"""Monitored topics inside a briefing (16 Dec 2026): adds the "Part of Briefing" column to the Topics sheet. When the column is
first added, Hormuz shipping is placed under the Middle East conflict briefing (one story, one item: Hormuz is an angle of that
conflict). Idempotent: once the column exists the desk's values are left alone."""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
import update_risk_monitor as u
WB = os.path.join(os.path.dirname(__file__), '..', 'data', 'Risk-Monitor-Data.xlsx')
COL = 'Part of Briefing'
FIRST = {'hormuz shipping': 'Middle East conflict'}


def main():
    book = u.read_xlsx(WB)
    rows = book.get('Topics') or []
    if not rows:
        print('Topic briefing: no Topics sheet.'); return
    had = COL in [str(x).strip() for x in rows[0]]
    if had:
        print('Topic briefing: column already there; nothing to do.'); return
    head = u._head(rows, [COL])
    it, ib = head.index('Topic'), head.index(COL)
    for r in rows[1:]:
        r += [''] * (len(head) - len(r))
        v = FIRST.get(str(r[it]).strip().lower())
        if v:
            r[ib] = v
    book['Topics'] = rows
    u.write_xlsx(book, WB)
    print('Topic briefing: column added; Hormuz shipping placed under Middle East conflict.')


if __name__ == '__main__':
    main()
