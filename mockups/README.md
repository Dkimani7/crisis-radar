# Crisis Pulse: executive summary and design mockups

## What the project is

**Crisis Radar** (renamed **Crisis Pulse** in these mockups) is a weekly crisis-monitoring board for a large retail bank's Crisis Management desk. It tracks only public sources. It is a pitch prototype and is not affiliated with any bank.

Each week the system:

1. **Collects** public news for a seven-day window. An AI collector follows a strict prompt (`AI-collection-prompt.txt` in the shell) and writes rows into one `data.json`. The rows are stories, sources, dated events, confirmed attacks on banks and per-country summaries.
2. **Validates** every row against a versioned schema (SCHEMA_VERSION 2). Bad rows go to a "Data issues" panel and are not drawn. If any row is quarantined, or the written summary is unapproved or out of date, the PDF export is blocked.
3. **Computes** everything in the browser from those rows: severity counts, the threat level, the Red/Amber/Green status of each country, map circles, filters and the 90-day bank-attack tracker.
4. **Publishes** a board view with eight tabs (Executive, Geopolitics, Reputational, Cyber & fraud, Third parties, Countries, Peers, All signals) and a two-page **Monday Brief** PDF.

**Rules that matter**
- Threat level: **Severe** if any Critical; **Elevated** if 3 or more High; **Guarded** if any High; otherwise **Low**.
- Country status: **Red** if any Critical; **Amber** if any High or board-material item; **Green** otherwise.
- A person approves the summaries. Any later data change marks them stale until someone approves them again.
- Ids are never reused and rows are retired, never deleted, so there is a full audit trail.

**Edition shown (13 Oct 2026):** 29 signals from 125 sources. 0 Critical, 3 High, 15 Watch, 11 Low, so the level is **Elevated**. The three High items are the UK bank-tax debate, the Gulf escalation and AI-driven attacks on Korean banks. No incident aimed at the client bank itself. Spain, the UK and Brazil are Amber.

**Where it stands:** The data contract, validation, approval gate and tests are strong. The weak spot was presentation. The current board is a dense newspaper layout with eight tabs of equal weight. A reader has to work to find the three things that matter.

## Design direction

One calm surface for a noisy week.

- **Lead with the answer.** The threat level is the largest thing on the page. One sentence explains it, then the counts follow.
- **Colour only means severity.** Everything else stays monochrome. Red, orange, amber and grey appear only as small dots and thin bars.
- **Two typefaces with set jobs.** Inter is for interface and numbers (tabular figures). Newsreader is for headlines and judgement, so it reads like an editorial desk rather than a SIEM.
- **Hierarchy over boxes.** Hairlines and whitespace do the work, and cards are used only for the side rail and featured items.
- **Real data only.** Every screen is built from the 13 Oct edition. There are no invented trends or placeholder text.

## Screens

| File | What it shows |
|---|---|
| `executive.html` | Threat level, a one-line verdict, counts, what needs attention, Santander-subject items, approval status, markets, next checkpoints |
| `executive-dark.html` | The same page for a war-room screen |
| `geopolitics.html` | Ten dated checkpoints with countdowns, then signals grouped by theme |
| `cyber.html` | The lead incident, structured as why it matters, what, how, scale, who, status and what to watch. Then an incident ledger and the 90-day attacks-on-banks tracker |
| `countries.html` | A dot-matrix map of the markets with Red/Amber/Green pins, a selected-market panel and twelve market tiles |
| `brief.html` | The two-page A4 Monday Brief: a cover readable in ten seconds, then the detail |
| `mobile.html` | The Executive view at phone width, with bottom navigation |

Open `index.html` for the gallery. Screenshots are in `shots/`.

## Rebuild

```
python3 mockups/build.py   # regenerate the HTML from data/edition-2026-10-13.json
node mockups/shoot.js      # regenerate the screenshots (needs Playwright)
```
