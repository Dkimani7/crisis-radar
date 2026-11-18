# Crisis Pulse shell

`index.html` is a fixed shell with its **own database built in**: one readable JSON block,
`<script id="cp-db" type="application/json">`. Open the page and every screen, the map, the summaries and the brief cart are already filled.
Change the database and the board changes. Nothing else needs rebuilding.

## Three ways to change the data
| Route | How | Result |
|---|---|---|
| **Excel upload** | Data source → Choose workbook (or drop the file) | Board shows the workbook; **Save page with this data** downloads a new `index.html` with it built in |
| **Direct edit** (agents) | Edit the JSON block, or `python3 db.py extract` → edit `db.json` → `python3 db.py inject` | Reload the page |
| **Link to Excel** | Start `serve.py`, then Data source → Load from a file path (or a web link) | Re-read on open and on Refresh; "Update automatically" redraws on save |

`python3 db.py from-xlsx <workbook.xlsx>` puts a workbook into the page without a browser; `python3 db.py to-xlsx` writes the page's data back out as a workbook; `python3 db.py check` validates and prints the threat level.

**Which data shows:** the page database is the default. A workbook uploaded in the browser shows until the page database is updated again (its `_meta.updated_at` is newer). **Use the page's database** on the Data source page switches back at once.

## For agents
- The database is the JSON between `<script id="cp-db" type="application/json">` and `</script>`. Its shape: `EDITION` (dates, `summaries` per page, `approval`), `KEY_MESSAGES`, `PAGES`, `STORIES` (with `sources`, `cyber_detail`, `why_points`, `stage`, `lead`), `EVENTS`, `BANK_VICTIMS`, `COUNTRY_ES`, `JURIS`, `SCOPE` (allowed values), `MAPGEO`, `BRIEF`, `_meta`.
- Prefer `db.py extract` / `inject`: inject escapes `<` and stamps `_meta.updated_at` so the page picks the change up. Run `db.py check` after editing.
- Rules the board enforces: ids `R` + number and never reused; severity from `SCOPE.severities`; markets from `SCOPE.markets`; at least one source per story; datetimes in UTC ending in `Z`. A new or changed story not in `EDITION.approval.covers_ids` flags the summaries for re-approval and locks the PDF.


## Open it
- **To load from any file path (recommended):** double-click `Start Crisis Pulse.bat` (Windows) or `Start Crisis Pulse.command` (Mac), or run `python3 serve.py`. The board opens at http://127.0.0.1:8765. Go to **Data source → Load from a file path**, type the workbook path (for example `C:\Crisis\Crisis-Pulse-Database.xlsx`) and press **Load from path**. The path is remembered. Only this computer can reach the board.
  - Optional: `python3 serve.py --workbook "C:/Crisis/Crisis-Pulse-Database.xlsx"` sets a default path, and `http://127.0.0.1:8765/?data=<path>` loads one directly.
- **To upload instead:** double-click `index.html` and use **Choose workbook**, or drag the file onto the page. A page opened by double-click cannot read file paths (browser security), but it still accepts uploads and web links.

## Weekly use
1. Open `Crisis-Pulse-Database.xlsx` in Excel and edit it: stories, sources, summaries, key messages, events, approval.
2. Save.
3. In the board press **Refresh data**.
   - Chrome / Edge: choose the workbook once (Data source → Choose workbook). After that, Refresh re-reads the saved file, and "Update automatically" redraws the board within a few seconds of each save.
   - Other browsers: Refresh asks you to pick the saved file again, or drop the file anywhere on the page.
   - Served over http with the workbook next to `index.html`: the board loads it on open and Refresh fetches the latest copy.
4. **Crisis brief (PDF)** exports the brief. It stays locked while any row is held back, the summaries are not approved, or the summary is older than a new or changed story.

