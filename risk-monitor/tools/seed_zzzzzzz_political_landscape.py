#!/usr/bin/env python3
"""Geopolitics › Political landscape (16 Dec 2026, desk request).

1. The Briefs group "Elections" becomes "Political landscape".
2. Spain, France and the United Kingdom each have their own briefing:
   - Spain continues from the 29 November election into the formation of the new government.
   - France and the UK move out of "2026 results: Europe", which keeps Germany, Portugal and Poland.
3. Venezuela is added last in the group (Order 99): the US-backed roadmap to new elections after the US operation of 3 January.
4. Briefs gains an optional "Order" column: lower first within a group, blank = 0; equal numbers keep the newest first.

Facts researched 16 Dec 2026 and sourced line by line in Sources; single-source claims are marked.
Idempotent: briefings are matched by their current or earlier title and rewritten in place; a second run changes nothing."""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
import update_risk_monitor as u
WB = os.path.join(os.path.dirname(__file__), '..', 'data', 'Risk-Monitor-Data.xlsx')
GROUP = 'Political landscape'
L = '\n'.join

SPAIN = {
 'Title': 'Spain: post-election and new government', 'Tone': 'spain', 'Order': '',
 'Summary': 'The PP won on 29 November; with Vox it holds about 184 of 350 seats. Feijóo and Abascal opened talks on 2 December '
            'through small, confidential teams, programme first and cabinet posts later; Vox has not said whether it will join the government. '
            'Sánchez and Feijóo started the handover at La Moncloa on 14 December. The Cortes convene on 23 December and the PP targets the '
            'investiture for 15–20 January. The bank-tax decree is voted on 22 December.',
 'Metrics': L(['PP | 32.5% · 132 seats', 'PSOE | 28.9% · 117 seats (after overseas vote)', 'Vox | 52 seats (+19)',
               'Investiture | 176 needed · PP + Vox about 184']),
 'Facts': L([
  '17 May · Andalusia | Regional prelude: PP 53 seats, short of a majority; Vox kingmaker.',
  '24–25 Nov · Bank tax | Decree extends the tax to 2027; validation due within 30 working days.',
  '29 Nov · Result | PP first; Sánchez conceded.',
  '2 Dec · PP–Vox | Feijóo and Abascal met in Madrid and set up small negotiating teams whose members are not named; the programme comes first, cabinet posts later.',
  '7 Dec · Caretaker | The caretaker government rejected the PP’s 93 handover demands (Reuters headline; Moncloa.com).',
  '10 Dec · Talks | Both parties say the talks are on the right track; Vox has not said whether it will enter the government.',
  '10 Dec · PSOE | A caretaker committee chaired by Francina Armengol held its first meeting (Unverified: single source).',
  '14 Dec · Handover | Sánchez and Feijóo met at La Moncloa to start the transfer of power; Vox joins the handover talks without committing to enter the government.',
  '22 Dec · Bank tax | The Standing Committee votes the decree; it lapses if not validated; PNV undecided.',
  '23 Dec · Cortes | New parliament convenes at 10:00 Madrid; the PP aimed to close a programme deal with Vox before this date.',
  '15–20 Jan · Investiture | PP target; Feijóo called a debate before 6 January very complicated given the Christmas calendar.']),
 'Sources': L([
  'LSE European Politics | https://blogs.lse.ac.uk/europpblog/2026/12/01/what-happened-in-spains-2026-general-election/',
  'Política Electoral · seats after overseas vote | https://www.politicaelectoral.com/es/espana/eventos/elecciones-generales-29n-2026',
  'Anadolu Agency · Andalusia | https://www.aa.com.tr/en/europe/spain-s-conservatives-win-andalusia-election-but-lose-absolute-majority/3940880',
  'Ministerio de Hacienda | https://www.hacienda.gob.es/es-es/prensa/noticias/paginas/2026/20261124-np-impuesto-banca.aspx',
  'Catalan News · PP–Vox talks open | https://www.catalannews.com/politics/item/pp-and-vox-leaders-open-talks-to-form-government-with-face-to-face-meeting-in-madrid',
  'Diario Estrategia · Wednesday meeting | https://www.diarioestrategia.cl/texto-diario/mostrar/6120107/feijoo-abascal-vieron-miercoles-empezar-negociar-gobierno-esperan-cerrarlo-pronto-posible',
  'Reuters · caretaker government (7 Dec) | https://www.reuters.com/world/spanish-caretaker-government-rejects-election-winners-demands-2026-12-07/',
  'Orain · talks on the right track (10 Dec) | https://orain.eus/es/politica/2026/12/10/pp-vox-avanzan-la-negociacion-va-en-la-linea-correcta-los-abascal-no-aclaran-entran-en-el-gobierno/',
  'Moncloa.com · handover and PSOE committee (10 Dec) | https://www.moncloa.com/2026/12/10/traspaso-poderes-sanchez-feijoo-moncloa-3484575',
  'La Moncloa · Sánchez–Feijóo meeting (14 Dec) | https://www.lamoncloa.gob.es/presidente/actividades/paginas/2026/141226-sanchez-reuni-n-feijoo.aspx',
  'El Constitucional · Vox in the handover talks | https://www.elconstitucional.es/en/national/vox-confirms-that-it-will-participate-in-the-meeting-of-the-negotiating-teams-of-the-pp-and-the-government-at-moncloa-but-clarifies-that-it-does-not-imply-its-entry-into-the-executive_12438_102.html',
  'Moncloa.com · 22 December vote | https://www.moncloa.com/2026/12/11/diputacion-permanente-decretos-22d-sanchez-3485154',
  'BOE · election and chambers decree | https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-20742',
  'El Constitucional · investiture calendar | https://www.elconstitucional.es/en/ecm/find/when-will-feijoo-investiture-be-calendar-after-29n_10920_102.html',
  'Demócrata · investiture before 6 January | https://www.democrata.es/en/politics/enlargement-feijoo-considers-it-very-complicated-to-hold-the-investiture-before-three-kings-day-due-to-the-christmas-calendar/']),
}
FRANCE = {
 'Title': 'France: 2027 budget and presidential race', 'Tone': '', 'Order': '',
 'Summary': 'Prime Minister Lecornu again used Article 49.3 to pass the 2027 budget without a vote and raised the savings target to €58 billion. '
            'Le Pen’s National Rally dropped its threat to bring the government down after a concession on pensions, so the budget is set to advance; '
            'the government aims to adopt the state and social-security budgets by 18 December. The presidential election is on 18 April and 2 May 2027, '
            'and Macron cannot stand. Santander operates in France through Santander Consumer and CIB only.',
 'Metrics': L(['2027 budget | €58bn savings · Article 49.3', 'National Rally | Set to abstain (14 Dec)', 'Adoption target | 18 Dec',
               'Presidential | 18 Apr / 2 May 2027']),
 'Facts': L([
  '22 Mar · Municipal | Run-offs: Socialist Grégoire won Paris; the far right took Nice.',
  '9 Dec · Budget | The joint committee on the 2027 budget failed; Lecornu faces a divided parliament.',
  '11 Dec · Budget | Lecornu raised 2027 savings from €54bn to €58bn and invoked Article 49.3; the National Rally demanded that the pensioners’ tax deduction be kept.',
  '14 Dec · National Rally | Le Pen dropped the threat to oust the prime minister after a pensions concession; the party is set to abstain.',
  '18 Dec · Adoption | Government target to adopt the state and social-security budgets.',
  'Apr 2027 · Presidential | First round 18 April, run-off 2 May; Macron cannot stand.']),
 'Sources': L([
  'Euronews · budget test (11 Dec) | https://www.euronews.com/2026/12/11/french-pm-faces-crucial-budget-test-as-far-right-maintains-pressure',
  'Particle · €58bn and Article 49.3 | https://particle.news/story/lecornu-raises-2027-savings-to-58-billion-and-will-invoke-493-to-pass-budget',
  'Bloomberg · Le Pen drops threat (14 Dec) | https://www.bloomberg.com/news/articles/2026-12-14/french-budget-to-advance-as-le-pen-drops-threat-to-oust-premier',
  'PBS (AP) · Paris | https://www.pbs.org/newshour/world/emmanuel-gregoire-becomes-new-mayor-of-paris-succeeding-fellow-socialist-anne-hidalgo',
  'info.gouv.fr · France 2027 | https://www.info.gouv.fr/actualite/presidentielle-2027-date-a-retenir-et-informations-cles']),
}
UK = {
 'Title': 'United Kingdom: Burnham government and the polls', 'Tone': '', 'Order': '',
 'Summary': 'Andy Burnham has been prime minister since 20 July, when he succeeded Keir Starmer. Labour leads every December poll, by 4 to 8 points; '
            'Reform UK is second in the polling average at 22%. Dissatisfaction with Burnham is rising: 52% in Ipsos’s December poll, up 7 points since October. '
            'Reform gained over 1,000 English council seats in May. Santander UK is a core market.',
 'Metrics': L(['Labour | 28.6% (poll average, 16 Dec)', 'Reform UK | 22.0%', 'Conservatives | 20.6%',
               'Burnham | 52% dissatisfied (Ipsos, +7 since Oct)']),
 'Facts': L([
  '7 May · Local elections | Reform gained over 1,000 English council seats; Plaid Cymru first in Wales; SNP kept Scotland as a minority.',
  '20 Jul · Prime minister | Andy Burnham succeeded Keir Starmer.',
  '6–7 Dec · YouGov | Labour 26%, Conservatives 22%, Reform 20%.',
  '9 Dec · Opinium | Labour 29%, Reform 22%; Burnham’s net rating fell to −4, and no major party leader has a positive rating.',
  '3–10 Dec · Ipsos | Labour 31%, Reform 23%, Conservatives 21%; 52% dissatisfied with Burnham, up 7 points since October.',
  '16 Dec · Average | Labour 28.6%, Reform 22.0%, Conservatives 20.6%.']),
 'Sources': L([
  'The Irish Times · 2026 local elections | https://www.irishtimes.com/world/uk/2026/05/08/uk-election-results-latest-news-labour-party-reform-uk-keir-starmer-nigel-farage/',
  'Ipsos · December poll | https://www.ipsos.com/en-uk/labour-maintains-steady-lead-vote-intention-dissatisfaction-burnham-rises',
  'Opinium · 9 December | https://www.opinium.com/resource-center/voting-intention-9th-december-2026/',
  'The London Economic · YouGov | https://www.thelondoneconomic.com/politics/latest-yougov-polling-labour-support-increases-tory-reform-fall-412326/',
  'BritPolls · polling average | https://britpolls.co.uk/',
  'Lord Ashcroft Polls · December | https://lordashcroftpolls.com/2026/12/bbc-funding-rejoining-the-eu-burnhams-10-year-plan-artificial-intelligence-and-which-leaders-have-had-a-successful-year/']),
}
VENEZUELA = {
 'Title': 'Venezuela: US pressure for new elections', 'Tone': '', 'Order': 99,
 'Summary': 'US forces captured Nicolás Maduro on 3 January; Delcy Rodríguez has led the government as acting president since. The US roadmap puts a new '
            'Supreme Court and a new electoral council (CNE) first; a declared vacancy in the presidency would then start a six-month election period. '
            'On 9 December Rubio said he hopes for both bodies by the end of 2026 or early 2027. No election date has been set. Opposition leader '
            'María Corina Machado backs a vote on 24 July 2027. Santander has no presence in Venezuela.',
 'Metrics': L(['Election date | Not set', 'US sequence | Court → CNE → vacancy → six months', 'Machado | Backs 24 Jul 2027']),
 'Facts': L([
  '3 Jan · US operation | US forces struck Caracas and captured Maduro and his wife; the military recognised Delcy Rodríguez as acting leader.',
  '26 Oct · Roadmap | The US mapped a path to a fresh presidential election.',
  '27 Oct · Opposition | Rubio told Machado that street protests would not deliver democracy.',
  '23 Nov · Talks | A round of US-backed talks closed without a deal on the electoral council.',
  '2 Dec · Machado | Says a presidential election could be held within six months; backs 24 July 2027.',
  '9 Dec · Rubio | Hopes for a new Supreme Court and CNE by end-2026 or early 2027, then a declared vacancy and a six-month election period; no dates committed.']),
 'Sources': L([
  'NPR · US operation (3 Jan) | https://npr.org/2026/01/03/nx-s1-5665670/venezuela-strikes-us-maduro',
  'CBS News · Rodríguez acting leader | https://www.cbsnews.com/news/venezuela-military-delcy-rodriguez-acting-leader-nicolas-maduro',
  'Bloomberg · US election path (26 Oct) | https://www.bloomberg.com/news/articles/2026-10-26/us-maps-path-for-venezuela-to-hold-fresh-presidential-election',
  'Axios · Rubio and Machado (27 Oct) | https://www.axios.com/2026/10/27/rubio-venezuela-maria-machado-elections',
  'Yahoo News · stalled transition | https://www.yahoo.com/news/politics/articles/venezuelas-mass-pardon-outpaces-stalled-155119128.html',
  'CiberCuba · Machado (2 Dec) | https://en.cibercuba.com/noticias/2026-12-02-u1-e207888-s27061-nid347199-maria-corina-machado-confia-marco-rubio-seis-meses',
  'Newsroom Panama · Rubio (9 Dec) | https://newsroompanama.com/2026/12/09/the-u-s-secretary-of-state-marco-rubio-explained-what-is-happening-in-venezuela/',
  'Latin Times · Rubio timeline | https://www.latintimes.com/rubio-venezuela-2027-presidential-election-reforms-602488',
  'Nacionale · no date set | https://www.nacionale.com/en/articles/when-is-venezuela-next-presidential-election-no-date-set-us-roadmap-six-months']),
}
EUROPE = {
 'Title': '2026 results: other European markets',
 'Summary': 'Germany: the AfD won its first state (Saxony-Anhalt, 43.8%) and set a western record in Rhineland-Palatinate; the Left won Berlin. '
            'Portugal elected the Socialist Seguro president over Chega’s Ventura. Poland holds parliamentary elections by 11 November 2027. '
            'Spain, France and the United Kingdom have their own briefings.',
 'Metrics': L(['Germany | AfD 43.8% in Saxony-Anhalt (6 Sep)', 'Portugal | Seguro about two-thirds (8 Feb)', 'Poland | Parliamentary election by 11 Nov 2027']),
}
OLD = {'Spain: post-election and new government': ['Spain general election'],
       '2026 results: other European markets': ['2026 results: Europe']}
