#!/usr/bin/env python3
"""Banco de España and FROB items (Resolution → BdE / FROB) and Santander MREL/TLAC figures (Supervision → MREL & TLAC). Idempotent; sourced."""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
import update_risk_monitor as u
WB = os.path.join(os.path.dirname(__file__), '..', 'data', 'Risk-Monitor-Data.xlsx')
AH = ['Authority', 'Date', 'Title', 'Detail', 'Source', 'URL']
AROWS = [
 ['Banco de España', '2026-03-31', 'Banco de España updates delegated powers on resolution plans',
  'Resolution of 23 March 2026 (BOE 31 March, effective 1 April) updates the Executive Commission’s delegated powers, including approval of resolution plans for less significant institutions whose preferred strategy is liquidation; replaces the December 2024 regime.', 'BOE', 'https://boe.es/boe/dias/2026/03/31/pdfs/BOE-A-2026-7341.pdf'],
 ['Banco de España', '2026-07-20', 'SRB banks continue to meet their MREL targets at year-end 2025',
  'Banco de España relays the SRB’s H2 2025 MREL dashboard: a total shortfall of €0.2bn (under 0.01% of risk exposure), concentrated in a few banks still in transition.', 'Banco de España', 'https://www.bde.es/wbe/es/noticias-eventos/otras-instituciones/srb-banks-continue-to-meet-their-mrel-targets-at-year-end-2025.html'],
 ['Banco de España', '2025', 'Resolution plans for 35 entities; collaboration with the SRB',
  'Banco de España prepares resolution plans for 35 entities (the less significant institutions under its direct supervision) and works with the SRB on plans for significant banks.', 'Banco de España institutional report 2025', 'https://www.bde.es/f/webbe/INF/MenuHorizontal/Publicaciones/PublicacionesAnuales/InformeInstitucional/2025/INI2025_ResumenEjecutivo.pdf'],
 ['Banco de España', '2025', 'From simplifying resolution plans to testing them',
  'Banco de España is simplifying resolution plans so that, from 2025, it can focus on testing and operationalising them, and monitors each entity’s MREL continuously.', 'Banco de España (next steps)', 'https://www.bde.es/wbe/es/areas-actuacion/resolucion/proximos-pasos/'],
 ['FROB', '2026-07-30', 'Carla María Díaz Álvarez de Toledo appointed FROB chair',
  'Appointed by royal decree of 29 July 2026 (BOE 30 July) after Council of Ministers approval on 28 July, replacing Álvaro López Barceló; the first woman to lead the FROB, expected to oversee the wind-down of Sareb.', 'BOE', 'https://boe.es/boe/dias/2026/07/30/pdfs/BOE-A-2026-16567.pdf'],
 ['FROB', '2026', 'Sareb heads for liquidation in 2027',
  'Sareb’s homes are to be managed by Aliseda and Servihabitat until its liquidation in 2027; Sareb’s executive chair is Leopoldo Puig (since May 2025).', 'OKDiario', 'https://okdiario.com/noticias/sareb/'],
 ['FROB', '2022', 'FROB takes effective control of Sareb',
  'The FROB became Sareb’s controlling shareholder.', 'Sareb', 'https://www.sareb.es/en/?p=36480'],
 ['FROB', '2017-06-07', 'FROB executes the SRB’s resolution of Banco Popular',
  'The SRB adopted the resolution scheme and the FROB, Spain’s executive resolution authority, carried it out: write-down and conversion of capital instruments and sale to Banco Santander for €1.', 'EBA', 'https://www.eba.europa.eu/publications-and-media/press-releases/eba-acknowledges-notification-resolution-action-taken-srb-and'],
]
MH = ['Metric', 'Basis', 'Date', 'Value', 'Requirement', 'Note', 'Source', 'URL']
P3 = 'https://www.santander.com/content/dam/santander-com/en/documentos/informe-con-relevancia-prudencial/2026/irp-2026-Informe-1Q26-en.pdf'
MROWS = [
 ['MREL', '% of RWAs', '2025-12-31', '39.7', '', 'Santander resolution group, year-end 2025', 'Santander Pillar 3 2025', 'https://www.santander.com/content/dam/santander-com/en/documentos/otra-informacion-relevante/2026/02/hr-2026-02-25-2025-pillar-3-disclosures-report-en.pdf'],
 ['MREL', '% of RWAs', '2026-03-31', '40.9', '35.6', 'Requirement communicated by Banco de España in April 2026 (binding from 14 April), including a 4.4% combined buffer', 'Santander Pillar 3 Q1 2026', P3],
 ['MREL', '% of leverage exposure', '2025-12-31', '15.2', '', 'Santander resolution group, year-end 2025', 'Santander Pillar 3 2025', 'https://www.santander.com/content/dam/santander-com/en/documentos/otra-informacion-relevante/2026/02/hr-2026-02-25-2025-pillar-3-disclosures-report-en.pdf'],
 ['MREL', '% of leverage exposure', '2026-03-31', '15.4', '11.9', 'Requirement from April 2026 (11.86%)', 'Santander Pillar 3 Q1 2026', P3],
 ['TLAC', '% of RWAs', '2025-12-31', '27.1', '', 'TLAC is the binding subordination requirement for the resolution group', 'Santander Pillar 3 2025', 'https://www.santander.com/content/dam/santander-com/en/documentos/otra-informacion-relevante/2026/02/hr-2026-02-25-2025-pillar-3-disclosures-report-en.pdf'],
 ['TLAC', '% of RWAs', '2026-03-31', '28.3', '', '', 'Santander Pillar 3 Q1 2026', P3],
 ['TLAC', '% of RWAs', '2026-06-30', '30.3', '', '', 'Santander Pillar 3 Q2 2026', 'https://www.santander.com/content/dam/santander-com/es/documentos/informe-con-relevancia-prudencial/2026/Santander_P3_2Q_2026_ESP_v260831.pdf'],
 ['TLAC', '% of leverage exposure', '2025-12-31', '8.2', '', '', 'Santander Pillar 3 2025', 'https://www.santander.com/content/dam/santander-com/en/documentos/otra-informacion-relevante/2026/02/hr-2026-02-25-2025-pillar-3-disclosures-report-en.pdf'],
 ['Sector MREL target (SRB banks)', '% of TREA', '2025-12-31', '27.8', '', 'Average MREL target incl. CBR; total shortfall €0.2bn (<0.01% TREA)', 'SRB MREL dashboard H2 2025', 'https://www.srb.europa.eu/en/node/3226'],
]
book = u.read_xlsx(WB); added = 0
for name, H, ROWS, key in (('Resolution authority items', AH, AROWS, (0, 2)), ('MREL and TLAC', MH, MROWS, (0, 1, 2))):
    S = book.get(name) or [H]
    have = {tuple(str(r[i]) for i in key) for r in S[1:]}
    new = [r for r in ROWS if tuple(str(r[i]) for i in key) not in have]
    if new or name not in book:
        book[name] = S + new; added += len(new)
if added: u.write_xlsx(book, WB)
print('Authorities and MREL/TLAC: added %d rows.' % added)
