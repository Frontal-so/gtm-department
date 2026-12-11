<!-- Template for D11. The agent replaces each section's lines with the evidence and keeps the headings, the "Your decision" line blank and the "Made from" list. Receipts are written to work/receipts/<date>_D11_channels[_<subject>].md and are never overwritten. -->

# Decision receipt D11: Channel results → scale, fix or stop

> Repo evidence scaffold: the evidence pieces cite Frontal sources; this receipt's shape is this repo's, not a Frontal playbook method.

Agent: Content & ads · Rhythm: Every month · Prepared on: <YYYY-MM-DD>

## What changed
- The month closed: results by channel.

## The evidence and its date
- Per channel for the month: campaigns run; sends; positive replies and the positive reply rate, flagged under 500 sends; the day-21 outcomes (keep, change, stop, too small); test verdicts.
- Spend and cost per positive reply only where you recorded spend (data/channel-costs.csv).

## Known
- Campaign verdicts already made under Frontal's campaign rules, rolled up.

## Assumed
- Each channel with no Frontal rule shows figures only, and is named here.

## Options
- Scale, fix or stop, per channel.

## Recommendation
Per channel, the campaign-level rule behind each line; no channel threshold is set.

## Your decision
Your decision: (blank: yours to fill)

## Owner and check date
- Owner (proposed): you
- Check date (proposed): next month's channel review

## Made from
- Skill(s): real-reply-rate, campaign-retro, test-verdict
- Method: A monthly roll-up by channel of campaign verdicts made under Frontal's campaign rules; no Frontal rule exists at channel level, so none is set.
- Input: data/campaigns.csv
- Input: data/sends.csv
- Input: work/replies-meetings/first-replies.csv
- Input: work/reporting-ops/retros/
- Input: data/experiments.csv
- Input: data/channel-costs.csv
