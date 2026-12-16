# Risk Monitor: information update policy

Version 1 · 10 December 2026 · Owner: Santander risk desk (Crisis Management)

This policy turns the desk's feedback on the Risk Monitor into standing rules. It covers what we gather, how each item is tagged, where it is stored, and how the tags place it in the dashboards. It applies to the consolidated **Risk Monitor** and to the **Crisis Management** reader copy.

Section 9 is the automated test of this policy. Section 10 records the first run of that test against the Middle East / US topic.

---

## 1. Principles (from desk feedback)

| # | Rule | Feedback it comes from |
|---|------|------------------------|
| P1 | **Relevance per view.** A source that covers several countries or topics appears in a view only with the part that belongs to that view. Otherwise it is hidden there. | Chile governor news showing in the Argentina drawer |
| P2 | **Facts, not instructions.** Cards say what happened: who, what, when, how much. They do not tell the reader what to do. | Incident cards read as "AI instructions, not a summary" |
| P3 | **One story, one item.** Same event, same day, same source family means one item. Later developments update it rather than adding a new one. | Two Sepblac €40m items; duplicate Wargames events; StanChart in two incident groups |
| P4 | **Freshness.** A period filter shows only items with an update in that period. Stale figures carry their as-of date. | Period filter request |
| P5 | **Sourced and honest.** Every fact has a dated source link. Single-source or unconfirmed claims say so in the text, and the archive marks them `Unverified`. Nothing is invented to fill a gap. | "Be honest"; "cite sources" |
| P6 | **Santander first.** Santander markets come first. Non-presence countries are included only when they move a Santander market or the euro area. France is included for this reason: it has no presence but is relevant. | Physical events focus; France |
| P7 | **Workbook is the source of truth.** No hard-coded summaries or overrides in the page code. Every visible sentence comes from a workbook row. | Stale Geopolitics summaries found in code (fixed 10 Dec) |
| P8 | **Reader copies are inert.** No file reading, downloads, Blob, ZIP, base64 documents or external loads in reader copies. Only `<script id="rm-workshop">` may hold file code. localStorage is allowed. | Corporate filter findings |
| P9 | **Design is fixed.** Updates change data, not layout. | Standing constraint |
| P10 | **A person approves what the AI proposes.** A new topic drafted by the AI after a pull is stored as `proposed` and feeds no page, filter, tag or reader copy until the desk approves it in All Signals or the Workshop. Item-level choices (archive, delete, move, edit, Front Page) are also the desk's, made in All Signals. | "AI after the initial pull makes a first try on new topics; these need HITL approval" (16 Dec 2026) |
| P11 | **Updates are data, not development.** A refresh, a new topic, a placement or a severity definition is a row in the workbook (or a choice saved in the file). None needs a code change. | "Updates can be done without development, just data updates in Signals" (16 Dec 2026) |

---

## 2. Database structure (`data/Risk-Monitor-Data.xlsx`)

One workbook and one row per item. Seed scripts in `tools/seed_*.py` write it and must be idempotent: running a seed twice changes nothing.

### 2.1 Core edition sheets

| Sheet | Key | Holds | Main columns |
|---|---|---|---|
| **Signals** | Signal ID + Edition Date | Every signal assessed for an edition | Headline, Short Headline, Summary, Why It Matters, Source, Source URL, Other Sources, Severity, Risk Type, Countries, Santander Countries, Santander Impact/Entity/Direct, Peers, Third Parties, Incident Group / Units / Nature / Figures / Tags, Dashboard, PDF Report, PDF Order, Front Page, Region |
| **Published edition** | Signal ID | Signals published in the current edition (same columns) | |
| **Editions** | Edition Date | Edition window, approval, executive brief, key messages | Window Start, As Of, Approval Status, Summary: <topic> |
| **Events** | Event ID | Dated checkpoints, past and future | Record Status, Title, Display Title, Brief, Type (`<Category> · <status>`), Date, End Date, Date Label, Place, Sources, Linked Signal, Extra Topics |
| **Bank incidents** | Incident ID | Cyber and operational incidents at named banks | Bank, Description, Date, Attack Type, Sources, Linked Signal |
| **Markets / Country notes** | Market | Desk note per Santander market | Role, Status, Desk Note |
| **Settings** | Key | As-of dates, front page and topic summaries | `geopolitics_as_of`, `topic_summary_<topic>`, `front_*` |

### 2.2 Topic sheets

| Sheet | Key | Feeds |
|---|---|---|
| **Briefs** | Title | Geopolitics page cards. Columns: Group (Wars & trade / Political landscape), Order (optional number: lower first within its group, blank = 0; Venezuela is 99, kept last), Tone, Summary, Metrics (`label \| value` per line), Facts (`D Mon · tag \| text` per line), Sources (`label \| url` per line) |
| **Intelligence** | Topic + Title | Topic page groupings of signal IDs and event IDs |
| **Physical events / Physical briefs** | ID / Key | Physical & Environmental page. Kind is Incident or News. Also holds Santander market and El Niño link |
| **Wargame incidents / Wargame allocation** | Headline / Key | Wargames topics, with a reviewed include or exclude decision and the reason |
| **Relevance extracts** | Key + Lens | Per-country or per-topic extract of a multi-topic item (P1). Columns: Show, Headline, Text, Why |

