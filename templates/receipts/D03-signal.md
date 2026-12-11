<!-- Template for D03. The agent replaces each section's lines with the evidence and keeps the headings, the "Your decision" line blank and the "Made from" list. Receipts are written to work/receipts/<date>_D03_signal[_<subject>].md and are never overwritten. -->

# Decision receipt D03: A fresh signal + evidence → act, hold or drop (<account>)

Agent: Signals · Rhythm: When it happens · Prepared on: <YYYY-MM-DD>

## What changed
- A fresh signal on this account today (one receipt per account per day).

## The evidence and its date
- Each fresh signal: the quote, the date it happened (or "unknown" and how it was dated), the link, announced or watched, the day it was found, its age against its window.
- The 12 checks, each pass, fail or unknown with its reason; an unknown check says what it needs.
- The fit verdict, naming any failing field; any layoff and the date the hold lifts.
- The number of fresh signals, their kinds, the compound score and its band; the Who first tier.

## Known
- Signals with a dated source and a quote.

## Assumed
- A signal dated by when it was found, not when it happened.

## Options
- Act: the opener fact (announced signals only), the lane, the owner and the deadline.
- Hold: the reason and the date it is read again or the hold lifts.
- Drop: suppress on a fit failure; for an expired signal, drop it from signal-led messages and fall back to ICP-led ones.

## Recommendation
Signal check's status (act, hold or suppress) and its one-line reason. Nothing is sent: you or your teammate write and send the message.

## Your decision
Your decision: (blank: yours to fill)

## Owner and check date
- Owner (proposed): the owner of "Signals marked act" in gtm/decision-rights.md
- Check date (proposed): the hold's release date, or the next morning sweep

## Made from
- Skill(s): morning-sweep, job-changes, hiring-funding-news, signal-check, layoff-hold, signal-stacking, who-first, response-time
- Method: Frontal's signal method: every account ends on act, hold or suppress with one reason, in the order fit failure, layoff hold, no fresh signal; one receipt per account per day is this repo's.
- Input: work/signals/signals.csv
- Input: work/signals/signal-check.csv
- Input: work/signals/holds.csv
- Input: work/signals/stack-queue.csv
- Input: work/signals/who-first.csv
- Input: work/signals/response-queue.csv
