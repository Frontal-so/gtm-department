# Pipeline review, 2026-02-16 (read only)

> Practice company: fictional practice data. Not a result, not a benchmark.

Made by the Pipeline review skill with `node scripts/gtm.mjs pipeline-review`. Nothing was written to a CRM. Inputs: data/history/2026-02-16_deals.csv, data/stages.csv, gtm/metric-definitions.md, work/deals/snapshots/2026-02-09_deals.csv.

## Headline

- Open pipeline: 476,000 in 14 deal(s).
- Weighted value: 151,700 (stage probabilities from data/stages.csv)
- Coverage: 1.76 times the quota (open value over quota; no target ratio is assumed)
- Risk: 0 Red, 9 Yellow, 5 Green; 279,000 sits in Red and Yellow.
- Movement since the last read: 3 created, 1 moved forward, 0 won, 1 lost
- Limits used: gone quiet at 14 days, close date within 7 days, Red when quiet 21 days, parked past 2 times the usual days. Canvas words: stale = gone quiet or parked; slipping = close date at risk; at risk = Red.

## Red (0)

- none

## Yellow (9)

| Deal | Owner | Stage | Amount | Flags | Quiet (days) | Close in (days) | Move to suggest |
|---|---|---|---|---|---|---|---|
| Deal L031 | Rep 1 | Evaluation | 36,000 | parked in a stage | 4 | 25 | Find out whether the champion is still active: when did you last speak properly? |
| Deal F004 | Rep 2 | Discovery | 22,000 | one thread | 11 | 43 | Ask the current contact to bring in a second person; propose a [title]. |
| Deal F011 | Rep 2 | Proposal | 18,000 | parked in a stage | 13 | 11 | Find out whether the champion is still active: when did you last speak properly? |
| Deal W003 | Founder | Negotiation | 60,000 | parked in a stage | 12 | 4 | Find out whether the champion is still active: when did you last speak properly? |
| Deal W027 | Founder | Discovery | 25,000 | one thread | 12 | 60 | Ask the current contact to bring in a second person; propose a [title]. |
| Deal F026 | Rep 2 | Discovery | 20,000 | one thread | 6 | 73 | Ask the current contact to bring in a second person; propose a [title]. |
| Deal W054 | Rep 3 | Discovery | 28,000 | one thread | 7 | 81 | Ask the current contact to bring in a second person; propose a [title]. |
| Deal W161 | Founder | Discovery | 40,000 | one thread | 4 | 88 | Ask the current contact to bring in a second person; propose a [title]. |
| Deal L096 | Rep 1 | Discovery | 30,000 | one thread | 3 | 95 | Ask the current contact to bring in a second person; propose a [title]. |

## By stage

| Stage | Deals | Value | Average days in stage |
|---|---|---|---|
| Negotiation | 2 | 108,000 | 16 |
| Evaluation | 2 | 66,000 | 52 |
| Proposal | 2 | 60,000 | 35 |
| Discovery | 8 | 242,000 | 12 |

## Closed in the last 7 days

- Deal F017: lost (With three sites our planners can still do it by hand. Come back when we pass five sites.)

## Three moves for this week

1. Deal W003 (60,000, Founder): Find out whether the champion is still active: when did you last speak properly?
2. Deal W161 (40,000, Founder): Ask the current contact to bring in a second person; propose a [title].
3. Deal L031 (36,000, Rep 1): Find out whether the champion is still active: when did you last speak properly?

Which deals get help, and who gives it, is the person's call (D07).

## What the data could not show

- Deal F004: one thread read from the contact count: engagement not verified
- Deal W027: one thread read from the contact count: engagement not verified
- Deal F026: one thread read from the contact count: engagement not verified
- Deal W054: one thread read from the contact count: engagement not verified
- Deal W161: one thread read from the contact count: engagement not verified
- Deal L096: one thread read from the contact count: engagement not verified

## CRM changes to consider (not made)

- Listed by the skill for the person; any change is made only after the person says yes to that exact change.