### 2.3 Archive

| Sheet | Key | Notes |
|---|---|---|
| **2026 Signals** | ID (headline + URL must be unique) | Everything gathered in 2026 that is in scope. Columns: Date, Region, Category, Sub-category, Entity, Headline, Crisis (one-line impact), Severity, Source, URL, Verified, Source check, Source check URL, Source check note |

---

## 3. What we gather

Gather an item only if it passes **all three** tests:

1. **Scope.** It touches Santander, a Santander market, a listed peer, a critical third party, or a geopolitical driver of those markets. "Santander market" has three tiers. Serving a country is not the same as owning a local deposit-taking franchise, so the three are never merged:
   - **Core (map and drawers):** Spain, UK, Portugal, US, Mexico, Brazil, Chile, Argentina, Uruguay. Germany is on the map as the Openbank, auto and CIB hub.
   - **Retail & Commercial:** Colombia and Peru (on the map, lighter coverage).
   - **Consumer, digital and CIB only:** Poland (Santander Consumer Bank only; Erste has controlled the former Santander Bank Polska since 9 January 2026), France, Italy, the Nordics, Austria, Belgium, the Netherlands, Switzerland, Greece and Canada; CIB in Qatar, Singapore, China and Hong Kong. These carry elections and bank-tax items on the calendar and in briefs, not on the map.
   - **Watched, no presence:** Israel and the Gulf states, as drivers of the Middle East conflict.
2. **Materiality.** It changes risk, money, operations, regulation or reputation. Opinion pieces are not signals, but they can be cited as views inside a brief.
3. **Datable and sourced.** It has an event date and a retrievable source.

Signal families to gather each edition:

| Family | Examples | Lands in |
|---|---|---|
| Cyber, fraud & AI | Breaches, outages from attacks, deepfake fraud | Signals → Cyber page, Incidents, Wargames |
| Operational | Outages, payment failures | Signals → Operational, Incidents |
| Third parties | Cloud or provider incidents, DORA CTPP news | Signals, Third parties, Bank incidents |
| Reputational & conduct | Fines, labour disputes, redress | Signals, Incidents |
| Geopolitics | Wars, sanctions, talks, elections | Briefs, Events, Signals (if a Santander market is hit), archive |
| Physical & environmental | Floods, fires, quakes, El Niño | Physical events (Incident or News) |
| Supervisory & resolution | ECB/SRB/BoE actions, P2R, MREL | Radar, News, Supervisors, Resolution sheets |
| Macro & markets | Rates, FX, ratings | Signals (Countries), archive |

---

## 3a. Incident sweep: cyber, fraud, data leaks and outages (every edition)

**Why this exists.** The 15 December refresh first went out without the Redsys card-data exposure, the Caixa Pix theft, IBC Bank's 8-K, the Huntington and HSBC extortion claims, Mooney and three Santander customer-reported disruptions. Three causes:
- The research followed stories already in the workbook (one story, one item) rather than sweeping for new events. Updating known items was treated as a full refresh.
- Searches were mostly in English and by topic. Redsys broke in Spanish on 14 December and Caixa in Portuguese, so neither surfaced.
- The edition said "no Spanish-bank cyber incident found" after a few searches. An absence was stated as a finding without a documented sweep behind it.

**The sweep.** Run it as its own step, after updating known items and before writing the edition. Each line is a separate search, restricted to the edition window. Record the query list and the date run in the Publications note.

| # | Search | Languages | Catches |
|---|---|---|---|
| 1 | Santander + outage / down / app / Pix / Bizum, per core market (Spain, UK, Portugal, US, Mexico, Brazil, Chile, Argentina, Uruguay, Germany/Openbank, Poland consumer) | local language and English | Santander-named disruptions |
| 2 | Santander + data leak / dark web / breach / hackers | ES, PT, EN, PL | claims naming Santander |
| 3 | Santander + phishing / scam / fraud warning / impersonation | ES, PT, EN | fraud campaigns using the brand |
| 4 | Payment infrastructure: Redsys, Bizum, SIBS, Pix/Banco Central, FPS/Bacs/Vocalink, TARGET2, card schemes, processors | local language | third-party and shared-utility incidents |
| 5 | "bank" + cyberattack / data breach / ransomware, per region (Europe, UK, LatAm, US, Asia-Pacific) | local language and English | peer incidents |
| 6 | Bank fraud / theft via instant payments / insider / money mules; police operations | ES, PT, EN | fraud cases and arrests |
| 7 | Leak-site trackers (e.g. ransomware.live) for banks, insurers and payments firms | EN | extortion claims (mark as claimed) |
| 8 | US SEC 8-K Item 1.05 filings by banks; state breach notices | EN | confirmed US bank incidents |
| 9 | Supervisors and CERTs: ECB, EBA, Banco de España, INCIBE, BoE/FCA, NCSC, BCB, MAS, APRA, RBNZ | local language | official notices and warnings |

