#!/usr/bin/env python3
"""Wargames: a reviewed allocation for every item, written to the "Wargame allocation" sheet (10 Dec 2026).

Each row decides one item: Include (with its topics), Exclude (not an incident to rehearse) or Duplicate (the same event is
already listed under another key). Keys: s:<signal ID>, v:<bank-incident ID>, a:<2026 Signals archive ID>. Researched cases
("Wargame incidents") carry their topics on their own sheet; this script also corrects those topics and two of their records.

Topic rules used for the review:
  AI            the attack or fraud used AI (deepfake, cloned voice, agentic tooling)
  Cyber         an intrusion, ransomware, DDoS, theft from systems, or stolen data offered or published
  IT outage     customers lost a service (app, cards, payments) for any reason
  Third party   the failure or breach sat at a provider the bank depends on, or the provider was the way in
  Liquidity     a bank failed, was intervened, lost its licence or froze deposits
  Fraud         money was taken by deception, or a financial-crime (AML/sanctions) failure was penalised
  Data leak     personal or internal data left the institution (any cause), or a penalty for doing so
  Geopolitical  war, strikes, blockades, sanctions packages, or the market shock they caused
Excluded: statements, diplomacy and price commentary with no new event; law-enforcement actions with no stated losses;
unverified headlines with no named victim; sectors outside finance with no read-across.
Idempotent: the sheet is rewritten from this list on every run."""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
import update_risk_monitor as u
WB = os.path.join(os.path.dirname(__file__), '..', 'data', 'Risk-Monitor-Data.xlsx')
REVIEWED = '2026-12-10'
N = {'ai': 'AI as a crisis accelerator', 'cyber': 'Cyber attack and ransomware', 'outage': 'IT outage and operational failure',
     'third': 'Third-party and vendor failure', 'liquidity': 'Liquidity run and bank failure', 'fraud': 'Fraud and financial crime',
     'leak': 'Data leak and conduct', 'geo': 'Geopolitical and market shock'}
