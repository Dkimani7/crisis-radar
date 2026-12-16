# Risk Monitor

The desk's own `Risk-Monitor.html` (update of 26 Nov 2026) is rebuilt here with its design and journeys kept. All of its content now comes from one Excel workbook, and the page needs no libraries or internet connection, not even to read or write Excel.

| File | What it is |
|---|---|
| `index.html` | The page, with the data built in. Open it in any browser. |
| `RELEASES.md` | Push log and rollback points (commit ids that open the files as they were). Read before and after any major change. |
| `dist/Risk Monitor/` | Everything to share: the page, workbook, calendar and the Update Risk Monitor files (also as `dist/Risk Monitor.zip`). |
| `tools/update_risk_monitor.py` | The updater behind Update Risk Monitor (standard Python). |
| `data/Risk-Monitor-Data.xlsx` | The workbook: one sheet per thing, one row per item, frozen header rows. Its README sheet explains every column. |
| `src/risk-monitor.original.html` | The desk's file as supplied (26 Nov 2026 update): the base the page is built from. |
| `src/risk-monitor.v2.html` | The desk's 24 Nov version, kept for reference. |
| `Risk-Monitor-Calendar.ics` | The crisis schedule for Outlook, written by the build. Supply it with the page. |
| `src/risk-monitor.v1.html` | The first supplied file, kept for reference. |
| `src/app.html` | The page source, generated from the original by `tools/make_app.py`. |
| `src/dbxlsx.js` | Workbook ↔ page data, row checks, and a built-in .xlsx reader and writer. |

## Updating the data (no code, no AI)

1. Open **Risk-Monitor-Data.xlsx** in Excel, edit it and save.
   - **New edition:** add a row to **Editions** with the new date, then add **Signals** rows with that Edition Date.
   - **Continuing stories:** keep the same Signal ID, so history and change tracking link up.
   - **Board view:** set **Board Material** to TRUE and write a **Desk Assessment** for the signals the board should see.
2. Double-click **Update Risk Monitor** in the same folder. It rebuilds `index.html` and the Outlook calendar from the workbook.
   - If a sheet the page needs is missing, or the latest edition has no signals, it says so and leaves the page unchanged.
3. Reopen the page. The gear icon shows which data is in use and lists any rows to check, by sheet, row and column.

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
node tools/build.js                                                       # page shell + workbook (via update_risk_monitor.py) -> dist/Risk Monitor/, index.html
node tests/parity.js $PWD/src/risk-monitor.original.html $PWD/index.html # text of every view vs the desk's file (differs where the data grew)
LIBS=<dir with node_modules/xlsx> node tests/app.js <outdir>             # 52 behaviour checks, including the updater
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

**Why the files were blocked.** The desk's earlier Crisis Radar file (805 KB) went through. The blocked files differed from it in two ways:
- **Code that opens Excel files inside the page:** it unpacks a ZIP in the browser and creates in-memory files (Blob, DecompressionStream). The desk's files also embedded an Excel template as base64 and built PDF, calendar and HTML files for download.
- **Size:** they were over 1 MB.

**What the page is now.**
- **No file handling at all.** It opens, builds and downloads nothing. The build checks this.
- **Data as plain rows.** The workbook's sheets are carried as plain rows (`#rm-db`), and the page's own code turns them into the board.
- **831 KB** (was 1.2 MB):
  - people show initials (no embedded photos);
  - the world map is simplified;
  - the data is stored as rows, not objects.
- **Export PDF** opens a print view; the browser's "Save as PDF" makes the file.
- **Nothing is loaded from the internet.**