**Rules.**
- **Absence:** a sentence that something did not happen ("no Santander incident") is written only after rows 1–3 and 5 have been run for the window. It says what was searched, e.g. "no Santander-named cyber incident found in searches of 10–15 Dec".
- **Claims:** extortion or leak-site claims are entered with Stage `claimed` and "not verified" in the text. They are never left out because they are unconfirmed.
- **Customer reports:** Downdetector or status-page reports without a bank statement are entered as Low with Stage `reported`, grouped into one item per week. A recurrence then becomes visible.
- **Shared utilities:** an incident at a provider Santander uses or owns (the Third parties sheet) is treated as Santander-relevant even if Santander is not named.
- **Late breaks:** run the sweep again on the morning of publication. Stories from the last 24 hours (Redsys came out the day before the edition) are the ones most likely to be missed.

---

## 3b. Monitored topics: the intelligence sequence (every edition)

The desk decides what to watch, and each edition retrieves information for it.

1. **Add the topic.** In the Workshop, open Topics and set:
   - **name**;
   - **Sits under**: one of the established key topics;
   - **description**: what belongs in it;
   - **search terms**: words or phrases separated by `|`, in each market's language where it matters (e.g. `Redsys | Bizum | pasarela de pago`);
   - **section**: optional; the group it is listed under on its Key topics page.

   The row is kept in the **Topics** sheet.
2. **Retrieve: in the file.** The page matches every active topic against what the file already holds: this edition, earlier editions, the research log, bank incidents and the calendar. An item matches when the desk tagged it with the topic, or when one of the topic's search terms appears in its headline, text, tags, entities or third parties. Items are de-duplicated by headline and by article link. Retrieval in the file never goes online.
3. **Retrieve: new information.** At each refresh (§6 step 1), run each active topic's search terms as web searches over the edition window, in the languages given. Add what is found as signals or research-log rows with sources (§7), and tag them with the topic. A topic with no new information is stated as such only after its terms were searched.
4. **Show.** Each active topic is a row on its Key topics page, in its section, flagged "Monitored", with the latest date, the number of items retrieved and its terms. Opening it lists the newest ten items, with what matched (tag or term) and their sources.
5. **Extract.** Workshop → Topics → **HTML extract** downloads one topic, or all active topics, as a plain HTML file: text and links only, no scripts or images. It contains the topic's description and terms, what was retrieved by record type, and every item with date, record, headline, summary, sources (with reliability rating, §7) and what matched. The extract is made in the Workshop only; reader copies carry no download code.
6. **Review.** Retire a topic when it is no longer watched. It stays on past items but no longer shows or retrieves.

---

## 3c. New topics: the AI drafts, the desk approves (every refresh)

After the pull (§6 steps 1–1b), the AI reviews what came in for themes that recur but have no topic of their own, and drafts at most three new topics per refresh. A draft is a proposal only (P10).

