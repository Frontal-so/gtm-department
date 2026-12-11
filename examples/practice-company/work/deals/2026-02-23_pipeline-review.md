# Pipeline review, 2026-02-23 (read only)

> Practice company: fictional practice data. Not a result, not a benchmark.

Made by the Pipeline review skill with `node scripts/gtm.mjs pipeline-review`. Nothing was written to a CRM. Inputs: data/history/2026-02-23_deals.csv, data/stages.csv, gtm/metric-definitions.md, work/deals/snapshots/2026-02-16_deals.csv.

## Headline

- Open pipeline: 476,000 in 14 deal(s).
- Weighted value: 159,050 (stage probabilities from data/stages.csv)
- Coverage: 1.76 times the quota (open value over quota; no target ratio is assumed)
- Risk: 4 Red, 5 Yellow, 5 Green; 301,000 sits in Red and Yellow.
- Movement since the last read: 0 created, 2 moved forward, 0 won, 0 lost
- Limits used: gone quiet at 14 days, close date within 7 days, Red when quiet 21 days, parked past 2 times the usual days. Canvas words: stale = gone quiet or parked; slipping = close date at risk; at risk = Red.

## Red (4)

| Deal | Owner | Stage | Amount | Flags | Quiet (days) | Close in (days) | Move to suggest |
|---|---|---|---|---|---|---|---|
| Deal L057 | Rep 1 | Proposal | 42,000 | gone quiet, parked in a stage | 18 | 18 | Give Contact L057-1 a reason to write back: a short note carrying something useful to them. |
| Deal F011 | Rep 2 | Proposal | 18,000 | gone quiet, close date at risk, parked in a stage | 20 | 4 | Give Contact F011-1 a reason to write back: a short note carrying something useful to them. |
| Deal W003 | Founder | Negotiation | 60,000 | gone quiet, close date at risk, parked in a stage | 19 | -3 | Give Contact W003-1 a reason to write back: a short note carrying something useful to them. |
| Deal W027 | Founder | Discovery | 25,000 | gone quiet, one thread | 19 | 53 | Give Contact W027-1 a reason to write back: a short note carrying something useful to them. |

## Yellow (5)

| Deal | Owner | Stage | Amount | Flags | Quiet (days) | Close in (days) | Move to suggest |
|---|---|---|---|---|---|---|---|
| Deal L031 | Rep 1 | Evaluation | 36,000 | parked in a stage | 11 | 18 | Find out whether the champion is still active: when did you last speak properly? |
| Deal W006 | Rep 2 | Evaluation | 30,000 | gone quiet | 17 | 25 | Give Contact W006-1 a reason to write back: a short note carrying something useful to them. |
| Deal F026 | Rep 2 | Discovery | 20,000 | one thread | 13 | 66 | Ask the current contact to bring in a second person; propose a [title]. |
| Deal W161 | Founder | Discovery | 40,000 | one thread | 11 | 81 | Ask the current contact to bring in a second person; propose a [title]. |
| Deal L096 | Rep 1 | Discovery | 30,000 | one thread | 10 | 88 | Ask the current contact to bring in a second person; propose a [title]. |

## By stage

| Stage | Deals | Value | Average days in stage |
|---|---|---|---|
| Negotiation | 2 | 108,000 | 23 |
| Evaluation | 4 | 115,000 | 33 |
| Proposal | 2 | 60,000 | 42 |
| Discovery | 6 | 193,000 | 15 |

## Closed in the last 7 days

- none recorded

## Three moves for this week

1. Deal W003 (60,000, Founder): Give Contact W003-1 a reason to write back: a short note carrying something useful to them.
2. Deal L057 (42,000, Rep 1): Give Contact L057-1 a reason to write back: a short note carrying something useful to them.
3. Deal W161 (40,000, Founder): Ask the current contact to bring in a second person; propose a [title].

Which deals get help, and who gives it, is the person's call (D07).

## What the data could not show

- Deal W027: one thread read from the contact count: engagement not verified
- Deal F026: one thread read from the contact count: engagement not verified
- Deal W161: one thread read from the contact count: engagement not verified
- Deal L096: one thread read from the contact count: engagement not verified

## CRM changes to consider (not made)

- Listed by the skill for the person; any change is made only after the person says yes to that exact change.
