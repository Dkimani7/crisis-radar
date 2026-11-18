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
- **To load from any file path (recommended):** double-click `Start Crisis Pulse.bat` (Windows) or `Start Crisis Pulse.command` (Mac), or run `python3 serve.py`. The board opens at http://127.0.0.1:8765. Go to **Data source → Load from a file path**, type the workbook path (for example `C:\Crisis\Crisis-Pulse-Data.xlsx`) and press **Load from path**. The path is remembered. Only this computer can reach the board.
  - Optional: `python3 serve.py --workbook "C:/Crisis/Crisis-Pulse-Data.xlsx"` sets a default path, and `http://127.0.0.1:8765/?data=<path>` loads one directly.
- **To upload instead:** double-click `index.html` and use **Choose workbook**, or drag the file onto the page. A page opened by double-click cannot read file paths (browser security), but it still accepts uploads and web links.

## Weekly use
1. Open `Crisis-Pulse-Data.xlsx` in Excel and edit it: stories, sources, summaries, key messages, events, approval.
2. Save.
3. In the board press **Refresh data**.
   - Chrome / Edge: choose the workbook once (Data source → Choose workbook). After that, Refresh re-reads the saved file, and "Update automatically" redraws the board within a few seconds of each save.
   - Other browsers: Refresh asks you to pick the saved file again, or drop the file anywhere on the page.
   - Served over http with the workbook next to `index.html`: the board loads it on open and Refresh fetches the latest copy.
4. **Monday brief (PDF)** exports the brief. It stays locked while any row is held back, the summaries are not approved, or the summary is older than a new or changed story.

## Events calendar
- **Month** view (Monday-first grid, today marked, multi-day items span their days) and **Agenda** view (a list by month). Navigate with ‹ Today ›.
- **Filters:** colour-coded event types (click to hide or show) and **Core markets only**.
- **Click an item** for its date, time, place, source and linked signal, plus **Add to brief** and **Add to Outlook (.ics)**. **Export to Outlook (.ics)** downloads every item that matches the filters.
- **Where items come from:** every active row in the **Events** sheet, plus any story with an `event_date` (shown as "From signals"). Rows with no date or `tbc = TRUE` go under **Date to be confirmed**.
- **To add an item in Excel**, add a row to Events with:
  - `id`, `status` = active, `group` (from Lists → event_groups), `date` (YYYY-MM-DD), `desc`, `outlet` and `url`;
  - optionally `date_end`, `time` (HH:MM, Madrid), `country`, `story` (a story id), `event_status` (scheduled, rescheduled or cancelled) and `rescheduled_from`.

  Save, then Refresh.

## Monday brief: shopping cart for news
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

## Where everything lives in the workbook
| Sheet | Holds |
|---|---|
| Edition | Edition date and window, "as of" stamp, approval (status, approver, time, covered story ids), PDF title, prepared-by, audience |
| Summaries | Executive summary and one summary per page (limited HTML; `<a class="es-ref" data-id="R40">` links open the story) |
| Key_Messages | Numbered messages at the top of Executive and page 1 of the PDF |
| Pages | Title, subtitle, status line and section labels for each page (blank = default) |
| Stories | One row per story: severity, headline, lede, why it matters (`reason`, plus up to three `why_points` bullets), `stage` (Detected/Confirmed/Contained), `lead` (pin as a page's lead), areas, markets, peers, vendors, filters, brief selection, confidence, sensitivity… |
| Story_Sources | Sources per story, lead first |
| Cyber_Detail | What / who / how / scale / status / why it matters / watch for cyber stories |
| Events | Dated checkpoints |
| Bank_Victims, Victim_Sources | 90-day attacks-on-banks tracker |
| Country_Notes, Jurisdictions | Countries page desk notes and the market register |
| Lists | Allowed values and labels (severities, areas, markets, peers, themes, filters, event groups…) |
| Map_Points, Map_Views, Extra_Places | Map positions |

Lists inside one cell are separated by ` | `. Datetimes are UTC text ending in `Z`.

## Rules computed by the board
- Threat level: Severe if any Critical; Elevated if 3+ High; Guarded if any High; otherwise Low.
- Market status: Red if any Critical; Amber if any High or board-material story; Green otherwise.
- Only `status = active`, not restricted, not retracted, not embargoed rows are shown. Rows that break a rule are listed under **Data source → Issues**.

## Rebuild and verify
```
python3 shell/build_workbook.py            # edition JSON -> Crisis-Pulse-Data.xlsx
python3 shell/build_shell.py               # src/shell.html + schema -> index.html
python3 shell/tests/make_edited.py shell/Crisis-Pulse-Data.xlsx /tmp/edited.xlsx
LIBS=<dir with node_modules/xlsx@0.18.5 and jspdf@2.5.1> node shell/tests/verify.js mockups/data/edition-2026-10-13.json shell/Crisis-Pulse-Data.xlsx /tmp/edited.xlsx /tmp
```
The check uploads the workbook through the page and confirms every field matches the edition JSON. It then confirms that every page and the PDF bytes are identical whether the board is fed from JSON or from Excel, and that an edited workbook changes the board on refresh.

The layout is fluid: it fills the screen from a 1366px laptop up to a 2560px monitor, moves the right rail below the content on narrower windows, and works at phone width.

**Works offline.** `index.html` is one self-contained file (about 2.7 MB): the Excel reader (SheetJS 0.18.5), the PDF library (jsPDF 2.5.1) and the PDF preview (pdf.js 3.11.174) are built in, with their licences in `vendor/`. Nothing is fetched at run time except the web fonts, which fall back to system fonts when offline. A page saved with "Save page with this data" is self-contained too.

**Does the page need db.py?** No. `index.html` runs on its own. `db.py` is an optional helper for agents or scripts that want to change the built-in data without a browser; a person can do the same in the page (upload or link Excel, then "Save page with this data").
