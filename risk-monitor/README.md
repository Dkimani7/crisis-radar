# Risk Monitor

The desk's own `Risk-Monitor.html` (update of 26 Nov 2026) is rebuilt here with its design and journeys kept. All of its content now comes from one Excel workbook, and the page needs no libraries or internet connection, not even to read or write Excel.

| File | What it is |
|---|---|
| `index.html` | The page, with the data built in. Open it in any browser. |
| `data/Risk-Monitor-Data.xlsx` | The workbook: one sheet per thing, one row per item, frozen header rows. Its README sheet explains every column. |
| `src/risk-monitor.original.html` | The desk's file as supplied (26 Nov 2026 update): the base the page is built from. |
| `src/risk-monitor.v2.html` | The desk's 24 Nov version, kept for reference. |
| `Risk-Monitor-Calendar.ics` | The crisis schedule for Outlook, written by the build. Supply it with the page. |
| `src/risk-monitor.v1.html` | The first supplied file, kept for reference. |
| `src/app.html` | The page source, generated from the original by `tools/make_app.py`. |
| `src/dbxlsx.js` | Workbook ↔ page data, row checks, and a built-in .xlsx reader and writer. |

## Updating the data (no code, no AI)

1. Click the **gear icon** (top right). The settings drawer opens on the right.
2. **Download data as Excel**, or use your saved workbook.
3. Edit it in Excel and save.
   - **New edition:** add a row to **Editions** with the new date, then add **Signals** rows with that Edition Date.
   - **Continuing stories:** keep the same Signal ID, so history and change tracking link up.
4. **Upload Excel** in the drawer (choose the file, or drop it on the drawer).
   - The page checks every row and lists problems by sheet, row and column.
   - Blocking problems (a missing sheet, an invalid edition date, no signals for the latest edition) stop the upload and leave the board unchanged.
   - Everything else loads at once and stays listed under **Checks**.
5. **Save page with this data** downloads a copy of the page that opens with the data built in. Share that file.

The drawer also shows which data is in use, the edition and its approval status, and how many rows were loaded from each sheet. The gear shows an amber dot while there are checks to review.

## Sheets

- **Signals.** The 18-field taxonomy comes first.
  - **Risk Type** takes the six crisis risks: Geopolitics, Reputational & conduct, Cyber, Fraud & AI-related risks, Third parties, Operational, Physical & Environmental.
  - Add **Countries** and/or **Peers** in the same cell to list a signal under those views as well.
  - **Santander specific** comes from **Santander Direct**.
- **Editions:** label, window, approval, executive brief, key messages, and one summary per topic.
- **Country notes** and **Markets.** Market status is calculated (Red if any Critical, Amber if any High, Green otherwise); type a value in Status to override it.
- **Events:** Date, End Date and Time (Madrid). Undated items go to "Date to be confirmed". The group in **Type** sets the calendar colour.
- **Bank incidents**, **Front page**, **Intelligence** and **Briefs.**
- **News:** the Stream column takes supervisory or resolution.
- **SSM priorities**, **Resources** (SRB links), **Radar** and **Radar events.**
- **Settings:** dates, front-page copy, the news lead card, peer names and the footer.

## What changed from the supplied file

1. **Data out of the code.**
   - Every data constant and all the copy typed into the page now come from the workbook. That copy covers the front page, the news lead, schedule labels, intelligence, briefs, SSM priorities, SRB resources and dates.
   - Their own upload, which covered the crisis edition only, is replaced by the full workbook with row checks.
   - Their drawer, gear and library-free reading are kept.
2. **The six crisis risks are stored on each signal.** The page used to work them out at display time with special rules (an outage keyword match and hard-coded signal IDs).
   - No current signal qualifies as Physical & Environmental, so that tile shows 0 until the desk tags one.
3. **One frozen filter bar on every list view.** That's the five Crisis views, S&R News, Radar milestones and Radar calendar.
   - **Rows:** one line of tabs that scrolls sideways, then the filters, then the result count and active-filter chips with "Clear all".
   - **When frozen:** the bar shows the view switcher and a soft edge.
   - **Calendar:** the Mon–Sun row freezes just below the bar.
   - **Phone:** a single row, with the drop-downs, search and view toggles behind "Filters (n)".
   - **Height:** about 157px at most on desktop when frozen (it was up to 225px) and 45–61px on a phone (it was 230px).