## Events calendar
- **Month** view (Monday-first grid, today marked, multi-day items span their days) and **Agenda** view (a list by month). Navigate with ‹ Today ›.
- **Filters:** colour-coded event types (click to hide or show) and **Core markets only**.
- **Click an item** for its date, time, place, source and linked signal, plus **Add to brief** and **Add to Outlook (.ics)**. **Export to Outlook (.ics)** downloads every item that matches the filters.
- **Where items come from:** every active row in the **Events** sheet, plus any story with an `event_date` (shown as "From signals"). Rows with no date or `tbc = TRUE` go under **Date to be confirmed**.
- **To add an item in Excel**, add a row to Events with:
  - `id`, `status` = active, `group` (from Lists → event_groups), `date` (YYYY-MM-DD), `desc`, `outlet` and `url`;
  - optionally `date_end`, `time` (HH:MM, Madrid), `country`, `story` (a story id), `event_status` (scheduled, rescheduled or cancelled) and `rescheduled_from`.

  Save, then Refresh.

## Crisis brief: shopping cart for news
1. **Add to brief** on any lead card, the bookmark on any signal row, the button in a story's detail panel, or a bank-attack row on the Cyber page. The **Brief cart** count in the sidebar goes up.
2. **Brief cart** (sidebar) slides out the selected items, with × to remove.
3. **Review & edit the brief** opens the editor. There you can:
   - edit the cover: title, editor's view (starts from the executive summary, with a reset), editor and date;
   - switch sections on or off: cover, threat level, events, bank-attack rows, source appendix;
   - reorder items by dragging ⋮⋮ or with ▲ ▼;
   - edit a headline or summary, with "Reset to source";
   - change a severity (a one-line reason is required);
   - add an editor's note.

   A live preview of the real PDF updates as you type.
4. **Download PDF.** It stays blocked while a severity change has no reason, data has issues, or the summaries are not approved.

The starting selection is the `monday` column in Stories. Cart and edits are kept in this browser for the edition and never change the workbook or the board. **Reset brief** returns to the workbook selection.

## The database: `Crisis-Pulse-Database.xlsx`
Six plain sheets with one row per record. There are no formulas or macros. Edit cells or add rows, save, then press Refresh.

| Sheet | One row per | Holds |
|---|---|---|
| **Signals** | story per edition | The Crisis Pulse Signals taxonomy first (below), then workflow columns, then optional advanced columns at the far right |
| **Editions** | edition | Window, approval, executive summary, key messages 1–5, page summaries, brief settings |
| **Events** | calendar item | Date, time, type, description, country, linked signal, source |
| **Bank attacks** | confirmed attack | Bank, country, date, types, scale, why it matters, sources |
| **Markets** | market or map place | Map position, register status and note, desk note |
| **Settings** | allowed value or label | Lists (severities, risk types, themes, peers, peer groups, Santander entities, …), page titles, map views |

**Signals taxonomy** (the first 19 columns, in this order):

| # | Column | How to fill |
|---|---|---|
| 1 | Signal ID | R + number. Keep it when a story carries over to the next edition. |
| 2 | Headline | Factual English headline. |
| 3 | First Publication Date | Date of the first/lead article (YYYY-MM-DD). |
| 4 | Summary | What happened, 2–5 sentences. |
| 5 | Why It Matters | Why it matters to Santander and why this severity. |
| 6 | Source | Outlet of the lead article. |
| 7 | Source URL | Link to the lead article (https). |
| 8 | Severity | Critical, High, Watch or Low. |
| 9 | Risk Type | Separated by |: Geopolitics, Reputational, Cyber & fraud, Third parties, Countries, Peers, Operational. Also sets the pages it appears on. |
| 10 | Signal Theme | Theme, e.g. Middle East, Russia–Ukraine, Elections (see Settings → themes). |
| 11 | Countries | Other countries/places involved, separated by | (circled on the map). |
| 12 | Santander Countries | Santander markets it counts for, separated by | (see Markets sheet). |
| 13 | Santander Impact | direct (Santander is the subject), indirect (named or exposed) or context (sector/macro). |
| 14 | Santander Entity | Santander entity involved, e.g. Banco Santander, Santander UK. Separated by |. |
| 15 | Santander Direct | TRUE if the signal has direct Santander relevance. |
| 16 | Santander Role / Exposure | subject, named or exposed. |
| 17 | Peers | Peer banks named, separated by |. |
| 18 | Peer Group | Peer group(s), separated by | (see Settings → peer_groups). |
| 19 | Third Parties | Vendors, cloud providers and data holders involved, separated by |. |

