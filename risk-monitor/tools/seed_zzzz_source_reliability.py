#!/usr/bin/env python3
"""Source reliability (16 Dec 2026). Creates or refreshes the "Source reliability" sheet. Idempotent.

One row per outlet: the rating shown next to each source on the page (Middle East timeline, per milestone).
Scale (adapted from the intelligence "source reliability" grading; it rates the outlet, not the individual claim):
  A  Official record          government, regulator, parliament, court or company filing
  B  Established news outlet  wire service or major outlet with editorial standards and corrections
  C  Secondary or specialist  aggregator, trade or regional press, opinion-led outlet: cross-check with A or B
  D  Unverified               single source, unclear ownership or partisan: not relied on alone
Outlets not listed read "Not rated". The desk edits the sheet; ratings are a desk judgement, reviewed each edition."""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
import update_risk_monitor as u
WB = os.path.join(os.path.dirname(__file__), '..', 'data', 'Risk-Monitor-Data.xlsx')
HEAD = ['Outlet', 'Rating', 'Basis']
A, B, C, D = 'A', 'B', 'C', 'D'
ROWS = [
 ('US Treasury', A, 'Official press release'),
 ('Associated Press', B, 'Wire service'), ('AP via AJC', B, 'Wire copy (AP) republished by the Atlanta Journal-Constitution'),
 ('Bloomberg', B, 'Major financial news organisation'), ('CNBC', B, 'Major financial news organisation'),
 ('NPR', B, 'Public broadcaster'), ('KUT (NPR)', B, 'NPR member station carrying NPR copy'), ('CBS News', B, 'National broadcaster'),
 ('The Hill', B, 'Established political news outlet'), ('Al Jazeera', B, 'International broadcaster; state-funded (Qatar), a party to mediation'),
 ('The National', B, 'Established UAE daily; state-linked ownership'), ('Khaleej Times', B, 'Established UAE daily'),
 ('Times of Israel', B, 'Established Israeli outlet'), ('The Times of Israel', B, 'Established Israeli outlet'),
 ('Daily Maverick', B, 'Established South African outlet'), ('Dawn', B, 'Established Pakistani daily'),
 ('Business Standard', B, 'Established Indian financial daily'), ('CP24', B, 'Canadian broadcaster (Bell Media)'),
 ('Al-Monitor', C, 'Specialist Middle East outlet, analysis-led'), ('Israel Hayom', C, 'Israeli daily with a known political alignment; here it relays a NYT report'),
 ('The Intercept', C, 'Investigative outlet with an editorial stance'), ('Latin Times', C, 'Secondary outlet relaying wire reporting'),
 ('Quartz', C, 'Secondary business outlet'), ('Yahoo Finance', C, 'Aggregator; the original publisher varies'),
 ('PIQ Markets', C, 'Market-news service'), ('Engine', C, 'Shipping and fuel trade press'),
 ('House of Saud', D, 'Single-source commentary site; ownership unclear'),
]


def main():
    book = u.read_xlsx(WB)
    book['Source reliability'] = [HEAD[:]] + [list(r) for r in ROWS]
    u.write_xlsx(book, WB)
    print('Source reliability: %d outlets rated.' % len(ROWS))


if __name__ == '__main__':
    main()