4. **Calendar:**
   - colours by event group, with colour keys on the group buttons;
   - times;
   - multi-day spans;
   - days from neighbouring months greyed out, and a "Today" tag;
   - event and incident detail in the side panel;
   - a "Core markets only" switch;
   - the Agenda view and Outlook export as before.
5. **Country filter and map.**
   - The Santander Markets view has a map with a pin per market, sized by signal count and coloured by status.
   - Selecting a pin opens that market and sets the country filter.
   - The filter stays as a chip in the frozen bar on every Crisis view.
6. **Clean-up.** The disclaimer footer is replaced by a line from Settings. Bank-incident descriptions get the missing full stop before "Confirmed". The PDF export is unchanged apart from dates now coming from the data.

## Build and test

```bash
python3 tools/make_app.py src/risk-monitor.original.html src/app.html   # after changing the transformation
LIBS=<dir with node_modules/xlsx> node tools/build.js                    # workbook -> index.html
node tests/parity.js $PWD/src/risk-monitor.original.html $PWD/index.html # text of every view vs the desk's file (differs where the data grew)
LIBS=<dir with node_modules/xlsx> node tests/app.js <outdir>             # 39 behaviour checks
node tests/sticky.js $PWD/index.html <outdir>                             # 51 frozen-bar checks at 1440, 1024 and 390px
LIBS=<dir with node_modules/xlsx> node tests/library.js <outdir>         # 43 research-section checks
```

## Research pack merge (20 Nov 2026)

`tools/merge_pack.js` merged the Crisis-Radar-Complete-Pack into the workbook. It uses only fields the pack recorded (headline, why it matters, source, link, verification); rows marked Unverified are left out. Severities follow the desk scale: the pack's High becomes Watch unless Santander is directly affected, so the threat level is not re-rated by import.

- **Current edition:** 8 new signals (R74–R81) and 20 extra sources on existing stories. R66 also gets JPMorgan's 19 Nov confirmation.
- **Bank incidents:** 17 confirmed incidents at named banks, including outages at Santander España, Santander UK, Santander México, Lloyds, CaixaBank and Bankinter.
- **S&R News:** 34 supervisory and enforcement updates.
- **Regulatory Radar:** 41 regulation items (50 in total) and 18 deadlines. The four items already on the Radar keep their text and gain the pack's source link.

All 426 baseline items now also appear in full under **Crisis Management → 2026 Signals** (see Research library below). `tests/parity.js` now differs from the original file in text, because the data grew. The layout and journeys are unchanged; `tests/app.js` and `tests/sticky.js` cover them.

### Gaps filled by web search (20 Nov 2026)

`tools/pack_enrich.json` holds the details found by web search, keyed by pack ID, with a source link for each, and `merge_pack.js` applies them. They cover 14 bank incidents, 8 news items and 6 new signals.

Search also corrected four pack claims:
- R76: the Dutch arrests are marked as reported only.
- R77: the official central-bank count is 99 incidents to September; 115 comes from a secondary report.
- R79: the 2.7% non-accrual figure is attributed to its source, and the confirmed Q3 fill rate is added.
- R80: the exchange ratio is 0.4260.

Events from the last few days, such as the 19 Nov SREP release, were not yet in the search index, so those keep the pack's wording.

## Research library (20 Nov 2026)

The research pack's datasets each have a section on the page, fed by its own workbook sheet. `tools/merge_library.js` loads them from the pack; after that, edit the sheets like any other.

| Where on the page | What it shows | Sheet |
|---|---|---|
| Crisis Management → **2026 Signals** | All 426 baseline items with severity, verification and source. Category tiles act as the trackers (failures, ratings, markets and macro, Santander dossier, geopolitics archive, peer results). Also has a month timeline and filters for severity, verification, region and search. | 2026 Signals |
| Crisis Management → **Supplier register** | 104 third-party providers, with DORA critical ICT and UK critical third-party designations, 2026 incidents, concentration notes and the banks named as clients. | Third parties |
| Crisis Management → **Peers** | Capital stack (2027 CET1 requirement by part vs latest CET1, headroom in bp), capital table, P2R history 2024–2027 for 16 banks, and the peer and results dossier. Selecting a peer narrows all of these to that bank. | Peer capital, P2R history, 2026 Signals |
| **Supervision** (new top-level page) | SREP 2026 aggregates and the appeals board record; Capital & P2R; Decisions under challenge (18 EU court cases); Who decides (ECB, ECB Banking Supervision, Banco de España and EBA boards and units, with a profile for each person). | SREP 2026, Court cases, Supervisors, Supervisor notes |

