# Proposal: Global Calendar and further enhancements

16 Dec 2026 · For decision

**Status (16 Dec 2026):** decision 1 is settled. The Calendar opens from a plain square calendar icon in the header instead of a sixth text tab, and it is built (README, "Calendar: one calendar behind the header icon"). It covers Crisis, S&R News and Radar. Decisions 2–6 remain open. The BAU calendar, Calendar outcomes and Radar industry feedback sheets are not yet ported.

This proposal reviews the version built with another agent (uploaded `Risk-Monitor.zip`) and other areas of the dashboard. It recommends what to adopt and how. Nothing is merged until you confirm.

## 1. Summary

**Recommendation:** adopt the other version's ideas, but rebuild them in the source and workbook rather than merge its file.

- **Worth adopting:**
  - the **Global Calendar** (one place for every date);
  - **Calendar outcomes** (what happened at a past event, with a source);
  - **Radar industry feedback** (what the industry said and how the regulator responded);
  - the **BAU calendar** (AGM, blackouts, results dates).
- **Why not merge the file as it is:**
  - It starts from our version of 13 Dec (commit f3f4f70), which predates:
    - All Signals;
    - signal controls;
    - the approved-wording note;
    - today's Political landscape change.

    Merging it would remove these.
  - Its changes were made in the finished HTML. The next build would overwrite them.
- **Security:** the version passes our offline checks:
  - 14 pages open with no network requests and no downloads;
  - the same CSP as ours;
  - export is copy-text only.

  It has two weaknesses, covered in section 2.

## 2. Review of the other version

| Area | What it adds | Issue found | Proposed treatment |
|---|---|---|---|
| Global Calendar (`#global-calendar`) | 98 dated items from every section in Month, Week, Day and Schedule views, with BAU, Crisis, S&R News and Radar filters. | **Placement:** its code sits in the Workshop script, so the reader copies made from the Workshop (the Crisis Management copy included) lose the calendar. | Rebuild in the reader part, so both published files have it. |
| | | **Categories:** sections are guessed from wording (regex), not taken from the data. | Take the section from the table each item comes from. |
| | | **Labels:** every title carries a text prefix ("Crisis · …"). Month cells cut titles to "Crisis · Santa…". | Use section colour dots, as in All Signals, and keep the full width for the title. |
| | | **Duplicates:** the 15 Dec Santander EGM appears twice, once as BAU and once as Crisis. Its duplicate check needs identical titles. | Add a "Same as" link in the data. One entry then shows both section dots. |
| | | **All Signals:** entries have no All Signals key, so archiving or hiding an item does not reach the calendar (checkpoint 1). | Give every entry a key (`cal:`, `bau:`) so it follows signal controls. |
| Calendar outcomes | Three outcomes: Portugal 2027 budget approved (24 Nov), FOMC +25bp (9 Dec), SRB liquidity guidance final (15 Dec). An "Updated" chip and an Outcome section in the record. | Sound. Past events without an outcome read "No verified outcome recorded", which suits P5. | Port as a workbook sheet. Check the three sources before publishing. |
| Radar industry feedback | Twelve rows: key changes, who is affected, industry concerns, regulatory response, evidence link. | **Tone:** six desk lines start "Assess…". The rr43 "Banking implications" text reads "For Santander, reconcile… confirm…". Both instruct rather than inform (POLICY §6a). Our tone test missed them because it does not open detail windows. | Port the data with the wording changed to statements, e.g. "Open points: reuse of existing liquidity capabilities; scope of key liquidity entities". Extend the tone test to open detail windows. |
| BAU calendar | Nine Santander corporate dates (EGM, blackouts, results). | Sound; sourced to Santander's corporate agenda. | Port as a workbook sheet. |
| Radar data edits | r4 updated for the SRB final guidance (15 Dec); rr43 now cites the EBA primary source; edits to Radar events and the watchlist. | Edited in the HTML only. | Re-enter through a seed script into the workbook (P7). |
| Hardening | – | Embedded data uses a raw `<` where ours escapes it as `<`. This is a small regression. | Keep our escaping. |

## 3. Proposed design for the Global Calendar

**One calendar engine and several views.** This mirrors All Signals: one global page, plus the same view filtered to a section.

