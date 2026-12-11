# Pipeline review, 2026-03-09 (read only)

> Practice company: fictional practice data. Not a result, not a benchmark.

Made by the Pipeline review skill with `node scripts/gtm.mjs pipeline-review`. Nothing was written to a CRM. Inputs: data/history/2026-03-09_deals.csv, data/stages.csv, gtm/metric-definitions.md, work/deals/snapshots/2026-03-02_deals.csv.

## Headline

- Open pipeline: 436,000 in 14 deal(s).
- Weighted value: 126,100 (stage probabilities from data/stages.csv)
- Coverage: 1.61 times the quota (open value over quota; no target ratio is assumed)
- Risk: 6 Red, 4 Yellow, 4 Green; 294,000 sits in Red and Yellow.
- Movement since the last read: 2 created, 2 moved forward, 1 won, 0 lost
- Limits used: gone quiet at 14 days, close date within 7 days, Red when quiet 21 days, parked past 2 times the usual days. Canvas words: stale = gone quiet or parked; slipping = close date at risk; at risk = Red.

## Red (6)

| Deal | Owner | Stage | Amount | Flags | Quiet (days) | Close in (days) | Move to suggest |
|---|---|---|---|---|---|---|---|
| Deal L012 | Rep 1 | Negotiation | 48,000 | gone quiet, close date at risk, parked in a stage | 17 | 4 | Give Contact L012-1 a reason to write back: a short note carrying something useful to them. |
| Deal L031 | Rep 1 | Evaluation | 36,000 | gone quiet, close date at risk, parked in a stage | 25 | 4 | Give Contact L031-1 a reason to write back: a short note carrying something useful to them. |
| Deal L057 | Rep 1 | Proposal | 42,000 | gone quiet, close date at risk, parked in a stage | 32 | 4 | Give Contact L057-1 a reason to write back: a short note carrying something useful to them. |
| Deal F004 | Rep 2 | Evaluation | 22,000 | gone quiet | 21 | 22 | Give Contact F004-1 a reason to write back: a short note carrying something useful to them. |
| Deal F026 | Rep 2 | Discovery | 20,000 | gone quiet, parked in a stage, one thread | 27 | 52 | Give Contact F026-1 a reason to write back: a short note carrying something useful to them. |
| Deal L096 | Rep 1 | Discovery | 30,000 | gone quiet, one thread | 24 | 74 | Give Contact L096-1 a reason to write back: a short note carrying something useful to them. |

## Yellow (4)

| Deal | Owner | Stage | Amount | Flags | Quiet (days) | Close in (days) | Move to suggest |
|---|---|---|---|---|---|---|---|
| Deal W006 | Rep 2 | Evaluation | 30,000 | parked in a stage | 3 | 11 | Find out whether the champion is still active: when did you last speak properly? |
| Deal W054 | Rep 3 | Discovery | 28,000 | gone quiet | 18 | 60 | Give Contact W054-1 a reason to write back: a short note carrying something useful to them. |
| Deal F044 | Rep 2 | Discovery | 16,000 | one thread | 5 | 67 | Ask the current contact to bring in a second person; propose a [title]. |
| Deal W064 | Rep 3 | Discovery | 22,000 | one thread | 4 | 81 | Ask the current contact to bring in a second person; propose a [title]. |

## By stage

| Stage | Deals | Value | Average days in stage |
|---|---|---|---|
| Negotiation | 1 | 48,000 | 28 |
| Evaluation | 7 | 230,000 | 30 |
| Proposal | 1 | 42,000 | 49 |
| Discovery | 5 | 116,000 | 19 |

## Closed in the last 7 days

- Deal W003: won

## Three moves for this week

1. Deal L012 (48,000, Rep 1): Give Contact L012-1 a reason to write back: a short note carrying something useful to them.
2. Deal L057 (42,000, Rep 1): Give Contact L057-1 a reason to write back: a short note carrying something useful to them.
3. Deal L031 (36,000, Rep 1): Give Contact L031-1 a reason to write back: a short note carrying something useful to them.

Which deals get help, and who gives it, is the person's call (D07).

## What the data could not show

- Deal F026: one thread read from the contact count: engagement not verified
- Deal L096: one thread read from the contact count: engagement not verified
- Deal F044: one thread read from the contact count: engagement not verified
- Deal W064: one thread read from the contact count: engagement not verified

## CRM changes to consider (not made)

- Listed by the skill for the person; any change is made only after the person says yes to that exact change.
