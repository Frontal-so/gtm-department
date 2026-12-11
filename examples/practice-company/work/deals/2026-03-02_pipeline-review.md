# Pipeline review, 2026-03-02 (read only)

> Practice company: fictional practice data. Not a result, not a benchmark.

Made by the Pipeline review skill with `node scripts/gtm.mjs pipeline-review`. Nothing was written to a CRM. Inputs: data/history/2026-03-02_deals.csv, data/stages.csv, gtm/metric-definitions.md, work/deals/snapshots/2026-02-23_deals.csv.

## Headline

- Open pipeline: 458,000 in 13 deal(s).
- Weighted value: 153,800 (stage probabilities from data/stages.csv)
- Coverage: 1.70 times the quota (open value over quota; no target ratio is assumed)
- Risk: 6 Red, 3 Yellow, 4 Green; 328,000 sits in Red and Yellow.
- Movement since the last read: 0 created, 1 moved forward, 1 won, 0 lost
- Limits used: gone quiet at 14 days, close date within 7 days, Red when quiet 21 days, parked past 2 times the usual days. Canvas words: stale = gone quiet or parked; slipping = close date at risk; at risk = Red.

## Red (6)

| Deal | Owner | Stage | Amount | Flags | Quiet (days) | Close in (days) | Move to suggest |
|---|---|---|---|---|---|---|---|
| Deal L031 | Rep 1 | Evaluation | 36,000 | gone quiet, parked in a stage | 18 | 11 | Give Contact L031-1 a reason to write back: a short note carrying something useful to them. |
| Deal L057 | Rep 1 | Proposal | 42,000 | gone quiet, parked in a stage | 25 | 11 | Give Contact L057-1 a reason to write back: a short note carrying something useful to them. |
| Deal W006 | Rep 2 | Evaluation | 30,000 | gone quiet, parked in a stage | 24 | 18 | Give Contact W006-1 a reason to write back: a short note carrying something useful to them. |
| Deal F026 | Rep 2 | Discovery | 20,000 | gone quiet, one thread | 20 | 59 | Give Contact F026-1 a reason to write back: a short note carrying something useful to them. |
| Deal W161 | Founder | Discovery | 40,000 | gone quiet, one thread | 18 | 74 | Give Contact W161-1 a reason to write back: a short note carrying something useful to them. |
| Deal L096 | Rep 1 | Discovery | 30,000 | gone quiet, one thread | 17 | 81 | Give Contact L096-1 a reason to write back: a short note carrying something useful to them. |

## Yellow (3)

| Deal | Owner | Stage | Amount | Flags | Quiet (days) | Close in (days) | Move to suggest |
|---|---|---|---|---|---|---|---|
| Deal L012 | Rep 1 | Negotiation | 48,000 | parked in a stage | 10 | 11 | Find out whether the champion is still active: when did you last speak properly? |
| Deal F004 | Rep 2 | Evaluation | 22,000 | gone quiet | 14 | 29 | Give Contact F004-1 a reason to write back: a short note carrying something useful to them. |
| Deal W003 | Founder | Negotiation | 60,000 | parked in a stage | 7 | 4 | Find out whether the champion is still active: when did you last speak properly? |

## By stage

| Stage | Deals | Value | Average days in stage |
|---|---|---|---|
| Negotiation | 2 | 108,000 | 30 |
| Evaluation | 5 | 140,000 | 33 |
| Proposal | 1 | 42,000 | 42 |
| Discovery | 5 | 168,000 | 21 |

## Closed in the last 7 days

- Deal F011: won

## Three moves for this week

1. Deal W003 (60,000, Founder): Find out whether the champion is still active: when did you last speak properly?
2. Deal L012 (48,000, Rep 1): Find out whether the champion is still active: when did you last speak properly?
3. Deal L057 (42,000, Rep 1): Give Contact L057-1 a reason to write back: a short note carrying something useful to them.

Which deals get help, and who gives it, is the person's call (D07).

## What the data could not show

- Deal F026: one thread read from the contact count: engagement not verified
- Deal W161: one thread read from the contact count: engagement not verified
- Deal L096: one thread read from the contact count: engagement not verified

## CRM changes to consider (not made)

- Listed by the skill for the person; any change is made only after the person says yes to that exact change.
