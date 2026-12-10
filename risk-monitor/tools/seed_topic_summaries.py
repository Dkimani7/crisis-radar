#!/usr/bin/env python3
"""Topic-page executive summaries for the 10 December 2026 edition, written from that edition's signals (POLICY.md P7: no hard-coded copy).
Settings rows "topic_summary_<topic>" replace the built-in text at the top of each Key topics page. Geopolitics is written by
seed_geopolitics.py; Physical & Environmental reads its own "Physical briefs" sheet. Idempotent."""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
import update_risk_monitor as u
WB = os.path.join(os.path.dirname(__file__), '..', 'data', 'Risk-Monitor-Data.xlsx')
NOTE = 'Executive summary at the top of the topic page (10 Dec 2026 edition)'
ROWS = [
 ('topic_summary_reputational_conduct',
  'Santander proposed 2,308 exits, about 35% of 6,577 staff, at its Spanish technology subsidiary; UGT calls the plan disproportionate and talks continue. '
  'The Banker named Santander Bank of the Year Global 2026. Among peers, HSBC’s Jersey unit was fined £2 million for anti-money-laundering failures, and the '
  'Deutsche Bank leak has drawn no new enforcement.'),
 ('topic_summary_cyber_fraud_ai_related_risks',
  'Standard Chartered suspended online banking in several Asian and African markets for about 45 hours from 5 December after “unusual but limited activity”; '
  'MAS and the HKMA asked for the root cause. BRED (BPCE) confirmed a cyberattack exposing identity data and some IBANs of under 3% of its 1.7 million customers. '
  'A US indictment alleges a $129 million deepfake-CEO wire scheme. None of the cases involves Santander.'),
 ('topic_summary_third_parties',
  'No confirmed cloud outage hit banks in early December. Cloudflare denied a widespread incident on 8–9 December, and the AWS and Azure status pages were clear.'),
 ('topic_summary_operational',
  'Barclays and HSBC UK logged multi-hour outages rated minor, on 3 December and 30 November. The UK AI minister suggested keeping a second bank account as a '
  'backup; Downing Street called it a personal view, not official advice.'),
]


def main():
    book = u.read_xlsx(WB); S = book['Settings']
    for k, v in ROWS:
        hit = [r for r in S[1:] if str(r[0]) == k]
        if hit: hit[0][:3] = [k, v, NOTE]
        else: S.append([k, v, NOTE])
    u.write_xlsx(book, WB)
    print('Topic summaries: %d' % len(ROWS))


if __name__ == '__main__':
    main()
