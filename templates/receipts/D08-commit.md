<!-- Template for D08. The agent replaces each section's lines with the evidence and keeps the headings, the "Your decision" line blank and the "Made from" list. Receipts are written to work/receipts/<date>_D08_commit[_<subject>].md and are never overwritten. -->

# Decision receipt D08: The evidence per deal → the number we commit

> Repo evidence scaffold: the evidence pieces cite Frontal sources; this receipt's shape is this repo's, not a Frontal playbook method.

Agent: Deals · Rhythm: Every Monday · Prepared on: <YYYY-MM-DD>

## What changed
- Monday: the number to commit for the period.

## The evidence and its date
- Per open deal: stage, amount, colour, flags, the next step and its date.
- Totals: open value and count; weighted value with its probability source; coverage with the quota; value at risk.
- Movement since last week, or "not available".
- The last committed number in gtm/forecast.md.

## Known
- Totals computed from the deal data, with its date.

## Assumed
- Your stage probabilities, if given (data/stages.csv).

## Options
- Keep the last committed number.
- Commit a new number: yours to name.

## Recommendation
None: no Frontal method sets a commit number, so this receipt shows the figures and names no number. Your number goes into gtm/forecast.md after your yes.

## Your decision
Your decision: (blank: yours to fill)

## Owner and check date
- Owner (proposed): the owner of "Forecast and board memo" in gtm/decision-rights.md
- Check date (proposed): next Monday

## Made from
- Skill(s): forecast, pipeline-review
- Method: The evidence is Frontal's pipeline review; no Frontal method sets a commit number, so this receipt names none.
- Input: data/deals.csv
- Input: data/stages.csv
- Input: data/quota.csv
- Input: gtm/forecast.md
- Input: work/deals/<date>_forecast.md
