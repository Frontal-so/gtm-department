# Pipeline review, 2026-03-30 (read only)

> Practice company: fictional practice data. Not a result, not a benchmark.

Made by the Pipeline review skill with `node scripts/gtm.mjs pipeline-review`. Nothing was written to a CRM. Inputs: data/history/2026-03-30_deals.csv, data/stages.csv, gtm/metric-definitions.md, work/deals/snapshots/2026-03-23_deals.csv.

## Headline

- Open pipeline: 365,000 in 12 deal(s).
- Weighted value: 112,400 (stage probabilities from data/stages.csv)
- Coverage: 1.35 times the quota (open value over quota; no target ratio is assumed)
- Risk: 7 Red, 2 Yellow, 3 Green; 271,000 sits in Red and Yellow.
- Movement since the last read: 1 created, 2 moved forward, 0 won, 0 lost
- Limits used: gone quiet at 14 days, close date within 7 days, Red when quiet 21 days, parked past 2 times the usual days. Canvas words: stale = gone quiet or parked; slipping = close date at risk; at risk = Red.

## Red (7)

| Deal | Owner | Stage | Amount | Flags | Quiet (days) | Close in (days) | Move to suggest |
|---|---|---|---|---|---|---|---|
| Deal L057 | Rep 1 | Proposal | 42,000 | gone quiet, parked in a stage | 21 | 31 | Give Contact L057-1 a reason to write back: a short note carrying something useful to them. |
| Deal W006 | Rep 2 | Evaluation | 30,000 | gone quiet, parked in a stage | 18 | 25 | Give Contact W006-1 a reason to write back: a short note carrying something useful to them. |
| Deal L044 | Rep 1 | Evaluation | 27,000 | gone quiet | 28 | 16 | Give Contact L044-1 a reason to write back: a short note carrying something useful to them. |
| Deal W027 | Founder | Evaluation | 25,000 | gone quiet | 33 | 18 | Give Contact W027-1 a reason to write back: a short note carrying something useful to them. |
| Deal W161 | Founder | Evaluation | 40,000 | gone quiet | 26 | 46 | Give Contact W161-1 a reason to write back: a short note carrying something useful to them. |
| Deal L096 | Rep 1 | Evaluation | 30,000 | gone quiet | 21 | 53 | Give Contact L096-1 a reason to write back: a short note carrying something useful to them. |
| Deal F044 | Rep 2 | Discovery | 16,000 | gone quiet, one thread | 26 | 46 | Give Contact F044-1 a reason to write back: a short note carrying something useful to them. |

## Yellow (2)

| Deal | Owner | Stage | Amount | Flags | Quiet (days) | Close in (days) | Move to suggest |
|---|---|---|---|---|---|---|---|
| Deal W054 | Rep 3 | Evaluation | 28,000 | gone quiet | 14 | 39 | Give Contact W054-1 a reason to write back: a short note carrying something useful to them. |
| Deal L090 | Rep 1 | Discovery | 33,000 | one thread | 6 | 92 | Ask the current contact to bring in a second person; propose a [title]. |

## By stage

| Stage | Deals | Value | Average days in stage |
|---|---|---|---|
| Proposal | 3 | 114,000 | 33 |
| Evaluation | 7 | 202,000 | 31 |
| Discovery | 2 | 49,000 | 16 |

## Closed in the last 7 days

- none recorded

## Three moves for this week

1. Deal L057 (42,000, Rep 1): Give Contact L057-1 a reason to write back: a short note carrying something useful to them.
2. Deal W161 (40,000, Founder): Give Contact W161-1 a reason to write back: a short note carrying something useful to them.
3. Deal L090 (33,000, Rep 1): Ask the current contact to bring in a second person; propose a [title].

Which deals get help, and who gives it, is the person's call (D07).

## What the data could not show

- Deal F044: one thread read from the contact count: engagement not verified
- Deal L090: one thread read from the contact count: engagement not verified

## CRM changes to consider (not made)

- Listed by the skill for the person; any change is made only after the person says yes to that exact change.