I, X, D = 'Include', 'Exclude', 'Duplicate'
# key, decision, topics, reason, display title ('' keeps the record's own)
A = [
 # --- crisis signals --------------------------------------------------------------------------------------------------
 ('s:R89', I, 'cyber outage', 'Suspected attack attempts led to a 45-hour precautionary shutdown of digital banking.', ''),
 ('s:R90', I, 'cyber leak', 'Intrusion with theft of identity data and IBANs.', ''),
 ('s:R91', I, 'ai fraud', 'Deepfake executive on video calls used to authorise wires.', ''),
 ('s:R92', I, 'outage', 'Multi-hour outages at Barclays and HSBC UK.', ''),
 ('s:R45', I, 'geo', 'Mines and strikes in Hormuz; US retaliation.', ''),
 ('s:R46', I, 'geo', 'Drone strikes claimed on a Saudi oil pipeline.', ''),
 ('s:R63', I, 'cyber third leak', 'Breach at an outsourced marketing platform (KARTE, PLAID) exposed 6.5m MUFG customer records.', ''),
 ('s:R65', I, 'cyber leak', 'Cyberattack exposed the records of 7.6m insurance customers.', ''),
 ('s:R69', I, 'outage third', 'Microsoft 365, a critical provider, down for nearly 24 hours from a software defect; not cyber.', ''),
 ('s:R67', I, 'cyber outage leak', 'Ransomware closed branches for a week and exposed SSNs of 16,069 people.', ''),
 ('s:R75', I, 'fraud', 'Impersonation of bank anti-fraud departments; EUR 1.14m from about 130 victims in Spain.', ''),
 ('s:R06', I, 'geo', 'Houthi strike on Riyadh airport and a run of attacks on ships.', ''),
 ('s:R08', I, 'geo', 'Largest EU Russia sanctions expansion: screening impact on clients and payments.', ''),
 ('s:R22', I, 'cyber', 'Active credential campaign on Fortinet devices used as a ransomware entry point.', ''),
 ('s:R33', I, 'cyber third leak', 'Breach at EY, a service provider, exposed Goldman Sachs and Man Group client data.', ''),
 ('s:R44', I, 'cyber third outage', 'Ransomware at a cloud provider took a region down for 495 customers.', ''),
 ('s:R26', I, 'cyber leak', 'Broker-dealer breach exposed SSNs and financial data of up to 2.5m people.', ''),
 ('s:R36', X, '', 'Healthcare records at Oracle Health: outside financial services, no bank read-across.', ''),
 ('s:R38', I, 'cyber outage', 'Suspicious cyber activity led to suspended depositor services.', ''),
 ('s:T03', I, 'geo', 'Tankers hit by mines in Hormuz; Brent near $95.', ''),
 # --- bank incidents ----------------------------------------------------------------------------------------------------
 ('v:BV10', D, '', 'Same event as signal R89 (Standard Chartered).', ''),
 ('v:BV11', D, '', 'Same event as signal R90 (BRED).', ''),
 ('v:BV13', D, '', 'Same event as signal R67 (Sawyer Savings Bank).', ''),
 ('v:BV14', I, 'cyber leak', 'Customer records on the dark web, confirmed by the bank in a regulatory filing.', ''),
 ('v:BV475', I, 'outage leak', 'App update showed customers other people\'s transactions: a software defect, not an attack.', 'Lloyds Banking Group: app update shows customers other people\'s transactions'),
 ('v:BV440', I, 'outage third', 'Redsys, the card and ATM switch most Spanish banks rely on, failed nationwide.', 'Redsys: nationwide card and ATM outage in Spain'),
 ('v:BV403', I, 'outage', 'Three-hour outage across Lloyds Banking Group brands.', 'Lloyds Banking Group: three-hour outage across all brands'),
 ('v:BV335', I, 'outage', 'App and web down for several hours at CaixaBank.', 'CaixaBank: app and web down for several hours'),
 ('v:BV324', I, 'outage', 'Three-hour outage across all NAB channels.', 'NAB: three-hour outage across internet, phone and app banking'),
 ('v:BV262', I, 'outage', 'Web and app down for almost a day after a communications fault.', 'Bankinter: web and app down for almost a day'),
 ('v:BV415', I, 'outage', 'BBVA app outage; users locked out.', 'BBVA Peru and Mexico: app outage locks users out'),
 # --- 2026 Signals archive ----------------------------------------------------------------------------------------------
 ('a:4', I, 'geo', 'Houthi attacks on Riyadh move oil prices.', ''),
 ('a:10', I, 'geo', 'Russian missile and drone barrage; Ukrainian strikes on Crimea and Tatarstan.', ''),
 ('a:14', I, 'fraud leak', 'Customer data obtained from Revolut with fake Italian authority requests, then used to plan attacks on about 700 customers.', 'Revolut: 10 arrested after customer data obtained with fake authority requests'),
 ('a:15', D, '', 'Covered by signal R75 (Spanish scam arrests).', ''),
 ('a:16', X, '', 'A minister\'s statement, not an incident.', ''),
 ('a:23', X, '', 'Price commentary with no new event.', ''),
 ('a:26', I, 'geo', 'Iran strikes a US-used airbase in Kuwait; Bahrain hit repeatedly.', ''),
 ('a:27', I, 'geo', 'LPG carrier set ablaze; blockade extended to ship-to-ship receivers.', ''),
 ('a:62', X, '', 'Law-enforcement takedown with no stated losses.', ''),
 ('a:63', X, '', 'Price commentary: no oil shock.', ''),
 ('a:68', D, '', 'Same event as signal R69 (Microsoft 365 outage).', ''),
 ('a:82', I, 'geo', 'Blockade expanded; IRGC lifts its missile-range limit.', ''),
 ('a:89', X, '', 'Unverified headline with no named bank.', ''),
 ('a:93', X, '', 'Sanctions designations: an enforcement action, not an incident.', ''),
 ('a:95', I, 'geo', 'One of the largest Russian attacks on Ukraine\'s energy system.', ''),
 ('a:118', X, '', 'Diplomacy, no new event.', ''),
 ('a:121', I, 'ai cyber third leak', 'Intrusion through agentic AI tooling at a compliance vendor used by banks; customer contacts exposed.', 'Chainalysis: intrusion through agentic AI tooling exposes customer contacts'),
 ('a:126', I, 'cyber', 'North Korean theft of about US$6.3bn from Binance.', ''),
 ('a:153', I, 'cyber leak', 'Breach claim on a crypto exchange; unverified.', 'KuCoin: WhiteArmor claims a breach (unverified)'),
 ('a:166', I, 'fraud cyber', 'Criminal panel automating Pix fraud, found by CrowdStrike, in a Santander market.', 'Brazil: CrowdStrike finds a panel automating Pix fraud (SLIM SPIDER)'),
 ('a:173', I, 'geo', 'Blockade at 100 days: US$25bn of crude blocked.', ''),
 ('a:184', I, 'third outage', 'Power event at a Google Cloud zone took down Revolut and disrupted Lloyds and HSBC customers.', ''),
 ('a:194', I, 'geo', 'Attacks in Hormuz rise; oil flows fall again.', ''),
 ('a:197', I, 'fraud', 'US$1.2bn AML and sanctions penalty on Bank of America.', 'Bank of America: US$1.2bn OCC and FinCEN AML and sanctions penalty'),
 ('a:206', I, 'geo', 'Tanker attacks in Hormuz at a wartime high.', ''),
 ('a:207', X, '', 'A political statement, not an incident.', ''),
 ('a:218', I, 'cyber fraud', 'Intrusion in the SPEI reversal process and transfer service at two Mexican institutions.', 'Mexico: intrusion in the SPEI reversal and transfer service at two institutions'),
 ('a:224', D, '', 'Same event as bank incident BV324 (NAB).', ''),
 ('a:225', X, '', 'Diplomacy, no new event.', ''),
 ('a:235', D, '', 'Same event as bank incident BV335 (CaixaBank).', ''),
 ('a:237', I, 'geo', 'About 100 US strikes on Iran; Iranian retaliation across Gulf bases.', ''),
 ('a:239', I, 'cyber', 'About US$350m stolen from Bitget.', 'Bitget: about US$350m stolen'),
 ('a:251', I, 'fraud', 'Record FinCEN penalty for unmonitored FX wires.', 'UBS Financial Services: FinCEN US$125m penalty over unmonitored FX wires'),
 ('a:256', I, 'leak', 'Penalty after a card-company data breach.', 'Lotte Card: fined about US$3.38m over its data breach'),
 ('a:257', X, '', 'Law-enforcement takedown with no stated losses.', ''),
 ('a:271', I, 'geo', 'US reinstates the blockade of Iranian ports.', ''),
 ('a:283', I, 'cyber third leak', 'Ransomware at a law firm exposed borrower SSNs.', 'Navient: ransomware at an outside law firm exposes borrower SSNs'),
 ('a:291', I, 'cyber outage', 'Ransomware across a bank\'s servers disrupted operations.', 'River Bank & Trust: ransomware across servers disrupts operations'),
 ('a:292', I, 'leak', 'Data-protection fine for breach-detection failures.', 'CaixaBank: AEPD fines EUR 500k for breach-detection failures'),
 ('a:295', I, 'fraud', 'Organised Pix scam gangs in a Santander market.', 'Brazil: gangs professionalise Pix scams (up to R$80k a day)'),
 ('a:303', D, '', 'Same event as bank incident BV403 (Lloyds).', ''),
 ('a:320', I, 'fraud', 'Collateral fraud (double-pledging) behind the MFS collapse.', 'MFS collapse: double-pledged collateral leaves lenders exposed'),
 ('a:340', D, '', 'Same event as bank incident BV440 (Redsys).', ''),
 ('a:345', I, 'leak', 'Business suspension ordered over a data breach.', 'Lotte Card: FSS orders a 4.5-month suspension over its breach'),
 ('a:346', I, 'cyber leak', 'Possible data leak amid a wave of brokerage account takeovers.', 'Rakuten Securities: notice of a possible data leak'),
 ('a:357', I, 'liquidity fraud', 'Licence revoked over AML failures and asset stripping.', 'Bank RMP: licence revoked over AML failures and asset stripping'),
 ('a:360', I, 'cyber leak', 'Network intrusion with exfiltration of 182,793 people\'s data.', 'Heritage Bank: intrusion and data theft affecting 182,793 people'),
 ('a:380', I, 'cyber', 'Hacktivist DDoS wave after the strikes on Iran.', ''),
 ('a:386', I, 'cyber', 'DDoS campaign on Spanish domains.', 'Spain: 8,044 DDoSia attacks on 167 domains (NoName057(16))'),
 ('a:389', I, 'cyber leak', 'Claimed theft of tax-agency data on 47m citizens; feeds phishing. Unverified.', 'Spain\'s tax agency (AEAT): data on 47m citizens claimed (unverified)'),
 ('a:406', I, 'cyber leak', 'Claimed theft of 20m+ customer records including IBANs; feeds bank-impersonation fraud. Unverified.', 'Endesa: hacker claims data on 20m+ customers, with IBAN and DNI (unverified)'),
 ('a:417', I, 'cyber third leak', 'Breach at a marketing vendor serving 74+ banks.', 'Marquis Software: breach at a bank marketing vendor reaches 74+ institutions'),
 ('a:418', I, 'fraud', 'Double-pledged auto loans behind a US$1.9bn collapse.', 'Tricolor: SEC charges former executives over double-pledged auto loans'),
 ('a:422', I, 'third outage', 'Cloudflare failure cascaded into digital banking.', ''),
 # bank failures and interventions the keyword filter missed
 ('a:99', I, 'liquidity', 'Central bank intervened in Paraguay\'s largest digital bank; about 3m accounts frozen.', 'Ueno Bank (Paraguay): central bank intervenes; about 3m accounts frozen'),
 ('a:102', D, '', 'Same event as a:99 (Ueno Bank intervention).', ''),
 ('a:22', D, '', 'Follow-up to a:99 (Ueno Bank depositor reimbursement).', ''),
 ('a:88', X, '', 'Unverified political fallout.', ''),
 ('a:122', I, 'liquidity fraud', 'Licence revoked and bankruptcy after alleged unlawful transfers of about US$428m.', 'Alta Banka (Serbia): licence revoked; owner held over US$428m of transfers'),
 ('a:105', D, '', 'Same event as a:122 (Alta Banka).', ''),
 ('a:220', I, 'liquidity', 'Largest US bank failure of 2026 (US$736m assets).', 'Nano Banc: largest US bank failure of 2026'),
 ('a:341', I, 'liquidity', 'US$306m bank failed; insured deposits only transferred.', 'Community Bank and Trust – West Georgia: bank fails'),
 ('a:397', I, 'liquidity', 'First US bank failure of 2026.', 'Metropolitan Capital Bank & Trust: first US bank failure of 2026'),
 ('a:266', I, 'liquidity', 'US$73m bank closed by the state regulator.', 'Small Business Bank (Kansas): bank closed'),
 ('a:243', I, 'liquidity', '153-year-old thrift failed.', 'Tioga-Franklin Savings Bank: thrift fails'),
 ('a:425', I, 'liquidity fraud', 'Banco Master liquidation: about R$76bn hole; deposit guarantor paid R$54.8bn.', 'Banco Master: one year on, R$54.8bn paid by the deposit guarantor'),
 ('a:401', I, 'liquidity', 'Licence revoked.', 'New Moscow Bank: licence revoked'),
 ('a:327', I, 'liquidity', 'Co-operative bank licence cancelled.', 'Sarvodaya Co-operative Bank: licence cancelled'),
 ('a:273', X, '', 'US$3.8m institution: too small to rehearse against.', ''),
 ('a:47', D, '', 'Same event as the researched Chase outage case.', ''),
 ('a:109', D, '', 'Part of the Banco Master case (a:425).', ''),
 ('a:193', X, '', 'A summary list of failures, not an event.', ''),
 ('a:229', X, '', 'Resolution guidance, not an incident.', ''),
 ('a:366', X, '', 'Legislation, not an incident.', ''),
 ('a:247', X, '', 'A consolidation trend, not an incident.', ''),
 ('a:361', X, '', 'Capital deadline met; no failure.', ''),
]
# researched cases: topics by headline prefix, and record corrections
CUR_TOPICS = {
 'Fideuram': 'ai fraud', 'Singapore': 'ai fraud', 'Danske Bank': 'ai fraud', 'Arup Hong Kong': 'ai fraud',
 'South Korea': 'ai cyber leak', 'Crédit Mutuel Arkéa': 'cyber fraud third', 'BRB (Banco de Brasília)': 'cyber fraud third',
 'Deutsche Bank': 'leak', 'JPMorgan Chase, Visa and Mastercard': 'cyber third leak', 'Chase outage': 'outage',
 'Portugal': 'cyber leak', 'Banco do Brasil': 'cyber leak', 'Wise Spain': 'cyber leak', 'BBVA México': 'cyber leak',
 'Santander: ShinyHunters': 'cyber third leak'}
