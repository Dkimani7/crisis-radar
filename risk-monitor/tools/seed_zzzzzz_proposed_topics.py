#!/usr/bin/env python3
"""Proposed topics (16 Dec 2026): the AI's first draft of new topics after the pull, written as proposals for the desk.

A proposed topic feeds no page, filter or tag until the desk approves it (All Signals -> Topics, or Workshop -> Topics). POLICY P10, §3c.
- Crisis topics go into the Topics sheet with Status "proposed", plus "Proposed By" and "Why Proposed".
- S&R News and Regulatory Radar topics go into the "Signal controls" sheet as a topic:<section>:<name> row with Action "proposed".
Idempotent: a topic that already exists under any status (approved, rejected, retired) is left exactly as the desk has it."""
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
import update_risk_monitor as u
WB = os.path.join(os.path.dirname(__file__), '..', 'data', 'Risk-Monitor-Data.xlsx')
BY = 'AI first draft · 16 Dec 2026'
TOPIC_HEAD = ['Topic', 'Parent Topic', 'Description', 'Status', 'Search Terms', 'Section', 'Part of Briefing', 'Proposed By', 'Why Proposed']
CTL_HEAD = ['Key', 'Title', 'Signal', 'Section', 'Action', 'Comment', 'Hidden from', 'Hidden from sections', 'Kept only in', 'Front page', 'Edits', 'Sent to', 'Topics', 'Date']

CRISIS = [
 {'Topic': 'Bank data leaks & extortion claims', 'Parent Topic': 'Cyber, Fraud & AI-related risks',
  'Description': 'Theft or exposure of customer or staff data at banks and their providers, and extortion or leak-site claims, confirmed or not.',
  'Search Terms': 'data leak | data breach | leak site | leaked | extortion | exfiltration | data theft | ransomware',
  'Section': 'Data & extortion',
  'Why Proposed': 'The file holds many items on data theft and extortion claims at banks and their providers (MUFG, HSBC, the JPMorgan and Visa vendors, BRED, Mooney, IBC Bank). They sit under the broad Cyber topic; no monitored topic collects them in one place.'},
 {'Topic': 'Impersonation & deepfake fraud', 'Parent Topic': 'Cyber, Fraud & AI-related risks',
  'Description': 'Scams in which criminals pose as the bank, its staff or an executive, including AI voice and video deepfakes and authorised push-payment fraud.',
  'Search Terms': 'impersonation | posing as | deepfake | deepfakes | voice cloning | APP fraud | authorised push payment | vishing | smishing | falsos empleados',
  'Section': 'Fraud patterns',
  'Why Proposed': 'Bank-impersonation and deepfake fraud recur across Santander markets (Policía Nacional arrests of fake anti-fraud callers in Spain, the USD 129m deepfake CEO case, Pix scam gangs in Brazil, UK APP reimbursement data). The items are spread between Cyber signals and the research log.'},
]
OTHER = [
 {'sec': 'radar', 'name': 'Critical third-party oversight', 'parent': 'Supervisory',
  'terms': ['CTPP', 'CTPPs', 'critical third parties', 'critical third party', 'critical ICT', 'DORA'],
  'description': 'Designation and oversight of critical ICT and service providers to the financial sector (EU DORA CTPPs, UK Critical Third Parties).',
  'why': 'Designations and oversight steps for critical providers (the ESA CTPP list, UK CTP designations, the first DORA major-incident report) appear in the Radar and the research log without a common topic.'},
]


def main():
    book = u.read_xlsx(WB)
    rows = book.get('Topics') or [TOPIC_HEAD[:]]
    head = u._head(rows, TOPIC_HEAD)
    have = {str(r[head.index('Topic')]).strip().lower() for r in rows[1:] if len(r) > head.index('Topic')}
    added = 0
    for t in CRISIS:
        if t['Topic'].lower() in have:
            continue
        r = []
        for c in TOPIC_HEAD:
            u._set(r, head.index(c), {'Status': 'proposed', 'Proposed By': BY}.get(c, t.get(c, '')))
        rows.append(r)
        added += 1
    for r in rows[1:]:
        r += [''] * (len(head) - len(r))
    book['Topics'] = rows

    ctl = book.get('Signal controls') or [CTL_HEAD[:]]
    ch = u._head(ctl, CTL_HEAD)
    keys = {str(r[ch.index('Key')]).strip().lower() for r in ctl[1:] if len(r) > ch.index('Key')}
    for t in OTHER:
        key = 'topic:%s:%s' % (t['sec'], t['name'])
        if key.lower() in keys:
            continue
        vals = {'Key': key, 'Title': t['name'], 'Signal': t['parent'], 'Section': t['sec'], 'Action': 'proposed', 'Comment': ' | '.join(t['terms']),
                'Edits': json.dumps({'description': t['description'], 'why': t['why'], 'by': BY}, ensure_ascii=False), 'Date': '2026-12-16'}
        r = []
        for c in CTL_HEAD:
            u._set(r, ch.index(c), vals.get(c, ''))
        ctl.append(r)
        added += 1
    for r in ctl[1:]:
        r += [''] * (len(ch) - len(r))
    book['Signal controls'] = ctl
    u.write_xlsx(book, WB)
    print('Proposed topics: %d added for desk approval.' % added)


if __name__ == '__main__':
    main()