These sheets are optional. A workbook without them still loads; the missing sections show empty and are listed under Checks. Unverified pack items are kept, but each is labelled Unverified. Severity in 2026 Signals is the pack's High / Medium / Low, not the desk scale.

`node tests/library.js <outdir>` runs 34 checks: counts, filters, the Peers and Supervision views, an Excel round trip, phone width and script errors.

## Moving to the desk's version (24 Nov 2026)

The desk's newer `Risk-Monitor.html` is now the base. `tools/make_app.py` applies the same data, filter-bar and research changes to it. The desk's own work is kept: incident cards, the Map, the calendar (Month, Week, Day, Schedule), freshness labels, group pages, and the S&R News sub-pages.

**Data**
- The page reads the workbook, so it carries everything merged since: 35 signals (was 27), 27 bank incidents (was 10), 36 news items (was 4), and 50 Radar items with 20 deadlines (was 9 and 2).
- The research data that was typed into the page now comes from workbook sheets, and uploads update it at once:
  - 2026 signals, providers, capital, court cases and organigrams;
  - new sheets **Regulatory watchlist** and **Watchlist dates**;
  - the desk's source checks, as extra columns on **2026 Signals**.
- **Incidents page:** classifications moved from the code into four new **Signals** columns (Incident Group, Units, Nature, Figures). The **Bank incidents** sheet now joins the feed, grouped as Group, Subsidiaries, Peers or Other from the bank's name. The page shows 43 reports (was 19).
- **Fixed:** peer capital source links were shifted by one, so BBVA listed BNP Paribas's notice. The desk's file numbers sources from 1.

**Layout**
- **Crisis Management tabs:** Executive view, Incidents, Calendar, Map, All Signals, **2026 Signals**, **Third parties**. The two research views no longer hide behind links at the bottom of the Executive view.
- **S&R News → Capital:** SREP 2026 tiles, the peer capital stack (CET1 against the 2027 requirement, with headroom), the capital table and P2R history.
- **Decisions under challenge:** the appeals record, plus a court-case table that links to each docket.
- **Organigrams:** one tab per authority, with a card and full profile for each person.
- **Topic briefings:** shadowed cards with the freshness label above the headline. Each card keeps the desk's "Read more" facts or source link.
- **Frozen filter bar:** freezes just below the docked tab bar.
- **Phones:**
  - tab bars fade at the edge and keep the current tab in view;
  - pill filters stay on one line;
  - long names wrap instead of widening the page.
- **Footer:** the prototype disclaimer is gone.

**Still typed into the code** (unchanged from the desk's file): the conduct overview table, highlight leads on the Executive view, and the extra coverage and social posts shown on incident cards.

## Desk update of 26 Nov 2026, and a page that passes security filters

**Why the desk's file was blocked.** It carried the patterns email gateways and endpoint tools flag as HTML smuggling:
- a complete Excel file embedded as base64 text (the upload template);
- JavaScript that builds files (PDF, calendar, a copy of the page itself) and pushes them as downloads;
- photos fetched from other websites.

**What the page does now.**
- **It never creates or downloads a file.**
  - Export PDF opens a print view; choose "Save as PDF" in the browser's print dialog.
  - The Outlook calendar is supplied as `Risk-Monitor-Calendar.ics`, written by the build. The page links to it and can copy the entries.
  - The Excel workbook is supplied with the page as the master copy. The drawer still uploads it, reading only the file the user picks.
- **It loads nothing from the internet.** A Content-Security-Policy blocks every network request. Links still open in a new tab when clicked. Photos from other sites are replaced by initials; the embedded photos stay.
- **What to share:** `index.html`, `Risk-Monitor-Data.xlsx` and `Risk-Monitor-Calendar.ics`, in one folder.

**Ideas taken from the update.** What it typed into the code is now in the workbook (`tools/seed_update.js`).
- **Board view:** the Executive view, key topics and front page show the signals marked **Board Material** (10 this edition), each with its **Desk Assessment**. **All Signals** keeps every signal, with a "Board material" tab and a Board tag.
- **Incident cards:** group, units, nature, impact and risk tags come from the Signals sheet. Short card headlines come from **Short Headline**. Groups are Santander, Peers, Third party, Other and ALL, with peer categories. The Bank incidents sheet joins the feed.
- **Map region breakdown:** region-wide signals and checkpoints carry a **Region**.
- **Executive summary:** the edition assessment is in Editions → Summary: Executive.
- **Organigrams:** photos are round portraits on the person cards.
