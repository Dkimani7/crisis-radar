#!/usr/bin/env python3
"""Middle East timeline: sources against each milestone (16 Dec 2026). Runs after seed_zzz_dec15.py. Idempotent.

Each fact line of the "Middle East conflict" brief may end with " ‖ " and the labels of its sources, separated by "; ".
A label is the text before " | " in the brief's Sources column (e.g. "NPR · March vote"). The page shows a "Sources"
control on each row listing every outlet that reports that milestone. Two sources were added on 16 Dec 2026 by web
search: KUT/NPR for the 3 Nov midterm result and Engine for the 4 Dec oil move (Engine reports the fall and the
unverified mine claims, not the $92 level)."""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
import update_risk_monitor as u
WB = os.path.join(os.path.dirname(__file__), '..', 'data', 'Risk-Monitor-Data.xlsx')
SEP = ' ‖ '

NEW_SOURCES = [
 'KUT (NPR) · Democrats win both chambers (3 Nov) | https://www.kut.org/politics/2026-11-03/democrats-win-full-control-of-congress-ushering-in-a-new-era-of-divided-government',
 'Engine · oil lower despite mine claims (4 Dec) | https://engine.online/news/middle-east-war-oil-unbothered-by-attacks-on-commercial-vessels-8509',
]
# fact line prefix (angle :: date · topic) -> source labels
ROWS = {
 'United States :: 4 Mar · House': ['NPR · March vote'],
 'United States :: 16 Apr · House': ['Al Jazeera · April vote'],
 'United States :: 3 Jun · House': ['NPR · June vote'],
 'United States :: 23 Jul · House': ['NPR · July vote'],
 'United States :: 3 Nov · Midterms': ['KUT (NPR) · Democrats win both chambers (3 Nov)'],
 'United States :: 3 Dec · Leaders': ['The Intercept · leaders and deadline (3 Dec)'],
 'United States :: 11 Dec · Funding': ['The Hill · stopgap passes (11 Dec)', 'Latin Times · 82–14 and 19 March', 'Quartz · signed (12 Dec)'],
 'United States :: Jan 2027 · Plan': ['CBS News · Democrats’ plans', 'Al-Monitor · funding options'],
 'United States :: 8 Dec · Sanctions': ['US Treasury · 8 December oil-network sanctions', 'CNBC · Riyadh and sanctions (9 Dec)'],
 'United States :: Early Dec · Shipping': ['Business Standard · shipowners'],
 'United States :: 19 Mar · Funding': ['The Hill · stopgap passes (11 Dec)', 'Latin Times · 82–14 and 19 March'],
 'Israel :: 28 Feb · Strikes': ['Daily Maverick · strikes begin'],
 'Israel :: 8 Jun · Strikes': ['Times of Israel · June strikes'],
 'Israel :: 25 Oct · Report': ['Israel Hayom · NYT report'],
 'Israel :: 27 Oct · Election': ['The National · deadline', 'Al Jazeera · caretaker powers (13 Nov)'],
 'Israel :: 13 Nov · Powers': ['Al Jazeera · caretaker powers (13 Nov)'],
 'Israel :: 25 Nov · Iran claims': ['Al Jazeera · Katz and Eisenkot (25 Nov)'],
 'Israel :: 29 Nov · Coalition': ['CP24 · talks end (29 Nov)'],
 'Israel :: 10 Dec · Government': ['The Times of Israel · Eisenkot sworn in (10 Dec)'],
 'Iran :: 14 Dec · Mine claims': ['The National · Hormuz attacks and oil (14 Dec)'],
 'Iran :: 6 Dec · Iran offer': ['House of Saud · Khatibzadeh offer (single source)'],
 'Iran :: 5 Dec · Doha Forum': ['AP via AJC · Doha Forum (5 Dec)', 'Associated Press · Doha Forum'],
 'Iran :: 4 Dec · Oil': ['Engine · oil lower despite mine claims (4 Dec)'],
 'Regional impacts and diplomacy :: 11 Dec · Oil': ['Bloomberg · oil near August low (13 Dec)', 'The National · Hormuz attacks and oil (14 Dec)'],
 'Regional impacts and diplomacy :: 9 Dec · Oil': ['PIQ Markets · Brent and shipping attacks (9 Dec)', 'Yahoo Finance · oil wrap'],
 'Regional impacts and diplomacy :: 8 Dec · Riyadh': ['CNBC · Riyadh and sanctions (9 Dec)'],
 'Regional impacts and diplomacy :: 5 Dec · Doha diplomacy': ['Dawn · Saudi backing for Pakistan–Qatar mediation', 'Associated Press · Doha Forum'],
 'Regional impacts and diplomacy :: 3 Dec · Riyadh': ['Al Jazeera · Riyadh tower (3 Dec)'],
 'Regional impacts and diplomacy :: 1 Dec · Mediation': ['Khaleej Times · Qatar mediation'],
}


def main():
    book = u.read_xlsx(WB)
    B = book['Briefs']; h = B[0]; ti, fi, si = h.index('Title'), h.index('Facts'), h.index('Sources')
    lines = lambda v: [l for l in str(v or '').split('\n') if l.strip()]
    for r in B[1:]:
        r += [''] * (len(h) - len(r))
        if r[ti] != 'Middle East conflict':
            continue
        src = lines(r[si]); src += [x for x in NEW_SOURCES if x not in src]; r[si] = '\n'.join(src)
        labels = {s.split(' | ')[0].strip() for s in src}
        out = []
        for l in lines(r[fi]):
            base = l.split(SEP)[0]
            key = base.split(' | ')[0].strip()
            refs = ROWS.get(key)
            if refs:
                missing = [x for x in refs if x not in labels]
                assert not missing, (key, missing)
                out.append(base + SEP + '; '.join(refs))
            else:
                out.append(base)
        r[fi] = '\n'.join(out)
        left = [l.split(' | ')[0] for l in out if SEP not in l]
        print('Middle East timeline: %d of %d milestones carry sources%s.' % (len(out) - len(left), len(out), (' (none: ' + ', '.join(left) + ')') if left else ''))
    u.write_xlsx(book, WB)


if __name__ == '__main__':
    main()
