<!-- Template for D02. The agent replaces each section's lines with the evidence and keeps the headings, the "Your decision" line blank and the "Made from" list. Receipts are written to work/receipts/<date>_D02_quarter-plan[_<subject>].md and are never overwritten. -->

# Decision receipt D02: Three scenarios → the quarter's plan

Agent: Market & ICP · Rhythm: Every quarter · Prepared on: <YYYY-MM-DD>

## What changed
- A new quarter starts (first Monday of the quarter): the plan for it needs a decision.

## The evidence and its date
- The goal, the period and the average deal value (gtm/forecast.md, data/deals.csv).
- Three rate sets: base, your current rates; low and high, the lowest and highest rate per step across your own past periods (data/funnel-rates.csv). With one period only, you give low and high; blank until then.
- Per scenario, the whole chain: accounts needed, accounts on hand by tier, the gap.
- Coverage only when a quota is given; weighted value only when stage probabilities are given.
- The latest segment review (D01) and its decision.

## Known
- Your own rates with their periods; accounts on hand from the latest scoring.

## Assumed
- Every rate marked assumed in gtm/assumptions.md, by name.

## Options
- Low: the plan on your lowest rates.
- Base: the plan on your current rates.
- High: the plan on your highest rates.
- 3 to 5 hypotheses for the quarter, to test with Experiments.

## Recommendation
The scenario the evidence leans to, and why. The plan you choose goes into gtm/forecast.md only with your yes.

## Your decision
Your decision: (blank: yours to fill)

## Owner and check date
- Owner (proposed): you
- Check date (proposed): the next quarterly review

## Made from
- Skill(s): account-math, account-scoring
- Method: Frontal's account math chain, run on three rate sets from your own past periods; the three-scenario rule is this repo's.
- Input: gtm/forecast.md
- Input: data/quota.csv
- Input: data/funnel-rates.csv
- Input: data/deals.csv
- Input: work/market-icp/accounts-scored.csv
- Input: gtm/assumptions.md
- Input: work/market-icp/scenarios/<YYYY-Qn>.md
