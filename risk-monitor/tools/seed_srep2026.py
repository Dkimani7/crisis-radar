#!/usr/bin/env python3
"""SREP 2026 deep data for S&R News → Capital → Prudential requirements (10 Dec 2026).

Sources (both ECB, both fetched 10 Dec 2026):
  - "Aggregated results of the 2026 SREP" (ECB Banking Supervision, 19 Nov 2026)
  - "Pillar 2 requirement" table, updated 19 Nov 2026: P2R applicable in 2025, 2026 and as of 1 January 2027 for 108 banks
  - ECB press release of 19 Nov 2026, which the ECB later corrected: ICT deficiencies at 96% of banks, not 92%.

Writes:
  "SREP 2026"    ictDeficientPct corrected to 96; rows keyed agg.* (section "ECB aggregated SREP results 2026") for
                 scores, risk elements, qualitative measures, P2R distribution and sector resilience; two sources.
  "P2R history"  2027 P2R for every peer from the ECB table, plus Spanish and Portuguese banks.
Keys with a dot stay out of the legacy headline tiles. Idempotent."""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
import update_risk_monitor as u
WB = os.path.join(os.path.dirname(__file__), '..', 'data', 'Risk-Monitor-Data.xlsx')

AGG = 'ECB aggregated SREP results 2026'
ROWS = [  # key, metric, value, previous, note
    ('agg.scoreUp', 'Overall score improved (% of banks)', '8', '', 'Mainly business model and governance upgrades'),
    ('agg.scoreDown', 'Overall score worsened (% of banks)', '7', '', 'Mainly non-financial risks: governance, operational and ICT risk'),
    ('agg.elBm', 'Business model score (average)', '2.4', '2.4', '16% upgraded, 10% downgraded'),
    ('agg.elGov', 'Internal governance and risk management score (average)', '2.8', '2.8', '80% of banks in the score-3 range'),
    ('agg.elOp', 'Operational and ICT risk score (average)', '2.99', '', '96% of banks scored medium-high; among the worst-scored categories'),
    ('agg.elIct', 'ICT risk component score (average)', '3.02', '', 'ICT is the largest contributor within operational risk'),
    ('agg.elCapSame', 'Capital adequacy score unchanged (% of banks)', '81', '', '11% worse, 9% better'),
    ('agg.qmFall', 'New qualitative measures vs 2025 (% fewer, approx.)', '50', '', 'SREP reform: focus on material weaknesses'),
    ('agg.qmCredit', 'Qualitative measures: credit risk (% of total)', '33', '', '70 measures for 37 banks'),
    ('agg.qmGov', 'Qualitative measures: internal governance (% of total)', '24', '', 'Risk data aggregation 27%, management body 25%'),
    ('agg.qmOp', 'Qualitative measures: operational risk (% of total)', '12', '', 'Business continuity 23%, ICT governance 16%'),
    ('agg.qmGsib', 'Qualitative measures per G-SIB (average, approx.)', '5', '', 'Highest of any business model; diversified and universal banks about 3'),
    ('agg.p2rTotal', 'P2R in total capital (weighted average, approx. %)', '2', '2', 'Stable'),
    ('agg.p2rMedian', 'P2R in total capital (median, approx. %)', '2.2', '2.2', 'ECB chart 7'),
    ('agg.p2rCet1Q1', 'P2R in CET1, interquartile range low (%)', '1.1', '', 'ECB chart 8'),
    ('agg.p2rCet1Q3', 'P2R in CET1, interquartile range high (%)', '1.4', '', 'ECB chart 8'),
    ('agg.p2rChanged', 'Banks whose P2R changed (%)', '61', '', 'New P2R methodology; decreases and increases of about 20 bp on average'),
    ('agg.p2rN', 'Banks in the ECB P2R table with a 2027 P2R', '108', '', 'ECB table updated 19 Nov 2026'),
    ('agg.p2rTabMedian', 'P2R 2027, simple median of the ECB table (%)', '2.225', '2.2', 'Unweighted; quartiles 1.90% and 2.50%'),
    ('agg.p2rTabQ1', 'P2R 2027, lower quartile of the ECB table (%)', '1.9', '', 'Unweighted'),
    ('agg.p2rTabQ3', 'P2R 2027, upper quartile of the ECB table (%)', '2.5', '', 'Unweighted'),
    ('agg.p2rSanRank', 'Santander P2R 2027 rank, lowest first (of 108)', '8', '', '7 banks lower; 1.65% total, 0.93% in CET1'),
    ('agg.npeBanks', 'Banks with an NPE P2R add-on', '5', '', 'Add-ons of 5 to 12 bp'),
    ('agg.lrAddon', 'P2R leverage add-on range (bp)', '10–25', '', '14 banks'),
    ('agg.tcr', 'Total capital ratio, Q2 2026 (weighted, %)', '20.1', '', ''),
    ('agg.lr', 'Leverage ratio, fully phased-in, Q2 2026 (%)', '5.8', '', 'Against leverage requirements and guidance of about 3.3%'),
    ('agg.lcr', 'Liquidity coverage ratio, Q2 2026 (%)', '155', '', ''),
    ('agg.nsfr', 'Net stable funding ratio (%)', '125', '', ''),
    ('agg.roe', 'Return on equity, Q2 2026 annualised (%)', '11', '9.5', 'Almost 11%; 9.5% in 2025'),
    ('agg.ci', 'Cost-to-income ratio (%)', '53', '55', ''),
    ('agg.npl', 'Non-performing loan ratio, Q2 2026 (%)', '1.9', '', ''),
]
SOURCES = [
    ('ECB, Aggregated results of the 2026 SREP, 19 Nov 2026', 'https://www.bankingsupervision.europa.eu/activities/srep/2026/html/ssm.srep202611_aggregatedresults2026.en.html'),
]
P2R_TABLE = ('ECB Pillar 2 requirement table (2025–27), updated 19 Nov 2026', 'https://www.bankingsupervision.europa.eu/activities/srep/pillar-2-requirement/html/index.en.html')
# ECB P2R table, 19 Nov 2026: (2025, 2026, 2027) total-capital P2R in %
P2R27 = {
    'Crédit Agricole': '1.85', 'Groupe BPCE': '2.15', 'CaixaBank': '1.75', 'Banco Sabadell': '2', 'Intesa Sanpaolo': '1.75',
    'ABN AMRO': '2.6', 'KBC Group': '1.95', 'Nordea': '1.7',
}
NEW_BANKS = [  # bank, group, 2024, 2025, 2026, 2027
    ('Unicaja', 'Spain & Portugal', '', '2.15', '2', '1.9'),
    ('Ibercaja', 'Spain & Portugal', '', '1.9', '1.75', '1.75'),
    ('Kutxabank', 'Spain & Portugal', '', '1.2', '1.2', '1.35'),
    ('Caixa Geral de Depósitos', 'Spain & Portugal', '', '1.9', '1.9', '1.7'),
]