- **History across editions:** put each week's rows in Signals with that week's **Edition Date**, and keep a story's **Signal ID** when it carries over. The board shows the latest edition. **Edition history** compares editions (new, escalated, de-escalated, no longer reported) and shows each story's path. Each story's detail panel also lists its history and its full classification.
- **Lists in one cell** use ` | `. Extra sources go one per line as `Outlet | URL`, optionally followed by a title and `tier=`, `lang=` or `published=`.
- **Older multi-sheet workbooks still load.** `python3 db.py from-xlsx` reads either format, and `to-xlsx` writes this one.

## Rules computed by the board
- Threat level: Severe if any Critical; Elevated if 3+ High; Guarded if any High; otherwise Low.
- Market status: Red if any Critical; Amber if any High or board-material story; Green otherwise.
- Only `status = active`, not restricted, not retracted, not embargoed rows are shown. Rows that break a rule are listed under **Data source → Issues**.

## Rebuild and verify
```
python3 shell/build_workbook.py            # edition JSON -> Crisis-Pulse-Database.xlsx
python3 shell/build_shell.py               # src/shell.html + schema -> index.html
python3 shell/tests/make_edited.py shell/Crisis-Pulse-Database.xlsx /tmp/edited.xlsx
LIBS=<dir with node_modules/xlsx@0.18.5 and jspdf@2.5.1> node shell/tests/verify.js mockups/data/edition-2026-10-13.json shell/Crisis-Pulse-Database.xlsx /tmp/edited.xlsx /tmp
```
The check uploads the workbook through the page and confirms every field matches the edition JSON. It then confirms that every page and the PDF bytes are identical whether the board is fed from JSON or from Excel, and that an edited workbook changes the board on refresh.

The layout is fluid: it fills the screen from a 1366px laptop up to a 2560px monitor, moves the right rail below the content on narrower windows, and works at phone width.

**Works offline.** `index.html` is one self-contained file (about 2.7 MB): the Excel reader (SheetJS 0.18.5), the PDF library (jsPDF 2.5.1) and the PDF preview (pdf.js 3.11.174) are built in, with their licences in `vendor/`. Nothing is fetched at run time except the web fonts, which fall back to system fonts when offline. A page saved with "Save page with this data" is self-contained too.

**Does the page need db.py?** No. `index.html` runs on its own. `db.py` is an optional helper for agents or scripts that want to change the built-in data without a browser; a person can do the same in the page (upload or link Excel, then "Save page with this data").

## Country filter and Countries dashboard

- The **geography picker** at the top of every page filters the whole board (all pages, side counts, calendar, bank attacks) to one country. A signal matches if the country is in its *Countries* or *Santander Countries* column. The red chip next to the picker clears it. The right rail (approval, threat level, markets) always shows the whole edition.
- **Countries** is the dashboard: a map with a pin for every geography that has incidents (Santander markets in RAG colour, others grey), a chip per geography with its count, the market register, then the incidents for the selected country across every risk type. Click a pin, chip or register row to select.
- Pages switch in script, not through the address bar, so tabs also work inside previews that block link navigation.

## PDF

The brief uses the original Crisis Radar report layout (cover, editor's view, threat level, in this brief, events ahead, one block per signal, bank-attack rows, appendix). Every page footer and the cover carry the print date and time (Madrid). No disclaimer.
