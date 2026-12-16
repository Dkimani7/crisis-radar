# Risk Monitor: assessment against the nine checkpoints (16 Dec 2026)

This assessment covers the build of 16 Dec 2026: Risk Monitor 2,133 KB and Crisis Management 2,028 KB, with the Crisis edition of 15 Dec 2026.
Each rating is backed by a test that was run or a count taken from the built file. Where something is not proven, this file says so.

| # | Checkpoint | Rating | In one line |
|---|---|---|---|
| 1 | Faithfulness as a shell | **Strong**, one known gap | 669 items from every source are in All Signals. A change there reaches every page, and the test checks this. The approved prose (headline, summaries) does not follow desk changes; a note now flags it. |
| 2 | Policy integrity for the new process | **Good** | P10/P11, §3c, §4a and §5a are written and tested. AI proposals feed nothing until approved. The approval trail records the decision but not who made it. |
| 3 | Cyber readiness | **Strong** | Strict CSP, nothing loaded or sent, no file code in reader copies. The build refuses to produce a file that breaks these rules. |
| 4 | Signals into intelligence | **Good on structure, partial on depth** | Tagging, Key topics and monitored topics route signals correctly. The intelligence itself is written prose. Monitored topics are thin (2 active). |
| 5 | User experience | **Good, with friction** | One control point that is easy to learn. Navigation depth and position are the main friction (see 6). |
| 6 | Multiple navs | **Proposal only** | See section 6: nothing changes until you confirm. |
| 7 | Capturing the most relevant news; prompts | **Medium** | The Crisis edition is fresh and the prompt is structured. S&R News and Radar are 4 weeks old, and recall cannot be measured. |
| 8 | Build robustness | **Strong** | 14 test suites pass. The build has hard gates, saved data is sanitised, and rollback points are recorded. |
| 9 | Updates by data only; criteria editable | **Strong for content; limits named** | Items, topics, proposals, choices and severity wording are all data. A seventh Key topic or a new level name still needs code. |

---

## 1. Faithfulness: every source pulled into Signals, correctly allocated

**What was tested**
- **Index.** 669 items, each with one stable key:
  - this edition's signals: 32;
  - earlier editions: 69;
  - bank incidents: 37;
  - events: 44;
  - research log: 371;
  - S&R News: 36;
  - resolution: 5;
  - Radar: 50;
  - S&R Recovery items: 5;
  - Radar events: 20.
- **Coverage.** Every item shown on any page was matched to an index key, by reading the rendered pages:
  - Front Page: 8 of 8;
  - Crisis: 408 of 422 on 21 pages;
  - S&R News: 84 of 84 on 12 pages;
  - Radar: 61 of 61.
- **Allocation.** `tests/signals_control.js` makes each kind of change in All Signals, then opens every page of every section to confirm the effect. The changes are:
  - archive;
  - delete;
  - section off;
  - page off;
  - keep only here;
  - move;
  - send;
  - edit;
  - severity;
  - stream;
  - Front Page lead.

  All checks pass (see 8).

**Fixed in this round**
- S&R Recovery items and Radar events were on pages but not in All Signals. They now have their own keys.
- Radar calendar lines derived from a Radar item now follow that item.
- Retired events and incidents are now in the index.
- Calendars are read in Schedule view (every date), not just the current month.

**Known gaps**
- **Approved prose.**
  - Example: Redsys (R107) is archived. It leaves every list and every per-line briefing; mentions on the Front Page fall from 5 to 1. But the Front Page headline and the Crisis overview paragraph still name it, because they are approved edition wording, not items.
  - All Signals now shows a note naming any item the approval covered that the desk later took off or re-rated (screenshot `ipad-wording.png`).
  - The wording itself changes at the next refresh, or by a Workshop edit.
- **Briefing lines without a record.** 14 headline-only lines on Crisis pages (for example the Peers and outage lines) can be controlled by headline from Preview. They are not listed in Flow.
- **Choices in a reader copy are per browser.** Only Workshop choices travel with the file.

## 2. Policy integrity: refresh, new topics, signals embedded, HITL approval

- **Principles.**
  - P10: a person approves every AI proposal.
  - P11: updates are data, not development.
- **Process.** §3c sets out how the AI drafts at most three topics after each pull and how the desk approves them.
  - Each proposal shows:
    - the reason;
    - editable search terms;
    - what it would collect now (e.g. "Would collect 43 items, newest: Redsys…");
    - any clash with an existing topic.
  - Approve or Reject sits beside each proposal.
- **Embedding.** Once approved, a topic tags matching items through its search terms. It then appears in every topic filter and on its Key topics page. Nothing is re-entered by hand.
- **Reader copies.**
  - The Crisis copy and copies made in the Workshop carry active topics only. Proposals and rejections never reach readers.
  - The desk's Risk Monitor shows proposals so they can be decided.
