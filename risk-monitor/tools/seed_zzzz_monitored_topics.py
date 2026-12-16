#!/usr/bin/env python3
"""Monitored topics (16 Dec 2026): adds the Search Terms and Section columns to the Topics sheet and two starting topics the
desk can edit or retire in the Workshop (Topics). Idempotent: existing topics with these names are left as the desk has them."""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
import update_risk_monitor as u
WB = os.path.join(os.path.dirname(__file__), '..', 'data', 'Risk-Monitor-Data.xlsx')
HEAD = ['Topic', 'Parent Topic', 'Description', 'Status', 'Search Terms', 'Section']
START = [
 ['Spanish payment infrastructure', 'Third parties', 'Card, instant-payment and clearing utilities Santander España shares with the Spanish system.', 'active',
  'Redsys | Bizum | Iberpay | SNCE | Servired | pasarela de pago', 'Shared infrastructure'],
 ['Hormuz shipping', 'Geopolitics', 'Shipping, mine and tanker incidents in and around the Strait of Hormuz, and their effect on oil.', 'active',
  'Hormuz | Strait of Hormuz | tanker | tankers | Musandam', 'Wars & trade'],
]


def main():
    book = u.read_xlsx(WB)
    rows = book.get('Topics') or [HEAD[:]]
    head = u._head(rows, HEAD)
    have = {str(r[head.index('Topic')]).strip().lower() for r in rows[1:] if len(r) > head.index('Topic')}
    for t in START:
        if t[0].lower() not in have:
            r = []
            for c, v in zip(HEAD, t):
                u._set(r, head.index(c), v)
            rows.append(r)
    for r in rows[1:]:
        r += [''] * (len(head) - len(r))
    book['Topics'] = rows
    u.write_xlsx(book, WB)
    print('Monitored topics: %d in the Topics sheet.' % (len(rows) - 1))


if __name__ == '__main__':
    main()
