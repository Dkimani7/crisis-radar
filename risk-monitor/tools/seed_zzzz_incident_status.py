#!/usr/bin/env python3
"""Incident status and Santander scope (16 Dec 2026). Runs after seed_zzz_dec15.py (sorted name). Idempotent.

Adds two columns to Signals, Published edition and Bank incidents:
  Incident Status  Active   – still unfolding: service still disrupted, money or data not recovered, cards being reissued,
                              an investigation, extortion deadline, vote or court case still open.
                   Resolved – service restored or case closed, and no open loss or follow-up reported.
                   TBD      – not confirmed (a claim), or no update found since the first reports.
  Santander Scope  Why Santander is likely affected although the incident is not Santander's own: a shared utility or
                   national infrastructure its customers use (e.g. Redsys in Spain, Pix in Brazil). Blank = not in scope.
Statuses were set from the sources already on each record, as of the 15 Dec 2026 edition; they are re-checked each edition
(POLICY §3a)."""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
import update_risk_monitor as u
WB = os.path.join(os.path.dirname(__file__), '..', 'data', 'Risk-Monitor-Data.xlsx')

A, R, T = 'Active', 'Resolved', 'TBD'
SIGNALS = {
 'R86': A,   # bank-tax decree: validation vote 22 Dec
 'R87': A,   # ERE talks under way
 'R89': R,   # StanChart: digital banking back after ~45 hours
 'R90': A,   # BRED: data stolen, complaint filed, follow-on fraud risk
 'R91': A,   # deepfake CEO fraud: indictment, case open
 'R98': R,   # HSBC Jersey: fine imposed
 'R103': A,  # Brazil CSLL: awaiting sanction
 'R104': R,  # NAB: services restored the same night
 'R107': A,  # Redsys: cards being reissued, scale disputed
 'R108': A,  # Caixa: Federal Police investigating, ~10% not recovered
 'R109': T,  # Huntington: claim not verified
 'R110': T,  # HSBC / N0n: claim not verified
 'R111': A,  # IBC: data taken, extortion demand
 'R113': R,  # Santander app disruptions: short, restored
 'R114': A,  # Mooney: attack confirmed, scope not confirmed
}
BANK = {
 'BV01': T, 'BV02': T, 'BV03': A, 'BV04': T, 'BV05': R, 'BV14': T, 'BV498': R, 'BV496': T, 'BV475': R, 'BV469': T,
 'BV440': R, 'BV403': R, 'BV402': R, 'BV370': T, 'BV346': R, 'BV342': R, 'BV335': R, 'BV324': R, 'BV322': R, 'BV262': R,
 'BV186': R, 'BV174': T, 'BV415': T, 'BV10': R, 'BV11': A, 'BV12': T, 'BV13': R, 'BV499': A, 'BV500': A, 'BV501': T,
 'BV502': T, 'BV503': A, 'BV504': A,
}
REDSYS = 'Redsys is the card switch of the Spanish banking system, part-owned by Santander; Santander España cards and merchants run through it.'
PIX = 'Pix is Brazil\'s national instant-payment system; Santander Brasil customers use it like every other bank\'s.'
SCOPE_SIG = {'R107': REDSYS}
SCOPE_BANK = {'BV499': REDSYS, 'BV440': REDSYS, 'BV342': PIX}
COLS = ['Incident Status', 'Santander Scope']


def apply(rows, status, scope, idcol):
    head = u._head(rows, COLS)
    i = head.index(idcol)
    for r in rows[1:]:
        k = str(r[i] if i < len(r) else '').strip()
        if k in status:
            u._set(r, head.index('Incident Status'), status[k])
        if k in scope:
            u._set(r, head.index('Santander Scope'), scope[k])
        r += [''] * (len(head) - len(r))


def main():
    book = u.read_xlsx(WB)
    apply(book['Signals'], SIGNALS, SCOPE_SIG, 'Signal ID')
    apply(book['Published edition'], SIGNALS, SCOPE_SIG, 'Signal ID')
    apply(book['Bank incidents'], BANK, SCOPE_BANK, 'Incident ID')
    u.write_xlsx(book, WB)
    print('Incident status: %d signals, %d bank incidents; Santander scope on %d records.' % (len(SIGNALS), len(BANK), len(SCOPE_SIG) + len(SCOPE_BANK)))


if __name__ == '__main__':
    main()
