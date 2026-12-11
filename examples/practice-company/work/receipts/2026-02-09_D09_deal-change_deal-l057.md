# Decision receipt D09: A deal changes → step in or reforecast (Deal L057)

> Practice company: fictional practice data. Not a result, not a benchmark.

> Repo evidence scaffold: the evidence pieces cite Frontal sources; this receipt's shape is this repo's, not a Frontal playbook method.

Agent: Deals · Rhythm: When it happens · Prepared on: 2026-02-09

## What changed
- Deal L057 (Rep 1, logistics, 42,000, Proposal) changed between the Monday reads of 2026-02-02 and 2026-02-09: its close date moved from 2026-02-10 to 2026-03-13, 31 days later and still inside 2026-Q1.

## The evidence and its date
- Close date: 2026-02-10 (read 2026-02-02, work/deals/snapshots/2026-02-02_deals.csv) to 2026-03-13 (read 2026-02-09, work/deals/snapshots/2026-02-09_deals.csv).
- Next step: "Proposal review with finance on 2026-02-03" to "Finance asked to wait for the budget review on 2026-03-06". Last activity: 2026-01-28 to 2026-02-05. Last topic: "proposal sent" to "budget review".
- Unchanged: stage Proposal (since 2026-01-19), amount 42,000, 2 contacts, status open.
- Flags and colour on 2026-02-09: none, Green (work/deals/2026-02-09_pipeline-review.md), so the review suggests no move for it. It has been in Proposal 21 days against the usual 14 (data/stages.csv); it counts as parked from 2026-02-17, past twice the usual days.
- Its weight: 42,000 at the Proposal probability of 0.50, 21,000 weighted, at both reads; inside 2026-Q1 at both reads.
- The whole pipeline: open 298,000, weighted 124,150, at risk 148,000 on 2026-02-02; open 393,000, weighted 133,650, at risk 136,000 on 2026-02-09 (3 deals created, none won or lost between the reads).
- The committed number in gtm/forecast.md: 230,000 for 2026-Q1, committed on 2026-02-02.

## Known
- Both reads of the deal and their dates, from the Monday exports of 2026-02-02 and 2026-02-09.
- The reason as the deal record states it: finance asked to wait for the budget review on 2026-03-06.

## Assumed
- That the deal closes after that budget review, by the new close date: the record gives the date, not the budget's outcome.
- The stage probability of 0.50 is the practice owner's estimate (gtm/assumptions.md).

## Options
- Step in: agree a written list of the remaining steps with the buyer up to the budget review of 2026-03-06, ending on the new close date (the review's move for a close date at risk).
- Reforecast: you change the committed number in gtm/forecast.md (it asks). The deal stays inside the quarter, so the commit is not touched by the date alone.
- Both.
- Leave it: read it again next Monday.

## Recommendation
No flag on this read, so no move is required; if you step in, the written list of remaining steps fits a deal waiting on a budget review. Reforecasting is left to you.

## Your decision
Your decision: (blank: yours to fill)

## Owner and check date
- Owner (proposed): Rep 1 (the deal's owner), for the practice owner to confirm
- Check date (proposed): 2026-02-16

## Made from
- Skill(s): pipeline-review, forecast (node scripts/gtm.mjs pipeline-review, two Monday reads)
- Method: The moves are Frontal's pipeline review; the trigger (a change between two reads of the same deal) and the reforecast option are this repo's.
- Input: data/history/2026-02-09_deals.csv
- Input: work/deals/snapshots/2026-02-02_deals.csv
- Input: work/deals/snapshots/2026-02-09_deals.csv
- Input: work/deals/2026-02-02_pipeline-review.md
- Input: work/deals/2026-02-09_pipeline-review.md
- Input: data/stages.csv
- Input: gtm/forecast.md