**Updating the data (the desk's computer).**
1. Edit `Risk-Monitor-Data.xlsx` and save it.
2. Double-click **Update Risk Monitor** (`.bat` on Windows, `.command` on Mac). It runs `update_risk_monitor.py` with standard Python, nothing to install. It:
   - reads the workbook;
   - checks that the needed sheets and the latest edition's signals are there;
   - writes the rows into `index.html` and writes `Risk-Monitor-Calendar.ics`.
   - If a check fails, the page is left unchanged and the reason is printed.
3. Reopen the page. The gear drawer lists any row-level checks.

**Sharing.** `index.html` carries its data, so colleagues need only that file. `dist/Risk Monitor/` holds the full set: page, workbook, calendar and updater. Keep the updater files on the desk's computer or a shared drive, because email filters block `.bat` files.

`node tools/build.js` builds `dist/Risk Monitor/` using the same updater, so a rebuild on the desk's computer gives the same page.

**Ideas taken from the update.** What it typed into the code is now in the workbook (`tools/seed_update.js`).
- **Board view:** the Executive view, key topics and front page show the signals marked **Board Material** (10 this edition), each with its **Desk Assessment**. **All Signals** keeps every signal, with a "Board material" tab and a Board tag.
- **Incident cards:** group, units, nature, impact and risk tags come from the Signals sheet. Short card headlines come from **Short Headline**. Groups are Santander, Peers, Third party, Other and ALL, with peer categories. The Bank incidents sheet joins the feed.
- **Map region breakdown:** region-wide signals and checkpoints carry a **Region**.
- **Executive summary:** the edition assessment is in Editions → Summary: Executive.
- **Organigrams:** photos are round portraits on the person cards.

## Ribbon and All Signals (26 Nov 2026)

- **Crisis tabs** are the desk's five: Executive view, Incidents, Calendar, Map, All Signals. The provider register sits under **Incidents → Third party**, and Key topics keep the desk's plain tiles.
- **All Signals** covers every signal: the edition's desk-rated signals and the 2026 research archive.
  - **High-level** shows a read-first summary, category tiles ("This edition" plus the 14 archive categories) and a timeline. The timeline goes by year, then by month for a chosen year, then by day for a chosen month.
  - **Detailed** lists the same signals.
  - **Year, Month and Day** filters apply to both views. So do the tiles, severity, verification, region and search.
  - Edition signals keep their card, with risk tags, the Board tag and "Add to report". **Board material** and the risk tabs open the desk's edition list.

## Fixes from testing (26 Nov 2026)

- **Side panels close again.** The map country panel, event, signal and incident panels close with "× Close", Escape or a click outside. The close handler had been removed together with the desk file's old upload code.
- **Geopolitics on one page.** The desk's update showed only the Middle East briefing; all six from the workbook are back. The page now has:
  - the executive summary;
  - every briefing in full: key figures, dated timeline and sources;
  - a column of upcoming checkpoints with flags;
  - News by topic from the 2026 archive;
  - this edition's geopolitics signals, with Add to report.
- **Cyber, Fraud & AI.** The page keeps the desk's case list and adds every other cyber signal in the edition, so new signals are no longer left out.
- **Testing.**
  - A click test clicks every kind of control on 25 views at desktop and phone width, nearly 300 clicks, and checks that each panel closes.
  - The Excel process was tested with a workbook saved the way Excel saves it (real dates, TRUE/FALSE cells, a new signal, a new event), then run through Update Risk Monitor.

## Workspace and publishing (26 Nov 2026)

All Signals is now the desk's workspace. Nothing on the main pages changes until someone publishes.

**Two pages, kept apart**
- **`index.html`** is the page you share. It shows the last publication only: Executive view, key topics, Incidents, Map, topic pages, front page and the PDF report. It is built like the version that passed the security filters: no editing code, no file handling, nothing loaded from the internet. The build stops if editor code ever reaches it.
- **`editor.html`** is the workspace. It only works when opened by **Start Risk Monitor**, which runs `update_risk_monitor.py --serve`. That helper serves the editor on this computer only (127.0.0.1) and saves every change into `Risk-Monitor-Data.xlsx`, keeping a backup in `backups/` first. It refuses requests that do not come from the editor, and if Excel has the workbook open it says so and saves nothing.

**The desk's process**
1. **News comes in.** Add rows to **Signals**. A blank **Workspace Status** counts as New. The main pages don't change.
2. **Open the workspace.** Double-click Start Risk Monitor, then All Signals.
   - **Workspace tab:** the items on the dashboard and the new items. Filters: All / New / Suggested / On dashboard / Not on dashboard, plus severity pills and search.
   - **Suggested:** new High or Critical items, and those naming Santander or a peer.
3. **Choose and edit.**
   - Tick **Dashboard** and **PDF** on each row. Ticking PDF also ticks Dashboard.
   - **Edit** changes the short headline, severity, main topic, linked topics, desk topics (your own groupings, e.g. "Hormuz shipping"), the desk assessment ("So what"), the PDF order and the desk note.
4. **Bin and Archive.**
   - **Bin** asks why the item isn't relevant and keeps the reason with it, so the desk learns from it.
   - **Archive** keeps previously published items out of the workspace.
   - Both have their own tab with **Restore**.
5. **Preview.**
   - **Preview dashboard** shows the whole site as it would publish, under a red banner.
   - **Preview PDF** shows the report, marked "not yet published".
6. **Publish.** Enter the name, date and time (pre-filled, editable), the executive summary and an optional note. Publishing:
   - freezes the selection in the **Published edition** sheet;
   - logs it in **Publications**;
   - stamps the edition approved;
   - rebuilds `index.html`.
   - The stamp ("Published 26 Nov 2026, 14:05 by …") shows on the front page, the section headers and the PDF.
7. **Republish.** The **Publications** tab lists every publication. Adjust the workspace and publish again; each publication keeps its own stamp.

**The report.** It follows the Crisis Radar brief: masthead, stamp, executive summary and threat level, then items grouped HIGH / WATCH / LOW and numbered. Each item has its source and topic line, headline, severity, text, "So what", editor's note and sources. **Export PDF** opens it for the browser's "Save as PDF".

**Workbook**
- **Signals sheet:** new columns Dashboard (formerly Board Material), PDF Report, PDF Order, Workspace Status, Desk Note and Desk Topics.
- **New sheets:** Published edition and Publications.
- **Set-up:** `tools/seed_workspace.js` set today's data up so the main pages did not change: 35 on the dashboard, 10 in the PDF, and a first publication "Set-up".

**Tests.** `node tests/workspace.js <outdir>` starts the helper on a copy of the share folder and checks, through the editor:
- ticking and editing;
- bin with a reason, and archive;
- the dashboard and PDF previews;
- publishing, with the stamp, the rebuilt shared page and the backup.

## Workspace controls the page without rebuilding (26 Nov 2026)

**The page reads its edition from a data file.** `index.html` loads **`risk-monitor-data.js`** from the same folder, so publishing never rebuilds or rewrites the HTML. After a publish, refresh the page to see the new edition.
- If the data file is missing, the page uses the copy built into it, and the gear drawer says which one is in use.
- **`Risk Monitor (share copy).html`** is written at every publish: one self-contained file to email, with the edition inside.
- Neither page carries editor or file-handling code. The build checks this every time.

**Selecting by topic.** The workspace has a tab for each ribbon topic: the six crisis risks, Santander specific, Countries, Peers, and every desk topic. Each tab shows "on the dashboard / in the workspace". **Tick all shown** and **Untick all shown** select a whole topic at once.

**Suggestions say why**, for example "Suggested · High · Names Santander UK · Peer: Deutsche Bank".

**The front page is picked in the workspace.**
- Mark lead stories with **☆ Front**, then order them with ↑ ↓ in the "Front page lead stories" panel. The Signals sheet holds the order in its **Front Page** column.
- The front page builds its lead card from those stories, in that order.
- The headline is set at publish, in the **Front-page headline** field, and saved to Settings → `front_headline`.

**What changes.** A summary of what moved since the current publication: items added to or taken off the dashboard, severity, topic, headline and assessment edits, PDF and front-page changes, and desk topics. It's a button on the workspace, inside the preview banner, and at the top of the Publish form.

**Current publication.** A tab listing exactly what readers see, with the stamp. It shows the PDF and front-page marks, links to the published page and the published PDF, and has **Edit as draft**.

**Versions.** Every publication is saved as `publications/<date-time>.json`. In the **Publications** tab:
- **View** shows the whole site exactly as it was published.
- **Restore as draft** puts that publication's selection back into the workspace: Dashboard, PDF, report order and front page. Headlines, notes and topics keep their current text.

**Desk topics on the dashboard.** Desk topics on published signals appear as tiles under Key topics on the Executive view. Each tile leads to All Signals, filtered to that topic.

## One file: the editor lives inside index.html (26 Nov 2026)

There is now one page, **`index.html`**. The workspace editor is built into it.
- **Opened through Start Risk Monitor:** the helper serves the page from this computer (127.0.0.1) with the live workbook, and the editor switches on. You get the green workspace bar, All Signals as the workspace, publishing, and so on.
- **Opened any other way** (double-clicked, emailed, on a shared drive): the editor stays completely dormant and the page is read-only, showing the last publication.

**Publish and Update write the edition into `index.html` itself.** There is no separate editor page, data file or share copy any more; send `index.html`.

**For the security filters.** The page still contains no file handling (Blob, downloads, archive reading) and loads nothing from the internet. The build checks this. Its only network code is the editor's calls to the helper on this computer, and that code never runs unless the page was opened through Start Risk Monitor.

## Topics (no code)

Open the workspace (double-click **Start Risk Monitor**), then go to Crisis Management → All signals → **Topics**.

- **Create:** give it a name, choose the established topic it sits under (Geopolitics, Reputational & conduct, Cyber, Third parties, Operational, Physical, Santander specific, Countries, Peers), and optionally a description.
- **Rename / move:** renaming updates every item tagged with that topic.
- **Retire / Restore:** a retired topic stays on past items but can't be picked any more. Nothing is deleted.
- **Tag items:**
  - **Tag** on any row picks topics from the list only;
  - the **Edit** panel has the same checklist;
  - **Tag all shown…** tags the whole filtered list at once.
- **Linked to the established topic:** tagging an item also links it to the established topic its desk topic sits under, so it shows on that ribbon page.
- Topics are kept in the **Topics** sheet of Risk-Monitor-Data.xlsx. The helper refuses names that duplicate an established topic or an existing desk topic.

## One file (current)

**Risk Monitor.html** is the whole product: the page, all the data and the workspace. There is no helper, no Python and no workbook to keep next to it.

- **Readers** double-click the file and see the last publication. Drafts and bin items are not shown.
- **Editors** open the gear menu and choose **Open the workspace**, which opens the same file with `?workspace` added.
  - Every change is written back into the file.
  - Use Microsoft Edge or Google Chrome. The first save asks which file to save into: choose the open file. After that, the browser may ask "Allow editing?" once per session.
  - Until the file is saved, changes are kept in the browser and come back after a reload. A notice and a **Discard** button appear in the top bar.
- **Publish** saves the file. Share that one file.
- **Excel** tab:
  - **Paste from Excel** adds rows (e.g. new news for Signals) or replaces a sheet. Copy the rows with their header row. Columns are matched by name; unknown columns are named and left out. Dates such as 19/11/2026 are read day first.
  - **Copy to Excel** puts any sheet on the clipboard.
- **Calendar:** the Outlook calendar is copy/paste (Calendar → Add to Outlook).
- **Publications** keeps every publication. View or restore rebuilds it from the Publications log (Dashboard, PDF and Front IDs) using the items as they now read.
- **Build** (developers): `node tools/build.js` puts the seed workbook `data/Risk-Monitor-Data.xlsx` into `dist/Risk Monitor.html` (Python, build time only).

The earlier sections describing the helper, `Start Risk Monitor` and `Update Risk Monitor` describe the previous set-up.

## Workshop (current)

The **Workshop** is the tools icon next to the gear. It is the one place that decides what goes on the page and into the report.

- **Areas:** Front page · Crisis Management · S&R News · Regulatory Radar · All.
- **New updates:** Add to dashboard, or Bin with a comment.
- **Existing material:** Keep (stays into the next edition) or Archive (off the page, still searchable in All Signals).
- **Select and act:** Select all / Clear all, then the bulk actions. **+ Report** puts an item in the report.
- **Crisis items:** key-topic filter, Tag (desk topics), Edit, and ☆ Front.
- **Front page area:** the headline, the order of lead stories, and the Coming up / checkpoint dates (add or remove).
- **Tools:** Topics, Excel (paste in / copy out), Archive, Publications, Current publication.
- **Bin:** under ⚙ Settings. Bring an item back to the page or into the report, edit its comment, or copy the bin with comments for Excel.
- **Publish** freezes every area at once. S&R News and Radar rows get Published = TRUE / PDF / FALSE.
- **All Signals:**
  - Crisis Management, S&R News and Regulatory Radar each have their own.
  - Read-only, with Read more on every row and Year / Month / Day filters.
  - "In report" marks items that are in the report.

## Simpler Workshop, reader copy, test run (current)

- **Every item:** **Include** (on the page) · **Bin** (not relevant, with a comment) · **Archive** (off the page, still searchable). Then a **Report** tick, and **More** (headline, topics, front-page lead) on Crisis items.
- **Show:** All · New · Included · Not included. Select all / Clear all with bulk Include · Bin · Archive · Add to report.
- **Publish** saves your working file and downloads a **reader copy**, *Risk Monitor <date> <time>.html*. Share that file.
  - It has no Workshop, no drafts, no bin and no unpublished items.
  - It has no file, download or network code, and never opens in editing mode.
  - **Download reader copy** in the Workshop makes another one at any time.
- **Bin under Settings:** **Download bin with comments (CSV)**, or Copy for Excel.
- **Test run:** `python3 tools/seed_test_run.py` adds researched late-November 2026 news as New items. Each has its source link.
  - Crisis (26 Nov edition): JPMorgan/Visa/Mastercard vendor incidents; Chase outage on 16 Nov; Hormuz mine strikes and Brent; Santander CIB Europe head; Santander Brasil buyout meeting.
  - S&R News: ECB/SRB joint recommendations; SRB note to the Eurogroup; EU banking competitiveness dialogue; Buch on resilience; SRB 2027 work programme.
  - Radar: BCBS IRRBB Pillar 2 consultation; BCBS consequential amendments; EBA final internal governance guidelines.
  - The 26 Nov edition texts are carried over from 19 Nov until the desk rewrites them.

## Reference pages, incidents, archived Crisis items (current)

- **Workshop → Reference pages:** the tables behind every page, edited like a spreadsheet. Change a cell, **+ Add a row**, or × remove a row.
  - Front page: Coming up dates.
  - Crisis: calendar events, bank incidents, supplier register.
  - S&R News: Capital (SREP 2026, peer capital stack, P2R history), Decisions under challenge, Organigrams (supervisors, notes), SSM priorities.
  - Radar: regulatory watchlist, watchlist dates, Radar calendar.
- **More on a Crisis item → Incidents page:** whether it's an incident (Santander / Peers / Third party / Other), its nature (picked from those already used, or new) and incident tags.
- **Archived Crisis items** leave the page but stay in Crisis → All Signals, marked Archived, with Read more.

## S&R News in three levels, Organigram changes, Wargames (current)

- **S&R News:** Banking Supervision · Resolution · All Signals.
  - **Banking Supervision → SSM:** News · Priorities · Capital Requirements · ABOR Review · Organigram · Calendar. The calendar is the Crisis calendar (Month / Week / Day / Schedule), fed with supervisory consultations, application dates and the watchlist dates.
  - **Banking Supervision → Other jurisdictions:** Euro area NCAs · UK · US · LATAM · Other. Shows news and regulatory items for each.
  - **Resolution → SRB:** News feed · Key topics · 7 dimensions (SRB Expectations for Banks) · Resolved banks · Consultation papers · Organigram · Other.
  - **Resolution → Other resolution authorities:** split by jurisdiction, like the supervisory view.
- **Organigram:** a "Coming and going" panel on the right lists joiners, leavers and upcoming term ends, with a countdown. Amber means a term ends within 12 months. It's read from 'In post since' and 'Term'.
- **Data added:** the SRB organigram (`tools/seed_srb.py`) and **Resolved banks** (`tools/seed_resolved.py`). Both come from SRB sources and can be edited under Reference pages.
- **Crisis → Wargames:** real incidents to reuse in simulation exercises.
  - The candidates come from Crisis signals, bank incidents and the 2026 archive, sorted by scenario type and exercise value.
  - ☆ Shortlist is kept in this browser.
  - **Exercise brief** gives the scenario, injects, key questions and who plays, with a Copy button.

## Wargames by topic, Cyber / Fraud / AI filters, money figures (current)

- **Crisis tabs:** Executive view · Incidents · Calendar · Map · Wargames · **All Signals** (last).
- **Wargames:**
  - Topic tiles on top: **AI as a crisis accelerator** · Cyber · IT outage · Third party · Liquidity run · Fraud · Data leak · Geopolitical.
  - Under them, the chosen topic: executive summary and headline figures, then its incidents as **incident cards**, newest first. Each card shows Impact · Attention · Fixed, an executive summary, and Read more (who was impacted, what happened, impact, attention, fixed, root cause). Source link and Exercise brief sit on each card.
  - Only real incidents count: bank incidents, signals flagged as incidents, or headlines describing one. Supervisory reports and surveys are left out.
  - Researched incidents live in the **Wargame incidents** and **Wargame topics** sheets (`tools/seed_wargames.py`), editable under Reference pages.
- **All Signals risk dropdown:** adds **Cyber only · Fraud only · AI only** under Cyber, Fraud & AI-related risks.
- **Financial impact:** a figure is highlighted (red box on Wargames cards, red chip on signal rows) only when its sentence is about a loss, theft, fine or fraud. Revenue, results, deposit cover and similar figures are ignored.

## Wargames as topic containers (current)

- **Topic nav:** a slim tab bar with counts: AI · Cyber · IT outage · Third party · Liquidity run · Fraud · Data leak · Geopolitical.
- **Topic container:**
  - title, "New development", headline figures and the executive summary;
  - search, then **Key events**: one line per incident, newest first, with date · kind on the left, the headline (with a red money chip when there's a loss figure), and the **news link on the right**;
  - Exercise brief for the topic.
- **Click a headline** to open a pop-up with the full detail:
  - financial impact, impact, attention, fixed;
  - a labelled listing: what happened, who was impacted, level of impact, level of attention, fixed, root cause;
  - sources and an Exercise brief.
- **AI topic:** an item counts only when its headline, or its archive category, is about AI (deepfakes, voice clones, AI-enabled attacks, agentic tooling…).
- **No duplicates:** researched cases replace duplicate register or archive entries about the same organisation.

## Two dashboards: consolidated and Crisis Management

- **Risk Monitor** (`dist/Risk Monitor.html`): the consolidated dashboard (Front Page · Crisis Management · S&R News · Regulatory Radar) and the working file with the Workshop.
- **Crisis Management** (`dist/Crisis Management.html`): a carve-out with only the Crisis Management pages (Executive view · Incidents · Calendar · Map · Wargames · All Signals). It is a read-only copy: no Workshop, no Front Page, S&R News or Regulatory Radar. Routes outside `#crisis` open the Crisis Executive view, and links to other areas are shown as plain text.
- Both come from the same data. The carve-out is the same page with `meta.scope='crisis'` in the data block.
- **Publish** in the Workshop downloads both: `Risk Monitor <date>.html` and `Crisis Management <date>.html`. The Workshop header also has a download button for each.

## S&R News: Executive View · Supervision · Recovery · Resolution · Calendar · All Signals (current)

- **Executive View** (the S&R landing page):
  - The **Banking Union temple**: three pillars (SSM in place since 2014 · SRM in place since 2016 · EDIS not agreed, drawn dashed as unfinished) on the **Single Rulebook** foundation. Each element links to its page.
  - Below it: Supervision / Recovery / Resolution cards with the latest items, the EDIS status, and the next dates.
- **Supervision:** SSM (News · Priorities · Capital Requirements · **MREL & TLAC** · ABOR Review · Organigram) | Other jurisdictions.
  - **MREL & TLAC** (`#news/ssm/mrel`): Santander's MREL (% RWAs, % leverage exposure) and TLAC against requirement or the FSB minimum, headroom in pp, the trend, the SRB sector average, MREL/TLAC news, and every figure with its source (MREL and TLAC sheet, `tools/seed_authorities.py`).
- **Recovery:** four topic tiles (Recovery plans · Recovery indicators and stress · Early intervention · Failing or likely to fail), what the EBA and ECB have published (the Recovery items sheet, `tools/seed_recovery.py`, with sources), recovery news and rules, and related cases.
- **Resolution:** **SRB** (the SRB pages, including **Resolution tools**: Sale of business · Bridge institution · Asset separation · Bail-in, with where each was applied, `tools/seed_tools.py`) | **Banco de España** (`#news/bde`, preventive authority) | **FROB** (`#news/frob`, executive authority) | **EDIS** (Progress: where it stands, a stage tracker and the sourced milestones from the EDIS milestones sheet, `tools/seed_edis.py` · News). The BdE and FROB pages show the role, sourced key facts, the SRB → BdE → FROB chain, people from the Organigram, milestones (Resolution authority items sheet, `tools/seed_authorities.py`) and news mentioning the authority. Other resolution authorities stays reachable at `#news/nra` but is off the nav.
- **Calendar:** supervisory and resolution dates in the Crisis calendar component, with duplicates removed.

## Incidents · In focus (15 Dec 2026)

"In focus" is the first Incidents tab, before Santander, and the page opens on it. It shows two groups:
- **Santander and likely in scope:** every Santander incident on record, from edition signals and the bank-incident register, whatever its rating: outages, cyber, fraud, data, conduct. It also includes incidents where Santander is likely affected though not named: shared utilities its customers use, set in the **Santander Scope** column (16 Dec 2026: Redsys card data R107/BV499, Redsys outage BV440, Pix outage BV342). The card says why. Business-as-usual news (tax votes, labour talks, appointments, results) is left out.
- **Other banks and providers:** high-impact incidents in the edition (Watch, High or Critical) that are incidents, not routine news.

Santander comes first, then the others, newest first in each group. Recency alone does not qualify an item.
- **Front page:** the "Active threat" panel links straight here ("Incidents in focus →").
- **Code:** `tools/library.js` ("Incidents · In focus"). Test: `tests/crisis_refresh.js`.

## Incident status flag (16 Dec 2026)

Every incident card shows **Active**, **Resolved** or **TBD**, from the **Incident Status** column (Signals, Published edition, Bank incidents):
- **Active:** still unfolding: service still disrupted, money or data not recovered, cards being reissued, an investigation, extortion deadline, vote or court case open.
- **Resolved:** service restored or case closed, with no open loss or follow-up reported.
- **TBD:** not confirmed (a claim), or no update found since the first reports. A blank status reads TBD.

Statuses were set on 16 Dec 2026 from the sources already on each record, in `tools/seed_zzzz_incident_status.py`; they are re-checked each edition. Of the 15 edition incidents: 9 Active, 4 Resolved, 2 TBD (the Huntington and HSBC claims). Of the 33 register records: 6 Active, 15 Resolved, 12 TBD.

## Key topics: overview first (16 Dec 2026)

Every Key topics page opens on an overview: one line per item monitored, grouped in sections. Geopolitics uses its briefing groups (Wars & trade, Political landscape). Physical & Environmental shows one row per hazard. The signal topics are grouped by theme: Cyber, Fraud & AI as attacks and outages, data leaks and claims, fraud, and AI-enabled fraud; the others as Santander, then peers, providers and sector. Each row shows the title, status label, date and, where there is one, a key-figure line.
1. **Overview:** the rows.
2. **Card:** opening a row shows the card that was shown before.
3. **Detail:** "View more" or "Read more" in the card.

"Expand all" opens every row; rows stay open across re-renders. Code: `tools/library.js` ("Key topics: overview first"); styles in `tools/library.css`. Test: `tests/crisis_refresh.js`.

## Front Page: actual threats before potential disruption (15 Dec 2026)

An incident that has happened ranks above a vote, deadline or forecast (POLICY §6b). An incident counts when its Incident Group is set, its Stage is confirmed or reported, and its Incident Tags are Cyber, Fraud, AI, Operational, Third party or Physical.
- **Dark panel:** with such an incident at Watch or above, it reads "Active threat". The next checkpoint moves to a line at its foot.
- **Leads:** threats come first, ranked by severity, then Santander relevance, then date. Other leads follow in the desk's order.
- **Labour, tax and conduct items** (ERE, bank tax) are not threats in this sense.
- **Code:** `tools/library.js` ("Front Page: actual threats"). Test: `tests/crisis_refresh.js`.

In the 15 Dec edition: Redsys leads, then Caixa, the Gulf war, the bank-tax vote and the CSLL rise.

## Crisis refresh: edition of 15 December 2026 (new items 10 – 15 Dec; window 19 Nov – 15 Dec)

**Incident sweep (added the same day, POLICY §3a).** The first cut of this edition missed several cyber, fraud and data-leak events. A dedicated sweep added R107–R114 and incidents BV499–BV504. The edition is now 32 signals: 1 High, 12 Watch, 19 Low. The PDF holds 8 items.

| ID | Severity | What | Status |
|---|---|---|---|
| R107 | Watch | Redsys (Spanish card switch, Santander a shareholder): card number, CVV and expiry of ~500,000 cards exposed via the online gateway on 30 Nov; banks reissuing cards | Confirmed by Redsys; 2–3m figure single-sourced; Santander not named |
| R108 | Watch | Caixa Econômica Federal: ~R$140m moved out of an internal account by Pix; Federal Police suspect insiders | Press reports; Caixa does not confirm the amount |
| R109 | Low | Huntington: hackers claim 1TB+; shares -6.6% | Claim, not verified |
| R110 | Low | HSBC: N0n claims 286GB of US loan data | Claim, not verified |
| R111 | Low | IBC Bank (Texas): social engineering, SSNs and account numbers taken, extortion | Confirmed (SEC 8-K) |
| R112 | Low | RBNZ takes its website offline; advises two bank accounts | Confirmed |
| R113 | Low | Santander: customer-reported disruptions, UK 9 Dec (resolved), Mexico 8 Dec, Brazil 13 Dec | Customer and status-page reports; no Santander statement |
| R114 | Low | Mooney (Italy): data exfiltration | Confirmed; 66GB claim not verified |

Already in the workbook, so not re-added: Standard Chartered (R89), BRED (R90), SBI (Oct, BV14), Arkéa (Nov), Binance (Oct).

Seed: `tools/seed_zzz_dec15.py` (runs after `seed_zz_desk_630.py`; rewrites nothing outside its own rows, so re-running it leaves the workbook unchanged). It carries the 24 items of the 10 Dec edition forward, updates four under their existing IDs (POLICY P3) and adds five. Publication: 15 Dec 2026, 09:00, Desk refresh. 1 High, 10 Watch, 13 Low; threat level Guarded. The PDF report holds 6 items.

| ID | Change | What it says | Sources |
|---|---|---|---|
| R82 | updated (High) | Senate passed the stopgap 82–14 on 11 Dec with no Iran-war limits; signed 12 Dec; funding to 19 Mar 2027. Brent $84.77 on 11 Dec, lowest close since August. IRGC mine claims near Musandam, denied by CENTCOM. | The Hill, Latin Times, Quartz, Bloomberg, The National |
| R86 | updated | Bank-tax decree goes to the Diputación Permanente on 22 Dec; PNV undecided. | moncloa.com, elEconomista |
| R87 | updated | Tech-unit ERE talks resume 15 Dec. | elnacional.cat |
| R88 | updated | Santander Brasil buyout EGM on 15 Dec (~166m shares, ~1.1% of capital). **Result not yet reported.** | Cantabria Económica, euribor.com.es |
| R102 | new | Knesset approved Eisenkot's government 58–50 on 10 Dec; Netanyahu's caretaker period ends. | Times of Israel, Al Jazeera, JPost |
| R103 | new | Brazil: CSLL on banks 20% → 25% (PL 6155) passed Congress 10–11 Dec. **Presidential sanction pending.** | TV Senado, reformatributaria, O Liberal |
| R104 | new | NAB digital banking down after a DDoS attack on 9 Dec (peer reference case; Wargames: Cyber, IT outage). | InDaily, Forbes Australia, SBS |
| R105 | new | Fed cut to 4.00–4.25% on 9 Dec; ECB expected to cut to 2.75% on 17 Dec; BoE split (Reuters poll). | Central Banking, GFMag, MUFG, Morningstar, Euronext |
| R106 | new | Santander UK names José Carvalho to lead retail; S&P affirmed ratings on 2 Dec. | Mortgage Solutions, Cbonds |

Calendar: E24 is now the 22 Dec bank-tax vote. E38, E39 and E41 are retired, and their briefs record the outcomes. E46 (US funding deadline, 19 Mar 2027) and E47 (Brazil CSLL in force, about Apr 2027, TBC) are added. Incidents: BV13 (NAB). Middle East brief: the 6 Dec and 11 Dec deadline lines now record their outcomes; the Hormuz metric is added. Tests updated for the new edition: `crisis_refresh`, `app`, `library`, `workspace`.

Earlier wording said "no Spanish-bank cyber incident". That was wrong; Redsys is the case. POLICY §3a now sets how absence statements may be written.

## Crisis refresh: edition of 10 December 2026 (window 19 Nov, after the 09:00 publication, – 10 Dec)
- Researched by web search on 10 Dec 2026; every new row carries its source. `tools/seed_dec10.py` writes the edition into `Risk-Monitor-Data.xlsx` and can be run again with the same result.
- 20 new signals (R82–R101). Only R82 (Iran war, Hormuz, US sanctions) is High. The PDF holds 7 items: R82, R85, R86, R87, R89, R90, R91. The earlier edition's rows stay in the archive (Dashboard FALSE).
- Calendar: E21–E26 added (Paris talks 16 Dec, Cortes 23 Dec, investiture mid-January TBC, bank-tax validation deadline TBC, ERE talks, Chile Feb 2027). Past checkpoints are retired. The front-page checkpoint is the 15 Dec EGM (E16).
- New bank incidents: Standard Chartered (BV10), BRED (BV11) and Socram (BV12). Briefs, Intelligence, Country notes and Markets notes are updated. "2026 Signals" gains rows 427–446 (440 rows in all after the duplicate clean-up below).
- Not confirmed, so left out or marked unconfirmed: an IBC cyber attack; a December Pix outage; new BaFin action on the Deutsche Bank leak; the Santander UK login issue of 10 Dec (Downdetector only; recorded as unconfirmed in R92).
- Fixes: an archive copy of a current-edition item now shows once in All Signals. Event links accept signals from the published edition, which removes false "not a Signal ID" warnings.
- Test: `node tests/crisis_refresh.js $PWD <outdir>` runs on both dashboards.

## Wargames: one line per event; archive, hide or bin (current)
- Each event is one line: date · type | title | impact | who | source | ⋯. The description and "Read more" are gone. Clicking the title opens the full pop-up, as before.
- **⋯** on each line gives three options. **Archive** keeps the event for the record, off the list. **Hide** takes it off the list for now. **Bin, with a reason** removes it; type a reason first (e.g. duplicate, not a bank, rumour).
- **Settings → Wargames: archived, hidden and binned** lists every set-aside event in three groups. Each has **Bring back**. Archived and hidden events can switch to the other group. Binned events show their reason, which you can edit. A note above the filters counts set-aside events and links to Settings.
- **Where the choice is kept:** in the Workshop (`?workspace`), it is saved into the file in the "Wargame curation" sheet (Key, Action, Comment, Date, Title), so published copies leave those events out too. In a reader copy (Risk Monitor or Crisis Management), it is kept in that browser only (localStorage). Readers can bring back an event the desk set aside, for themselves only.
- Test: `node tests/wargames_compact.js $PWD <outdir>` checks one-line rows, the pop-up, each action, the bin reason, Settings, bringing an event back, a reload, phone width and the Workshop save.

## Map side panel: full country list in place (current)
- On **Crisis → Map**, clicking a country opens the side panel as before. **Read more (n) ↓** now opens **All news · Country** inside the same panel: this edition's items, then earlier editions and the 2026 archive, newest first. 12 load at a time and more load as you scroll down. Each item opens in place, with its text and source link. The panel stays open on the map.
- A country is matched on the item's Santander countries, places or archive region (US also matches "USA" and "North America"; UK matches "United Kingdom").
- Test: `node tests/map_panel.js $PWD <outdir>`.

## Wargames: strict topics and dark-web data sales (current)
- A topic now comes from the item's own tags (archive category and sub-category, or the signal's risk areas), not from loose word matching. Loose matching had let "soft**war**e", "ransom**war**e" and "**war**ning" into Geopolitics.
  - **Geopolitical** holds war, missiles, shipping and Hormuz, sanctions and tariffs only. It excludes cyber or outage stories filed under Geopolitics.
  - **Cyber** includes dark-web and hacker-forum data sales, infostealer and credential dumps, and named groups (ShinyHunters, LockBit, Qilin and others).
  - Non-incidents are kept out: statistics, surveys, speeches, SREP, consultations, "no confirmed …" notes.
- `tools/seed_wargames_darkweb.py` adds five sourced cases to "Wargame incidents". It can be run again with the same result. Each states whether the claim is verified:
  - Portugal, 11m records on BreachForums (Observador, 9 Dec 2026);
  - Banco do Brasil, 22.7m claimed (SpaceMoney);
  - Wise Spain, 4.9m KYC records (Roams);
  - BBVA México claim (Cybernews);
  - Santander 2024 ShinyHunters, Snowflake-linked (BleepingComputer).
- Topic sizes after the clean-up: AI 8, Cyber 41, IT outage 19, Third party 15, Liquidity 1, Fraud 11, Data leak and conduct 5, Geopolitical 21, Financial impact 15.

## Archive duplicate clean-up (current)
- `tools/clean_archive_duplicates.py` removes repeats from "2026 Signals". A repeat is the same headline and URL, or the same URL and date with a mostly identical headline. Rating actions are left alone. It can be run again with the same result.
  - The better-verified row is kept.
  - A desk source check on a removed row moves to the kept row.
- Removed rows 2, 17, 20, 25, 403 and 412, which repeated rows 4, 6, 9, 33, 402 and 411. Row 6 now carries row 17's ECB SREP source check.
- Known data issue, not changed: the Fitch rows for BNP Paribas and Crédit Agricole link to a Novo Banco PDF. This was in the original pack and needs the right Fitch links.

## Quality check (current)
`node tests/quality.js $PWD <outdir>` runs 90 checks and writes `quality-report.md` into `<outdir>`:
- **A. Deduplication:** workbook IDs per edition, published and live IDs and titles, events, incidents, Wargame rows, archive headline and URL, All Signals (same URL with a similar headline), each Wargames topic, map lists, incident cards.
- **B. Alignment with management reporting:**
  - The brief is two lines with no labels, and its figures appear in the signals.
  - High signals are in the PDF and named in the brief. The PDF is a subset of the dashboard.
  - The threat level is checked, and signal dates fall within the edition window.
- **C. Shell robustness:**
  - The reader copy contains no file or network code.
  - The embedded data is valid, and the reader and crisis-scope flags are set.
  - Every crisis route works at 1440, 1024 and 390px, with storage blocked, with no sideways scroll, script errors or network requests.
  - Also tested: rapid tab switching, map panels, Wargames topics, the carve-out redirect.
- **D. Refresh without recreation:**
  - On a copy, every `seed_*.py` runs twice, and the sheets match the committed workbook each time.
  - `update_risk_monitor.py` runs twice and gives the same embedded book.
- **E. Scope of information:**
  - Sources and links are present, and for-sale claims state their verification.
  - The Geopolitics, Cyber and Outage topics hold only items that belong there, and no non-incidents.
  - There are at least four dark-web items. Desk items date from 2025 or later and all have dates. Archive verification status is checked.

## Incidents: what happened, and a period filter (current)
- **The line under each incident card now says what happened.** It is taken from the incident's own sourced text: the first sentence, or two if the first is short. The desk's action note ("Prepare messaging…", "Model both outcomes…") is no longer shown there; it stays on the full report.
  - Where the text opens with a figure, the incident's nature is put first, for example "Data breach: 3,897 customer records…".
  - Verification notes at the end of bank-incident text are dropped from the line.
- **Media** lists each outlet once: "elEconomista", not "elEconomista · elEconomista · bank cites AI".
- **Period** (next to the Incidents heading): All dates, This edition (window start to edition date), Last 30 days, Last 90 days, or the year to date. Periods count back from the edition date, not today's date.
  - An incident stays if it, or something tied to it, is dated in the period. "Tied to it" means a linked signal, the same signal in an earlier edition, or a 2026 archive row citing one of its sources.
  - Incidents with no update in the period are left out, and a note gives "N of M".
  - The period is kept in the address, so it carries across the Santander, Peers, Third party, Other and ALL tabs.
  - Month-only dates use the narrower label when there is one ("Early Dec"), and never run past the edition date.
  - A card shows "updated <date>" when a tied record is newer than the report.
- `tests/quality.js` now checks:
  - every incident line is a statement taken from the incident's text, not an instruction;
  - "In report" appears on exactly the PDF incidents;
  - each period shows exactly the incidents reported or updated in it, and wider periods never show fewer;
  - no incident is dated after the edition.

  The total is 102 checks.

## Wargames: reviewed allocation, duplicates and an iPad scroll fix (current)
- **Every Wargames item now has a reviewed decision** in the new **"Wargame allocation"** sheet. Columns: Key, Decision, Topics, Reason, Title, Reviewed.
  - Decisions are Include (with topics), Exclude, or Duplicate (naming the item it repeats). `tools/seed_wargame_allocation.py` writes the sheet; running it again gives the same result. The topic rules are in its header.
  - Keyword rules now only cover items not yet reviewed, and `tests/quality.js` fails until each one is.
  - Researched cases keep their topics on "Wargame incidents".
- **Crédit Mutuel Arkéa** is filed under Cyber, Fraud and Third party. It was a cyber intrusion through a provider's platform, followed by instant transfers of about €100m from the bank's own account.
  - It is dated 4 Nov 2026, the day the bank confirmed it. The earlier date, 18 Nov, was a press article's date.
  - Sources: BleepingComputer, franceinfo, Silicon.fr, MoneyVox. JPMorgan/Visa/Mastercard is re-dated 19 Nov, the day the companies confirmed.
- **Liquidity run** grows from 1 to 11 items. Bank failures and interventions that the keyword filter missed are now included: Ueno Bank, Alta Banka, Nano Banc, Banco Master and others.
- **Excluded:** statements, diplomacy, price commentary, takedowns with no stated losses, unverified headlines with no named victim, and non-financial sectors.
- **Duplicates removed:** eight Wargames items listed twice across signals, bank incidents and the archive (StanChart, BRED, Sawyer, Lloyds, NAB, CaixaBank, Redsys, Microsoft 365).
  - Unclear archive titles now name the institution.
- **Archive duplicates:** `tools/find_duplicates.py` flags pairs of items dated within 3 days that share an institution and either an amount or most headline words.
  - Each flagged pair is reviewed by hand. Same-event pairs go to `SAME_EVENT`, and `clean_archive_duplicates.py` removes the copy, moving any desk source check onto the kept row. Different-event pairs go to `DISTINCT`.
  - 18 same-event copies were removed (for example Sepblac/Openbank twice, the Chase software bug three times, the Webster deal twice), leaving 422 archive rows. Quality fails on any new unreviewed pair.
- **iPad scroll on All Signals:** after a risk or month summary had been opened once, the closed drawer stayed laid over the page. It is now fully hidden when closed.

## Physical & Environmental: El Niño first, incidents vs news, Brazil deep dive (current)

- The Physical & Environmental intelligence page now follows the Geopolitics layout. It opens with an executive summary and four counts, then has a topic column and a side panel.
- Topics, in this order: **El Niño 2026–27**, Floods, storms and landslides, Wildfires, Earthquakes.
- Each topic is split into **Real incidents** (something happened, with stated damage or deaths) and **News & outlook** (forecasts, warnings, analysis).
- Side panel: every Santander market with its counts. Countries with no item say "No item found". Clicking a country filters the page (`?country=`).
- **Brazil deep dive** covers five briefs: the pattern, what has happened, agriculture, energy and tariffs, and Santander read-across. It is followed by a timeline of Brazil incidents.
- Data: `tools/seed_physical.py` writes the **Physical events** sheet (32 sourced rows: 19 incidents, 13 news) and the **Physical briefs** sheet. The script is idempotent.
  - Every row names its source and link.
  - `El Niño link` says whether the source itself attributes the event to El Niño, or only that it matches the forecast pattern.
  - `Status` flags figures that sources disagree on or that could not be confirmed.
- The previous line "The edition records no physical … incidents" is replaced by the researched summary.
- `tests/quality.js` section F checks the following:
  - El Niño comes first and every topic has the split.
  - Every row has a source and link.
  - The page focuses on Santander markets, and the Brazil deep dive is present.
  - The country filter works.
  - The page makes no network requests.

## Crisis Management: settings button in the frozen tab bar (current)

- This applies to the Crisis Management copy only. The tab bar (Executive view … All Signals) stays frozen at the top while scrolling, and the settings button now sits at its right end.
- The header settings button is hidden in that copy. The bar button opens the same Settings.
- The consolidated Risk Monitor is unchanged.
- `tests/quality.js` section G checks both copies.

## Relevance, elections, Geopolitics and the information policy (current)

- **Information policy:** `POLICY.md` sets the rules for gathering, tagging, storing and publishing information. It covers the database structure, signal families, the tag taxonomy, how tags feed each page, the update cycle, sourcing, and a worked Middle East / US example with KPIs. Quality section H (`tests/quality.js`) tests the data against it.
- **Relevance by view** (`tools/seed_relevance.py`, sheet *Relevance extracts*):
  - A story that spans several countries or topics shows only its relevant part in each country drawer, Read more list and Key-topic tile. Otherwise it is hidden there. Example: the Argentina drawer no longer shows Chile's governor news.
  - The swap happens at render time, so IDs and "In report" badges are unchanged.
  - A bank incident that repeats an edition signal is no longer shown twice in Incidents.
- **Elections** (`tools/seed_elections.py`, `tools/seed_political_review.py`):
  - Upcoming votes in Santander markets and watched countries (France, Finland, Poland, Colombia's territorial elections) are on the Calendar and the Geopolitics checkpoints.
  - 2026 results are in the archive with sources.
  - The 10 December desk political review has been merged item by item. Its primary sources were not re-opened, so those archive rows are marked Unverified. It corrected the Chile governor date to 3 Feb 2027 and the Spain seat count, and filled the Uruguay, Peru and Colombia desk notes.
- **Geopolitics** (`tools/seed_geopolitics.py`):
  - The Middle East brief is rebuilt around KPIs: Brent, Hormuz flows, talks status, escalation.
  - New briefs: *Iran war: US political debate*, *Iran war: Israel*, *2026 results: Latin America / Europe* and *Santander footprint: political and banking risk*.
  - New checkpoints: 11 Dec funding deadline, Israel formation deadline (TBC), House war-powers resolution (TBC).
  - The page's executive summary comes from `Settings.topic_summary_geopolitics`. Hard-coded summary overrides were removed.
- **Refresh discipline:** `seed_dec10.py` now updates its events and archive rows in place and keeps their IDs. Running every seed in any order changes nothing.

## Key topics tab (current)

- A **Key topics** tab sits after Executive view in both dashboards.
  - It opens the last topic you read; the first visit opens Geopolitics.
  - Each topic page starts with a switcher of the same six tiles as the executive view: name, signal count and High count. Tap a tile to change topic.
  - The "Back to executive view" link is hidden there, because the tab bar covers it.
- **Topic summaries:** the executive summaries at the top of the topic pages now come from `Settings.topic_summary_<topic>` (`tools/seed_topic_summaries.py`), written from this edition's signals. The built-in copy was from an older edition: it described MUFG and Sawyer on the Cyber page.
- Quality section H checks the tab, the switcher and that every topic summary comes from the workbook.

## Wargames: seven compact topics with sub-areas (current, 10 Dec 2026)

**Purpose.** Wargames make exercises realistic. They use real incidents from any year, newest first. Older incidents are marked **Reference case**.

**Topics and sub-areas.** Each topic is a tab. Each sub-area is a chip, with **All** first.

| Topic | Sub-areas |
|---|---|
| Cyber | Ransomware & extortion · Data leak & breach · Intrusion, theft & DDoS · AI-enabled attacks |
| Operational & third party | IT outage · Third-party outage & failure (CrowdStrike, AWS, Azure, Cloudflare, Google Cloud, PHP2Shell, CDK…) |
| Physical events | Floods & storms · Wildfires, heat & drought · Earthquakes · **Power outages** (Iberian blackout 2025, European grid 2006, Chile 2025, Heathrow…) |
| Fraud & conduct | Fraud & scams · Financial crime & AML · Conduct & enforcement |
| Liquidity | **Deposit runs** (actual fast outflows only) · Funding & market stress · Supervisory action & fines · Emergency support |
| Resolution | Global financial crisis 2007–09 · 2023 banking turmoil · Europe: resolutions & bail-ins · US small-bank failures · Other failures & licence revocations |
| Geopolitics | Elections (where something big happened) · Trade wars & tariffs · War, conflict & sanctions. **No macroeconomics.** |

The Financial impact tab stays as before.

**Where the cases come from**
- Reference cases are in the **Wargame cases** sheet (`tools/seed_wargame_cases.py`).
- Columns: Topics ("Topic › Sub-area | …"), Date, Headline, Who, Executive summary, What happened, Business service / Customer / Financial impact, Fines and regulatory, Other impact, Time to resolution, Root cause, Sources (at least two), Verification.
- Current news items and archive items are placed into sub-areas by rules in `wg2Map` (`tools/library.js`).
- Physical-event incidents come from the **Physical events** sheet.

**Detail view.** Click a headline to open it. The detail view shows:
- the executive summary;
- what happened, and who;
- impact on business service, customers, financial, fines & regulatory, and other;
- time to resolution;
- root cause;
- every source.

**Sourcing.** Rules for sourcing:
- A figure that only one source gives, or that we could not confirm, is marked as such in the text.
- A field that the sources don't cover says "Not stated in the sources reviewed".

## Executive tone and the research-paper cases (10 Dec 2026)

**Tone.** All page text is written for senior management: it informs and does not instruct. The rules are in POLICY.md, section 6a. Supporting files:
- `tools/tone_fixes.py`: the rewrite map.
- `tests/tone.js`: checks every page.

**New Wargames cases from the research paper.** The research paper "Crisis events and bank resolution" was used as a news source. Its 42 cases were screened against what was already in the dashboard:
- **18 missing events were added** in our existing format: France 2024 snap election, EU duties on Chinese EVs, Great East Japan earthquake, Ahr floods, Kahramanmaraş earthquakes, 2003 Northeast blackout, 2021 European grid split, 2021 PHP source compromise, Fastly, AWS December 2021, FAA NOTAM, Microsoft WAN January 2023, Azure Central US July 2024, Change Healthcare, Synapse, Iceland 2008, SVB UK, Metropolitan Capital Bank & Trust.
- **The paper's official sources were added to 24 existing cases.** A link already listed was not repeated.
- **Two archive items are kept out of the list** because a reference case now covers the same event: a:422 (Cloudflare) and a:397 (Metropolitan Capital).

## Crisis front page and aligned calendars (10 Dec 2026)
- **Crisis Management copy has its own Front Page.** It uses the same layout as the Risk Monitor Front Page, with Crisis content only:
  - the next crisis checkpoint;
  - the edition headline and leads;
  - the next four crisis dates;
  - tiles for the Executive view, Key topics, Incidents and Wargames.
- **Regulatory Radar calendar** now uses the same Month, Week, Day and Schedule component as the Crisis and S&R News calendars.
  - It is dated from the current edition.
  - It follows the Radar filters.
  - It shows the same date and subject only once.
- **Front Page Radar tile** shows the next consultation close on or after today's edition date.

### Key topics: compact briefs
- The executive summary box has no side rule and uses the full width.
- Each brief opens compact: three key figures and three lines of text. **View more** opens the remaining figures, the full text, the dated facts and the sources in place (CSS `:has()` on `details.intel-disclosure[open]`; label set in `tools/library.js`).
- The front-page crisis checkpoint follows POLICY.md §6b.

### S&R News → Capital
- **Capital** is a top-level tab after Resolution, with **Prudential requirements** (`#news/capital`) and **MREL and TLAC** (`#news/mrel`; `#news/ssm/mrel` still opens it). Both left Supervision → SSM.
- **MREL and TLAC** has three tabs, like Prudential requirements:
  - **Santander** (`#news/mrel`): requirement cards, definitions and every figure with its source.
  - **Peers** (`#news/mrel/peers`): 12 banks' MREL or TLAC ratio against their requirement, by % of RWAs or % of leverage exposure. Controls for peer group (Spain, Europe, International), view (ratio vs requirement, headroom, table) and sort (headroom, requirement, ratio), remembered per browser. EU requirements include the combined buffer where the bank states it separately; US TLAC and UK MREL follow local rules. The ⓘ drawer gives method, sources and banks not yet shown. Data: **MREL peers** sheet (`tools/seed_mrel_peers.py`).
  - **News** (`#news/mrel/news`): MREL, TLAC and eligible-liability items.
- **Middle East conflict** brief: one table (Date · Angle · Topic · What happened), colour-coded United States / Iran / Israel / Region, upcoming items first, then latest first; eight rows shown, earlier events folded.
- Prudential requirements has three tabs:
  - **SREP outcome** (`#news/capital`):
    - the average CET1 requirement stack, with Santander alongside;
    - scores;
    - P2R by bank;
    - supervisory measures;
    - sector resilience.

    P2R by bank sits above the measures. It shows the latest value on each column, the change in bp, and the previous year as a point.
  - **CET1** (`#news/capital/cet1`), 29 banks:
    - Santander tiles: CET1, CET1 requirement, buffer gap (CET1 less requirement, before P2G) and rank among the banks shown;
    - three segmented controls: **Peers** (All, Spain, Europe, International), **View** (Requirement vs CET1, Buffer gap, Table, 2026 → 2027) and **Sort by** (Buffer gap, SREP requirement, CET1 ratio). Rows re-sort in place; the choice is remembered on the device (browser storage only);
    - tags on each row: requirement year or *Local rules*, *Requirement not public*, *Press report* (not checked against the bank's own release) and *CET1 at June*;
    - the title opens a drawer with the method and every bank's sources.

    Data: "Peer capital" sheet, with three columns added: Cohort, Framework and Source quality. `tools/seed_630.py` loads the desk's 10 Dec edits (primary 2027 requirements for Deutsche Bank, Crédit Agricole and BPCE); `tools/seed_peers_wider.py` adds seven Spanish banks, Intesa Sanpaolo, Nordea and ten international banks (run it after `seed_630.py`). International requirements follow local rules (US Federal Reserve, UK PRA, FINMA, BCB) and are not like-for-like with ECB SREP banks. Other capital views keep the ECB banks with a published requirement split.
  - **P2R** (`#news/capital/p2r`):
    - cohorts (Domestic, Europe, International) and a Display choice: Chart (latest columns) or Movement (2026 → 2027 table and the 2024–2027 history lines, Santander in red; a peer name highlights its line).

    Santander always stays in view. The SREP outcome tab carries a compact Santander vs ECB-average P2R comparison above the supervisory measures.
  - **Capital News** (`#news/capital/news`): US final capital rules and G-SIB surcharge, with the Santander read-through.
- Every stack is interactive. A legend chip isolates one element: it moves to the left edge, the others fade, and each bank's value is labelled. Selecting the chip again restores the stack.
- Test: `node tests/capital.js <project dir> <out dir>`.
- **SSM** (desk edits, 10 Dec): Supervisory priorities 2027–29 each carry a *Read more* evidence box (work and reach, main findings, follow-up, sources). **Exercises** (`#news/ssm/exercises`, `/imis`, `/ad-hoc`) lists 2025 on-site inspections and internal model investigations by risk type and ad-hoc exercises, from the ECB annual report. Organigram portraits: 39, resized to 120×160 for page weight, each with a Photo source link.
- **Key topics:** one *Middle East conflict* brief with United States, Iran, Israel and regional angles (signal R83 folded into R82; old brief links redirect).
- Key topics: the **Checkpoints** column is hidden for now (it will be redesigned). The dated items remain in the Calendar. To bring it back, add class `kt-show-checkpoints` to `<body>` (CSS at the end of `tools/library.css`).

## Middle East timeline: sources on each milestone (16 Dec 2026)

Each row of the Middle East timeline has a sources button on the right ("1 source", "3 sources"). Clicking it opens a nested list under that milestone, one entry per outlet reporting the point:
- the outlet;
- its **reliability** rating;
- the date;
- the headline, linking to the article;
- the site, and the desk's note.

The headline is taken from the article link where the link carries it, and the entry says so. Otherwise the desk's note stands in. The brief's full list stays under "All sources".

**Workbook:**
- In Briefs → Facts, a line may end with ` ‖ ` and its source labels separated by `; `. A label is the text before ` | ` in the brief's Sources column, e.g. `United States :: 3 Jun · House | Passed 215–208 … ‖ NPR · June vote`.
- **Source reliability** sheet (Outlet, Rating, Basis) rates the outlet, not the claim:
  - **A** official record: government, regulator, parliament, court, company filing.
  - **B** established news outlet: wire service or major outlet with editorial standards.
  - **C** secondary or specialist: aggregator, trade or regional press, opinion-led; cross-check with A or B.
  - **D** unverified: single source, unclear ownership or partisan; not relied on alone.
  - Outlets not in the sheet read "Not rated".
- **16 Dec 2026:** all 29 milestones are linked (`tools/seed_zzzz_me_row_sources.py`) and 27 outlets are rated (`tools/seed_zzzz_source_reliability.py`). These are desk judgements, reviewed each edition.
- Two sources were added by web search: KUT (NPR) for the 3 Nov midterm result, and Engine for the 4 Dec oil move. Engine confirms the fall and the unverified mine claims, not the "below $92" level. The 6 Dec Iranian offer rests on one D-rated source.

## Monitored topics and HTML extract (16 Dec 2026)

The intelligence sequence: add a topic to watch, then retrieve information for it (POLICY §3b).
- **Add:** Workshop → **Topics** → New topic. Set:
  - name;
  - the key topic it sits under;
  - description;
  - **search terms**, separated by `|`, any language;
  - **section**, optional.

  The topic is saved in the **Topics** sheet (new columns Search Terms and Section).
- **Retrieve:** the page matches each active topic against this edition, earlier editions, the research log, bank incidents and the calendar.
  - Matching is by desk tag or search term, with one story counted once.
  - It never goes online. New information comes in at each refresh, when the topic's terms are searched (§6 step 1b).
- **Show:** the topic is a "Monitored" row on its Key topics page, in its section, with item count, latest date and terms. Opening it lists the newest ten items, with what matched and their sources.
- **Extract:** Topics → **HTML extract** for one topic, or **HTML extract · all active topics**. The download is a plain HTML file (text and links only) with the description, terms, a retrieval summary and every item, its sources and their reliability ratings. Extracts are made in the Workshop only.
- **Starting topics** (`tools/seed_zzzz_monitored_topics.py`; edit or retire them in the Workshop):
  - "Spanish payment infrastructure" (Third parties: Redsys, Bizum, Iberpay, SNCE, Servired);
  - "Hormuz shipping" (Geopolitics).
- **Security:** see `SECURITY.md`. `tests/shell.js` checks the files against the content filter and checks the shell's integrity.

## Calendar: one calendar behind the header icon (16 Dec 2026)

- **Header icon.**
  - A plain square calendar icon sits after the main navigation, before Workshop and Settings.
  - The main navigation keeps its five text tabs. "Global Calendar" as a sixth tab would not fit on an iPad.
  - The icon is dark while the Calendar is open.
  - On a phone, the three icons (Calendar, Workshop, Settings) stand in a column beside the navigation, so the page does not scroll sideways.
  - Between phone and wide screens (for example 1024px), the navigation and icons move under the brand only when one row cannot hold them. iPad landscape keeps one row.
- **One component.**
  - The Crisis, S&R News and Regulatory Radar calendars already share one component (Month · Week · Day · Schedule).
  - The Calendar page (`#calendar`, `tools/calendar.js`, `tools/calendar.css`) feeds that component with the dates of all three.
  - To make their date lists reusable, the Radar and S&R lists were split out of their pages (`radarCalList`, `srCalendarAllEvents` in `tools/library.js`). Those pages are unchanged.
- **Colours, not prefixes.**
  - Each date carries its section's All Signals colour: Crisis burgundy, S&R News teal, Radar purple.
  - A dot sits before the title, and the month cells are tinted.
  - The line below the title names the section.
  - A date that two sections list is shown once, with a split dot. An example is a consultation close shown by both S&R News and the Radar.
- **Filters.** All sections · Crisis · S&R News · Radar, each with its count.
- **Controls.**
  - The page uses each section calendar's own rules. A date archived, deleted or taken off a section leaves the Calendar as it leaves that section's calendar.
  - A date taken off one of two sections stays, in the other section's colour.
- **Crisis Management copy.** The same icon opens the Crisis calendar. The copy has no page outside Crisis Management.
- **Security.** No new file or network code. There is no export button on this page.
- **Tests.**
  - `tests/calendar.js`: 27 checks, covering the header, counts, no duplicates, colours, filters, controls after reload, phone width on three pages, the Crisis copy, no script error and no request.
  - `#calendar` was added to the tone and shell checks.

## All Signals: one place controls every item (16 Dec 2026)

**All Signals** sits next to Regulatory Radar in the main navigation. It replaces the Organiser (the ⋯ menus are gone; Organiser choices saved earlier carry over). Every item in the file is pulled in: this edition's signals, earlier editions, bank incidents, calendar events, the research log, Key topics briefing items, Wargames cases, S&R News and Regulatory Radar. A research-log copy of a signal is the same item and follows it.

- **Flow:** one row per item, with its source, the signal and where it goes (Front Page, Crisis, S&R News, Radar lanes). A lane switches a section off or on; a "+" lane adds the item to a section it is not in yet. **Manage** opens the panel: every page it appears on (tick or untick each, add it to a Key topics page), Front Page lead, send or move to another section, edit headline, summary, severity or stream, archive, or delete with a reason.
- **Preview:** a sub-navigation of Front Page · Crisis Management · S&R News · Regulatory Radar, and the pages inside each, showing what each page carries, with remove, edit, archive and **Put back**.
- **Set aside:** archived and deleted items, with **Bring back**.
- **KPIs and filters:** items by section, High or Critical, on the Front Page, set aside. Section, status, topic, severity and search filters work in every view and stay on when switching views; **Clear filters** shows how many are on.
- **Section All Signals** (Crisis, S&R News, Radar): the same views, limited to the section's own items. A section can take another section's item off its own pages, never archive, move or edit it.
- **Topics:** **+ New topic** in any All Signals adds a topic to that section; it appears in every topic choice and tags matching items. **Proposed topics** drafted by the AI after a pull wait in the Topics window with their reason and what they would collect, and feed nothing until **Approve** (POLICY §3c, P10).
- **Approved wording note:** the headline, executive brief and summaries are approved edition prose. When the desk later archives, takes off or re-rates an item that approval covered, All Signals (top level and Crisis) names it in a note. The wording changes at the next refresh or in the Workshop (POLICY §5a).
- **Severity criteria:** the definition of Critical, High, Watch and Low is data, edited here, shown with every severity label and in each Manage panel, and read by the AI refresh (POLICY §4a).

Where choices are kept:
- **Workshop (`?workspace`):** written into the file, sheet **Signal controls** (Key, Title, Signal, Section, Action, Comment, Hidden from, Hidden from sections, Kept only in, Front page, Edits, Sent to, Topics, Date). `topic:` rows hold S&R and Radar topics; `criteria:` rows hold severity criteria. Every copy made from the file follows them.
- **Reader copy:** kept in that browser only (localStorage). No file or network code.
- **Crisis Management copy:** Front Page and Crisis only; carries active topics only.

Tests: `node tests/signals_control.js <project dir> <out dir>` opens every page of every section after each kind of change (archive, delete, section and page off and on, move, send, keep only, edit, Front Page lead, topics, proposals, criteria, filters, forged scope, broken saved data, the Crisis copy, the Workshop file) and checks the security rules (189 checks).

## Geopolitics: Political landscape (16 Dec 2026)

The Elections group is now **Political landscape**. Spain (after the 29 November election, into the new government), France (2027 budget and the presidential race) and the United Kingdom (the Burnham government and the polls) each have their own briefing. "2026 results: other European markets" keeps Germany, Portugal and Poland. Venezuela (the US-backed roadmap to new elections) sits last. The Signals tab is split the same way.
- Data: `tools/seed_zzzzzzz_political_landscape.py`, researched 16 Dec 2026, with a source for every fact. It is idempotent.
- Order: the Briefs sheet has an optional **Order** column. Within a group, a lower number comes first and blank counts as 0; equal numbers keep the newest first. Venezuela has Order 99. The order is data, with no code change (P11).

## Key topics: Intelligence | News (16 Dec 2026)

Each Key topics page has two tabs under the executive summary, instead of news lists at the bottom of the page.
- **Intelligence:** the desk's briefings, checkpoints and monitored topics, as before.
- **News:** every report on the topic, newest first. It includes this edition's signals and the research log, and shows each story once: a report already shown as a briefing card on Intelligence is left out.

News is nested the same way as Intelligence:
- **Sections:** Geopolitics uses Wars & trade and Political landscape (Spain, France, United Kingdom, other Europe, Latin America, United States, Venezuela last); Cyber uses its four themes; Physical uses its hazards; the other topics use Santander and Peers, providers and sector.
- **Rows:** one per report.
- **Card:** what happened, why it matters, rating, sources and verification.
- **Read more:** opens the full record.

Each section shows ten reports, with **Show all**. Every news card is an item in All Signals.

### Monitored topics sit in News, under their briefing (16 Dec 2026)
Most of what a monitored topic retrieves is news that does not change the assessment, so its reports now sit in the **News** tab, not as rows in Intelligence. One story stays one item:
- **Part of Briefing:** a new column in the Topics sheet (also in the Workshop's Topics form) links a monitored topic to the Key topics briefing it belongs to. Hormuz shipping is part of **Middle East conflict** (`tools/seed_zzzz_topic_briefing.py`).
- **Intelligence:** the briefing row carries a chip, "Monitored: Hormuz shipping · 17 in News", which opens News. A topic without a briefing appears in one line under the overview, for example Spanish payment infrastructure on Third parties.
- **News:** the topic is the first section, titled "Middle East conflict › Hormuz shipping", with its terms. Each card notes what retrieved it. Its reports leave the other News sections.

### What's new, tied to the topic card (16 Dec 2026)
- The topic cards on Key topics now read "4 new signals · 1 High": the signals of this edition on that topic.
- Each topic page opens with a **New this edition** strip listing those same signals, with rating, date and where each one sits, for example "in Intelligence › Middle East conflict". Tapping one opens and highlights its row.
- The tabs show how many rows are new: "Intelligence 9 · 5 new or updated" and "News 53 · 4 new".
- Rows carrying a new signal have a green left edge.

### Key topics sub-nav: Executive summary · Intelligence · Signals (16 Dec 2026, desk sketch)
- The selected topic card takes the topic's colour: oxblood for Geopolitics, mulberry for Reputational, aubergine for Cyber, ochre for Third parties, pine for Operational, moss for Physical. The panel below has a top edge in the same colour, so the topic name is not repeated as a heading.
- The sub-nav sits right under the topic cards. Each tab shows only how many items are new; updates count as new.
  - **Executive summary** (the default): the summary, the New this edition strip and the source-check line.
  - **Intelligence**: the overview of briefings, with **Active**, which keeps only items with a new development or report, and **Expand all**.
  - **Signals** (formerly News): every report on the topic, grouped by key area, then by sub-area. Example: Middle East conflict › Regional politics · Diplomacy & ceasefire negotiations · Attacks & escalation (regional) · Oil prices. Monitored-topic reports sit in their area and keep their "Monitored" label.
- A report's sub-area follows its headline and category, not its commentary.
- The rules for each topic are in `KT_AREA_ORDER` and `ktArea()` in `tools/library.js`.
- Signals uses the Intelligence layout (16 Dec 2026). Each key area is a section heading, and each sub-area is a row container like a briefing, with its "N new", latest date, report count and latest headline. Opening a sub-area shows its reports as dated lines in the milestones table: Date · Rating · Where · What happened · Sources. Sources open a nested list with reliability ratings and a source check. Each line has Read more; it is managed in All Signals. The sub-nav scrolls with the page, and switching tabs keeps your place.
