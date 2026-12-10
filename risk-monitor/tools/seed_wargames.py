#!/usr/bin/env python3
"""Wargames: curated incidents with the exercise fields (who, what, impact, attention, fixed, root cause) and topic summaries.
Idempotent. Sources in the URL column; where reports disagree the text says so."""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
import update_risk_monitor as u
WB = os.path.join(os.path.dirname(__file__), '..', 'data', 'Risk-Monitor-Data.xlsx')
H = ['Topic', 'Date', 'Headline', 'Who was impacted', 'What happened', 'Impact', 'Attention', 'Fixed', 'Root cause', 'Source', 'URL', 'What happened next']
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

CY, TP, OUT, LK = 'Cyber attack and ransomware', 'Third-party and vendor failure', 'IT outage and operational failure', 'Data leak and conduct'
ROWS += [
 [AI + ' | ' + CY, '2026-10-07', 'South Korea: seven or more banks and lenders breached; data of at least 68,000 people exposed; AI-assisted attacker suspected',
  'Shinhan Bank, KB Kookmin, Hana, BNK Busan, Welcome and Yegaram savings banks, Hyundai Capital and their customers',
  'From late September to early October 2026 an attacker broke into at least seven Korean financial firms. CrowdStrike assessed it as likely a single, financially motivated operator; signs of AI tooling were reported.',
  'High · personal data of at least 68,000 people; per-bank figures vary by source (Shinhan about 25,000 records)', 'Very high · raised by the President at a cabinet meeting (6 Oct); national and international coverage',
  'Not yet · investigations open; attribution of every intrusion to one actor not settled', 'Not fully stated · reporting points to AI-assisted intrusion by one operator; entry points not published',
  'BleepingComputer', 'https://www.bleepingcomputer.com/news/security/south-korea-probes-bank-breaches-amid-suspected-ai-powered-attacks/',
  'Consumer alert from regulators; emergency meeting of the Financial Services Commission; government probe into AI use in the attacks'],
 [TP + ' | ' + CY, '2026-11-18', 'Crédit Mutuel Arkéa: €100m–€118m moved out of the bank’s own account through a third-party provider’s platform',
  'Crédit Mutuel Arkéa (France); customers’ money reported untouched',
  'Attackers reached an internal account of the bank through the platform of an unnamed third-party provider and transferred funds to other financial institutions. A blockchain investigator flagged it first; the bank confirmed two days later.',
  'High · over €100m (Le Télégramme: over €118m); the bank says the final figure is not known but its stability is not at risk', 'High · national and international coverage',
  'Partly · some transactions suspended, some funds frozen for recovery', 'Stated: compromise of a third-party provider’s platform; technical details disputed (the bank rejects claims that its subsidiary Fortuneo was the entry point)',
  'CSO Online', 'https://www.csoonline.com/article/4245357/french-banking-group-hit-by-supply-chain-cyberattack.html',
  'Paris Public Prosecutor opened a formal investigation; funds may have been converted to crypto'],
 [CY + ' | ' + TP, '2026-09-15', 'BRB (Banco de Brasília): R$43m of court deposits diverted after a breach of an external platform',
  'BRB and the Bahia state court’s judicial deposits held on the BRBJUS platform',
  'Hackers exploited flaws in an external technology environment BRB uses to manage judicial deposits and diverted about R$43 million. One outlet reports a far larger R$523m via 520 Pix transfers; that figure is unconfirmed.',
  'High · about R$43m (unconfirmed reports up to R$523m)', 'Medium · Brazilian national press',
  'Partly · services gradually restored; BRB says no loss will fall on the courts or beneficiaries', 'Stated: security flaws in an external platform for judicial deposits',
  'Correio Braziliense', 'https://www.correiobraziliense.com.br/economia/2026/09/7505841-hackers-invadem-sistema-do-brb-e-desviam-rs-43-milhoes.html',
  'Police investigation; possible political motive and perpetrators abroad, per sources close to BRB'],
 [LK, '2026-11-17', 'Deutsche Bank: more than 15 million internal files leaked (“Inside Deutsche Bank”); data-protection probe opened',
  'Deutsche Bank (Germany)', 'Emails, minutes and other internal documents on dealings with Russian oligarchs and Jeffrey Epstein were shared with a consortium of journalists and published from 17 November.',
  'High · shares fell about 4–6% on the disclosures; reputational', 'Very high · global coverage',
  'Not applicable · the bank says no account data, logins or payment data were accessed, the matters are old and controls were reinforced', 'Not stated · how the files left the bank is not public',
  'Bloomberg', 'https://www.bloomberg.com/news/articles/2026-11-19/deutsche-bank-probed-by-regulator-over-data-handling-after-leak',
  'The Hesse data-protection commissioner opened a probe (18 Nov) into the bank’s data protection and whether the leak was reported in time'],
 [TP + ' | ' + CY, '2026-11-24', 'JPMorgan Chase, Visa and Mastercard confirm incidents at outside vendors after hackers post data',
  'JPMorgan Chase, Visa and Mastercard customers (marketing data at vendors)',
  'The extortion group “n0n” posted files it said came from all three. Chase says its own systems were not breached; attackers reached marketing data at vendors that may include names and email addresses. Visa says no payment data was affected.',
  'Medium · names and emails; the group’s victim counts are unverified', 'High · Reuters and global coverage', 'Not reported',
  'Stated: compromise of third-party vendors holding marketing data', 'Forbes', 'https://www.forbes.com/sites/larsdaniel/2026/11/24/chase-visa-and-mastercard-confirm-vendor-cyber-incidents-after-hackers-post-data/',
  'Customer notifications; no link established to the earlier Chase outage'],
 [OUT, '2026-11-16', 'Chase outage delays online banking across major US banks',
  'JPMorgan Chase customers and other US banks connected to it', 'A technical issue at JPMorgan Chase on 16 November triggered online banking delays affecting many major US banks.',
  'Medium · hours of delays at several banks', 'High · national coverage', 'Yes · services restored', 'Stated: a technical issue; the bank says there is no evidence of a cyberattack',
  'Cybernews', 'https://cybernews.com/security/visa-jpmorgan-data-breach/', 'The bank separated it from the later vendor data incident'],
]

TOPICS = [['Topic', 'Executive summary'],
 [AI, 'AI is speeding crises up in three ways. Deepfake impersonation gets payments approved: Fideuram lost about €95m in 2026 and Arup US$25.6m in 2024. Fake videos of bank leaders sell scams under a bank’s name (Danske Bank). And AI makes fraud and disinformation faster and larger. No documented deepfake-triggered bank run yet, but supervisors warn it is plausible. Exercises should test call-back verification, payment approval under pressure, and how fast we can take down an impersonation.']]
book = u.read_xlsx(WB); added = 0
S = book.get('Wargame incidents') or [H]
if S and 'What happened next' not in [str(x) for x in S[0]]: S[0] = list(S[0]) + ['What happened next']
key = lambda h: str(h).split(':')[0].strip().lower()   # the case is known by its institution; topics and wording may be corrected later
have = {key(r[2]) for r in S[1:]}
for r in ROWS:
    if key(r[2]) not in have: S.append(r); added += 1
book['Wargame incidents'] = S
T = book.get('Wargame topics') or [TOPICS[0]]
if not any(str(r[0]) == AI for r in T[1:]): T.append(TOPICS[1]); added += 1
book['Wargame topics'] = T
if added: u.write_xlsx(book, WB)
print('Wargames: added %d rows.' % added)
