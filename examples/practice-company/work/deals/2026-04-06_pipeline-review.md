# Pipeline review, 2026-04-06 (read only)

> Practice company: fictional practice data. Not a result, not a benchmark.

Made by the Pipeline review skill with `node scripts/gtm.mjs pipeline-review`. Nothing was written to a CRM. Inputs: data/deals.csv, data/stages.csv, gtm/metric-definitions.md, work/deals/snapshots/2026-03-30_deals.csv.

## Headline

- Open pipeline: 365,000 in 12 deal(s).
- Weighted value: 112,400 (stage probabilities from data/stages.csv)
- Coverage: not available: no quota given.
- Risk: 7 Red, 4 Yellow, 1 Green; 343,000 sits in Red and Yellow.
- Movement since the last read: 0 created, 0 moved forward, 0 won, 0 lost
- Limits used: gone quiet at 14 days, close date within 7 days, Red when quiet 21 days, parked past 2 times the usual days. Canvas words: stale = gone quiet or parked; slipping = close date at risk; at risk = Red.

## Red (7)

| Deal | Owner | Stage | Amount | Flags | Quiet (days) | Close in (days) | Move to suggest |
|---|---|---|---|---|---|---|---|
| Deal L057 | Rep 1 | Proposal | 42,000 | gone quiet, parked in a stage | 28 | 24 | Give Contact L057-1 a reason to write back: a short note carrying something useful to them. |
| Deal W006 | Rep 2 | Evaluation | 30,000 | gone quiet, parked in a stage | 25 | 18 | Give Contact W006-1 a reason to write back: a short note carrying something useful to them. |
| Deal W027 | Founder | Evaluation | 25,000 | gone quiet | 40 | 11 | Give Contact W027-1 a reason to write back: a short note carrying something useful to them. |
| Deal W054 | Rep 3 | Evaluation | 28,000 | gone quiet | 21 | 32 | Give Contact W054-1 a reason to write back: a short note carrying something useful to them. |
| Deal W161 | Founder | Evaluation | 40,000 | gone quiet | 33 | 39 | Give Contact W161-1 a reason to write back: a short note carrying something useful to them. |
| Deal L096 | Rep 1 | Evaluation | 30,000 | gone quiet | 28 | 46 | Give Contact L096-1 a reason to write back: a short note carrying something useful to them. |
| Deal F044 | Rep 2 | Discovery | 16,000 | gone quiet, parked in a stage, one thread | 33 | 39 | Give Contact F044-1 a reason to write back: a short note carrying something useful to them. |

## Yellow (4)

| Deal | Owner | Stage | Amount | Flags | Quiet (days) | Close in (days) | Move to suggest |
|---|---|---|---|---|---|---|---|
| Deal L044 | Rep 1 | Evaluation | 27,000 | parked in a stage | 7 | 9 | Find out whether the champion is still active: when did you last speak properly? |
| Deal W031 | Founder | Proposal | 50,000 | gone quiet | 14 | 24 | Give Contact W031-1 a reason to write back: a short note carrying something useful to them. |
| Deal W064 | Rep 3 | Evaluation | 22,000 | gone quiet | 14 | 53 | Give Contact W064-1 a reason to write back: a short note carrying something useful to them. |
| Deal L090 | Rep 1 | Discovery | 33,000 | one thread | 13 | 85 | Ask the current contact to bring in a second person; propose a [title]. |

## By stage

| Stage | Deals | Value | Average days in stage |
|---|---|---|---|
| Proposal | 3 | 114,000 | 40 |
| Evaluation | 7 | 202,000 | 38 |
| Discovery | 2 | 49,000 | 23 |

## Closed in the last 7 days

- none recorded

## Three moves for this week

1. Deal W031 (50,000, Founder): Give Contact W031-1 a reason to write back: a short note carrying something useful to them.
2. Deal L057 (42,000, Rep 1): Give Contact L057-1 a reason to write back: a short note carrying something useful to them.
3. Deal W161 (40,000, Founder): Give Contact W161-1 a reason to write back: a short note carrying something useful to them.

Which deals get help, and who gives it, is the person's call (D07).

## What the data could not show

- Deal F044: one thread read from the contact count: engagement not verified
- Deal L090: one thread read from the contact count: engagement not verified

## CRM changes to consider (not made)

- Listed by the skill for the person; any change is made only after the person says yes to that exact change.
