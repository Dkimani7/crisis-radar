#!/usr/bin/env python3
"""Executive tone (10 Dec 2026): content is written for senior management. It informs (facts, impact, implication);
it does not instruct the reader. This maps every instruction-style sentence found in the data to an executive statement.
Applied to the workbook, the page template and the seed scripts so a refresh cannot bring the old wording back.
Idempotent: a phrase that is no longer present is skipped."""
import os, sys, glob
sys.path.insert(0, os.path.dirname(__file__))
import update_risk_monitor as u
ROOT = os.path.join(os.path.dirname(__file__), '..')
WB = os.path.join(ROOT, 'data', 'Risk-Monitor-Data.xlsx')

FIX = [
 # Key topics brief (Middle East)
 ('Watch three escalation paths: a new Israeli strike while Netanyahu leads a caretaker government, wider Saudi–Houthi fighting, and a Hormuz closure if the US rejects Iran’s offer.',
  'The main escalation risks are a new Israeli strike while Netanyahu leads a caretaker government, wider Saudi–Houthi fighting, and a renewed Hormuz closure if the US rejects Iran’s offer; any of them would lift energy prices and shipping costs again.'),
 ('Watch · Escalation |', 'Risk · Escalation paths |'),
 # Signals: Why it matters
 ('Watch because damage is claimed by the attacker only and unconfirmed by Saudi Arabia.', 'Damage is claimed by the attacker only and is not confirmed by Saudi Arabia.'),
 ('Watch pending any ceasefire collapse or wider spill-over.', 'Relevance rises if the ceasefire collapses or the conflict spills over.'),
 ('Watch: no direct Santander exposure.', 'No direct Santander exposure.'),
 ('Watch: promises only, no legislation;', 'So far these are promises, not legislation;'),
 ('Watch: it is a proposal by one deputy, not government policy, and the bill is not yet law.', 'It is a proposal by one deputy, not government policy, and the bill is not yet law.'),
 ('Watch: read-across for consolidation, no Santander involvement.', 'Read-across for sector consolidation; no Santander involvement.'),
 ('Watch: shows how a single-bank fault can spread through payment links.', 'It shows how a single-bank fault can spread through payment links.'),
 ('Watch: limited data types and no Santander link reported;', 'Limited data types and no Santander link reported;'),
 ('Watch: scale not reported.', 'Scale not reported.'),
 ('Watch: scale and Brazil sector read-across;', 'Scale is unclear; read-across for the Brazilian sector;'),
 ('Watch because Visa is critical payments infrastructure for Santander markets.', 'Relevant because Visa is critical payments infrastructure in Santander markets.'),
 ('Watch: no exploitation reported in the alert;', 'No exploitation reported in the alert;'),
 ('Watch: no Santander impact reported;', 'No Santander impact reported;'),
 ('Watch: sector-wide, no Santander mention.', 'Sector-wide; Santander not mentioned.'),
 ('Watch French and Spanish spreads and bank CDS.', 'French and Spanish spreads and bank CDS are the main transmission channel.'),
 ('Watch for turnout and media pick-up.', 'Impact depends on turnout and media pick-up.'),
 ('Watch; plan branch and operations cover.', 'Branch and operations cover may be stretched on strike days.'),
 ('Watch for patch/credential-reset confirmation.', 'Patch and credential-reset confirmation is still outstanding.'),
 ('Watch for further named financial-firm victims.', 'Further financial firms may yet be named as victims.'),
 ('Watch for a confirmed cause and restoration time.', 'Cause and restoration time are not yet confirmed.'),
 ("Watch: no government yet, and Vox's stance on banks is less predictable than the PP's.", "No government yet; Vox's stance on banks is less predictable than the PP's."),
 ('No direct Santander exposure reported; Watch.', 'No direct Santander exposure reported.'),
 # Signals: Desk assessment
 ('Assess shipping and energy exposure if disruption at Hormuz persists.', 'Shipping and energy exposure grows the longer disruption at Hormuz persists.'),
 ('Assess the confidentiality breach and the potential for the loss of confidence to spread.', 'The confidentiality breach risks a loss of confidence that could spread beyond the bank.'),
 ('Check payment and correspondent exposure to the Russian banks covered by the reported EU sanctions.', 'Payment and correspondent links to the Russian banks covered by the reported EU sanctions are the exposure point.'),
 ('Assess continuity arrangements when a single fault disrupts digital and branch access together.', 'A single fault took out digital and branch access together, a scenario continuity plans often treat separately.'),
 ('Assess the scope of credential misuse and the need to protect affected customers.', 'The extent of credential misuse, and the customers needing protection, are not yet known.'),
 ('Assess customer notification and fraud exposure following a large disclosure at a bank-owned insurer.', 'A large disclosure at a bank-owned insurer brings notification duties and follow-on fraud risk.'),
 ('Validate provider exposure and distinguish the confirmed supplier incident from the wider attacker claims.', 'The confirmed supplier incident is narrower than the wider attacker claims; provider exposure is the relevant question.'),
 ('Assess continuity and notification obligations after the confirmed provider breach affecting Sawyer Savings Bank.', 'The confirmed provider breach at Sawyer Savings Bank triggers continuity and notification obligations.'),
 ('Keep the energy-price and shipping stress scenarios live;', 'Energy-price and shipping stress scenarios remain relevant;'),
 ('Track the PP–Vox agreement for bank-tax and consumer-credit measures.', 'The PP–Vox agreement will decide bank-tax and consumer-credit measures.'),
 ('Prepare messaging on the AI rationale and voluntary exits;', 'Messaging on the AI rationale and voluntary exits will shape the reaction;'),
 ("Use as a wargame case: when to switch off digital channels, and the regulator's outage cap.", "A strong wargame precedent: the decision to switch off digital channels, and the regulator's outage cap."),
 ('Check call-back and dual-approval rules for executive payment requests.', 'Call-back and dual-approval controls on executive payment requests are the main defence against this fraud.'),
 # Edition summary
 ('Expect strike threats and "jobs lost to AI" coverage;', 'Strike threats and "jobs lost to AI" coverage are likely;'),
 # Radar: what to assess
 ('Map the relevant firms and branches, rerun the 12-month average asset calculation under the proposed perimeter, and check which entities would need to report or consider a waiver.',
  'The proposed perimeter changes the 12-month average asset calculation; some firms and branches may have to report or seek a waiver.'),
 ('Confirm which proposal applies to the US entities in scope before mapping gaps in due diligence, contracting and ongoing monitoring.',
  'Which proposal applies to the US entities in scope determines the gaps in due diligence, contracting and ongoing monitoring.'),
 ('Check risk ownership, reporting and escalation, and how the framework operates across entities.', 'Risk ownership, reporting, escalation and cross-entity operation are the areas affected.'),
 ('Check capital calculations and reporting templates against the final instruments.', 'Capital calculations and reporting templates are affected by the final instruments.'),
 ('Track the 2028 internal-model work separately from the 2027 implementation.', 'Internal-model work runs to 2028, separate from the 2027 implementation.'),
 ('Confirm which entities meet the small and non-complex definition, then map their risk governance and transition planning evidence against the final guidelines.',
  'Entities meeting the small and non-complex definition face lighter requirements; risk governance and transition-planning evidence are measured against the final guidelines.'),
 ('Test whether key entities and assumptions still hold under faster outflows.', 'Faster outflow assumptions put pressure on key entities and planning assumptions.'),
 ('Assess proposed changes to statement presentation, disclosures and reporting processes.', 'The proposals change statement presentation, disclosures and reporting processes.'),
 ('Track the final Brazilian text for the local implementation date.', 'The local implementation date depends on the final Brazilian text.'),
 ('Review the draft when published for changes to eligible liabilities or target-setting, and assess any impact on issuance and funding plans.',
  'Changes to eligible liabilities or target-setting in the draft would affect issuance and funding plans.'),
 ('Watch for Commission endorsement.', 'Commission endorsement is pending.'),
 ('Expect more of that in the simplification agenda.', 'More of this is likely under the simplification agenda.'),
 ('Check the Q4 2026 decision note;', 'The Q4 2026 decision note sets the detail;'),
 ('Check national transposition gaps.', 'National transposition gaps remain.'),
 ('Expect requests for client-level flood and heat data.', 'Requests for client-level flood and heat data are likely.'),
 ('Check energy and shipping exposures in Santander markets.', 'Exposure for Santander markets runs through energy prices and shipping costs.'),
 # Archive
 ('Check the live FDIC list before relying on this count.', 'Count as at the date shown; the live FDIC list may differ.'),
 ('Test before the 2027 presidential election (no Santander presence)', 'Political test ahead of the 2027 presidential election (no Santander presence)'),
 # Wargame cases
 ('Stress on mortgage and insurance markets in fire zones.', 'Mortgage and insurance markets in fire zones under strain.'),
 ('Set up the March 2023 failure.', 'Laid the ground for the March 2023 failure.'),
]
# bare relevance labels at the end of a "why it matters" text
TAIL = [('; Watch.', '; watch-list item, no direct impact.'), ('. Watch.', '. Watch-list item, no direct impact.')]

def fix(text):
    if not isinstance(text, str):
        return text, 0
    n = 0
    for a, b in FIX + TAIL:
        if a in text:
            text = text.replace(a, b); n += 1
    return text, n

def main():
    total = 0
    book = u.read_xlsx(WB)
    for sh, rows in book.items():
        for r in rows[1:] if rows else []:
            for i, v in enumerate(r):
                r[i], k = fix(v); total += k
    u.write_xlsx(book, WB)
    files = [os.path.join(ROOT, 'src', 'risk-monitor.original.html')] + [f for f in glob.glob(os.path.join(ROOT, 'tools', 'seed_*.py'))]
    for f in files:
        s = open(f, encoding='utf-8').read(); t = s
        for a, b in FIX + (TAIL if f.endswith('.html') else []):
            t = t.replace(a, b)
            t = t.replace(a.replace('’', "\\u2019"), b.replace('’', "\\u2019"))
            t = t.replace(a.replace("'", "\\'"), b.replace("'", "\\'"))
        if t != s:
            open(f, 'w', encoding='utf-8').write(t); print('updated', os.path.relpath(f, ROOT))
    print('tone fixes applied to workbook cells:', total)

if __name__ == '__main__':
    main()