- **Main nav:**
  - The label is **Calendar**, placed after All Signals.
  - On iPad landscape about 120px is free in the header. "Calendar" fits; "Global Calendar" does not.
- **The existing section calendars** become the same calendar, pre-filtered to their section:
  - Crisis › Calendar;
  - S&R News › Calendar;
  - Radar › Calendar.

  All three already share the Crisis calendar component, each swapping in its own data. This replaces rule F of the nav proposal (CHECKPOINTS §6), the "Other sections" overlay: a filter chip does that job.
- **Colours:**
  - Each section keeps its All Signals colour.
  - BAU gets a neutral slate.
  - A month cell shows a dot and the title, with no prefix.
- **Filters:**
  - Section chips: All, BAU, Crisis, S&R News, Radar.
  - Level chips: High, Watch, Low, matching the All Signals criteria.
- **Record window:**
  - date, section, entity, detail and sources;
  - the Outcome section;
  - the "Updated" chip when an outcome was added after the event.
- **Signal controls:** archive, hide and bin apply to calendar entries as they do everywhere else.
- **Crisis Management copy:**
  - shows Crisis and BAU dates only, following `meta.scope`.
  - This is decision 2 below.
- **Security:**
  - no new file or network code;
  - export stays copy-text;
  - the existing build guards cover it.

## 4. Other enhancements found in the review

Ordered by value to the desk.

1. **Staleness signal.**
   - The S&R News and Radar editions are dated 18 Nov, four weeks old. Nothing on the page says so.
   - Proposal:
     - an "as of" age label on each section;
     - amber after 14 days, red after 28.
     - The thresholds are set in Settings.
2. **Refresh log sheet.**
   - One row per refresh: date, section, searches run, items added, approver.
   - It turns P11 ("updates are data") into an audit trail. It also feeds the staleness label.
3. **Source depth for S&R News.**
   - 30 of 36 S&R items rest on a single link, against 30 of 32 Crisis signals with two or more.
   - Proposal: High and Watch items need two sources or carry the existing single-source mark. A named source list per family supports this.
4. **Key topics in the workbook.**
   - The six Key topics are fixed in code. A seventh needs development (checkpoint 9).
   - Proposal: a Key topics sheet (name, colour, sub-areas, order) so a topic is added as data. The new Order column for Geopolitics briefings is the first step.
5. **Level names editable.**
   - High, Watch and Low criteria can be edited from All Signals. The names themselves cannot.
   - Proposal: names editable in the same place.
6. **Approval history.**
   - Approval records who and when for the current edition only.
   - Proposal: an Approvals sheet that keeps every approval, with the item IDs it covered.
7. **Monitored topics.**
   - Only two topics are active.
   - Proposal: the AI draft step proposes candidate topics from recent signals for desk approval (P10). The flow already exists; this proposal adds a monthly prompt to use it.
8. **Tone test coverage.**
   - Extend it to detail windows, calendar records and Radar briefs, where the missed sentences sat.

## 5. Decisions needed

1. **Calendar placement.**
   - "Calendar" as the sixth main-nav item (recommended).
   - Or a tab inside All Signals.
2. **Crisis Management copy.**
   - Crisis and BAU dates only (recommended).
   - Or every section.
3. **Section calendars become filtered views** of the one calendar (recommended). This replaces rule F of the nav proposal.
4. **Port the three new sheets** (BAU calendar, Calendar outcomes, Radar industry feedback) with the tone fixes. Yes/no.
5. **Enhancements 1–8:** which to include in the same release.
6. **Nav proposal (CHECKPOINTS §6, rules A–E):** this still awaits your validation. The calendar work can go ahead without it.

## 6. Delivery if approved

- **Before starting:** a rollback point is recorded in RELEASES.md.
- **Order of work:**
  1. Seed script for the three sheets and the Radar data edits.
  2. Calendar engine in the reader part.
  3. Section calendars switched to the engine.
  4. Signal controls wired to calendar entries.
  5. Tone test extension.
  6. Full suite, then both files and iPad screenshots sent for review.
- **Sources:** each ported fact is checked against its source before publishing. Anything not confirmed is marked Unverified (P5).
