# Assumptions: what we have not measured yet

> Practice company: fictional practice data. Not a result, not a benchmark.

Every agent marks a figure it did not measure as assumed, and lists it here with where it came from. A receipt's "Assumed" section points to these rows. When the real value is measured, the row changes: the next review reads the new value and says what it changes.

| Assumption | Value | Basis | Source | Set on | Set by | Check on |
|---|---|---|---|---|---|---|
| Average deal value for the quarter's plan | 30,000 | your estimate | the practice owner, in the chat; the 2025 wins in `data/deals.csv` average 35,250 | 2026-01-08 | Practice owner | 2026-04-06 |
| Funnel rates per segment | the company-wide rates in `data/funnel-rates.csv` | your estimate | Account math: the rates are not split by segment, so each segment is assumed to convert like the whole company | 2026-01-08 | Practice owner | 2026-04-06 |
| Win probability by stage | 0.10, 0.25, 0.50, 0.75 | your estimate | `data/stages.csv`, set by the practice owner, not measured from closed deals | 2026-01-06 | Practice owner | 2026-04-06 |
| Meetings from a trade fair stand | none set | your estimate | Content & ads: no earlier event in the data, so the event's results are read as they come | 2026-01-15 | Practice owner | 2026-02-27 |

Columns:
- `Assumption`: what is assumed.
- `Basis`: `your estimate`, or `Frontal default` (a starting point a skill gives with its source; the person confirms or changes it before it is used).
- `Source`: the skill and file it came from, or what was said in the chat.
- `Set by`: who agreed it (a role label). `Check on`: when it should be measured instead of assumed.
