<!-- Template for D01. The agent replaces each section's lines with the evidence and keeps the headings, the "Your decision" line blank and the "Made from" list. Receipts are written to work/receipts/<date>_D01_segments[_<subject>].md and are never overwritten. -->

# Decision receipt D01: Wins and losses by segment → expand, hold or drop

Agent: Market & ICP · Rhythm: Every month · Prepared on: <YYYY-MM-DD>

## What changed
- The month closed: per segment, the results since the last segment review, and any segment whose rate moved against your agreed baseline.

## The evidence and its date
- The window (from the start of the quarter to the month's end, `node scripts/gtm.mjs segments --month <YYYY-MM>`) and the date each file was read.
- Per segment: accounts by fit tier; accounts loaded on the campaigns' send-ready lists; sends; positive replies and the positive reply rate; meetings held; opportunities; deals won and lost, each loss with its reason; win rate; average deal value; days to close.
- Your agreed baseline positive reply rate (gtm/metric-definitions.md, the one the day-21 retro reads), and the all-segment rate beside it.
- "Unknown" wherever a figure is missing, never an estimate.

## Known
- Counts read from the files above, with their dates.

## Assumed
- Any rate under 500 sends: read, not decided on (small sample).
- A confidence label per segment: observed (one campaign, under 500 sends) or validated (two campaigns or more, or 500 sends or more); proven only when you say the result has held review after review.

## Options
- Expand: the segment's rate is at 2x the baseline or more, at 500 sends or more.
- Hold: in between, or too small a sample.
- Drop: under 50% of the baseline, at 500 sends or more.
- Each segment ends on a "next time" line: keep, change or drop, and exactly what.

## Recommendation
Per segment, the option its numbers meet, or "insufficient sample, read again next month". Expanding or dropping a segment is an edit to gtm/icp.md, which asks you and voids the ICP agreement.

## Your decision
Your decision: (blank: yours to fill)

## Owner and check date
- Owner (proposed): you
- Check date (proposed): next month's segment review

## Made from
- Skill(s): icp-rules, account-scoring
- Method: A composition of Frontal pieces: the campaign keep and stop rule (2x and under 50% of the baseline) and the 500-send floor (cited in Campaign retro), applied here per segment; the segment review itself is this repo's.
- Input: data/deals.csv
- Input: data/sends.csv
- Input: data/campaigns.csv
- Input: work/replies-meetings/first-replies.csv
- Input: work/market-icp/accounts-scored.csv
- Input: gtm/metric-definitions.md
- Input: work/market-icp/segments/<YYYY-MM>.md
