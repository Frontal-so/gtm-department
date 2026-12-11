<!-- Template for D07. The agent replaces each section's lines with the evidence and keeps the headings, the "Your decision" line blank and the "Made from" list. Receipts are written to work/receipts/<date>_D07_deal-help[_<subject>].md and are never overwritten. -->

# Decision receipt D07: Deal exceptions → which deals get help

Agent: Deals · Rhythm: Every Monday · Prepared on: <YYYY-MM-DD>

## What changed
- Monday: the open deals flagged stale, slipping or at risk.

## The evidence and its date
- Per Red or Yellow deal: amount, owner, stage, the flags with the exact days quiet, close date, days in stage (or "not available"), contacts, the next step text, its move.
- The date of the deal data (the export date, or the time of the CRM read).
- Value in Red and Yellow.

## Known
- Fields read from the deal data.

## Assumed
- "Not available" fields, named.

## Options
- Per deal: its flag's move, or none.

## Recommendation
The three moves that protect the most value. Who gives the help is yours.

## Your decision
Your decision: (blank: yours to fill)

## Owner and check date
- Owner (proposed): each deal's owner, for you to confirm
- Check date (proposed): next Monday

## Made from
- Skill(s): pipeline-review, single-threaded, forecast
- Method: Frontal's pipeline review: the exception list and the three moves that protect the most value.
- Input: data/deals.csv
- Input: data/deal-contacts.csv
- Input: data/stages.csv
- Input: gtm/metric-definitions.md
- Input: work/deals/<date>_pipeline-review.md
