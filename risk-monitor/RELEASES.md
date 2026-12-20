# Risk Monitor: release log and rollback points

This log records every push of Risk Monitor to GitHub and every rollback point. Repository: `Dkimani7/crisis-radar`. Working branch: `claude/project-summary-mockups-f5plyb`. The published files are `risk-monitor/dist/Risk Monitor.html` (consolidated) and `risk-monitor/dist/Crisis Management.html` (reader copy).

## How we manage changes

1. **Before a major change, set a rollback point.** A major change is one that alters how items are controlled, the data model or a workbook sheet, or what the page may do under the security rules (`SECURITY.md`). The rollback point is the last commit before the change, already pushed to GitHub, recorded below by its full commit id. Commits on the shared branch are never rewritten, so that id always opens the same files. It also gets a name, `rm-YYYY-MM-DD-<what-follows>`. Coding sessions may push only to the working branch, so they cannot push a tag. If you want the name on GitHub, add it yourself (see *Naming a rollback point on GitHub* below).
2. **Every push is recorded below**, newest first, with the commit, the date and a one-line summary. Each commit is pushed only after the full test suite passes (`README.md`, Build and test).
3. **Never rewrite history.** No force-push and no `git reset` on the shared branch. A rollback is a new commit that puts the older files back, so the history keeps the change and the rollback both.

## Rollback points

| Name | Commit (full id) | Date | State it preserves |
|---|---|---|---|
| `rm-2026-12-20-before-markets-view` | `2cb9bd94c0f95957374d69c03217889083254a74` | 20 Dec 2026 | Last version before the Key topics Markets view (Topics \| Markets switch and the topic-by-market matrix). Dashboard as pushed on 16–18 Dec, with the political landscape, the calendar icon and page, and the slide decks. |
| `rm-2026-12-16-before-calendar-merge` | `189a2344544ecf3c8186b07b2a12e0a77dc0c7f4` | 16 Dec 2026 | All Signals with proposals, severity criteria and the approved-wording note; full suite green. Last version before any global calendar or other changes from the version reviewed on 16 Dec. |
| `rm-2026-12-16-before-all-signals` | `28f093d22bef0047c27de31b9c7a6d579d6123d4` | 16 Dec 2026 | Last version before the top-level All Signals page and section control replaced the Organiser. Front Page, Crisis Management (Organiser ⋯ buttons on Crisis pages, Settings section), S&R News, Regulatory Radar and the Workshop are as published on 16 Dec 2026, with the Capital News lead included. All tests passed: quality, 174 checks. |

## How to roll back

**A. Only need the older page (no git).** Open the file at that commit on GitHub and use *Download raw file*:

- `https://github.com/Dkimani7/crisis-radar/blob/28f093d22bef0047c27de31b9c7a6d579d6123d4/risk-monitor/dist/Risk%20Monitor.html`
- `https://github.com/Dkimani7/crisis-radar/blob/28f093d22bef0047c27de31b9c7a6d579d6123d4/risk-monitor/dist/Crisis%20Management.html`

The whole project at that point: `https://github.com/Dkimani7/crisis-radar/tree/28f093d22bef0047c27de31b9c7a6d579d6123d4/risk-monitor`

**B. Put the project back to a rollback point (keeps history).** From the repository root:

```
git fetch origin claude/project-summary-mockups-f5plyb
git checkout 28f093d22bef0047c27de31b9c7a6d579d6123d4 -- risk-monitor
git commit -m "Roll back Risk Monitor to rm-2026-12-16-before-all-signals (28f093d)"
git push origin claude/project-summary-mockups-f5plyb
```

**C. Undo one commit only.** Use `git revert <commit>`. It adds a commit that reverses that one change and leaves everything after it in place.

**D. Compare before rolling back.** `git diff 28f093d -- risk-monitor/tools` lists every code change since the rollback point. On GitHub: `https://github.com/Dkimani7/crisis-radar/compare/28f093d...claude/project-summary-mockups-f5plyb`

**Naming a rollback point on GitHub (optional).** On the repository page, open *Releases*, then *Draft a new release*. Type the name (for example `rm-2026-12-16-before-all-signals`) as a new tag and set *Target* to the commit id from the table. Save it as a draft or publish it. The name then appears under *Tags* and gives a one-click download of the files at that point.

**What a rollback does not touch.** Choices saved in a reader's browser (localStorage) stay in that browser. Edits the desk saved into its own copy of the file through the Workshop stay in that copy. The older page does not read workbook sheets that were added after it.

## Push log

Newest first. The branch holds 130 commits up to this point. Run `git log` to see the full history.

