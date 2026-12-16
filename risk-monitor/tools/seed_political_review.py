#!/usr/bin/env python3
"""Desk input: "Santander - Political and Banking Risk - 10 December 2026" (public-source assessment, cutoff 10 Dec 14:00 CET).

Takes the election and policy items from that review that the workbook did not yet have, each with the primary source the review cites.
The sources were not re-opened in this session (the network policy blocks direct page reads), so archive rows are marked
"Unverified (per desk political review; primary source cited)". Corrections to existing rows (Chile governor date, Spain seats, market
desk notes) are made in seed_dec10.py, which owns those rows.
1. Briefs: "Santander footprint: political and banking risk" (Elections group); removed again by seed_zzzzz_elections_scope.py (bank tax and policy, not geopolitics).
2. Events: E41-E45 (election and fiscal checkpoints).
3. 2026 Signals archive: dated political and banking-policy items.
Idempotent."""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
import update_risk_monitor as u
WB = os.path.join(os.path.dirname(__file__), '..', 'data', 'Risk-Monitor-Data.xlsx')
REVIEW = 'Desk review · Political and banking risk (10 Dec)'

BRIEF = ('Elections', 'Santander footprint: political and banking risk', '',
 'Spain and the UK face the nearest tax decisions for large Santander franchises. Spain’s bank levy was extended by a decree that still needs '
 'validation, and the UK Finance Bill would double the bank surcharge from January. Brazil could add a material headwind: the Chamber passed a rise '
 'in banks’ CSLL to 25%, but the Senate has not voted. Argentina is the closest balance-sheet watch: credit deterioration already shows in Group '
 'results, and a central-bank charter reform became law on 9 December. Election risk and policy effects are kept separate.',
 '\n'.join(['Spain levy | extended to 2027 by RDL 43/2026; validation pending',
            'UK surcharge | 3% → 6% from 1 Jan 2027 (proposal)',
            'Brazil CSLL | 20% → 25% (Chamber passed; Senate pending)',
            'Argentina | BCRA charter reform enacted 9 Dec']),
 '\n'.join(['9 Dec · Argentina | Milei promulgated the BCRA charter reform (Law 27,833): currency-value preservation becomes the primary objective and Treasury financing is tightened. No new reserve rate follows from the law alone.',
            '9 Dec · Brazil | PL 6155/2026 passed the Chamber (361–122) and went to the Senate; it would raise banks’ CSLL from 20% to 25%.',
            '9 Dec · Colombia | The president said diesel and motor-insurance subsidies will stay in the economic rescue bill; the bill would keep a 5-point financial-sector tax surcharge (40% total, 2027–30). Not law.',
            '9 Dec · France | The joint committee on the 2027 budget failed; PM Lecornu faces a divided parliament (no Santander presence; watched).',
            '6 Dec · Peru | Regional run-offs held in 15 regions; final proclamation pending.',
            '4 Dec · Chile | The CMF put mortgage-provisioning changes out for consultation.',
            '25 Nov · Spain | RDL 43/2026 extends the bank levy into 2027; RDL 44/2026 changes consumer lending and NPL servicing (22% interim APR cap is not a blanket cap).',
            'Jan 2027 · UK | Finance Bill clause 7 would raise the bank corporation-tax surcharge from 3% to 6% from 1 January 2027 to 31 March 2028.',
            'Footprint · Scope | Nine core markets (Spain, UK, Portugal, US, Mexico, Brazil, Chile, Argentina, Uruguay); Colombia and Peru are on the Retail & Commercial map; Poland is now Santander Consumer Bank only (Erste controls the former Santander Bank Polska since 9 Jan 2026).']),
 '\n'.join(['Argentina · Boletín Oficial, Law 27,833 | https://www.boletinoficial.gob.ar/detalleAviso/primera/351465/20261209',
            'Brazil · Chamber, PL 6155/2026 | https://www.camara.leg.br/proposicoesWeb/fichadetramitacao?idProposicao=2662639',
            'Brazil · Senate bill tracker | https://www25.senado.leg.br/web/atividade/materias/-/materia/176914',
            'Colombia · Presidency on subsidies | https://www.presidencia.gov.co/prensa/Paginas/No-se-van-a-desmontar-subsidios-al-diesel-y-al-SOAT-en-Ley-de-Rescate-Economico-261209.aspx',
            'France · Sénat on the budget | https://www.senat.fr/salle-de-presse/communiques-de-presse/presse/09-12-2026/budget-2027-malgre-lechec-de-la-cmp-les-choix-courageux-du-senat-doivent-desormais-guider-le-gouvernement.html',
            'Peru · El Peruano, regional run-offs | https://elperuano.pe/noticia/310455-ciudadanos-de-15-regiones-eligieron-a-sus-autoridades',
            'Chile · CMF consultation | https://www.cmfchile.cl/portal/prensa/625/w4-article-115387.html',
            'Spain · BOE, bank levy decree | https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-24701',
            'Spain · BOE, consumer-credit decree | https://www.boe.es/buscar/doc.php?id=BOE-A-2026-24702',
            'UK · Finance Bill stages | https://bills.parliament.uk/bills/4316/stages/',
            'Santander · completion of the Poland sale | https://www.santander.com/en/press-room/press-releases/2026/01/santander-completes-the-sale-of-49-of-santander-bank-polska-to-erste-group']))

