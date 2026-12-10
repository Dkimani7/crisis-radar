#!/usr/bin/env python3
"""Relevance extracts: when one source covers several countries or topics, each country or topic view shows only its own part.

Writes the "Relevance extracts" sheet (10 Dec 2026). One row per item and lens:
  Key       s:<signal ID> (every edition carrying that ID) or a:<2026 Signals archive ID>
  Lens      a Santander country (Map, Countries page, country filter, Read more lists) or a risk topic (Key topic tiles, topic pages)
  Show      Yes: show the extract below in place of the full item. No: the item is not about this country, leave it out
  Headline / Text / Why   taken from the item's own text and source; nothing is added that the source does not say
Items about one country, or wholly relevant to each country they name, need no row. Idempotent: rewritten on every run."""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
import update_risk_monitor as u
WB = os.path.join(os.path.dirname(__file__), '..', 'data', 'Risk-Monitor-Data.xlsx')
PHYS = 'Physical & Environmental'
Y, N = 'Yes', 'No'
R = [
 # ---- this edition -------------------------------------------------------------------------------------------------------
 ('s:R95', 'Chile', Y, 'Chile: central bank governor Rosanna Costa to step down in February 2027',
  'Rosanna Costa announced on 1 December that she will leave the Banco Central de Chile board in February 2027; Juan Andrés Fontaine is reportedly being considered. Chilean bank shares fell on growth worries on 1 December and rebounded by 9 December.',
  'A change at the top of the central bank is a policy-continuity watch point.'),
 ('s:R95', 'Argentina', Y, 'Argentina: peso at a 12-month low as Mercado Pago wins a banking licence',
  'The peso closed at 1,621 per dollar on 4 December, its weakest in 12 months, while bank shares rose. Mercado Pago obtained a banking licence, and a new central-bank charter bans lending to the Treasury. Single-outlet daily snapshot; figures approximate.',
  'A licensed Mercado Pago is a direct digital competitor for Santander Argentina.'),
 ('s:R88', 'Brazil', Y, 'Santander Brasil: group exchange offer raised to 0.4260 shares per unit; EGMs on 15 December',
  'Banco Santander raised its offer for the Santander Brasil shares it does not own by 5%, to 0.4260 Santander shares per unit or ADS (from 0.4056); the offer is voluntary with no minimum acceptance. Santander Brasil holds its own EGM on 15 December on its incentive plan; its board removed three officers effective 7 and 11 December, and it announced a full repurchase of Tier II financial bills on 3 December.',
  'Minority shareholders decide whether to exchange; the listing and governance of Santander Brasil change if the offer completes.'),
 ('s:R88', 'Spain', Y, 'Banco Santander EGM on 15 December votes the capital increases for the Santander Brasil exchange offer',
  'Shareholders vote on four non-cash capital increases to acquire the Santander Brasil shares the group does not own. The offer was raised 5% to 0.4260 Santander shares per unit or ADS; it is voluntary with no minimum acceptance.',
  'Completes a major group restructuring; execution risk is low but the date is fixed.'),
 ('s:R97', 'Spain', Y, 'Santander named The Banker’s Bank of the Year Global 2026',
  'The Banker named Santander “Bank of the Year Global” for 2026; the release cites 190 million customers and earnings per share up 25% so far this year.',
  'Positive reputation backdrop for the group.'),
 ('s:R97', 'United States', Y, 'Santander expects the US to become its second-largest profit market after Webster',
  'Bloomberg reports Santander expects the US to become its second-largest market by profit, behind Spain. A 4 December filing says US segment reporting changes from the fourth quarter of 2026 after the Webster completion, with group targets unchanged.',
  'A higher US profile also raises exposure to US political, litigation and conduct scrutiny.'),
 ('s:R82', 'United States', Y, 'US urges shipowners to resume Hormuz transits and adds Iran oil sanctions',
  'The US Treasury added Iran-related sanctions on dozens of people, vessels and entities in the UK, Moldova, Hong Kong and Singapore aimed at Iran’s oil revenue (CNBC). At a closed-door meeting in London, US officials urged shipowners to take more risk and resume transits; industry representatives were not persuaded (Business Standard, citing the FT). The US blockade of Iranian ports and escorts along the Omani coast continue.',
  'Sanctions screening and energy-price exposure for Santander US.'),
 ('s:R84', 'United States', Y, 'US envoys work on Ukraine security guarantees; Kushner warns of “significant challenges”',
  'US envoys Kushner and Witkoff spoke with Kremlin aide Yuri Ushakov about a large prisoner exchange while Ukrainian, US and European officials reviewed draft security guarantees and a post-war “Ukraine Prosperity Plan”; Kushner said “significant challenges” remain.',
  'A settlement path would move sanctions and energy prices; nothing is agreed yet.'),
 # ---- earlier editions --------------------------------------------------------------------------------------------------
 ('s:R53', 'United Kingdom', Y, 'Santander capital: the TSB purchase used 0.55 points of CET1, offset by risk transfers',
  'Santander’s CET1 stood at 12.7% at 30 September after the TSB purchase, which consumed 0.55 percentage points (Webster: 1.47). The group is committed to 12.8–13% and says several risk-transfer deals are closed (Expansión, 19 Nov).',
  'TSB is now part of Santander UK; the group expects to exceed 12.8% by year-end.'),
 ('s:R53', 'United States', Y, 'Santander capital: the Webster purchase used 1.47 points of CET1, offset by risk transfers',
  'Santander’s CET1 stood at 12.7% at 30 September after the Webster purchase, which consumed 1.47 percentage points (TSB: 0.55). The group is committed to 12.8–13% and says several risk-transfer deals are closed (Expansión, 19 Nov).',
  'Webster is the largest use of capital this year; the group expects to exceed 12.8% by year-end.'),
 ('s:R58', 'Mexico', Y, 'Mexico placed in Moody’s Baa political-risk category over the USMCA review',
  'Moody’s placed Mexico in its Baa political-risk category because of uncertainty over the USMCA (T-MEC) review (Infobae, 17 Nov).',
  'Trade-review uncertainty for Santander México loan growth; a classification, not a bank-specific event.'),
 ('s:R58', 'United States', Y, 'US placed in Moody’s Baa political-risk category over the USMCA review',
  'Moody’s placed the United States, with Mexico and Canada, in its Baa political-risk category because of uncertainty over the USMCA review (Infobae, 17 Nov).',
  'Trade-review uncertainty for Santander US; a classification, not a bank-specific event.'),
 ('s:R74', 'Spain', Y, 'ECB 2026 SREP: requirements edge up; Banco Santander meets its 2027 requirements',
  'The ECB’s 2026 SREP raises the average CET1 requirement plus guidance to 11.3% (from 11.2%) and finds ICT and cyber deficiencies at 92% of banks; Banco Santander meets its 2027 requirements (ECB Banking Supervision, 19 Nov).',
  'Capital headroom confirmed; ICT and cyber are the weakest supervisory category.'),
 ('s:R74', 'Portugal', Y, 'ECB 2026 SREP: Santander Totta meets its 2027 requirements; Portugal’s requirement rises',
  'The ECB’s 2026 SREP raises the average CET1 requirement plus guidance to 11.3%; Santander Totta meets its 2027 requirements, with a higher capital requirement in Portugal (ECB Banking Supervision, 19 Nov).',
  'Higher requirement for the Portuguese unit; headroom confirmed.'),
 ('s:T04', 'United Kingdom', Y, 'Santander investment bank names new leaders for Europe and the UK',
  'A memo seen by Bloomberg names new leaders for Santander’s investment bank in Europe and the UK, after Felipe Portillo was promoted to lead corporate and investment banking in Europe.',
  'Leadership change in Santander CIB in the UK: continuity and key-person risk.'),
 ('s:R48', 'Germany', Y, 'Berlin hosts US, Ukrainian and European officials as the EU adds sanctions on Russian banks',
  'A Berlin meeting of US, Ukrainian and European officials on the Ukraine talks was due on 19 November, after tense talks in Abu Dhabi on 10–11 November (Kyiv Independent). EU foreign ministers approved another package targeting almost 150 individuals and entities, including Russian banks (Euronews, 18 Nov).',
  'Sanctions on Russian banks affect compliance and screening; no direct Santander exposure.'),
 # ---- 2026 archive ------------------------------------------------------------------------------------------------------
 ('a:139', 'Brazil', Y, 'Santander Q3: Brazil profit down 15%, cost of risk 4.25%',
  'Santander’s third-quarter results showed Brazil profit down 15% with a cost of risk of 4.25%.', 'Credit deterioration in Santander Brasil.'),
 ('a:139', 'Argentina', Y, 'Santander Q3: expected credit losses worse in Argentina',
  'Santander’s third-quarter results showed expected credit losses worsening in Argentina.', 'Credit deterioration in Santander Argentina.'),
 ('a:139', 'Spain', Y, 'Santander Q3: group loan-loss provisions €3.49bn, up 22%',
  'Group loan-loss provisions rose 22% to €3.49bn in the third quarter, driven by emerging markets; the shares fell 4%.', 'Group credit-cost trend.'),
 ('a:155', 'Argentina', Y, 'Santander 9M: loan-loss provisions up 13%, driven by Argentina',
  'Santander’s nine-month results showed loan-loss provisions up 13%, with Argentina the driver.', 'Argentina credit quality.'),
 ('a:307', 'Chile', Y, 'Sernac files a collective lawsuit against Santander Chile over the 2024 data breach (4.9m consumers)',
  'Chile’s consumer agency Sernac filed a collective lawsuit over the 2024 breach affecting 4.9 million consumers.', 'Direct legal tail risk for Santander Chile.'),
 ('a:307', 'Spain', N, '', '', ''),
 # ---- topic lenses: Key topic tiles and topic pages -----------------------------------------------------------------------
 ('s:R93', PHYS, Y, 'Storms kill three in inland São Paulo state',
  'Rain on 30 November–1 December caused floods and landslides in São Paulo and Minas Gerais states: three deaths in Lins and Jaú, about 200 homes affected in Socorro and 17 bridges damaged (PAHO/WHO).',
  'Local floods in a core market; no reported branch impact.'),
 ('s:R94', PHYS, Y, 'Deadly floods hit Tijuana and Baja California',
  'Pacific storms flooded Tijuana in early December, with water up to about 1.5 metres near waterways: 257 rescues in Tijuana and Playas de Rosarito and 231 precautionary evacuations. The WMO says the strongest El Niño since 1950 will persist into 2027, prolonging extreme-weather risk.',
  'Physical risk in a core market, with El Niño extending the season.'),
]


def main():
    book = u.read_xlsx(WB)
    rows, seen = [['Key', 'Lens', 'Show', 'Headline', 'Text', 'Why']], set()
    for k, lens, show, head, text, why in R:
        assert (k, lens) not in seen, (k, lens); seen.add((k, lens))
        assert show == N or (head and text), k
        rows.append([k, lens, show, head, text, why])
    book['Relevance extracts'] = rows
    u.write_xlsx(book, WB)
    print('Relevance extracts: %d rows' % len(R))


if __name__ == '__main__':
    main()