| Date | Commit | Summary |
|---|---|---|
| 20 Dec 2026 | `2022745` | Key topics Markets view (mock-up 6): a Topics \| Markets switch; the six topics against the edition's markets (Europe, then Americas) and "Other" for topic signals placed in no Santander market; cell colour is the highest level, red outline is Santander named or in scope; the selected market lists its signals (Santander first) and dates ahead. Poland is not shown because it is not in the edition's market list. Watch shows amber on the Topics view too. New `tests/markets.js` (35 checks); all 16 suites passed. Rollback point `rm-2026-12-20-before-markets-view` (2cb9bd9). |
| 18 Dec 2026 | `e33dce8` | Chart decks: zeros kept in the editable chart data (they were stored as empty cells and would have become gaps after Edit Data). Both decks rebuilt; every workbook cell checked against its chart. The dashboard and its data are unchanged, so no tests were run. |
| 18 Dec 2026 | `0e7e7ad` | Charts on one slide `slides/charts-2025-2026-one-slide.pptx` (cumulative line, quarterly, categories; one legend). Figures moved to `slides/build/charts-data.js`, shared by both chart generators. The dashboard and its data are unchanged, so no tests were run. |
| 18 Dec 2026 | `3d85801` | Charts deck `slides/charts-2025-2026.pptx`: 2025 vs 2026 cumulative line, 11 placeholder categories, quarterly view; generator in `slides/build/`. Category 8 (2026) not supplied, 1 used and flagged in the notes. The dashboard and its data are unchanged, so no tests were run. |
| 18 Dec 2026 | `137ff32` | Santander markets slide: Global businesses section under the map (Retail, Openbank, CIB, Wealth, Payments; TBC status and lorem ipsum text for the desk). Map trimmed and narrowed slightly; Status list unchanged in content. The dashboard and its data are unchanged, so no tests were run. |
| 17 Dec 2026 | `1fd00ef` | Santander markets slide: map labels show flags instead of signal counts; the right-hand side is a Status list (flag, market, Watch / Low / No signal tag from the 15 Dec edition, lorem ipsum line for the desk's own text). The dashboard and its data are unchanged, so no tests were run. |
| 17 Dec 2026 | `00993e6` | Santander markets slide in `slides/`: the Crisis Management map at three-quarters width in red and grey, with signals by level, totals and Santander-specific counts per market on the right (15 Dec 2026 edition). PowerPoint plus PNG preview. The dashboard and its data are unchanged, so no tests were run. |
| 16 Dec 2026 | `f5ef7fa` | Key topics: seven mock-up ideas in `mockups/` (page, iPad PNGs, comparison note). Proposal only; the dashboard and its data are unchanged, so no tests were run. The note lists five summary or calendar points that disagree with the 15 Dec signals, for desk review. |
| 16 Dec 2026 | `2e2dc81` | Calendar: a plain square calendar icon in the header opens one Calendar with Crisis, S&R News and Radar dates in section colours; shared dates shown once; follows All Signals controls. Crisis Management copy: the icon opens its Crisis calendar. Header fits on phones and at 1024px. Full suite: 15 suites, 0 failures (new `tests/calendar.js`, 27 checks). |
| 16 Dec 2026 | `8270da2` | Geopolitics: Elections becomes Political landscape; Spain (post-election and new government), France and United Kingdom as separate briefings; Venezuela last (Briefs Order column). Middle East sub-area renamed Regional politics. Proposal for the Global Calendar and further enhancements added (nothing built). Full suite: 14 suites, 0 failures. |
| 16 Dec 2026 | `189a234` | All Signals: AI topic proposals wait for desk approval; severity criteria editable; Recovery items, Radar events and retired items in the index; approved-wording note; 9-checkpoint assessment (CHECKPOINTS.md). Full suite: 14 suites, 0 failures. Rollback point `rm-2026-12-16-before-calendar-merge` set here. |
| 16 Dec 2026 | `eef232d` | Release log: rollback point recorded by full commit id with GitHub links. |
| 16 Dec 2026 | `f0b8f0d` | Release log started. Rollback point `rm-2026-12-16-before-all-signals` set at `28f093d`. |
| 16 Dec 2026 | `28f093d` | Capital News lead: bank-group CET1 figures fill the right-hand side. |
| 16 Dec 2026 | `3d34ddd` | Key topics Signals in the Intelligence layout: a container per sub-area, reports as dated milestone lines with nested sources. |
| 16 Dec 2026 | `f3f4f70` | Key topics Signals: flat list, sub-nav scrolls with the page, tab switch keeps position. |
| 16 Dec 2026 | `8e7721d` | Key topics: sub-nav (Executive summary · Intelligence · Signals), topic colours, Signals grouped by area, new counts only. |
| 16 Dec 2026 | `da6bdd3` | Geopolitics: Elections holds election items only. |
| 16 Dec 2026 | `a025763` | Key topics: second coloured edge removed from briefing cards. |
| 16 Dec 2026 | `46b77aa` | Key topics: New this edition strip tied to the topic card. |
| 16 Dec 2026 | `0b0e06e` | Monitored topics sit in News under their briefing (Hormuz shipping under Middle East conflict). |
| 16 Dec 2026 | `fb36ce2` | Key topics: Intelligence and News tabs; news nested by section, one story once. |
| 16 Dec 2026 | `1e0cb93` | Organiser: found without `:has()` so older iPad Safari gets the buttons. |
| 16 Dec 2026 | `4a96d0b` | Organiser on every Crisis page: archive, hide or bin; keep in one area. |
| 16 Dec 2026 | `d4fa44b` | Monitored topics: added in the Workshop, retrieved in the page; CSP, link guard and shell audit. |
| 16 Dec 2026 | `ecd599c` | Middle East timeline: sources against each milestone. |
| 16 Dec 2026 | `efc6b38` | Key topics open on an overview; incidents carry Active, Resolved or TBD and Santander scope. |
| 15 Dec 2026 | `8a2b1e6` | Incidents In focus: Santander incidents first, then other high-impact incidents. |
