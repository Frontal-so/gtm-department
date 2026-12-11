<!-- Template for D10. The agent replaces each section's lines with the evidence and keeps the headings, the "Your decision" line blank and the "Made from" list. Receipts are written to work/receipts/<date>_D10_win-loss[_<subject>].md and are never overwritten. -->

# Decision receipt D10: A win or a loss → one change to ICP or message (<deal>)

Agent: Deals · Rhythm: When it happens · Prepared on: <YYYY-MM-DD>

## What changed
- This deal closed, won or lost.

## The evidence and its date
- Deal, segment, amount, won or lost, the closed date; the reason in the buyer's words; the stage reached; days from created to closed; contacts on the deal.
- The campaign or signal it came from, when known; the gtm/icp.md rule it met.

## Known
- The recorded reason and the deal fields.

## Assumed
- That one deal says something general: it is one data point.

## Options
- One change to the ICP (an accept or reject rule, or a scoring weight).
- One change to the message (an objection to answer).
- No change.

## Recommendation
One candidate change, marked as a hypothesis, carried into the next segment review (D01). Any ICP edit asks you and voids the agreement.

## Your decision
Your decision: (blank: yours to fill)

## Owner and check date
- Owner (proposed): you
- Check date (proposed): the next segment review (D01)

## Made from
- Skill(s): lost-deals, pipeline-review
- Method: The recorded win or loss reason is Frontal's; one change at a time is Frontal's rule for campaign tests, carried to deals by this repo.
- Input: data/deals.csv
- Input: data/changes.csv
- Input: gtm/icp.md