1. **When to propose.** At least three items in the window, from at least two sources, share a theme that no active topic's terms retrieve, and the theme fits under one established parent. Do not propose a near-duplicate of an active, retired or rejected topic: check all three lists first.
2. **Where to write it.**
   - Crisis topics: a **Topics** row with `Status = proposed`, the parent, a one-line description, search terms (`|`-separated, in the markets' languages), an optional section, `Proposed By = AI first draft · <date>` and **Why Proposed**: what the pull found, naming the items or sources.
   - S&R News and Regulatory Radar topics: a **Signal controls** row with Key `topic:<news|radar>:<name>`, `Action = proposed`, Signal = parent (Banking Supervision or Resolution; Supervisory or Resolution), Comment = search terms, Edits = `{"description":…,"why":…,"by":…}`.
   - Write through a seed script (`tools/seed_zzzzzz_proposed_topics.py` is the pattern): idempotent, never touching a topic that already exists under any status.
3. **What the page does with it.** Nothing reaches a page. All Signals (main and each section's) shows a line "N proposed topics awaiting approval". The Topics window lists each draft with its reason, its terms and what it would collect in the file now (count and newest headlines).
4. **The desk decides.** **Approve** (the terms can be changed first) makes it an active topic: it then shows in every topic choice, tags matching items and, for Crisis, becomes a Monitored row on its Key topics page. **Reject** keeps the row as a record (`rejected`) and shows it nowhere. Approve and Reject made in the Workshop (`?workspace`) are written into the file; made in a reader copy they last in that browser only.
5. **Reader copies.** Only active topics travel: the Crisis Management copy and copies made in the Workshop leave proposed and rejected rows out.
6. **Status values.** `active`, `retired`, `proposed`, `rejected`. Any other value is flagged by the workbook check and treated as proposed, so nothing unexpected feeds the report.

**Where reports show on a topic page (16 Dec 2026).** Each Key topics page has three tabs: Executive summary, Intelligence and Signals. Signals holds every retrieved report, grouped by key area and sub-area. Example for Geopolitics: Middle East conflict › Regional politics, Diplomacy & ceasefire negotiations, Attacks & escalation (regional), Oil prices; then Russia–Ukraine war, China and Taiwan, and Political landscape (Spain, France, United Kingdom, other Europe, Latin America, United States, then Venezuela last). A report is filed by its headline. A report that changes the assessment is written into an Intelligence briefing.

**Each briefing stays in its topic (16 Dec 2026).** Key topics › Geopolitics holds wars, trade, sanctions and elections. Bank taxes, levies, central-bank laws and other policy measures are not geopolitics: they are logged as Policy items in the 2026 archive (All Signals, Regulatory Radar) and dated in the Calendar, not written as a Geopolitics briefing. Example: the "Santander footprint: political and banking risk" brief was removed from Elections; its items remain as R431, R459–R464, R470 and E42.

**Where monitored topics show (16 Dec 2026).** Retrieved reports are news unless they change the assessment. They sit in the topic page's News tab, under the briefing the topic is part of (Topics sheet, Part of Briefing), and Intelligence shows only a chip on that briefing. A report that changes the assessment is written into the briefing itself, as a new milestone or fact, with its sources.

## 4. Tags: what every item must carry

| Tag | Values | Required for | Drives |
|---|---|---|---|
| **Risk Type** | Geopolitics · Cyber, Fraud & AI-related risks · Third parties · Operational · Reputational & conduct · Physical & Environmental · Countries · Peers (multiple allowed, `\|` separated) | Signals | Exec Key-topic tiles, topic pages, All Signals topic filter |
| **Countries** | ISO country names | Signals, Events (Place), archive (Region) | Map pins, Countries page, country filters |
| **Santander Countries** | Subset of Countries that are Santander markets | Signals | Map drawer and Read more list, Countries dropdown. **Empty means the item is not shown on the map** |
| **Severity** | Low · Medium · High (Critical for edition signals) | All | Severity chips, exec threat level, ordering |
| **Incident Group** | Santander · Peers · Third party · Other | Signals that are incidents | Incidents page groups (one group per story, P3) |
| **Kind** | Incident · News | Physical events | Real incidents vs News & outlook split |
| **Event Type** | `Elections`, `War milestones`, `Negotiation & agreement deadlines`, `Budgets & fiscal dates`, `Central banks & rates`, `Court & regulatory hearings`, `Labour & union actions`, plus a status (`scheduled`, `expected`, `deadline`, `held`, `ongoing`) | Events | Calendar colour; Geopolitics checkpoints (first three types) |
| **Extra Topics** | Topic names | Events | Shows the event on that topic's schedule |
| **Category / Sub-category** | e.g. Geopolitics / Election | Archive | All Signals, Geopolitics "News by topic" |
| **Verified** | `Yes` · `Unverified (<why>)` | Archive | "Unverified" badge |
| **Relevance lens** | Country or topic name, with Show Yes/No | Relevance extracts | Replaces the text, or hides the item, in that lens only (P1) |
| **Dashboard / PDF Report / Front Page** | Yes/No, order | Signals | What is published where |

**Rule of thumb:** an item with several countries or topics gets one **Relevance extracts** row per lens where the full text would mislead.

### 4a. Severity criteria (what qualifies an item for each level)

The definitions are data. They are edited in All Signals → **Severity criteria** and saved in the file (sheet **Signal controls**, one row per level, Key `criteria:<Critical|High|Watch|Low>`, wording in Comment) or, in a reader copy, in that browser. A level with no row uses the default wording below. The page shows the wording with every severity label and in each item's Manage panel. The AI refresh reads these rows before it sets any Severity; the wording in the file wins over this table.

| Level | Default wording |
|---|---|
| Critical | An actual event now disrupting Santander or a system it depends on (payments, cards, cloud, a critical provider), a confirmed breach of Santander customer data, or a shock with an immediate, quantified effect on Santander capital, liquidity or operations. |
| High | A confirmed incident at a peer, provider or market infrastructure that can reach Santander; a material escalation in a Santander market (war, sanctions, election result, rating action); or a supervisory, legal or political action that names Santander. |
| Watch | A development still unfolding: a credible threat, claim or forecast not yet confirmed, a dated decision or deadline, or an incident outside Santander's chain that shows a pattern. Research-log items rated Medium sit here. |
| Low | Context: background, statistics, routine or resolved items with no expected effect on Santander. |

The level names stay fixed (the workbook check accepts Critical, High, Watch, Low; the research log uses Low, Medium, High). Changing a definition does not re-rate published items; an item's own severity is changed in its Manage panel. Examples are the Chile governor in an Argentina story, or Spanish news in a US story.

---

## 5. How tags populate the HTML

```
Workbook row ──tags──► page section
Signals.Risk Type ─────────────► Executive view Key-topic tiles · topic pages · All Signals filter · PDF sections
Signals.Santander Countries ───► Map pins + drawer (via Relevance extracts lens) · Countries page · Exec Countries dropdown
Signals.Incident Group ────────► Incidents page (Santander / Peers / Third party / Other)
Signals.Dashboard/PDF/Front ───► Dashboard list · PDF report (PDF Order) · Front Page
Events.Type + Date ────────────► Calendar · Geopolitics Checkpoints (Elections, War, Negotiation) · map drawer checkpoints (Place)
Events.Extra Topics ───────────► Topic schedules
Briefs (Group, Metrics, Facts) ► Geopolitics page cards (metric strip, dated fact list, sources) · PDF Geopolitics
Settings.topic_summary_<topic> ► Executive summary at the top of that topic page
2026 Signals.Category/Region ──► All Signals archive · Geopolitics "News by topic" · map Read more (Region)
Wargame allocation ────────────► Wargames topics (include/exclude with reason)
Physical events.Kind/Market ───► Physical page split + Santander-markets panel (?country=)
Relevance extracts ────────────► Text swap or hide in the matching country/topic lens, at render time only
```

The page never edits a workbook row. A lens applies only while that view is drawn, so badges and IDs stay stable.

### 5a. All Signals: the one control point (16 Dec 2026)

Every item in the file is pulled into **All Signals**: this edition's signals, earlier editions, bank incidents, calendar events, the research log, Key topics briefing items, Wargames cases, S&R News and Regulatory Radar. Each item has one key; a research-log copy of a signal follows the signal (P3). Flow shows, per item, the sections it feeds (Front Page, Crisis Management, S&R News, Regulatory Radar), worked out from the tags above and from what the pages actually show.

| Choice | Effect | Saved as |
|---|---|---|
| Archive, Delete (with reason) | Off every page, in every section; listed in Set aside; Bring back restores it | Signal controls: Action |
| Section off / on | Off (or back on) every page of that section | Hidden from sections |
| Page off / on, Keep only here | Off one page, or on one page only | Hidden from / Kept only in |
| Move or send to another section | A copy in the S&R or Radar data, or a Crisis signal under a Key topic | Sent to |
| Add to a Key topics page | The signal's Risk Type gains that topic | Edits (areas) |
| Edit headline, summary, severity, stream | Shown on every page that shows the item | Edits |
| Front Page lead on / off | Lead story order | Front page |
| New topic, approve / reject a proposal | §3b, §3c | Topics sheet or Signal controls `topic:` rows |
| Severity criteria | §4a | Signal controls `criteria:` rows |

Each section (Crisis, S&R News, Radar) has its own All Signals with the same views, limited to its own items: it cannot archive, move or edit another section's item, only take that item off its own pages. Filters (section, status, topic, severity, search) work in every view and are kept when switching views.

**Approved wording.** The Front Page headline, the executive brief, the key messages and the section summaries are edition prose, approved with the edition (Editions: Approval Status, Covers IDs). They are not items, so a later desk choice cannot rewrite them. When the desk archives, deletes, takes off the Front Page or Crisis, or re-rates an item that the approval covers, All Signals (top level and Crisis) shows a note naming each such item. The wording then changes at the next refresh, or in the Workshop (front headline). S&R News and Radar carry no edition approval, so the note does not appear there.

**Calendar.** The calendar icon in the header opens one Calendar with every dated item in the file: Crisis events, S&R News supervisory and resolution dates, and Regulatory Radar consultation closes, application dates and events. Each date carries its section's colour. A date that two sections list is shown once, with both colours. The Calendar uses no data of its own: a date leaves it exactly as it leaves its section's calendar (archived, deleted or taken off that section). A date taken off one of two sections stays, in the remaining section's colour. In the Crisis Management copy the icon opens the Crisis calendar. Tested by `tests/calendar.js`.

**Where choices are saved.** In the Workshop (`?workspace`) every choice is written into the file, so every copy made from it follows. In a reader copy, choices last in that browser only (localStorage); no file or network code is involved (P8). The workbook stays the source of truth: a refresh never overwrites a choice, because choices are stored apart from the edition rows and are matched by item key.

---

## 6. Update cycle

1. **Gather.** Run the checklist (§3) per family. For each topic brief, run its KPI list (see §8 for Geopolitics).
1a. **Incident sweep.** Run §3a in full, including the publication-morning re-run. Updating existing items does not replace it.
1b. **Monitored topics.** Run each active topic's search terms (§3b step 3), and tag what is added.
1c. **Draft new topics.** Propose at most three new topics for themes the pull found without a topic (§3c). They stay `proposed` until the desk decides.
2. **De-duplicate.** Run `python3 tools/find_duplicates.py`. It must return `[]`. Merge same-event items and keep the earliest ID.
3. **Tag.** Apply all §4 tags, setting Severity by the criteria in the file (§4a). Add Relevance extracts for multi-country items.
4. **Write** via a seed script, so every change is reviewable and repeatable. Never hand-edit summaries in code (P7).
5. **Retire** past events by setting `Record Status = retired`, and drop facts older than the brief's window unless they are context.
6. **Build.** Run `python3 tools/update_risk_monitor.py`, then `tools/make_app.py`, then `node tools/build.js`.
7. **Test.** Run `node tests/quality.js`. Section H is this policy (§9). Run `node tests/signals_control.js` (All Signals controls every item, proposals feed nothing, reader copies stay inert). Fix every failure, or record it as a known gap.
7a. **Desk review.** The desk opens All Signals: approves or rejects proposed topics, sets aside or moves items, sets the Front Page lead, and adjusts severity criteria if needed. In the Workshop these choices are saved into the file before the reader copies are made.
8. **Publish** both dist files. Note the as-of date in `Settings.geopolitics_as_of`.

### Refresh prompt (for the AI agent)

> Refresh the Risk Monitor for the edition window <start>–<end>. Read POLICY.md first; it governs every step.
> 1. Gather per §3 and run the incident sweep in §3a in full, including the publication-morning re-run. Search each active topic's terms (§3b), in the languages given.
> 2. For each item: one row per story (P3), a dated source link for every fact (§7), `Unverified (<why>)` for single-source claims (P5). Write facts for senior management, never instructions (§6a).
> 3. Set Severity using the criteria rows in the file (Signal controls, `criteria:<level>`), or §4a where a level has no row. Apply every §4 tag.
> 4. Propose at most three new topics where the pull shows a recurring theme with no topic (§3c), with Status `proposed`, the reason and the items behind it. Do not approve them.
> 5. Write everything through idempotent seed scripts; never edit page code to change content (P7, P11). Do not change or remove the desk's All Signals choices (Signal controls rows).
> 6. Build, run `tests/quality.js` and `tests/signals_control.js`, and report what was searched, what was added, what was proposed, and anything not found.

**Writing rules:** use plain sentences. Each fact label starts with `D Mon` for dates in the edition year, so the page can order it. Later dates are written out, e.g. `Jan 2027 · Plan`. Write figures with units and an as-of date.

---

## 6b. Front page: actual threats before potential disruption

**Rule.** An actual threat always ranks above a potential disruption on the front page.
- An **actual threat** has already happened: an incident (Incident Group set) with Stage `confirmed` or `reported` whose Incident Tags name a threat (Cyber, Fraud, AI, Operational, Third party, Physical). Examples: a breach, theft, fraud, outage or attack, at Santander, a provider it uses, or a peer. Labour, tax and conduct items (ERE talks, a tax vote, a fine) are not actual threats in this sense.
- A **potential disruption** has not happened yet: a vote, deadline, consultation, scheduled decision or forecast.
- An unverified claim (Stage `claimed`) ranks with potential disruption until it is confirmed.

**How the page applies it** (`tools/library.js`, "Front Page: actual threats"):
1. **Dark panel.** When the edition holds an actual threat at Watch or above, the dark panel shows the highest-ranked one as "Active threat". The next checkpoint moves to a line at the foot of the panel and stays first in Coming up. With no actual threat, the panel shows the checkpoint as before.
2. **Leads.** Front-page leads put actual threats first, ranked by severity, then Santander relevance (direct, indirect, context), then the newest date. Potential items follow in the desk's Front Page order.
3. **Headline.** `front_headline` names the leading actual threat first.

The order is enforced in code, so a Front Page number in the workbook cannot put a vote above a live incident.

### Front-page checkpoint (Settings: front_checkpoint_label / _title / _text)

The dark "Next dated crisis checkpoint" card names the next dated event that can change a crisis assessment. Agent steps:
1. Take the next future Events row tied to the highest-rated risk in the edition (High first, then Santander-specific Watch items).
2. Routine corporate dates (AGMs, EGMs, results days, dividend dates) and scheduled rate decisions do not qualify; they stay in Coming up and the calendar.
3. Write the text as information for senior management: what happens, who decides, and which risk it bears on. No instructions.

## 6a. Writing for senior management (applies to every page)

Everything shown on a page is written as if briefing senior management. It informs: what happened, the scale, the impact and what it means for Santander. It never tells the reader what to do. Instructions belong only here, in this policy, as steps for the agent that refreshes the content.

**Write**
- Facts with dates, figures and named sources.
- The implication, stated as a fact: "Exposure for Santander markets runs through energy prices and shipping costs."
- What is still unknown, stated plainly: "Cause and restoration time are not yet confirmed."
- Relevance in words: "Relevant because Visa is critical payments infrastructure in Santander markets."

**Do not write**
- Sentences that start with a verb aimed at the reader: Watch, Monitor, Track, Check, Assess, Review, Confirm, Consider, Prepare, Test, Rehearse, Validate, Ensure, Expect, Use, Keep, Pick, Click and similar.
- Headings such as "Watch three escalation paths" or "Next steps for the desk".
- Navigation hints phrased as commands ("Click a tool…"). Describe what is there instead ("…with the cases where each was used").

Rating labels (for example the SSM priorities rating "Watch", or a "Watch" date chip) are labels, not sentences, and are allowed. Exercise briefs produced by the Wargames "Exercise brief" button are facilitation documents and may contain injects and questions.

**Rewrite examples**

| Instead of | Write |
|---|---|
| Watch French and Spanish spreads and bank CDS. | French and Spanish spreads and bank CDS are the main transmission channel. |
| Check call-back and dual-approval rules for executive payment requests. | Call-back and dual-approval controls on executive payment requests are the main defence against this fraud. |
| Watch: scale not reported. | Scale not reported. |
| Rehearse: how long do buffers last… | Modern deposit runs are measured in hours: SVB customers withdrew US$42bn in one day… |

**Agent steps on every refresh**
1. Write new text to the rules above.
2. Run `python3 tools/tone_fixes.py`. It holds the rewrite map for past wording; add any new case to it so a refresh cannot bring the old wording back.
3. Run `node tests/tone.js <risk-monitor dir> <scratch dir>`. It opens every page of both published files, every Key topics page, every Wargames topic and sub-area, and every Wargames case, and fails on any instruction-style sentence. Fix and rerun until it passes.

## 7. Sourcing and verification

- **Desk inputs** (e.g. the 10 December political and banking-risk review) are taken item by item with the primary source they cite. If that source is not re-opened, the archive row says `Unverified (per desk review; primary source cited)`. Where a desk input conflicts with the workbook, the primary source wins. The Chile central-bank date was corrected this way.

- **Preferred sources:** official sources (governments, central banks, Treasury, election bodies), then wires (Reuters, AP, Bloomberg), then major outlets.
- **Market numbers:** use an exchange or official settlement where possible. Otherwise use a named market outlet, and state the time.
- **Single-source claims:** write "(single-source report)" in the text and mark the archive row `Unverified (…)`.
- **Unreadable sources:** if a source could not be opened, keep the earlier verified text and do not add new detail.
- **Every Briefs fact:** at least one source in the same brief must back it.
- **Source reliability:** every outlet cited is rated in the **Source reliability** sheet. The rating is for the outlet, not the claim:
  - **A** official record;
  - **B** established news outlet;
  - **C** secondary or specialist;
  - **D** unverified.
  - A point backed only by C or D sources is marked as such on the page ("Secondary sources only", "Single unverified source").

---

## 8. Worked example: Middle East conflict and the US

### 8.1 What we gather

| Thread | Questions to answer each edition | Typical sources |
|---|---|---|
| **Dates of talks** | Is there a live channel (Qatar, Oman, Pakistan)? Has a next round been set? What did each side offer? | Qatar MFA, wires, Doha Forum coverage |
| **Oil pricing** | Brent and WTI level and move; 2026 peak; forecasts (EIA) | ICE/EIA, Reuters, market wraps |
| **Hormuz flows** | Barrels a day vs pre-war; transits; mines; insurer stance | Tanker trackers, IEA, shipping press |
| **New attacks** | Strikes on shipping, Gulf states (Houthi fire on Riyadh), US or Israeli strikes; casualties; intercepts | Saudi coalition statements, wires |
| **Sanctions** | Treasury/OFAC designations, secondary-sanction warnings | home.treasury.gov |
| **US political debate** | War-powers votes and tallies, funding deadlines, positions of leaders and committee chairs, veto threats | NPR, Congress.gov, CBS, The Intercept |
| **Israel's involvement and views** | Strikes, government status (caretaker), statements by the PM, defence minister and opposition, reported strike plans | Times of Israel, Al Jazeera, Israel Hayom |
| **Escalation** | Signs of a wider war: Saudi–Houthi front, Hormuz closure, new Israeli strike, Lebanon link | All of the above |

### 8.2 KPIs (the Metrics strip on the brief)

| KPI | Unit | Raise a Signal when |
|---|---|---|
| Brent | $/bbl, with date | Moves ±10% in a week, or crosses $100 |
| Brent 2026 peak | $/bbl | Context only |
| Hormuz flows | mb/d and % of pre-war, week ending | Falls below 40% or recovers above 75% |
| US–Iran talks status | stalled / channel active / round scheduled / deal | Any change of status |
| Escalation level | contained / elevated / regional / closure | Any step up |
| US Congress | votes and tallies, next deadline | A vote passes a chamber, or a funding limit is enacted |
| Israel | government status, formation deadline | A strike is ordered or a government is formed |

### 8.3 Where it feeds

- **Briefs** has three rows: `Middle East conflict` (KPIs and attacks), `Iran war: US political debate` and `Iran war: Israel`. They appear on the Geopolitics page under Wars & trade.
- **Events** holds dated items such as funding deadlines (E38), Israel's formation deadline (E39), the House resolution (E40), and US Congress convening (E30). These appear in Checkpoints and the Calendar.
- **Signals** get an entry only when the war hits a Santander market directly. Examples are an oil shock to Spain's inflation or a sanctions effect on a Santander payment route. In that case, tag Santander Countries, which puts the signal on the map.
- **Settings.topic_summary_geopolitics** holds the page's executive summary.
- **Archive** gets dated attacks and votes, with Category Geopolitics.

### 8.4 Relevance rules for this topic

- A Riyadh attack has no Santander country. It goes on the Geopolitics page only, not the map.
- A US Congress vote on Iran shows in the United States drawer **only** through a Relevance extract that describes the US part.
- Oil-price items show in a market's drawer only when they cite that market. For example, Brazil's Petrobras pricing.

---

## 9. Automated test of this policy (`tests/quality.js`, section H)

| Check | Policy rule |
|---|---|
| Every Briefs row has a summary, at least one metric or fact, `D Mon · tag \| text` facts and `label \| url` sources | §2.2, §7 |
| The Middle East brief carries every §8.2 KPI (Brent, Hormuz, talks, escalation) and dated facts for attacks, sanctions, talks and oil | §8 |
| US political debate and Israel briefs exist, each with dated facts and sources | §8.1 |
| At least one future War or Negotiation checkpoint and one Elections checkpoint are on the Geopolitics page | §5 |
| Every active event has a source link | §7 |
| Every 2026 archive row has a URL, and Verified is `Yes…` or `Unverified…` | §7 |
| No hard-coded brief summary overrides are left in the page | P7 |
| Argentina drawer shows no Chile-only text; Show=No items are absent from their lens | P1 |
| No bank incident duplicates an edition signal in Incidents | P3 |
| The French presidential election is on the calendar | P6 |
| Every market desk note says something; "No qualifying news" only when the brief and archive have nothing for that market in the window | P1, P4 |
| Reader copies are free of file and network code (sections C and G) | P8 |

---

## 10. Test run: Middle East / US, 10 December 2026

The §8.1 checklist was run with web search. Direct page fetches were blocked by the network policy, so facts come from search results that showed dated text.

| Thread | Result | Status |
|---|---|---|
| Talks | Qatar (1 Dec) says contacts continue and talks are stalled. Iran's two-day Hormuz offer was made at the Doha Forum (6 Dec). Araghchi warned "things can go out of control" (5 Dec). No next round is scheduled. | ✅ gathered · ⚠ the two-day offer is single-source and labelled as such |
| Oil pricing | Brent about $91 and WTI about $82 (9 Dec). 2026 peak $126.41. EIA 2027 forecast $85. | ✅ · ⚠ secondary market outlets, not an ICE settlement |
| Hormuz flows | About 9 mb/d, 53% of pre-war (week to 1 Dec) | ⚠ **stale by 9 days**: no newer figure found |
| New attacks | Riyadh office tower, 4 injured (3 Dec). Further intercepts 4–5 Dec. Kingdom Centre, 13 injured (8 Dec). Near-daily shipping attacks, including an LNG tanker. | ✅ · ⚠ the 8 Dec item comes from the earlier CNBC read and could not be re-opened today |
| Sanctions | Treasury designations on 8 Dec | ✅ (earlier read) |
| US political debate | Five war-powers votes with tallies (Mar–Jul). Leaders' positions (3 Dec). 11 Dec deadline. January plan. | ✅ |
| Israel | Caretaker government, failed unity talks (29 Nov), 6 Dec deadline, Katz's chemical-weapons claim, NYT "one last strike" report | ✅ · ⚠ the deadline extension is not confirmed, so E39 is marked TBC |
| Escalation | Three paths written into the brief, with an escalation KPI | ✅ |

**Gaps to close next edition:**

- A fresh Hormuz flow figure.
- An exchange settlement for Brent.
- Confirmation of the Israeli deadline extension.
- Wire confirmation of Iran's two-day offer.
- Any Santander-market transmission (Spain and Brazil inflation, fuel prices). None was found that met the Signal threshold, so the war is correctly absent from the map.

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

## 11. Changes to the page: push log and rollback points

Every push to GitHub is recorded in `RELEASES.md`. Before any major change (how items are controlled, the data model or a workbook sheet, or what the page may do under `SECURITY.md`), a rollback point is set first. It is the last commit before the change, already on GitHub, recorded by its full commit id and named `rm-YYYY-MM-DD-<what-follows>`. A rollback is a new commit that restores the older files. History is never rewritten. `RELEASES.md` gives the steps.
