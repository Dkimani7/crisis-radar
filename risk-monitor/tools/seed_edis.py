#!/usr/bin/env python3
"""EDIS progress milestones for S&R News → Banking Union → EDIS. Idempotent; each row carries its source.
Where sources disagree (e.g. the Council's CMDI adoption date) the detail says so."""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
import update_risk_monitor as u
WB = os.path.join(os.path.dirname(__file__), '..', 'data', 'Risk-Monitor-Data.xlsx')
H = ['Date', 'Milestone', 'Detail', 'Status', 'Stage', 'Source', 'URL']
ROWS = [
 ['2026-11-19', 'EBA backs a common European deposit insurance scheme', 'The EBA says it supports further progress on the Banking Union including deposit insurance, is not working on alternatives to a common scheme, and notes the Commission will present deposit-insurance proposals in its banking package (Q1 2027).', 'Support', 'Policy push', 'EBA press release', 'https://www.eba.europa.eu/publications-and-media/press-releases/eba-supports-further-progress-banking-union-including-deposit-insurance'],
 ['2026-11-06', 'ECB Supervisory Board and SRB chairs call for common deposit insurance', 'Claudia Buch and Dominique Laboureix, responding to the Commission’s competitiveness plan, urge a common deposit insurance framework, freer flows of capital and liquidity within groups, and stronger liquidity in resolution.', 'Support', 'Policy push', 'GRC Report', 'https://www.grcreport.com/post/ecb-supervisory-board-member-frames-supervision-and-resolution-as-a-single-conti-162a305b'],
 ['2026-07-17', 'Commission Communication on banking competitiveness: 2015 EDIS proposal shelved; new proposals due with the Q1 2027 banking package', 'Commentators read the Communication as shelving the 2015 EDIS proposal. Fitch expects a redesigned scheme that may apply only to banks under the SSM. The Commission will present deposit-insurance proposals in the banking package expected in Q1 2027.', 'Expected', 'New proposal', 'European Commission', 'https://finance.ec.europa.eu/publications/commission-outlines-measures-strengthen-europes-banking-sector-and-support-growth_en'],
 ['2026-06-09', 'Council note lists the 2015 EDIS proposal among files marked for withdrawal', 'A Council presidency note on financial-services files lists EDIS as a proposal to be withdrawn under the Commission’s 2025 work programme.', 'Stalled', 'Negotiation', 'Council of the EU', 'https://data.consilium.europa.eu/doc/document/ST-9814-2026-INIT/en/pdf'],
 ['2026-03-26', 'Council formally adopts the CMDI reform (crisis management and deposit insurance)', 'The review amends the BRRD, SRMR and DGSD and lets deposit guarantee schemes or the Single Resolution Fund bridge gaps in resolution. Sources give 5 or 26 March 2026 for the Council adoption. It does not create a common scheme.', 'Done', 'Interim step (CMDI)', 'Regulation Tomorrow', 'https://www.regulationtomorrow.com/2026/03/council-formally-adopts-cmdi-review-trilogue-agreement/'],
 ['2025-06-25', 'Political agreement on the CMDI reform', 'Council and Parliament strike a deal on the crisis management and deposit insurance framework; the Eurogroup President welcomes it the next day.', 'Done', 'Interim step (CMDI)', 'Council of the EU', 'https://www.consilium.europa.eu/en/press/press-releases/2025/06/25/bank-resolution-council-and-parliament-strike-deal-to-strengthen-the-eu-crisis-management-framework/'],
 ['2024-06-19', 'Council agrees its position on the CMDI framework', 'Member states agree their negotiating position on the bank crisis management and deposit insurance review.', 'Done', 'Interim step (CMDI)', 'Council of the EU', 'https://www.consilium.europa.eu/en/press/press-releases/2024/06/19/bank-crisis-management-and-deposit-insurance-framework-council-agrees-on-its-position/'],
 ['2022-12-05', 'Key MEPs call for breaking the deadlock on EDIS', 'The ECON chair and coordinators of six political groups urge the Commission to revive EDIS and warn that the CMDI review is no replacement for it.', 'Stalled', 'Negotiation', 'European Parliament', 'https://www.europarl.europa.eu/news/en/press-room/20221205IPR60902/key-meps-call-for-breaking-deadlock-on-bank-deposit-insurance-scheme'],
 ['2015-11-24', 'Commission proposes EDIS', 'A three-stage scheme over eight years for euro-area deposits: reinsurance of national schemes, then co-insurance, then full insurance replacing national schemes. Blocked since by member states.', 'Done', 'Proposal', 'European Commission', 'https://finance.ec.europa.eu/banking/banking-union/european-deposit-insurance-scheme_en'],
]
book = u.read_xlsx(WB)
S = book.get('EDIS milestones') or [H]
have = {(str(r[0]), str(r[1])) for r in S[1:]}
new = [r for r in ROWS if (r[0], r[1]) not in have]
if new or 'EDIS milestones' not in book:
    book['EDIS milestones'] = S + new
    u.write_xlsx(book, WB)
print('EDIS milestones: added %d rows.' % len(new))
