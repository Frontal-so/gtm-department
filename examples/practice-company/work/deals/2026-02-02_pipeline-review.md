# Pipeline review, 2026-02-02 (read only)

> Practice company: fictional practice data. Not a result, not a benchmark.

Made by the Pipeline review skill with `node scripts/gtm.mjs pipeline-review`. Nothing was written to a CRM. Inputs: data/history/2026-02-02_deals.csv, data/stages.csv, gtm/metric-definitions.md.

## Headline

- Open pipeline: 298,000 in 9 deal(s).
- Weighted value: 124,150 (stage probabilities from data/stages.csv)
- Coverage: 1.10 times the quota (open value over quota; no target ratio is assumed)
- Risk: 2 Red, 4 Yellow, 3 Green; 148,000 sits in Red and Yellow.
- Movement since the last read: not available: no earlier snapshot or stage history.
- Limits used: gone quiet at 14 days, close date within 7 days, Red when quiet 21 days, parked past 2 times the usual days. Canvas words: stale = gone quiet or parked; slipping = close date at risk; at risk = Red.

## Red (2)

| Deal | Owner | Stage | Amount | Flags | Quiet (days) | Close in (days) | Move to suggest |
|---|---|---|---|---|---|---|---|
| Deal L031 | Rep 1 | Evaluation | 36,000 | gone quiet, parked in a stage | 24 | 39 | Give Contact L031-1 a reason to write back: a short note carrying something useful to them. |
| Deal F011 | Rep 2 | Proposal | 18,000 | close date at risk, no real plan | 7 | -3 | Agree a written list of remaining steps with the buyer, ending on a new date. |

## Yellow (4)

| Deal | Owner | Stage | Amount | Flags | Quiet (days) | Close in (days) | Move to suggest |
|---|---|---|---|---|---|---|---|
| Deal F004 | Rep 2 | Discovery | 22,000 | one thread | 3 | 57 | Ask the current contact to bring in a second person; propose a [title]. |
| Deal F017 | Rep 2 | Evaluation | 15,000 | no real plan | 12 | 11 | Put a [meeting type] in the calendar for [date]. |
| Deal W006 | Rep 2 | Evaluation | 30,000 | gone quiet | 17 | 46 | Give Contact W006-1 a reason to write back: a short note carrying something useful to them. |
| Deal L044 | Rep 1 | Discovery | 27,000 | one thread | 3 | 72 | Ask the current contact to bring in a second person; propose a [title]. |

## By stage

| Stage | Deals | Value | Average days in stage |
|---|---|---|---|
| Proposal | 3 | 108,000 | 21 |
| Evaluation | 3 | 81,000 | 33 |
| Discovery | 2 | 49,000 | 9 |
| Negotiation | 1 | 60,000 | 11 |

## Closed in the last 7 days

- Deal W014: won

## Three moves for this week

1. Deal L031 (36,000, Rep 1): Give Contact L031-1 a reason to write back: a short note carrying something useful to them.
2. Deal W006 (30,000, Rep 2): Give Contact W006-1 a reason to write back: a short note carrying something useful to them.
3. Deal L044 (27,000, Rep 1): Ask the current contact to bring in a second person; propose a [title].

Which deals get help, and who gives it, is the person's call (D07).

## What the data could not show

- Deal F004: one thread read from the contact count: engagement not verified
- Deal L044: one thread read from the contact count: engagement not verified

## CRM changes to consider (not made)

- Listed by the skill for the person; any change is made only after the person says yes to that exact change.