# Event ID, title, display title, brief, type, date, end date, time, date label, place, source, sources
EVENTS = [
 ('E41', 'Brazil: TSE certifies Lula and the vice-president (diplomação), 17:00 Brasília', 'Brazil presidential certification',
  'Certification is not an election; the new term starts on 5 January.', 'Elections · scheduled', '2026-12-10', '', '21:00', '10 Dec', 'Brazil', 'TSE',
  'TSE · certification | https://www.tse.jus.br/comunicacao/noticias/2026/Dezembro/tse-abre-credenciamento-de-imprensa-para-diplomacao-presidencial'),
 ('E42', 'UK: bank corporation-tax surcharge rises from 3% to 6% if the Finance Bill is enacted', 'UK bank surcharge to 6% (if enacted)',
  'Clause 7 of the Finance Bill; applies 1 January 2027 to 31 March 2028. Still a bill on 10 December.', 'Budgets & fiscal dates · expected', '2027-01-01', '', '', '1 Jan 2027 (if enacted)', 'United Kingdom', 'UK Parliament',
  'UK Parliament · Finance Bill | https://bills.parliament.uk/bills/4316/stages/\nGOV.UK · Budget 2026 | https://www.gov.uk/government/publications/budget-2026-document/budget-2026-html'),
 ('E43', 'USMCA 2027 joint review: public comments due to USTR', 'USMCA review comments due',
  'A consultation checkpoint, not a bilateral deal or a review outcome.', 'Negotiation & agreement deadlines · deadline', '2027-01-12', '', '', '12 Jan 2027', 'United States', 'USTR',
  'USTR · 2027 USMCA joint review | https://www.ustr.gov/about/policy-offices/press-office/press-releases/2026/october/ustr-seeks-public-comment-2027-joint-review-usmca'),
 ('E44', 'Finland: parliamentary election (Santander Consumer market)', 'Finland parliamentary election',
  'Regular cycle; Orpo’s government faces the vote alongside fiscal consolidation.', 'Elections · scheduled', '2027-04-18', '', '', '18 Apr 2027', 'Finland', 'Finlex',
  'Finlex · election decree | https://www.finlex.fi/fi/lainsaadanto/2026/968'),
 ('E45', 'Colombia: territorial elections (governors, mayors, assemblies)', 'Colombia territorial elections',
  'Officially set for 31 October 2027; the next presidential first round is projected for May 2030.', 'Elections · scheduled', '2027-10-31', '', '', '31 Oct 2027', 'Colombia', 'Registraduría',
  'Registraduría · territorial elections 2027 | https://www.registraduria.gov.co/Elecciones-territoriales-2027.html'),
]
# date, region, category, sub-category, entity, headline, crisis, severity, url
RESULTS = [
 ('2026-12-09', 'Argentina', 'Policy', 'Central bank law', 'BCRA / Javier Milei',
  'Argentina: Milei promulgates the central-bank charter reform (Law 27,833); currency-value preservation becomes the primary objective',
  'Changes monetary governance and Treasury financing limits; implementing liquidity and reserve rules not yet known', 'Medium',
  'https://www.boletinoficial.gob.ar/detalleAviso/primera/351465/20261209'),
 ('2026-12-09', 'Brazil', 'Policy', 'Bank tax', 'Chamber of Deputies',
  'Brazil: Chamber passes PL 6155/2026 (361–122) raising banks’ CSLL from 20% to 25%; Senate vote pending',
  'Potential earnings headwind for Santander Brasil; not law', 'Medium',
  'https://www.camara.leg.br/proposicoesWeb/fichadetramitacao?idProposicao=2662639'),
 ('2026-12-09', 'France', 'Geopolitics', 'Political', 'French Parliament',
  'France: joint committee on the 2027 budget fails; Lecornu government faces a divided parliament',
  'Sovereign-spread watch ahead of the April 2027 presidential election (no Santander presence)', 'Low',
  'https://www.senat.fr/salle-de-presse/communiques-de-presse/presse/09-12-2026/budget-2027-malgre-lechec-de-la-cmp-les-choix-courageux-du-senat-doivent-desormais-guider-le-gouvernement.html'),
 ('2026-12-09', 'Colombia', 'Policy', 'Bank tax', 'Colombian government',
  'Colombia: rescue bill keeps diesel and motor-insurance subsidies; draft keeps a 5-point financial-sector tax surcharge (40% total, 2027–30)',
  'Proposal only; scope depends on eligibility thresholds', 'Low',
  'https://www.presidencia.gov.co/prensa/Paginas/No-se-van-a-desmontar-subsidios-al-diesel-y-al-SOAT-en-Ley-de-Rescate-Economico-261209.aspx'),
 ('2026-12-06', 'Peru', 'Geopolitics', 'Election', 'Regional governments',
  'Peru: regional run-offs held in 15 regions; final proclamation pending',
  'Local political transition; not a national vote', 'Low',
  'https://elperuano.pe/noticia/310455-ciudadanos-de-15-regiones-eligieron-a-sus-autoridades'),
 ('2026-12-04', 'Chile', 'Supervisory', 'Consultation', 'CMF',
  'Chile: CMF consults on changes to standard mortgage provisioning',
  'Mortgage expected-loss sensitivity for Chilean banks; consultation, not a final rule', 'Low',
  'https://www.cmfchile.cl/portal/prensa/625/w4-article-115387.html'),
]
H_EV = ['Event ID', 'Record Status', 'Title', 'Display Title', 'Brief', 'Type', 'Date', 'End Date', 'Time', 'Date Label', 'Place', 'Source', 'Sources', 'Linked Signal', 'Extra Topics', 'Region']


