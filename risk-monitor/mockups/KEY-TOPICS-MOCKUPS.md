# Key topics: seven mock-up ideas (16 Dec 2026)

These are proposals only, and nothing in the dashboard has changed. The mock-ups are in `key-topics-mockups.html`, which is self-contained with no external loads. Each board is one iPad landscape screen (1194 × 834). Every line, number and date on the boards comes from the 15 December 2026 edition's own data.

## What makes Key topics hard to use today

- **Too much space before any content.** On the first iPad screen, the header, page title, sub-nav and topic cards take up about 60% of the space.
- **Topic cards are thin.** A card says "4 new signals" and nothing else: no level, no lead story, no Santander link and no next date.
- **Three different "new" counts.** Each tab carries its own badge (for example 4, 6 and 4), so it is unclear what "new" means.
- **The executive summary is one dense paragraph.** It can also drift away from the signals underneath it (see *Findings* below).
- **Intelligence lists all 11 briefings with equal weight.** The 6 that moved are mixed in with the 5 that did not.
- **The same story appears twice.** Redsys is listed in full under both Cyber and Third parties.

## The seven ideas

| # | Idea | What it fixes | Data it uses | Effort |
|---|---|---|---|---|
| 1 | **Topic pulse**: six rich cards on one screen | Thin cards; no overview | Signal level, short title and "why it matters", Santander relevance and markets, Calendar dates | Data-only, small |
| 2 | **Split view**: topics in a left rail, like iPad Mail | Too much chrome; tab-hopping between topics | Same as today. Santander-first order uses relevance. The "Also in" chip uses existing topic matching. "Single source" uses the source count | Data-only, medium (layout) |
| 3 | **One-minute brief**: bottom line, then What happened · Why it matters for Santander · Dates ahead | Dense paragraph; unclear link between summary and signals | Short titles, the "why it matters" text and relevance of new signals, plus Calendar. "Full text" keeps today's paragraph | Data-only, small |
| 4 | **What changed**: moved briefings first, newest sentence marked, unchanged ones folded into one line | 11 briefings with equal weight | Briefing freshness dates exist today. Marking the exact newest sentence needs one optional *Latest change* cell per briefing; without it, the first sentence is shown | Data-only, small |
| 5 | **Story timeline**: one time axis with three lanes (attacks, politics, oil) and dates ahead | No sense of a story's shape | The dated source items already inside each briefing, plus Calendar. These items sit in HTML today, so they need a *Milestones* sheet or a parser | Medium |
| 6 | **Markets view**: topics × Santander's ten core markets, with a tap to open one market across topics | No "where is Santander exposed" view | Santander markets, relevance and Calendar place. Columns with no signals stay visible, which is informative | Data-only, small |
| 7 | **Desk check** (Workshop only): compares each topic summary and TBC date with the edition's signals | Summary drift | Needs one date per summary in Settings (`topic_summary_*_asof`) and a filled *Entity* column for matching | Small code change, desk-facing |

All seven ideas keep the agreed rules:
- **Naming and colours:**
  - The tab names stay the same: Executive summary, Intelligence, Signals.
  - The topic name is not repeated: the colour shows which topic is selected.
  - Topic colours, not blue.
- **Counts:** "new" is shown once, on the topic, and total items are not shown.
- **Layout:** no nested scroll areas and no dead space.
- **Tone and data:**
  - Reader text informs and does not instruct (POLICY §6a).
  - Single-source items are marked (P5).
  - Updates stay data, not development (P11).
- **Security:** no idea adds file, download or network code.

## Recommendation

- **Core:** **2 Split view + 3 One-minute brief + 4 What changed.** Together they cut the chrome, tie the summary to its signals and show what moved, and they keep everything the desk already maintains.
- **Landing:** **1 Topic pulse**, with **6 Markets view** as its second tab ("Topics | Markets").
- **Alongside:** **7 Desk check** in the Workshop, so summaries and signals agree before senior management reads them.
- **Later:** **5 Story timeline**, once briefing milestones are held as rows.

On phones, the rail becomes a row of topic chips under the sub-nav, and the three brief columns stack.

## Findings in the current data (15 Dec edition)

While building the mock-ups, five points came up where a summary or calendar entry disagrees with the edition's own signals. Board 7 shows them. None has been changed. Each needs a person to approve the new wording (P10).

1. **Geopolitics summary**:
   - It still says Brent is "near $91" and that "Israel's caretaker government may strike Iran again". The same wording appears in the 10 Dec edition.
   - Signal R82 records Brent at $84.77, its lowest close since August. R102 records that the caretaker period ended with the 10 Dec swearing-in.
2. **Cyber summary**: it says "None of the cases involves Santander". Redsys (R107, Watch), in which Santander is a shareholder, sits in this topic.
3. **Third parties summary**: it covers only the negative cloud check, and Redsys (R107, Watch, in scope) is not mentioned.
4. **Operational summary**: Santander's customer-reported disruptions (R113, Santander named) are not mentioned.
5. **Calendar**: "20 Dec · Israel government-formation deadline (TBC)" looks overtaken by R102, the Knesset's approval of the government on 10 Dec.
