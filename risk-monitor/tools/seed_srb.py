#!/usr/bin/env python3
"""Adds the Single Resolution Board to the Organigrams (Supervisor notes + Supervisors). Idempotent.
Source: SRB Board page https://www.srb.europa.eu/en/board ; Vice-Chair appointment: European Parliament report A10-0026/2025."""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
import update_risk_monitor as u
WB = os.path.join(os.path.dirname(__file__), '..', 'data', 'Risk-Monitor-Data.xlsx')
SRC = 'https://www.srb.europa.eu/en/board'
NOTE = ['SRB', 'Single Resolution Board',
        'The resolution authority for the banking union. The Chair, the Vice-Chair and the full-time Board members prepare resolution plans, set MREL targets and decide resolution action for the largest banks, including Santander.',
        'Vice-Chair Miguel Carcaño was approved by the European Parliament in March 2025 for a five-year term.', SRC]
PEOPLE = [
 ('Board', 'Dominique Laboureix', 'Chair', '', 'Chairs the Board and leads the SRB. Sets the line on MREL, resolution planning and crisis readiness that Santander’s resolution college follows.'),
 ('Board', 'Miguel Carcaño Saenz De Cenzano', 'Vice-Chair', 'March 2025 (European Parliament approval)', 'Deputises for the Chair. Five-year term from 2025.'),
 ('Board', 'Karen Braun-Munzinger', 'Board Member', '', ''),
 ('Board', 'Tuija Taos', 'Board Member', '', ''),
 ('Board', 'Slavka Eley', 'Board Member', '', ''),
]
book = u.read_xlsx(WB); added = 0
N = book['Supervisor notes']; nh = u._head(N)
if not any(str(u._get(r, nh, 'Organisation')) == 'SRB' for r in N[1:]):
    N.append(NOTE + [''] * (len(nh) - len(NOTE))); added += 1
S = book['Supervisors']; sh = u._head(S)
have = {(str(u._get(r, sh, 'Organisation')), str(u._get(r, sh, 'Name'))) for r in S[1:]}
for tier, name, role, since, why in PEOPLE:
    if ('SRB', name) in have: continue
    r = [''] * len(sh)
    for c, v in (('Organisation', 'SRB'), ('Tier', tier), ('Name', name), ('Role', role), ('In post since', since), ('Why it matters', why), ('Source', SRC)):
        r[sh.index(c)] = v
    S.append(r); added += 1
if added: u.write_xlsx(book, WB)
print('SRB organigram: added %d rows.' % added)