ARKEA = {
 'Date': '2026-11-04',
 'Headline': 'Crédit Mutuel Arkéa: about €100m sent out of the bank’s own account by instant transfer after attackers came in through a provider’s platform',
 'Who was impacted': 'Crédit Mutuel Arkéa (France), its own funds; the bank says customers’ money was not affected, but some customer transfers were delayed',
 'What happened': 'Attackers reached Arkéa through the platform of an unnamed service provider and used the bank’s own account to send instant transfers to other institutions, reportedly converted into crypto. Signs of compromise at the provider date from 27 October; the transfers began on 1 November; the bank measured the scale on the morning of 3 November, after blockchain investigator ZachXBT flagged an EU institution, and confirmed the attack on 4 November. Arkéa cut external access and its link to the payment system, deleted the accounts used and changed credentials. Arkéa denies that its online bank Fortuneo was the entry point.',
 'Impact': 'High · about €100m stolen, the figure confirmed by the bank (press: €118m; ZachXBT: US$133m in suspicious flows); no customer losses reported',
 'Attention': 'High · national and international coverage (French, crypto and security press)',
 'Fixed': 'Partly · access cut and credentials changed; part of the funds recovered (amount not disclosed, per the Crédit Mutuel confederation president on 6 November)',
 'Root cause': 'Stated: compromise of a third-party provider’s platform, then instant transfers from the bank’s own account, which clear in seconds and are hard to recall. The provider is not named.',
 'Source': 'BleepingComputer; franceinfo; Silicon.fr; MoneyVox',
 'URL': 'https://www.bleepingcomputer.com/news/security/hackers-pull-off-133-million-french-bank-heist-via-service-provider/',
 'What happened next': 'Paris prosecutor’s investigation, handed to the national anti-cybercrime office; recovery work with authorities and payment-chain operators. Earlier record dated 18 November: that was a press article date, not the event.',
}
JPM = {'Date': '2026-11-19',
 'What happened': 'The extortion group “n0n” named the three companies on 16 November with a 48-hour deadline, then posted files on 19 November that it said came from all three. The same day Chase said its own systems were not breached and that marketing data held by vendors (names, email addresses) may be exposed; Visa and Mastercard said no card or payment data was affected. Hackread counted 16,541 unique emails in the Chase files, 7,815 for Visa and 3,210 for Mastercard; Reuters could not verify the data and the vendors are not named.'}

