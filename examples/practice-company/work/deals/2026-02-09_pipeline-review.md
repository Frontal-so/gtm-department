# Pipeline review, 2026-02-09 (read only)

> Practice company: fictional practice data. Not a result, not a benchmark.

Made by the Pipeline review skill with `node scripts/gtm.mjs pipeline-review`. Nothing was written to a CRM. Inputs: data/history/2026-02-09_deals.csv, data/stages.csv, gtm/metric-definitions.md, work/deals/snapshots/2026-02-02_deals.csv.

## Headline

- Open pipeline: 393,000 in 12 deal(s).
- Weighted value: 133,650 (stage probabilities from data/stages.csv)
- Coverage: 1.46 times the quota (open value over quota; no target ratio is assumed)
- Risk: 2 Red, 4 Yellow, 6 Green; 136,000 sits in Red and Yellow.
- Movement since the last read: 3 created, 0 moved forward, 0 won, 0 lost
- Limits used: gone quiet at 14 days, close date within 7 days, Red when quiet 21 days, parked past 2 times the usual days. Canvas words: stale = gone quiet or parked; slipping = close date at risk; at risk = Red.

## Red (2)

| Deal | Owner | Stage | Amount | Flags | Quiet (days) | Close in (days) | Move to suggest |
|---|---|---|---|---|---|---|---|
| Deal L031 | Rep 1 | Evaluation | 36,000 | gone quiet, parked in a stage | 31 | 32 | Give Contact L031-1 a reason to write back: a short note carrying something useful to them. |
| Deal F017 | Rep 2 | Evaluation | 15,000 | gone quiet, close date at risk, no real plan | 19 | 4 | Give Contact F017-1 a reason to write back: a short note carrying something useful to them. |

## Yellow (4)

| Deal | Owner | Stage | Amount | Flags | Quiet (days) | Close in (days) | Move to suggest |
|---|---|---|---|---|---|---|---|
| Deal F004 | Rep 2 | Discovery | 22,000 | one thread | 4 | 50 | Ask the current contact to bring in a second person; propose a [title]. |
| Deal F011 | Rep 2 | Proposal | 18,000 | parked in a stage | 6 | 18 | Find out whether the champion is still active: when did you last speak properly? |
| Deal W027 | Founder | Discovery | 25,000 | one thread | 5 | 67 | Ask the current contact to bring in a second person; propose a [title]. |
| Deal F026 | Rep 2 | Discovery | 20,000 | one thread | 4 | 80 | Ask the current contact to bring in a second person; propose a [title]. |

## By stage

| Stage | Deals | Value | Average days in stage |
|---|---|---|---|
| Proposal | 3 | 108,000 | 28 |
| Evaluation | 3 | 81,000 | 40 |
| Discovery | 5 | 144,000 | 9 |
| Negotiation | 1 | 60,000 | 18 |

## Closed in the last 7 days

- none recorded

## Three moves for this week

1. Deal L031 (36,000, Rep 1): Give Contact L031-1 a reason to write back: a short note carrying something useful to them.
2. Deal W027 (25,000, Founder): Ask the current contact to bring in a second person; propose a [title].
3. Deal F004 (22,000, Rep 2): Ask the current contact to bring in a second person; propose a [title].

Which deals get help, and who gives it, is the person's call (D07).

## What the data could not show

- Deal F004: one thread read from the contact count: engagement not verified
- Deal W027: one thread read from the contact count: engagement not verified
- Deal F026: one thread read from the contact count: engagement not verified

## CRM changes to consider (not made)

- Listed by the skill for the person; any change is made only after the person says yes to that exact change.
