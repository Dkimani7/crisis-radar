#!/usr/bin/env python3
"""Wargames: curated incidents with the exercise fields (who, what, impact, attention, fixed, root cause) and topic summaries.
Idempotent. Sources in the URL column; where reports disagree the text says so."""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
import update_risk_monitor as u
WB = os.path.join(os.path.dirname(__file__), '..', 'data', 'Risk-Monitor-Data.xlsx')
H = ['Topic', 'Date', 'Headline', 'Who was impacted', 'What happened', 'Impact', 'Attention', 'Fixed', 'Root cause', 'Source', 'URL']
AI = 'AI as a crisis accelerator'
ROWS = [
 [AI, '2026-09-25', 'Fideuram: cloned voice and fake messages lead to €95m of unauthorised transfers',
  'Fideuram (Intesa Sanpaolo private bank, Italy) and its clients',
  'Fraudsters cloned a lawyer’s voice and sent fake messages so that a bank executive approved transfers. The attack took place in February 2026 and was reported in September.',
  'High · about €95m transferred; around €36m reported unrecovered', 'High · international coverage (Reuters and others)',
  'Partly · part of the money recovered (reports differ: about €53m to $60m); authorities investigating a foreign national living outside Europe',
  'Reported cause: social engineering with an AI-cloned voice and fake messages that got a payment approved', 'OECD.AI incident record', 'https://oecd.ai/en/incidents/2026-09-25-b291'],
 [AI, '2025-03-01', 'Singapore: finance director pays US$499k after a deepfake video call with “senior leadership”',
  'A Singapore company and its finance director', 'During what looked like a Zoom call with the company’s senior leadership, all deepfakes, the finance director was told to authorise a payment of US$499,000.',
  'Medium · US$499,000', 'Medium · regional coverage and industry case studies', 'Not reported in the sources reviewed',
  'Reported cause: a convincing multi-person deepfake call bypassed normal payment checks', 'Tookitaki case study', 'https://www.tookitaki.com/blog/deepfake-ceo-scam-singapore-2025'],
 [AI, '2025-06-01', 'Danske Bank: deepfake videos of the CEO and former CEO push fake investment platforms',
  'Danske Bank (reputation) and members of the public targeted by the scam', 'AI videos showed Danske’s former CEO, against a Danske-style office background, promoting investment platforms. Fact-checkers identified them as fake.',
  'Medium · reputational; losses to the public not quantified', 'Medium · national fact-checkers (TjekDet)', 'Not reported · impersonations of this kind tend to reappear',
  'Reported cause: generative video misusing a bank leader’s likeness for investment fraud', 'Banking News AI incident record', 'https://www.bankingnewsai.com/ai-incidents/danske-bank-2025-ceo-deepfake-investment-ads'],
 [AI, '2024-02-04', 'Arup Hong Kong: employee sends US$25.6m after a video call where every participant was a deepfake',
  'Arup (engineering firm), Hong Kong office', 'A finance employee joined a video call with what looked like the CFO and colleagues, all synthetic, and made 15 transfers totalling about US$25.6m.',
  'High · about US$25.6m in 15 transactions', 'High · global coverage', 'Not reported as recovered in the sources reviewed',
  'Reported cause: trust in a multi-person deepfake video call; no call-back verification', 'Institute for Financial Integrity', 'https://finintegrity.org/deepfake-deep-dive/'],
]
TOPICS = [['Topic', 'Executive summary'],
 [AI, 'AI is speeding crises up in three ways. Deepfake impersonation gets payments approved: Fideuram lost about €95m in 2026 and Arup US$25.6m in 2024. Fake videos of bank leaders sell scams under a bank’s name (Danske Bank). And AI makes fraud and disinformation faster and larger. No documented deepfake-triggered bank run yet, but supervisors warn it is plausible. Exercises should test call-back verification, payment approval under pressure, and how fast we can take down an impersonation.']]
book = u.read_xlsx(WB); added = 0
S = book.get('Wargame incidents') or [H]
have = {(str(r[0]), str(r[2])) for r in S[1:]}
for r in ROWS:
    if (r[0], r[2]) not in have: S.append(r); added += 1
book['Wargame incidents'] = S
T = book.get('Wargame topics') or [TOPICS[0]]
if not any(str(r[0]) == AI for r in T[1:]): T.append(TOPICS[1]); added += 1
book['Wargame topics'] = T
if added: u.write_xlsx(book, WB)
print('Wargames: added %d rows.' % added)