# Banks whose 2027 CET1 requirement is not public: keep the latest published (2026) figure, and say so in Confidence
LATEST = {  # bank id: (CET1 requirement 2026 %, confidence note, source line)
    'ca': ('10.4', 'Latest published: 2026 requirement (ECB notification, Oct 2025); 2027 not found',
           'Crédit Agricole Group 2026 Pillar 2 notification: CET1 at least 10.4% from 1 Jan 2026, P2R 1.80% | https://www.credit-agricole.com/en/finance/financial-press-releases/credit-agricole-group-and-credit-agricole-s.a.-disclose-ecb-capital-requirements'),
    'db': ('11.2', 'Latest published: 2026, derived (CET1 13.9% less the 270 bp MDA buffer the bank gave for Q2 2026); 2027 table published as image only',
           'Deutsche Bank publishes 2026 SREP requirements (P2R 2.85%), 3 Nov 2025 | https://www.db.com/news/detail/20251103-deutsche-bank-publishes-2026-srep-requirements?language_id=1'),
    'bpce': (None, 'Latest published: 2026 requirement (bank page); 2027 not found', None),
}


def main():
    book = u.read_xlsx(WB)
    S = book['SREP 2026']; h = S[0]
    K, SEC, MET, VAL, PRV, NOTE = (h.index(c) for c in ('Key', 'Section', 'Metric', 'Value', 'Previous', 'Note'))
    for r in S[1:]:
        r += [''] * (len(h) - len(r))
        if r[K] == 'ictDeficientPct':
            r[VAL] = '96'
            r[NOTE] = 'ECB corrected its press release from 92% to 96%: deficiencies in cybersecurity, third-party risk management and ICT risk controls'
        if r[K] == 'source.19':
            r[VAL], r[NOTE] = P2R_TABLE
    keep = [r for r in S[1:] if not str(r[K]).startswith('agg.') and r[VAL] not in [s[0] for s in SOURCES]]
    for key, metric, value, prev, note in ROWS:
        row = [''] * len(h); row[K], row[SEC], row[MET], row[VAL], row[PRV], row[NOTE] = key, AGG, metric, value, prev, note
        keep.append(row)
    n = max([int(str(r[K]).split('.')[1]) for r in keep if str(r[K]).startswith('source.')] + [0])
    for name, url in SOURCES:
        n += 1; row = [''] * len(h); row[K], row[SEC], row[MET], row[NOTE] = 'source.%d' % n, 'Sources', str(n), url
        row[VAL] = name; keep.append(row)
    # Sources keep the layout of the existing rows: Value holds the name, Note the link
    S[1:] = keep

    P = book['P2R history']; ph = P[0]
    for r in P[1:]:
        r += [''] * (len(ph) - len(r))
        if r[0] in P2R27: r[5] = P2R27[r[0]]
    have = {r[0] for r in P[1:]}
    for b in NEW_BANKS:
        if b[0] not in have: P.append(list(b))
    C = book['Peer capital']; ch = C[0]
    ID, R26, CONF, SRC = (ch.index(c) for c in ('Bank ID', 'CET1 requirement 2026 %', 'Confidence', 'Sources'))
    for r in C[1:]:
        r += [''] * (len(ch) - len(r))
        if r[ID] in LATEST:
            v, conf, src = LATEST[r[ID]]
            if v: r[R26] = v
            r[CONF] = conf
            if src and src not in r[SRC]: r[SRC] = (r[SRC].rstrip() + '\n' + src).strip()
    u.write_xlsx(book, WB)
    print('SREP 2026: %d aggregated rows; P2R history: %d banks' % (len(ROWS), len(P) - 1))


if __name__ == '__main__':
    main()