def main():
    book = u.read_xlsx(WB)
    rows = [['Key', 'Decision', 'Topics', 'Reason', 'Title', 'Reviewed']]
    seen = set()
    for k, d, t, why, title in A:
        assert k not in seen, k; seen.add(k)
        rows.append([k, d, ' | '.join(N[x] for x in t.split()), why, title, REVIEWED])
    book['Wargame allocation'] = rows
    W = book['Wargame incidents']; h = [str(x) for x in W[0]]
    for r in W[1:]:
        while len(r) < len(h): r.append('')
        head = str(r[h.index('Headline')])
        for pre, t in CUR_TOPICS.items():
            if head.startswith(pre): r[h.index('Topic')] = ' | '.join(N[x] for x in t.split()); break
        if head.startswith('Crédit Mutuel Arkéa'):
            for c, v in ARKEA.items(): r[h.index(c)] = v
        if head.startswith('JPMorgan Chase, Visa and Mastercard'):
            for c, v in JPM.items(): r[h.index(c)] = v
    u.write_xlsx(book, WB)
    print('Wargame allocation: %d rows (%d include, %d exclude, %d duplicate)' % (len(rows) - 1,
          sum(1 for a in A if a[1] == I), sum(1 for a in A if a[1] == X), sum(1 for a in A if a[1] == D)))

if __name__ == '__main__':
    main()
