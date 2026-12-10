#!/usr/bin/env python3
"""Wargames, Cyber: data offered for sale on the dark web or hacker forums (researched 10 Dec 2026).
Claims that are not confirmed say so. Idempotent: rows are matched on Topic + Headline."""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
import update_risk_monitor as u
WB = os.path.join(os.path.dirname(__file__), '..', 'data', 'Risk-Monitor-Data.xlsx')
CY, TP, LK = 'Cyber attack and ransomware', 'Third-party and vendor failure', 'Data leak and conduct'
ROWS = [
 [CY + ' | ' + LK, '2026-12-09', 'Portugal: hacker offers 11 million personal records for sale on a cybercrime forum',
  'People in Portugal; the post claims data on the President and the Prime Minister',
  'A user advertised on BreachForums a dataset said to hold 11 million records: names, phone numbers, national health-service numbers and tax numbers (NIF). The post went up on 7 December and drew national attention on 9 December. No price was given.',
  'High if genuine · national-scale identity data that can fuel phishing and account takeover; not verified', 'High · Portuguese national press and Euronews',
  'Not yet · the Polícia Judiciária and the National Cybersecurity Centre (CNCS) are assessing the claim', 'Not stated · where the data came from is unknown',
  'Observador', 'https://observador.pt/2026/12/09/hacker-diz-ter-acesso-a-dados-de-11-milhoes-de-pessoas-em-portugal-pj-e-centro-de-ciberseguranca-avaliam-a-situacao/',
  'Euronews (10 Dec) reports the claim as unverified; Tek Notícias says it was first posted on 7 December'],
 [CY, '2026-11-10', 'Banco do Brasil: forum seller claims 22.7m customer records; bank confirms access with a valid credential found online',
  'Banco do Brasil account holders',
  'A user called “bozzmk” advertised on a restricted forum a database he said came straight from the bank and claimed 22.7 million records. The bank says third parties reached personal data (name, CPF, email, branch and in some cases account number) by misusing a valid credential available online. It detected the access on 12 November and emailed customers on 17 November.',
  'Medium · personal data only; the bank says passwords, tokens and transactions were not affected. One portal estimates 153,000 customers; the bank has not confirmed a number', 'High · Brazilian national press',
  'Partly · access closed and customers told; the seller’s 22.7 million figure is unverified', 'Stated: misuse of a valid credential found on the internet',
  'SpaceMoney', 'https://www.spacemoney.com.br/tecnologia/banco-do-brasil-acesso-indevido-dados/',
  'Customer alert on 24 November (Correio do Estado); TecMundo found no proof for the seller’s figure'],
 [CY, '2026-06-10', 'Wise Spain: 4.9 million customer records with KYC documents offered on a dark-web forum',
  'Customers of Wise’s Spanish entity',
  'A threat actor using the alias “giorggios”, who joined the forum in May 2026, offered 4.9 million customer records with contact data and KYC documentation. Cyber-intelligence firm ESIX detected the post on 10 June; the Hackmanac monitoring account made it public.',
  'High if genuine · KYC documents enable identity theft and fraudulent account opening; not verified', 'Medium · Spanish technology and finance press',
  'Not reported · no statement from Wise found', 'Not stated',
  'Roams', 'https://roams.es/actualidad/finanzas/filtracion-wise-espana-diferente-documentacion-kyc-suplantar-identidad/',
  'If confirmed, GDPR would oblige Wise to notify customers; Wise was already affected in 2024 through the Evolve Bank & Trust breach'],
 [CY, '2026-04', 'BBVA México: customer database claimed on hacker forums; 13-record sample published',
  'BBVA México customers',
  'A threat actor using the alias “MAGO SPEAK” announced the compromise and release of a large BBVA México customer database on hacker forums (April 2026; day not reported). The 13-record sample shows full names, phone numbers and partial addresses. Researchers say its format differs from earlier BBVA leaks, so it may not be recycled data.',
  'Not established · sample only; size of the database unknown', 'Medium · Cybernews and Spanish-language security press',
  'Not reported · BBVA had not commented', 'Not stated · infostealer malware or a compromised database are suggested',
  'Cybernews', 'https://cybernews.com/security/bbva-mexico-data-leak-forum/',
  'Earlier claims about BBVA México data: about 3 million records offered on Breached in August 2022'],
 [CY + ' | ' + TP, '2024-05-30', 'Santander: ShinyHunters offers data on customers in Spain, Chile and Uruguay for US$2m after a cloud-provider breach',
  'Santander customers in Spain, Chile and Uruguay; all current and some former employees',
  'Two weeks after Santander disclosed unauthorised access to a database hosted by a third-party provider, the ShinyHunters group offered the data on BreachForums for US$2 million, claiming 30 million customers. Santander’s own figure for customers in those three countries was 19.5 million.',
  'High · customer and employee personal data; the bank says no transactional data or online-banking credentials were in the database', 'Very high · global coverage',
  'Yes · access blocked; the bank said operations and systems were not affected', 'Stated: unauthorised access to a database at a third-party provider, linked to the campaign against Snowflake customer accounts',
  'BleepingComputer', 'https://www.bleepingcomputer.com/news/security/shinyhunters-claims-santander-breach-selling-data-for-30m-customers/',
  'Customer notifications; the same campaign hit other Snowflake customers. Our own precedent for a data-for-sale crisis'],
]
book = u.read_xlsx(WB); added = 0
S = book['Wargame incidents']
have = {str(r[2]) for r in S[1:]}
for r in ROWS:
    if r[2] not in have: S.append(r); added += 1
book['Wargame incidents'] = S
if added: u.write_xlsx(book, WB)
print('Wargames dark-web cases: added %d rows.' % added)
