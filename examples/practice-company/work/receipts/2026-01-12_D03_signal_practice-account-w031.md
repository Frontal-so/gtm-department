# Decision receipt D03: A fresh signal + evidence → act, hold or drop (Practice Account W031)

> Practice company: fictional practice data. Not a result, not a benchmark.

Agent: Signals · Rhythm: When it happens · Prepared on: 2026-01-12

## What changed
- The morning sweep of 2026-01-12 (07:00 UTC) found two announced signals at Practice Account W031, a Tier 1 wholesale account: a new Head of Logistics in post from 2025-12-15, and four open roles for transport planners posted 2026-01-09. Two watched site visits stack on them (/pricing on 2026-01-11, /case-studies on 2026-01-12).

## The evidence and its date
- new_leader, announced: "Practice Account W031 names a new Head of Logistics, in post from 15 December." Happened 2025-12-15, found 2026-01-12, https://practice-account-w031.example/news/2026-01-12-new-leader; day 28 of its 60-day window (work/signals/signals.csv).
- hiring_campaign, announced: "Practice Account W031 lists four open roles for transport planners." Posted 2026-01-09, found 2026-01-12, https://practice-account-w031.example/news/2026-01-12-hiring; day 3 of 30.
- pricing_page_visit and website_visit, watched (data/site-visits.csv, 2026-01-11 16:20 UTC and 2026-01-12 08:05 UTC): the visitor is not identified, so they rank the account and never reach a message.
- The 12 checks (work/signals/signal-check.csv, checked 2026-01-12): 1 fit, pass; 2 person, title only (no name on the pages, 8 points); 3 signal, three rows with quote, date and link (new_leader, hiring_campaign, pricing_page_visit); 4 source, announced; 5 age, new_leader 28 days of 60, hiring_campaign 3 of 30, pricing_page_visit 1 of 30; 6 match, watched, visitor not identified; 7 reach, unknown: Verify has not run on this account (does not block); 8 score 93 (fit 40 + person 8 + recency 18 + relevance 16 + stack 11); 9 who else, pass: the act row was made the morning the signal was found; 10 timing, announced, inside its window, fit pass; 11 opener, the new-leader quote; 12 status, act, owner Founder.
- Fit (work/signals/fit.csv): industry, size, region and must-have all pass: wholesale distribution, 1,100 people (band 200 to 2,000), United Kingdom, 12 sites, from data/accounts.csv (the practice owner's list, 2026-01-05).
- Layoff hold (work/signals/holds.csv): no layoff on file for this account, so no hold.
- Signal stacking (work/signals/stack-queue.csv): 3 distinct fresh signals, compound score 63, band 50 to 99, act now (3 or more distinct fresh signals). The new-leader signal carries no points: the practice owner has set none for it in points.md, so it counts toward the distinct signals only.
- Response time (work/signals/response-queue.csv): lane under 24 hours, deadline 2026-01-13 07:00 UTC, owner Founder.
- Who first (work/signals/who-first.csv): no row for this account; the 24-hour lane above sets its order this week.

## Known
- Both announced signals: dated, quoted and linked on the company's own news page, read 2026-01-12.
- The account's fit fields, from the practice owner's account list of 2026-01-05.

## Assumed
- The two site visits come from this account: the visitor is not identified, so they rank the account only.
- The new Head of Logistics owns planning: the title stands in until the pages or a call give a name (check 2).

## Options
- Act: the Founder (wholesale) writes to the new Head of Logistics within 24 hours, by 2026-01-13 07:00 UTC, opening on the announced fact "Practice Account W031 names a new Head of Logistics, in post from 15 December." The why-now card (work/market-icp/why-now/practice-account-w031.md) holds the angle and the first-call questions. Reach is unverified: run Verify on the address first.
- Hold: wait for a named person or a verified address and read the account again at tomorrow's sweep; the new-leader window runs to 2026-02-13 (day 60).
- Drop: no reason applies: fit passes and both announced signals are inside their windows.

## Recommendation
Act, as Signal check marked it: a new leader 28 days in post, stacked with a hiring campaign, on a Tier 1 fit account. Nothing is sent from here: the Founder writes and sends the message with their own tools.

## Your decision
Your decision: (blank: yours to fill)

## Owner and check date
- Owner (proposed): Founder (Signals marked act, wholesale, in gtm/decision-rights.md)
- Check date (proposed): 2026-01-13

## Made from
- Skill(s): morning-sweep, signal-check, layoff-hold, signal-stacking, who-first, response-time
- Method: Frontal's signal method: every account ends on act, hold or suppress with one reason, in the order fit failure, layoff hold, no fresh signal; one receipt per account per day is this repo's.
- Input: work/signals/digest/2026-01-12.md
- Input: work/signals/signals.csv
- Input: work/signals/signal-check.csv
- Input: work/signals/fit.csv
- Input: work/signals/holds.csv
- Input: work/signals/stack-queue.csv
- Input: work/signals/who-first.csv
- Input: work/signals/response-queue.csv
- Input: data/site-visits.csv
- Input: gtm/decision-rights.md