- **Seeds.** The proposal seed is idempotent: a second run adds 0 rows.
- **Tests.** Section 15b shows that proposals feed nothing (topics, filters, tags, Key topics) until approved:
  - approved terms are the ones used;
  - a rejected topic is never used;
  - after a reload, the approved topic is live everywhere.

  Section 18 shows the same decisions written into the file from the Workshop.
- **Gap.**
  - Approval records the status and the date of the change, not the approver's name.
  - A desk member approving in a reader copy changes only their own browser. The policy says to approve in the Workshop.

## 3. Cyber readiness

- **CSP:**
  - `default-src 'none'`;
  - no network (`connect-src 'none'`);
  - no frames, workers, objects or fonts;
  - images only as `data:`.
- **Build gates.** The build fails if:
  - the reader part or the Crisis copy contains `createObjectURL`, `new Blob`, `.download=` or `fetch(`;
  - the page contains `DecompressionStream`, `fetch(` or `FileReader`;
  - the CSP is missing.
- **Shell test.** 14 pages were opened offline with every section expanded: 0 requests, 0 errors, 0 downloads. The control test also logs every request across all its runs: none.
- **Injection and forgery.**
  - Text with script tags entered into edits and criteria is shown as text.
  - A forged section scope cannot reach another section's items.
  - Broken saved data falls back to defaults.
- **Residual risks (SECURITY.md):**
  - `'unsafe-inline'` is required for a single-file page.
  - localStorage holds only the desk's choices; no secrets are stored.
  - The Workshop copy contains download code by design, so only reader copies should circulate.
  - A corporate filter's heuristics cannot be fully predicted for a 2 MB inline file.

## 4. Working document: how Signals become intelligence

**How it works**
1. Each signal carries tags: Risk Type, areas, countries, Santander relevance and severity.
2. The tags route it to Key topics, Incidents, the Calendar, Wargames and the Front Page.
3. Each Key topics page has three tabs:
   - **Executive summary:** approved prose.
   - **Intelligence:** desk briefings, checkpoints and monitored topics.
   - **Signals:** every report, nested by area, one story once.

**What is good**
- Allocation is rule-based and tested.
- Sourcing is visible: 30 of 32 Crisis signals have two or more sources, and the 3 single-claim items are marked Unverified.
- Severity is spread: 1 High, 12 Watch, 19 Low.
- Actual threats rank above potential disruption on the Front Page (§6b).

**What is weaker**
- The analysis ("so what") is written by the AI or desk into the workbook. The page does not derive it.
  - This is the right choice for quality.
  - But the prose can lag the desk's later choices (now flagged, see 1).
- Monitored topics are thin: 2 are active.
  - Spanish payment infrastructure: 5 items.
  - Hormuz shipping: 17 items.
  - The 3 pending proposals would add data leaks and extortion (43 items), impersonation and deepfake fraud, and critical third-party oversight.
- S&R News relies on a single link for 30 of 36 items.

## 5. User experience and intuition

**Works well**
- One place to act. **Manage** opens under the row and shows every page the item appears on.
- Filters stay on when switching views.
- The Set aside view supports Bring back.
- Bands state what is waiting (proposals) and what has drifted (approved wording).
- Severity criteria appear as a tooltip on every severity label.
- On iPad, the layout fills the width and there is no nested scrolling.

**Friction**
- Navigation is up to four levels deep.
- On iPad, the section tabs start about 300 px down the page.
- "All Signals" appears at two levels.
- Naming is inconsistent ("Executive view" and "Executive View").
- The Manage panel is dense the first time it is used.
- Flow lists 669 items. Filters make this workable, but the default could open on "this edition".
- That reader-copy choices are local is explained only in the policy, not on the page.

## 6. Multiple navs: proposal for your validation (nothing built yet)

**Today (iPad, measured).**

| Level | What it is | Examples |
|---|---|---|
| 1 | Main nav | Front Page · Crisis Management · S&R News · Regulatory Radar · All Signals |
| 2 | Section tabs | Crisis: Executive view · Key topics · Incidents · Calendar · Map · Wargames · All Signals |
| 3 | Page selector | Key topics: the six-topic strip · Incidents groups · Supervision: SSM / Other jurisdiction |
| 4 | Page tabs | Key topics: Executive summary · Intelligence · Signals · Supervision: News · Priorities · Exercises · ABOR Review · Organigram |
| mixed | Bars | All Signals mixes views (Flow/Preview/Set aside), actions (+ New topic, Severity criteria) and filters |