def main():
    book = u.read_xlsx(WB)
    B = book['Briefs']
    for f in BRIEF[5].split('\n'): assert ' | ' in f and ' · ' in f.split(' | ')[0], f
    hit = [r for r in B[1:] if str(r[1]) == BRIEF[1]]
    if hit: hit[0][:len(BRIEF)] = list(BRIEF)
    else:
        last = max(i for i, r in enumerate(B) if i and str(r[0]) == BRIEF[0])
        B.insert(last + 1, list(BRIEF))
    E = book['Events']; assert [str(x) for x in E[0]][:len(H_EV)] == H_EV
    for (i, t, dt, br, ty, d, end, tm, lab, place, src, srcs) in EVENTS:
        row = [i, 'active', t, dt, br, ty, d, end, tm, lab, place, src, srcs, '', 'Geopolitics', '']
        h = [r for r in E[1:] if str(r[0]) == i]
        if h: h[0][:len(row)] = row
        else: E.append(row)
    L = book['2026 Signals']; hl = [str(x) for x in L[0]]; ix = {c: hl.index(c) for c in hl}
    heads = {str(r[ix['Headline']]).strip() for r in L[1:]}
    nid = max(int(r[0]) for r in L[1:] if str(r[0]).isdigit()); added = 0
    for (d, reg, cat, sub, ent, head, crisis, sev, url) in RESULTS:
        if head in heads: continue
        nid += 1; row = [''] * len(hl)
        for c, v in (('ID', str(nid)), ('Date', d), ('Region', reg), ('Category', cat), ('Sub-category', sub), ('Entity', ent), ('Headline', head),
                     ('Crisis', crisis), ('Severity', sev), ('Source', REVIEW), ('URL', url),
                     ('Verified', 'Unverified (per desk political review; primary source cited, not re-opened)')):
            row[ix[c]] = v
        L.append(row); added += 1
    u.write_xlsx(book, WB)
    print('Political review: 1 brief, %d events, %d archive rows added' % (len(EVENTS), added))


if __name__ == '__main__':
    main()
