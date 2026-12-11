# Pipeline review, 2026-03-16 (read only)

> Practice company: fictional practice data. Not a result, not a benchmark.

Made by the Pipeline review skill with `node scripts/gtm.mjs pipeline-review`. Nothing was written to a CRM. Inputs: data/history/2026-03-16_deals.csv, data/stages.csv, gtm/metric-definitions.md, work/deals/snapshots/2026-03-09_deals.csv.

## Headline

- Open pipeline: 396,000 in 13 deal(s).
- Weighted value: 124,100 (stage probabilities from data/stages.csv)
- Coverage: 1.47 times the quota (open value over quota; no target ratio is assumed)
- Risk: 3 Red, 7 Yellow, 3 Green; 304,000 sits in Red and Yellow.
- Movement since the last read: 0 created, 2 moved forward, 0 won, 1 lost
- Limits used: gone quiet at 14 days, close date within 7 days, Red when quiet 21 days, parked past 2 times the usual days. Canvas words: stale = gone quiet or parked; slipping = close date at risk; at risk = Red.

## Red (3)

| Deal | Owner | Stage | Amount | Flags | Quiet (days) | Close in (days) | Move to suggest |
|---|---|---|---|---|---|---|---|
| Deal L012 | Rep 1 | Negotiation | 44,000 | close date at risk, parked in a stage | 5 | -3 | Agree a written list of remaining steps with the buyer, ending on a new date. |
| Deal F026 | Rep 2 | Discovery | 20,000 | gone quiet, parked in a stage, one thread | 34 | 45 | Give Contact F026-1 a reason to write back: a short note carrying something useful to them. |
| Deal W054 | Rep 3 | Discovery | 28,000 | gone quiet, parked in a stage | 25 | 53 | Give Contact W054-1 a reason to write back: a short note carrying something useful to them. |

## Yellow (7)

| Deal | Owner | Stage | Amount | Flags | Quiet (days) | Close in (days) | Move to suggest |
|---|---|---|---|---|---|---|---|
| Deal L057 | Rep 1 | Proposal | 42,000 | parked in a stage | 7 | 45 | Find out whether the champion is still active: when did you last speak properly? |
| Deal W006 | Rep 2 | Evaluation | 30,000 | parked in a stage | 4 | 39 | Find out whether the champion is still active: when did you last speak properly? |
| Deal L044 | Rep 1 | Evaluation | 27,000 | gone quiet | 14 | 30 | Give Contact L044-1 a reason to write back: a short note carrying something useful to them. |
| Deal W031 | Founder | Evaluation | 50,000 | gone quiet | 14 | 45 | Give Contact W031-1 a reason to write back: a short note carrying something useful to them. |
| Deal W027 | Founder | Evaluation | 25,000 | gone quiet | 19 | 32 | Give Contact W027-1 a reason to write back: a short note carrying something useful to them. |
| Deal F044 | Rep 2 | Discovery | 16,000 | one thread | 12 | 60 | Ask the current contact to bring in a second person; propose a [title]. |
| Deal W064 | Rep 3 | Discovery | 22,000 | one thread | 11 | 74 | Ask the current contact to bring in a second person; propose a [title]. |

## By stage

| Stage | Deals | Value | Average days in stage |
|---|---|---|---|
| Negotiation | 1 | 44,000 | 35 |
| Proposal | 2 | 64,000 | 32 |
| Evaluation | 6 | 202,000 | 23 |
| Discovery | 4 | 86,000 | 24 |

## Closed in the last 7 days

- Deal L031: lost (The person running the trial left the company and nobody else had time to finish it.)

## Three moves for this week

1. Deal W031 (50,000, Founder): Give Contact W031-1 a reason to write back: a short note carrying something useful to them.
2. Deal L012 (44,000, Rep 1): Agree a written list of remaining steps with the buyer, ending on a new date.
3. Deal L057 (42,000, Rep 1): Find out whether the champion is still active: when did you last speak properly?

Which deals get help, and who gives it, is the person's call (D07).

## What the data could not show

- Deal F026: one thread read from the contact count: engagement not verified
- Deal F044: one thread read from the contact count: engagement not verified
- Deal W064: one thread read from the contact count: engagement not verified

## CRM changes to consider (not made)

- Listed by the skill for the person; any change is made only after the person says yes to that exact change.
