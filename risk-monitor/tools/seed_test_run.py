#!/usr/bin/env python3
"""Test run for the Workshop: adds researched news (late November 2026) as New items to the seed workbook.
Crisis signals go into a new 26 November edition; S&R News and Radar items arrive unpublished. Idempotent: run it again and
nothing is added twice.   python3 tools/seed_test_run.py"""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
import update_risk_monitor as u

WB = os.path.join(os.path.dirname(__file__), '..', 'data', 'Risk-Monitor-Data.xlsx')
ED = '2026-11-26'

SIGNALS = [
 dict(id='T01', head='JPMorgan Chase, Visa and Mastercard confirm vendor cyber incidents after hackers post data', date='2026-11-24',
      summary='Chase, Visa and Mastercard confirmed incidents at outside vendors after the extortion group "n0n" posted files it said came from all three. Chase says its own systems were not breached; attackers reached marketing data held by vendors that may include customer names and email addresses. Visa says no payment data was affected. Victim counts claimed by the group are unverified.',
      why='Third-party (vendor) exposure at major card networks and a US peer: check Santander vendor overlap and card-scheme dependencies.',
      src='Forbes', url='https://www.forbes.com/sites/larsdaniel/2026/11/24/chase-visa-and-mastercard-confirm-vendor-cyber-incidents-after-hackers-post-data/',
      sev='High', risk='Cyber, Fraud & AI-related risks | Third parties | Peers', countries='United States', peers='JPMorgan'),
 dict(id='T02', head='Chase outage on 16 November delays online banking across major US banks', date='2026-11-16',
      summary='A technical issue at JPMorgan Chase on 16 November triggered online banking delays affecting many major US banks. The bank says there is no evidence linking the disruption to a cyberattack, and that it is unconnected to the later vendor data incident.',
      why='Operational concentration: one bank\'s outage spilled over to others. Relevant to interbank and payment dependencies.',
      src='Cybernews', url='https://cybernews.com/security/visa-jpmorgan-data-breach/',
      sev='Watch', risk='Operational | Peers', countries='United States', peers='JPMorgan'),
 dict(id='T03', head='Iran says tankers hit naval mines in the Strait of Hormuz; Brent near $95', date='2026-11-26',
      summary='Iran\'s navy said three oil tankers hit naval mines in the Strait of Hormuz on Monday, and a tanker hit a mine and caught fire in a restricted zone on Wednesday. Brent was about $94.7 a barrel in early Asian trade on Thursday after a 3.5% rise on Wednesday following Houthi attacks on a Saudi refinery. Trackers put oil flows through the strait at roughly half of normal.',
      why='Energy-price and shipping shock: inflation, credit quality in energy-intensive sectors, and market volatility.',
      src='CNBC', url='https://www.cnbc.com/2026/11/26/oil-wti-brent-hormuz-iran-saudi-arabia.html',
      sev='High', risk='Geopolitics', countries='Iran | Saudi Arabia', peers=''),
 dict(id='T04', head='Santander names Felipe Portillo to lead investment banking in Europe', date='2026-11-25',
      summary='Santander promoted Felipe Portillo to lead corporate and investment banking in Europe, succeeding Ignacio Domínguez-Adame, who stays on as senior adviser, according to a memo seen by Bloomberg. The memo also names new leaders for the investment bank in Europe and the UK.',
      why='Leadership change in Santander CIB Europe: continuity and key-person risk.',
      src='Bloomberg', url='https://bloomberg.com/news/articles/2026-11-25/santander-shakes-up-investment-bank-with-new-europe-head',
      sev='Low', risk='Reputational & conduct', countries='Spain | United Kingdom', peers='', direct='TRUE', entity='Santander'),
 dict(id='T05', head='Santander calls 15 December meeting to approve offer for remaining Santander Brasil shares', date='2026-11-20',
      summary='Santander has called an extraordinary shareholders\' meeting for 15 December 2026 to approve its offer for the Santander Brasil shares it does not already own.',
      why='Group structure change in a core market: capital, minority and execution risk around the date.',
      src='Santander', url='https://www.santander.com/en/shareholders-and-investors/corporate-events/agenda',
      sev='Watch', risk='Reputational & conduct | Countries', countries='Brazil', peers='', direct='TRUE', entity='Santander Brasil', scountries='Brazil'),
]
NEWS = [
 ('t-ecb-srb-blog','supervisory','EU','Publication','ECB Banking Supervision & SRB','6 Nov 2026','Buch and Laboureix urge deposit insurance and freer capital and liquidity flows in banking groups',
  'The ECB Supervisory Board Chair and the SRB Chair published joint recommendations in response to the Commission\'s banking competitiveness plan: a common deposit insurance framework, freer flows of capital and liquidity within banking groups, and a stronger liquidity-in-resolution framework.',
  'GRC Report | https://www.grcreport.com/post/ecb-supervisory-board-member-frames-supervision-and-resolution-as-a-single-conti-162a305b'),
 ('t-srb-eurogroup','resolution','EU','Publication','Single Resolution Board','9 Nov 2026','SRB bi-annual reporting note to the Eurogroup',
  'The SRB Chair presented the bi-annual note to the Eurogroup, highlighting evolving risks for Europe\'s banks and the need to strengthen resilience and crisis preparedness.',
  'SRB | https://www.srb.europa.eu/en/content/srb-bi-annual-reporting-note-eurogroup-november-2026'),
 ('t-ec-dialogue','supervisory','EU','Workshop','European Commission','11 Nov 2026','First dialogue on the competitiveness of the EU banking sector',
  'The Commission held the first dialogue on EU banking competitiveness, following its July Communication. A banking package is planned by the first quarter of 2027.',
  'European Commission | https://finance.ec.europa.eu/news/summary-first-dialogue-competitiveness-eu-banking-sector-2026-11-11_en'),
 ('t-buch-resilience','supervisory','Euro area','Speech','ECB Banking Supervision','19 Nov 2026','Buch: euro area banks well capitalised but not immune to financial stability risks',
  'The ECB Supervisory Board Chair said EU banking rule changes must not weaken resilience; banks are well capitalised but not immune to financial stability risks.',
  'Reuters via Investing.com | https://www.investing.com/news/economy-news/ecb-says-eu-banking-rule-changes-must-not-hurt-resilience-5007153'),
 ('t-srb-wp2027','resolution','EU','Publication','Single Resolution Board','26 Nov 2026','SRB publishes its 2027 work programme: crisis readiness and simplification',
  'The SRB published its 2027 work programme, with crisis readiness and simplification as central themes.',
  'SRB news | https://www.srb.europa.eu/en/news'),
]
RADAR = [
 dict(id='t-bcbs-irrbb', place='Global', auth='Basel Committee', title='Additional Pillar 2 guidance on interest rate risk in the banking book (IRRBB)', opens='2026-11-09', closes='2027-02-09',
      summary='Consultation on additional Pillar 2 guidance for IRRBB covering model risk, stress testing and controls. Comments by 9 February 2027.',
      url='https://www.regulationtomorrow.com/2026/11/basel-committee-consults-on-additional-pillar-2-guidance-on-irrbb/'),
 dict(id='t-bcbs-consequential', place='Global', auth='Basel Committee', title='Consequential amendments to the Basel Framework', opens='2026-11-05', closes='',
      summary='Consultative document updating cross-references to the consolidated guidelines, consulted on as technical amendments.',
      url='https://www.regulationtomorrow.com/2026/11/basel-committee-issues-consultation-on-consequential-amendments-to-basel-framework/'),
 dict(id='t-eba-governance', place='EU', auth='EBA', title='Final Guidelines on internal governance (EBA/GL/2026/10)', opens='', closes='', final='2026-11-05',
      summary='The EBA published the final revised Guidelines on internal governance on 5 November 2026, after consultation EBA/CP/2025/20.',
      url='https://www.eba.europa.eu/sites/default/files/2026-11/3c8b1810-c335-499a-803f-6d795ce3d196/Final%20report%20on%20Guidelines%20on%20internal%20governance.pdf'),
]

