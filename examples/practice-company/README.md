# The practice company

> Practice company: fictional practice data. Not a result, not a benchmark.

One fictional company and one quarter (2026-Q1) of its go-to-market data, so you can try the department before you use your own. Every name is generic (`Practice Account L001`, `Practice Customer C03`, `Rep 1`, `Contact L044-1`), every address ends in `.example`, and every number is made up. Nothing here is a result or a benchmark, and no figure here should be read as one.

**Every file in this folder is fictional practice data.** Markdown and JSON files say so on their first lines; CSV files cannot carry a note without breaking their columns, so this README is their label, and their path always holds `practice-company`.

## The company

It sells scheduling and dispatch software (`data/offer.md`) to three segments (`gtm/icp.md`): logistics operators, field service firms and wholesale distributors with their own fleet. The practice owner runs go-to-market and sells to wholesale (shown as `Founder` in the deal and rep files); Rep 1 sells to logistics, Rep 2 to field services, and Rep 3 joins on 2026-02-02. The goal for the quarter is 270,000 GBP won (`gtm/forecast.md`).

## The quarter in order

| Date | What happens | Where to look |
|---|---|---|
| 2026-01-05 | The account list, the customers, the offer and the past funnel are exported | `data/` |
| 2026-01-06 | The ICP and the metric definitions are agreed; the standing safety rule is approved | `gtm/icp.md`, `gtm/metric-definitions.md`, `gtm/decision-rights.md` |
| 2026-01-07 | Every account is scored | `work/market-icp/` |
| 2026-01-08 | The quarter's plan: three scenarios (D02) | `gtm/forecast.md` |
| 2026-01-12 | The morning sweep finds a new head of logistics and four planner roles at Practice Account W031 (D03) | `data/events.csv` |
| 2026-01-13 | List L1 passes the 90% gate and grades A; list L2 is refused at the gate and blocked at its grade (D04 for L2) | `work/state/gates.json`, `work/lists/` |
| 2026-01-14 | L1 is exported and campaign C1 is built paused; the practice owner launches it in the sending tool on 2026-01-19 | `work/exports/`, `data/campaigns.csv` |
| 2026-01-20 | L2 re-verified (`L2b`) passes; the wholesale list, split in two for test X1 (`L3A`, `L3B`), passes; C2, C3 and C3B are built paused and launched on 2026-01-26 and 2026-01-27 | `data/lists/`, `data/experiments.csv` |
| 2026-01-21 | Test X1 is registered before its two arms launch: one change (the first line of email 1), at least 500 sends an arm, measured at day 21 on 2026-02-16 | `data/experiments.csv` |
| 2026-01-23 | The day-21 retro runs daily from here, each campaign read on its own day 21; the first Friday log page, one kept every Friday to 2026-04-03, also when nothing was read that week | `work/reporting-ops/retros/` |
| 2026-01-27 | A positive reply from Contact L044-1 (D06); every first reply of the quarter is labelled as it comes in | `data/replies.csv`, `work/replies-meetings/first-replies.csv` |
| 2026-02-02 | Monday: C1's bounces pass 5% and it is stopped (D04); the pipeline gap memo (D05), the deal review (D07) and the forecast before the first commit (D08) | `work/deals/` |
| 2026-02-02 | Search campaign S1 starts in the practice owner's ad system; the site visitor and pricing page lists were made on 2026-01-20, before it | `data/ads/` |
| 2026-02-02 | The weekly rhythm on one page: Monday's 7-day bounce table (C1 at 5.84%) and the placement read; the next Monday, the mailbox rotation finds 26% spare capacity, under 50% | `work/reporting-ops/weekly/` |
| 2026-02-03 | The discovery call at Practice Account L044: call review, ICP fit (57, keep) and the follow-up in the buyer's words | `work/deals/calls/`, `work/deals/fit/`, `work/deals/follow-ups/` |
| 2026-02-04 | The inbox test lands at 75%, below 80%: the pause is drafted for the practice owner (the fortnightly tests are on 01-16, 02-04, 02-18 and 03-04) | `work/outbound/inbox-test-2026-02-04.md` |
| 2026-02-06 | L1 re-verified (`L1b`) passes and C1 is rebuilt on it; the practice owner restarts it on 2026-02-09 at 30 sends a day | `work/state/gates.json` |
| 2026-02-06 | A proof sheet from fact F4 and proof point P1, passed by `facts-check`, with two questions left for the practice owner | `work/content-ads/proof-sheet/` |
| 2026-02-08 | C1's day-21 retro, a Sunday: 413 sends, paused since its bounce stop, so the figures stay a read until it sends again | `work/reporting-ops/retros/2026-02-08.md` |
| 2026-02-09 | Deal L057's close date moves (D09). List L4 is built from the practice owner's export: buying group, never contact, enrichment, dedupe and the company cap | `data/history/`, `work/lists/L4/` |
| 2026-02-10 | Two days on a trade fair stand (campaign E1, channel events) | `data/meetings.csv`, `data/channel-costs.csv` |
| 2026-02-13 | C4's drafts from list L4: messages by level, first lines, version A of the sequence, the spam scan (FIX, then PASS) and call scripts; C4 is recorded paused | `work/outbound/` |
| 2026-02-13 | Retargeting lists before the first social campaign A1: seven lists and the lead exclusion are missing, so A1's launch steps wait; the practice owner makes them that day and launches A1 on 2026-02-16 | `work/content-ads/ads/2026-02-13_retargeting-lists.md`, `data/ads/audiences.csv` |
| 2026-02-15 | C1 restarted on 2026-02-09, so its day-28 re-read decides: 563 sends, 0.59x the 1.2% baseline, one change to test; C2's day-21 retro: 272 sends, too small | `work/reporting-ops/retros/2026-02-15.md` |
| 2026-02-16 | Deal F017's loss of 2026-02-12 is read at the Monday review (D10); C4 (field services, list L4) is launched | `data/deals.csv` |
| 2026-02-16 | Day 21 of C3 and C3B: both keep (2.29x and 2.91x); Test verdict on X1 on its measurement date: a 26.7% lift, repeat, because each arm needs about 8,803 sends; test X2 is registered on C1's subject line, and `sample-size` shows a 20% lift needs about 35,496 sends an arm | `work/reporting-ops/retros/2026-02-16.md`, `work/reporting-ops/experiments/2026-02-16.md`, `data/experiments.csv` |
| 2026-02-22 | C2's day-28 re-read: 336 sends, still too small; it sends nothing after, so no further re-read comes and its figures stay a read | `work/reporting-ops/retros/2026-02-22.md` |
| 2026-02-27 | Month end: the segment review (D01: wholesale expand, logistics hold, field services drop) and the variance for February | `work/market-icp/segments/2026-02.md`, `work/reporting-ops/variance/2026-02.md` |
| 2026-03-02 | E1, the trade fair stand, reaches day 21 with no sends: the retro lists it apart, and the channel review reads it (D11) | `work/reporting-ops/retros/2026-03-02.md` |
| 2026-03-05 | C4's second hostile reply takes it to 0.33% of sends: the pause request goes to the practice owner, who keeps C4 sending (back to 0.26% by 03-11) | `work/replies-meetings/2026-03-05_pause-flags.md` |
| 2026-03-08 | C4's day-21 retro, a Sunday: 0.26x the baseline on 649 sends, stop recommended | `work/reporting-ops/retros/2026-03-08.md` |
| 2026-03-09 | The forecast beside the 175,000 committed on 2026-03-02; lost Deal L048 drafted for reopening now its scanner link is live | `work/deals/2026-03-09_forecast.md`, `work/deals/2026-03-09_lost-reopen.md` |
| 2026-03-09 | The Monday ads reads: Dead ads (A1-VID at 2.5x the target with no lead, A1-DOC at 1.75x: pauses recommended; the practice owner pauses A1-VID), Ad refresh (A1-IMG urgent), Paid search (28% of S1's spend on waste terms), Paid social (fewer than one test a month at this testing budget; lead form LF1 asks 7 questions) | `work/content-ads/ads/`, `data/ads/ads.csv` |
| 2026-03-16 | The champion of a lost deal now heads operations at Practice Account L090 | `data/moves.csv` |
| 2026-03-16 | A customer story whose result was never measured: drafted with its open questions, not invented; A1-IMG2 replaces the worn-out A1-IMG | `work/content-ads/customer-story/`, `data/ads/ads.csv` |
| 2026-03-31 | Month end: the channels for March (D11) and the variance for March (D12) | `work/reporting-ops/variance/2026-03.md`, `work/receipts/` |
| 2026-04-06 | First Monday of the next quarter: the quarterly review (four campaigns ranked, top 2 and bottom 2; lesson LS1 proposed as a rule with its weak point; four hypotheses), capacity (D13), the variance for the whole quarter and the board memo (D14: 157,000 won of 270,000, the ask drafted for the practice owner to set) | `work/reporting-ops/quarterly/`, `work/reporting-ops/capacity/`, `work/reporting-ops/variance/2026-Q1.md`, `work/receipts/` |
| 2026-04-06 | The winning-copy playbook: four campaigns ranked, C2 read only; every pattern a hypothesis on so few | `work/content-ads/winning-copy/` |

The receipts are in `work/receipts/`, one per decision and D04 twice (list L2 and campaign C1), and `gtm/decision-log.md` lists them.

## How decisions show here

Every receipt is shown as Claude Code hands it over, with **Your decision** blank, so you can practise deciding it. Where a later step needed the practice owner's call, the call was made where the person makes it: a command they ran (`agree`, `standing-rule approve`, `restart`), a number they typed into `gtm/forecast.md`, an outcome typed into a retro page on its read date, a row in `data/campaigns.csv`, a launch in the sending tool. Claude Code wrote none of those.

## What is where

- `practice.json`: the label, the quarter and the date the example is read as of (2026-04-06). Commands run with `--practice` take that date as today unless you pass `--today`.
- `gtm/`: the shared ground, filled in.
- `data/`: the inputs, as exports. `data/history/` holds the exports read on earlier Mondays: a review of a past date reads that date's export, never today's rows filtered by date.
- `data/lists/`: the contact lists. `L1`, then `L1b` (L1 re-verified on 2026-02-05 after the bounce stop); `L2`, then `L2b` (re-verified on 2026-01-19); `L3A` and `L3B` (the wholesale list split by account for test X1); `L4` (more field service accounts).
- `data/ads/`: the ad exports (weekly ad rows, search terms, keywords, negatives, audiences, lead forms, budgets); `data/copy/`: the copy each email campaign sent, step by step.
- `data/experiments.csv`: the test register (X1, X2). `data/reader-labels.csv`: 100 labelled records for Reader test; no reader runs ship with the example, so run the two reads and `reader-score` yourself.
- `data/do-not-contact.csv` and `data/suppression.csv`: every row carries the date it was added, so the quarter can be replayed day by day.
- `work/`: what the agents made: scores (`market-icp/`), signals and their checks (`signals/`), list builds, scorecards and data-age checks (`lists/`), campaign drafts, spam scans, inbox tests and call scripts (`outbound/`), labelled first replies, referrals, opt-outs, hostile replies, the Wednesday scores and an account brief (`replies-meetings/`), exports, gate records, deal reviews, call reviews, fit scores, follow-ups, the forecast, lost deals, single-threaded deals and the next campaign (`deals/`), a proof sheet, a customer story, the winning-copy playbook and the ads reads (`content-ads/`), the weekly rhythm pages, Friday retros, test reads, variance and capacity pages and the quarterly review (`reporting-ops/`), and receipts.

## Try it

From the repo root, in a terminal:

```
node scripts/gtm.mjs status --practice
node scripts/gtm.mjs pipeline-review --practice --deals data/history/2026-02-09_deals.csv --today 2026-02-09 --quota 270000 --print
```

In Claude Code, name the folder in what you ask, so every agent and the guard work on the practice company and never on your own data: "Work on the practice company in examples/practice-company: run the Monday deal review as of 2026-02-09."

Commands without `--print` write their outputs into this folder. To keep the example as shipped, copy the folder and pass `--root <your copy>` instead of `--practice`: any folder holding a `practice.json` is treated as practice data.
