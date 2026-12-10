#!/usr/bin/env python3
"""Near-duplicate finder for the "2026 Signals" archive: the same story told twice by different outlets, links or categories.
A pair is a candidate when both items are dated within 3 days, share an institution, and share an amount or most headline words.
Every candidate must be reviewed: listed in SAME_EVENT (tools/clean_archive_duplicates.py removes the copy) or in DISTINCT below.
Prints the unreviewed candidates as JSON (an empty list means everything is reviewed)."""
import os, re, sys, json, datetime
sys.path.insert(0, os.path.dirname(__file__))
import update_risk_monitor as u
WB = os.path.join(os.path.dirname(__file__), '..', 'data', 'Risk-Monitor-Data.xlsx')
# drop -> keep: same event, reviewed 10 Dec 2026
SAME_EVENT = {'404': '402', '394': '393', '137': '126', '128': '134', '88': '94', '49': '48', '52': '48', '44': '41',
              '200': '197', '196': '203', '227': '228', '260': '258', '281': '278', '336': '335', '154': '144',
              '145': '142', '156': '142', '117': '122'}
# reviewed and kept apart: different institutions, days or facts
DISTINCT = {('11', '31'), ('28', '63'), ('32', '41'), ('105', '122'), ('125', '130'), ('129', '147'), ('130', '139'), ('130', '142'),
            ('130', '155'), ('130', '156'), ('139', '147'), ('139', '155'), ('140', '145'), ('142', '147'), ('142', '148'), ('142', '155'),
            ('147', '149'), ('147', '155'), ('147', '156'), ('394', '395'), ('140', '142'), ('139', '142'), ('148', '155'), ('140', '155'),
            ('105', '117')}
STOP = set('the and for over with from after into about more than that this were have says said will been their under amid report '
           'reportedly confirms confirmed bank banks group million billion plus also first new its his her has had not out per via off'.split())
def day(x):
    m = re.search(r'(\d{4}-\d\d-\d\d)', str(x)); return datetime.date.fromisoformat(m.group(1)) if m else None
def words(t): return {w[:6] for w in re.findall(r'[a-zà-ÿ0-9]{4,}', str(t).lower()) if w not in STOP}
def money(t): return {(round(float(m.group(1).replace(',', '.')), 1), (m.group(2) or '').lower()[:1])
                      for m in re.finditer(r'(?:[$€£]|R\$|US\$|EUR|USD)\s?(\d+(?:[.,]\d+)?)\s?(bn|billion|m|million|k)?', str(t), re.I)}
def ents(r): return {w for w in re.findall(r'[a-zà-ÿ]{4,}', str(r.get('Entity', '')).lower()) if w not in STOP}
def candidates(rows):
    out = []
    for i, a in enumerate(rows):
        for b in rows[i + 1:]:
            da, db = day(a.get('Date')), day(b.get('Date'))
            if not da or not db or abs((da - db).days) > 3: continue
            if a.get('Category') == 'Rating action' and b.get('Category') == 'Rating action': continue
            wa, wb = words(a.get('Headline')), words(b.get('Headline'))
            ov = len(wa & wb) / max(1, min(len(wa), len(wb)))
            ent = bool(ents(a) & ents(b)) or bool(ents(a) & wb) or bool(ents(b) & wa)
            mon = bool(money(str(a.get('Headline')) + ' ' + str(a.get('Entity'))) & money(str(b.get('Headline')) + ' ' + str(b.get('Entity'))))
            if ent and (mon or ov >= 0.45): out.append((str(a.get('ID')), str(b.get('ID'))))
    return out
def main():
    S = u.read_xlsx(WB)['2026 Signals']; h = [str(x) for x in S[0]]
    rows = [dict(zip(h, r)) for r in S[1:]]
    open_ = [p for p in candidates(rows) if tuple(sorted(p, key=int)) not in {tuple(sorted(x, key=int)) for x in DISTINCT}
             and p[0] not in SAME_EVENT and p[1] not in SAME_EVENT]
    print(json.dumps(open_))
if __name__ == '__main__':
    main()