def put(rows, row, col, val):
    head = u._head(rows, [col])
    u._set(row, head.index(col), val)

def main():
    book = u.read_xlsx(WB)
    added = 0
    # the 26 November edition (texts carried over from 19 November until the desk rewrites them; status draft)
    E = book['Editions']; eh = u._head(E)
    if not any(u.as_date(u._get(r, eh, 'Edition Date')) == ED for r in E[1:]):
        prev = max((r for r in E[1:] if u.as_date(u._get(r, eh, 'Edition Date'))), key=lambda r: u.as_date(u._get(r, eh, 'Edition Date')))
        r = list(prev) + [''] * (len(eh) - len(prev))
        for c, v in (('Edition Date', ED), ('Label', '26 November 2026'), ('Window', '20–26 Nov 2026'), ('Approval Status', 'draft'), ('Approved By', ''), ('Approved At (UTC)', ''), ('Covers IDs', '')):
            r[eh.index(c)] = v
        E.append(r); added += 1
    S = book['Signals']; sh = u._head(S, u.SIGNAL_COLUMNS)
    have = {(str(u._get(r, sh, 'Signal ID')), u.as_date(u._get(r, sh, 'Edition Date'))) for r in S[1:]}
    for s in SIGNALS:
        if (s['id'], ED) in have: continue
        r = [''] * len(sh)
        for c, v in (('Signal ID', s['id']), ('Headline', s['head']), ('First Publication Date', s['date']), ('Summary', s['summary']), ('Why It Matters', s['why']),
                     ('Source', s['src']), ('Source URL', s['url']), ('Severity', s['sev']), ('Risk Type', s['risk']), ('Countries', s['countries']), ('Peers', s['peers']),
                     ('Santander Direct', s.get('direct', '')), ('Santander Entity', s.get('entity', '')), ('Santander Countries', s.get('scountries', '')),
                     ('Edition Date', ED), ('Workspace Status', 'New'), ('Dashboard', 'FALSE'), ('PDF Report', 'FALSE'), ('Desk Topics', '')):
            if c in sh: r[sh.index(c)] = v
        S.append(r); added += 1
    N = book['News']; nh = u._head(N, ['Dashboard', 'PDF Report', 'Workspace Status', 'Desk Note', 'Published'])
    nids = {str(u._get(r, nh, 'ID')) for r in N[1:]}
    for (i, stream, place, typ, auth, date, title, text, src) in NEWS:
        if i in nids: continue
        r = [''] * len(nh)
        for c, v in (('ID', i), ('Stream', stream), ('Place', place), ('Type', typ), ('Authority', auth), ('Date', date), ('Title', title), ('Text', text), ('Sources', src),
                     ('Workspace Status', 'New'), ('Dashboard', 'FALSE'), ('PDF Report', 'FALSE'), ('Published', 'FALSE')):
            r[nh.index(c)] = v
        N.append(r); added += 1
    R = book['Radar']; rh = u._head(R, ['Dashboard', 'PDF Report', 'Workspace Status', 'Desk Note', 'Published'])
    rids = {str(u._get(r, rh, 'ID')) for r in R[1:]}
    for x in RADAR:
        if x['id'] in rids: continue
        r = [''] * len(rh)
        for c, v in (('ID', x['id']), ('Place', x['place']), ('Authority', x['auth']), ('Title', x['title']), ('Opens', x['opens']), ('Closes', x['closes']), ('Final', x.get('final', '')),
                     ('Summary', x['summary']), ('URL', x['url']), ('Documents', 'Source | ' + x['url']), ('Topic', 'supervisory'), ('Audience', 'si | small'),
                     ('Workspace Status', 'New'), ('Dashboard', 'FALSE'), ('PDF Report', 'FALSE'), ('Published', 'FALSE')):
            r[rh.index(c)] = v
        R.append(r); added += 1
    if added:
        u.write_xlsx(book, WB)
    print('Test run: added %d rows (edition %s, %d signals, %d S&R news, %d radar items as New).' % (added, ED, len(SIGNALS), len(NEWS), len(RADAR)))

if __name__ == '__main__':
    main()
