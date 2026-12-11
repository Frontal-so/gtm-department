# Pipeline review, 2026-03-23 (read only)

> Practice company: fictional practice data. Not a result, not a benchmark.

Made by the Pipeline review skill with `node scripts/gtm.mjs pipeline-review`. Nothing was written to a CRM. Inputs: data/history/2026-03-23_deals.csv, data/stages.csv, gtm/metric-definitions.md, work/deals/snapshots/2026-03-16_deals.csv.

## Headline

- Open pipeline: 332,000 in 11 deal(s).
- Weighted value: 93,300 (stage probabilities from data/stages.csv)
- Coverage: 1.23 times the quota (open value over quota; no target ratio is assumed)
- Risk: 6 Red, 4 Yellow, 1 Green; 304,000 sits in Red and Yellow.
- Movement since the last read: 0 created, 1 moved forward, 1 won, 1 lost
- Limits used: gone quiet at 14 days, close date within 7 days, Red when quiet 21 days, parked past 2 times the usual days. Canvas words: stale = gone quiet or parked; slipping = close date at risk; at risk = Red.

## Red (6)

| Deal | Owner | Stage | Amount | Flags | Quiet (days) | Close in (days) | Move to suggest |
|---|---|---|---|---|---|---|---|
| Deal L057 | Rep 1 | Proposal | 42,000 | gone quiet, parked in a stage | 14 | 38 | Give Contact L057-1 a reason to write back: a short note carrying something useful to them. |
| Deal L044 | Rep 1 | Evaluation | 27,000 | gone quiet | 21 | 23 | Give Contact L044-1 a reason to write back: a short note carrying something useful to them. |
| Deal W031 | Founder | Evaluation | 50,000 | gone quiet | 21 | 38 | Give Contact W031-1 a reason to write back: a short note carrying something useful to them. |
| Deal W027 | Founder | Evaluation | 25,000 | gone quiet | 26 | 25 | Give Contact W027-1 a reason to write back: a short note carrying something useful to them. |
| Deal F044 | Rep 2 | Discovery | 16,000 | gone quiet, one thread | 19 | 53 | Give Contact F044-1 a reason to write back: a short note carrying something useful to them. |
| Deal W064 | Rep 3 | Discovery | 22,000 | gone quiet, one thread | 18 | 67 | Give Contact W064-1 a reason to write back: a short note carrying something useful to them. |

## Yellow (4)

| Deal | Owner | Stage | Amount | Flags | Quiet (days) | Close in (days) | Move to suggest |
|---|---|---|---|---|---|---|---|
| Deal F004 | Rep 2 | Proposal | 22,000 | gone quiet | 14 | 18 | Give Contact F004-1 a reason to write back: a short note carrying something useful to them. |
| Deal W006 | Rep 2 | Evaluation | 30,000 | parked in a stage | 11 | 32 | Find out whether the champion is still active: when did you last speak properly? |
| Deal W161 | Founder | Evaluation | 40,000 | gone quiet | 19 | 53 | Give Contact W161-1 a reason to write back: a short note carrying something useful to them. |
| Deal L096 | Rep 1 | Evaluation | 30,000 | gone quiet | 14 | 60 | Give Contact L096-1 a reason to write back: a short note carrying something useful to them. |

## By stage

| Stage | Deals | Value | Average days in stage |
|---|---|---|---|
| Proposal | 2 | 64,000 | 39 |
| Evaluation | 7 | 230,000 | 27 |
| Discovery | 2 | 38,000 | 19 |

## Closed in the last 7 days

- Deal L012: won
- Deal F026: lost (Not this year: we are moving our job system first.)

## Three moves for this week

1. Deal W031 (50,000, Founder): Give Contact W031-1 a reason to write back: a short note carrying something useful to them.
2. Deal L057 (42,000, Rep 1): Give Contact L057-1 a reason to write back: a short note carrying something useful to them.
3. Deal W161 (40,000, Founder): Give Contact W161-1 a reason to write back: a short note carrying something useful to them.

Which deals get help, and who gives it, is the person's call (D07).

## What the data could not show

- Deal F044: one thread read from the contact count: engagement not verified
- Deal W064: one thread read from the contact count: engagement not verified

## CRM changes to consider (not made)

- Listed by the skill for the person; any change is made only after the person says yes to that exact change.
