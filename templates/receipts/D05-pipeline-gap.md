<!-- Template for D05. The agent replaces each section's lines with the evidence and keeps the headings, the "Your decision" line blank and the "Made from" list. Receipts are written to work/receipts/<date>_D05_pipeline-gap[_<subject>].md and are never overwritten. -->

# Decision receipt D05: A pipeline gap memo → the move and its owner

> Repo evidence scaffold: the evidence pieces cite Frontal sources; this receipt's shape is this repo's, not a Frontal playbook method.

Agent: Outbound · Rhythm: Every Monday · Prepared on: <YYYY-MM-DD>

## What changed
- Monday: where pipeline falls short of the target, by segment, since last Monday's memo.

## The evidence and its date
- The target per segment (the plan in gtm/forecast.md) or the quota (data/quota.csv, for coverage only).
- Open pipeline value and count by segment and by source (a campaign or other), from data/deals.csv or the CRM connector's read calls, with the date read.
- The gap per segment where a target exists; movement since last Monday.
- The outbound picture per segment: campaigns and their state, last 7 days sent and the bounce verdict, the latest placement, lists cleared or not, segments with no live campaign.
- "Not available" with the reason for anything missing.

## Known
- Figures read from the files above, each with its file and date.

## Assumed
- Any figure the memo could not read, named.

## Options
- Up to three moves, each tied to the skill that would carry it out (a campaign for an under-covered segment, a list refilled, a stopped campaign through D04, call blocks for top accounts), each with its evidence line and a suggested owner.

## Recommendation
The move that closes the largest gap with the evidence on hand. Which move, and who owns it, is yours.

## Your decision
Your decision: (blank: yours to fill)

## Owner and check date
- Owner (proposed): the owner of each move, from data/campaigns.csv or data/deals.csv, for you to confirm
- Check date (proposed): next Monday

## Made from
- Skill(s): campaign-builder, deliverability, inbox-test, verify, pipeline-review, account-math
- Method: Built on Frontal's read-only pipeline review (weekly, coverage only with a quota, three moves); the Monday gap memo and an owner per move are this repo's.
- Input: gtm/forecast.md
- Input: data/quota.csv
- Input: data/deals.csv
- Input: data/campaigns.csv
- Input: data/sends.csv
- Input: work/state/gates.json
- Input: work/deals/<date>_pipeline-review.md
