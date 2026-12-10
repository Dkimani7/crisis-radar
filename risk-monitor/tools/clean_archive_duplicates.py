#!/usr/bin/env python3
"""Remove exact repeats from the "2026 Signals" archive: same Headline and same URL, or the same story re-worded (same URL and date, mostly the same headline words). The better-verified row is kept
(Verified starting "Yes" beats "Unverified"; otherwise the first); a desk source check on a dropped row is moved onto the kept row. Allowed: one rating action listed for two different banks.
Idempotent: a second run removes nothing."""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
import update_risk_monitor as u
WB = os.path.join(os.path.dirname(__file__), '..', 'data', 'Risk-Monitor-Data.xlsx')
book = u.read_xlsx(WB); S = book['2026 Signals']; h = [str(x) for x in S[0]]
ih, iu, iv, ic = h.index('Headline'), h.index('URL'), h.index('Verified'), h.index('Category')
groups = {}
for r in S[1:]:
    if str(r[ic]) == 'Rating action': continue
    groups.setdefault((str(r[ih]).strip(), str(r[iu]).strip()), []).append(r)
import re
idt = h.index('Date')
isc = [h.index(c) for c in ('Source check', 'Source check URL', 'Source check note') if c in h]
def words(t): return set(re.findall(r'[a-z0-9à-ÿ$€£]{4,}', str(t).lower()))
def similar(a, b):
    wa, wb = words(a[ih]), words(b[ih]); n = len(wa & wb)
    return n >= 3 and n / max(1, min(len(wa), len(wb))) >= 0.6
# 2. the same story re-worded: same URL and date, mostly the same headline words
for r in S[1:]:
    if str(r[ic]) == 'Rating action' or not str(r[iu]).strip(): continue
    k = (str(r[iu]).strip(), str(r[idt]).strip())
    for g in groups.values():
        if g and g[0] is not r and (str(g[0][iu]).strip(), str(g[0][idt]).strip()) == k and str(g[0][ih]).strip() != str(r[ih]).strip() and similar(g[0], r) and r not in g:
            g.append(r); break
# 3. the same event from different outlets or categories, reviewed by hand (tools/find_duplicates.py lists new candidates)
from find_duplicates import SAME_EVENT
byid = {str(r[0]): r for r in S[1:]}
for d_, k_ in SAME_EVENT.items():
    if d_ in byid and k_ in byid:
        g = groups.setdefault(('same-event', k_), [])
        if byid[k_] not in g: g.insert(0, byid[k_])
        if byid[d_] not in g: g.append(byid[d_])
drop, seen = [], set()
for rows in groups.values():
    rows = [r for r in rows if id(r) not in seen]
    if len(rows) > 1:
        keep = rows[0] if any(str(rows[0][0]) == SAME_EVENT.get(str(r[0])) for r in rows) else sorted(rows, key=lambda r: 0 if str(r[iv]).startswith('Yes') else 1)[0]
        for r in rows:
            if r is not keep:
                drop.append(r); seen.add(id(r))
                for j in isc:   # the desk's own source check survives on the kept row
                    if j < len(r) and str(r[j]).strip() not in ('', 'None') and str(keep[j] if j < len(keep) else '').strip() in ('', 'None'):
                        while len(keep) <= j: keep.append('')
                        keep[j] = r[j]
if drop:
    ids = {id(r) for r in drop}
    book['2026 Signals'] = [S[0]] + [r for r in S[1:] if id(r) not in ids]
    u.write_xlsx(book, WB)
print('Archive duplicates removed: %d %s' % (len(drop), [str(r[0]) for r in drop]))
