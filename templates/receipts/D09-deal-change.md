<!-- Template for D09. The agent replaces each section's lines with the evidence and keeps the headings, the "Your decision" line blank and the "Made from" list. Receipts are written to work/receipts/<date>_D09_deal-change[_<subject>].md and are never overwritten. -->

# Decision receipt D09: A deal changes → step in or reforecast (<deal>)

> Repo evidence scaffold: the evidence pieces cite Frontal sources; this receipt's shape is this repo's, not a Frontal playbook method.

Agent: Deals · Rhythm: When it happens · Prepared on: <YYYY-MM-DD>

## What changed
- Between two reads of this deal, its colour, close date, stage, amount or status changed.

## The evidence and its date
- Each changed field, before and after, with both read dates.
- The new flags and colour, and the move for the main flag.
- Open, weighted and at-risk value before and after; the committed number in gtm/forecast.md.

## Known
- Both reads of the deal and their dates.

## Assumed
- Why it changed, unless the CRM says.

## Options
- Step in: the move.
- Reforecast: you change gtm/forecast.md (it asks).
- Both.
- Leave it.

## Recommendation
The move for the main flag. Reforecasting is left to you.

## Your decision
Your decision: (blank: yours to fill)

## Owner and check date
- Owner (proposed): the deal's owner, for you to confirm
- Check date (proposed): next Monday

## Made from
- Skill(s): pipeline-review, forecast
- Method: The moves are Frontal's pipeline review; the trigger (a change between two reads of the same deal) and the reforecast option are this repo's.
- Input: data/deals.csv
- Input: work/deals/snapshots/<date>_deals.csv
- Input: gtm/forecast.md