MOVED = ('· France', '· UK', '· Spain')   # facts that now live in the country briefings
MOVED_SRC = ('PBS (AP) · Paris', 'The Irish Times · UK', 'info.gouv.fr', 'Anadolu Agency · Andalusia')


def main():
    book = u.read_xlsx(WB)
    B = book['Briefs']
    h = u._head(B, ['Group', 'Title', 'Tone', 'Summary', 'Metrics', 'Facts', 'Sources', 'Order'])
    for r in B[1:]:
        r += [''] * (len(h) - len(r))
    col = h.index
    find = lambda t: next((r for r in B[1:] if str(r[col('Title')]).strip() in [t] + OLD.get(t, [])), None)
    changed = 0

    def put(r, k, v):
        nonlocal changed
        if str(r[col(k)] if r[col(k)] is not None else '') != str(v):
            r[col(k)] = v; changed += 1

    for r in B[1:]:
        if str(r[col('Group')]).strip() == 'Elections': put(r, 'Group', GROUP)
    # the Europe round-up keeps Germany, Portugal and Poland
    eu = find(EUROPE['Title'])
    if eu:
        for k, v in EUROPE.items(): put(eu, k, v)
        facts = [f for f in str(eu[col('Facts')] or '').split('\n') if f.strip() and not any(m in f.split('|')[0] for m in MOVED)]
        put(eu, 'Facts', L(facts))
        src = [s for s in str(eu[col('Sources')] or '').split('\n') if s.strip() and not s.startswith(MOVED_SRC)]
        put(eu, 'Sources', L(src))
        put(eu, 'Group', GROUP)
    # Spain replaces the election brief in place; France, the UK and Venezuela are added once (the page orders by date and Order)
    for x in (SPAIN, FRANCE, UK, VENEZUELA):
        r = find(x['Title'])
        if r is None:
            r = [''] * len(h); B.append(r); changed += 1
        put(r, 'Group', GROUP)
        for k, v in x.items(): put(r, k, v)
    u.write_xlsx(book, WB)
    print('Political landscape: %d cells changed' % changed)


if __name__ == '__main__':
    main()