**Proposed rules.**
- **A. Two levels of tabs only.**
  - Main nav and section tabs stay as tabs.
  - Anything below becomes one segmented control inside the page, in the same style everywhere. This applies to the topic strip, Incidents groups, Supervision jurisdiction, and the Key topics and Supervision sub-tabs.
  - Your Key topics design is kept: the strip sits under the topic, colour shows where you are, and the topic name is not repeated.
- **B. Section tabs move up.**
  - The section tabs sit directly under the main nav, above the page title.
  - On scroll, they collapse into one sticky line, "Crisis Management › Key topics › Cyber", which always shows where you are and opens any section tab.
- **C. Views and actions apart.**
  - View switches sit on the left as one segmented control.
  - Actions (+ New topic, Severity criteria) sit on the right as buttons.
  - Filters sit on the row below.
  - This applies in every All Signals.
- **D. Consistent names.**
  - "Executive view" everywhere.
  - Radar gains an Executive view (next deadlines and the top watchlist items) so all three sections start the same way.
- **E. Section All Signals stays, set apart.**
  - It is right-aligned after a divider with the same icon as the main All Signals, and titled "All Signals · Crisis".
  - The control tool then reads as a tool, not a report page.
- **F. Calendars.**
  - Each section keeps its own calendar.
  - Each calendar gets an "Other sections" toggle that overlays the other two in their section colours.
  - No fourth calendar.

**Decisions needed from you:**
1. Accept rules A–F as a package, or pick from them.
2. E: keep the name "All Signals" in each section (my recommendation, as you specified it), or rename it.
3. D: add a Radar Executive view (new content each refresh), or keep Milestones as Radar's first page.
4. B: keep the sticky "where am I" line on phone and iPad only, or on desktop too.

## 7. Capturing the most relevant news; prompt quality

- **Crisis.** The edition is dated 15 Dec 2026 and its newest signals are from 14–15 Dec.
  - §3a runs an incident sweep on every edition: cyber, fraud, data leaks and outages, in several languages, with a re-run on the morning of publication.
  - The sweep was added after the misses you raised.
- **S&R News and Radar.** Both editions are dated 18 Nov 2026, and the newest S&R item is from 9 Nov. As of today, both are about four weeks behind the Crisis edition.
- **Prompt.** The Refresh prompt in POLICY §6 is structured into six steps, each of which a test can check:
  1. Gather and sweep.
  2. Write one story per item, with sources.
  3. Rate severity from the criteria in the file.
  4. Propose up to three topics.
  5. Write only through seeds; desk choices are never touched.
  6. Build and test, and report what was searched.
- **Limits.**
  - By design, the page cannot search, so capture depends entirely on the AI pull.
  - What was missed cannot be measured.
  - The pull's report of what was searched is not kept in the file.
- **Recommended next steps (not built):**
  - Add a "Refresh log" sheet, one row per pull: queries, sources, counts per family, items rejected and why.
  - Add a freshness rule: a section with no refresh within N days shows its edition date in amber.
  - Add a named source list per family to §3: ECB/SSM, SRB, EBA, Banco de España, BoE/PRA, FCA, CNMV, Banxico, BCB, and the national CERTs.

## 8. Robustness of build and resilience

- **Test suites.** 14 suites passed on this build:
  - crisis_refresh;
  - tone (208 page views);
  - capital;
  - wargames_compact;
  - map_panel;
  - quality (174);
  - shell;
  - app;
  - library;
  - workspace;
  - workshop;
  - sticky;
  - signals_control;
  - duplicates (`[]`).
- **Resilience.**
  - Saved choices are sanitised: unknown actions are dropped and broken JSON falls back to defaults.
  - A choice for an item that no longer exists stays idle.
  - Unknown topic statuses count as proposed, so they feed nothing.
- **Release safety.**
  - Rollback points and the push log are kept in RELEASES.md.
  - History is never rewritten.
- **Risks.**
  - All Signals wraps functions in the base page. A rename there would disable a control silently; `signals_control.js` would catch it.
  - Some older seed tools need the `xlsx` package from outside the repo.
  - A full test run takes about 30 minutes.

## 9. Updates without development

**Data only, no code:**
- the refresh of every section;
- new items;
- new topics in any section;
- approve or reject;
- archive, move and edit;
- the Front Page lead and headline;
- severity criteria wording;
- Settings.

A workbook refresh needs the build tools to be run, but no code changes. The Workshop makes changes in the file with no build at all.

**Still needs code:**

| Change | Why | Effort |
|---|---|---|
| A seventh Key topic | The six are fixed in code | Medium: they would move into the workbook |
| Renaming a severity level (e.g. Watch → Medium) | Ranking and Front Page rules key on the four names | Small: "Medium" is already read as Watch |
| A new section or page type | Layout is code | Large, and rare |

Recommendation: move Key topics into the workbook next, since it is the one recurring change that still needs code. I'll wait for your go-ahead.
