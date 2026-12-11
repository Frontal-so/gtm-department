# Forecast: the goal, the plan and the number we commit

> Practice company: fictional practice data. Not a result, not a benchmark.

Every number here is the practice owner's. Claude Code prepares the evidence (Account math and the three scenarios for the quarter's plan, D02; Forecast and Pipeline review for the commit, D08; a deal change, D09) and never writes a number into this file on its own: any edit asks first. Amounts are in GBP.

In this example every receipt keeps "Your decision" blank, so you can practise deciding it. The lines below stand for what the practice owner chose after reading those receipts, typed here by hand; each line names where it came from.

## The goal

- Period: 2026-Q1
- Goal: 270,000 won value (the sum of the segment quotas in `data/quota.csv`)
- Average deal value used: 30,000 (the practice owner's own figure, below the 2025 average on purpose; listed in `gtm/assumptions.md`)

## The plan for the period (from the D02 receipt)

- Scenario chosen: base, from the D02 receipt of 2026-01-08 (`work/receipts/2026-01-08_D02_quarter-plan.md`)
- Decided on: 2026-01-08

Pipeline target per segment:

| Segment | Pipeline target | Accounts needed | Accounts on hand |
|---|---|---|---|
| logistics | 360,000 | 352 | 95 |
| field-services | 180,000 | 176 | 135 |
| wholesale | 270,000 | 264 | 162 |

Plan by month (the lines the monthly variance review, D12, compares with what happened):

| Month | Segment | Sends | Positive replies | Meetings | Opportunities | Won value |
|---|---|---|---|---|---|---|
| 2026-01 | logistics | 600 | 7 | 4 | 2 | 0 |
| 2026-01 | field-services | 300 | 4 | 2 | 1 | 0 |
| 2026-01 | wholesale | 600 | 7 | 4 | 2 | 35,000 |
| 2026-02 | logistics | 800 | 10 | 6 | 3 | 48,000 |
| 2026-02 | field-services | 600 | 7 | 4 | 2 | 20,000 |
| 2026-02 | wholesale | 700 | 8 | 5 | 3 | 0 |
| 2026-03 | logistics | 800 | 10 | 6 | 4 | 72,000 |
| 2026-03 | field-services | 600 | 7 | 4 | 2 | 40,000 |
| 2026-03 | wholesale | 700 | 8 | 5 | 3 | 55,000 |

## The committed number (from the D08 receipts)

| Date | Period | Number committed | Receipt |
|---|---|---|---|
| 2026-02-02 | 2026-Q1 | 230,000 | `work/receipts/2026-02-02_D08_commit.md` |
| 2026-03-02 | 2026-Q1 | 175,000 | said by the practice owner in the Monday review of 2026-03-02 (no receipt kept in this example) |
| 2026-03-30 | 2026-Q1 | 157,000 | said by the practice owner in the Monday review of 2026-03-30 (no receipt kept in this example) |

## Changes after a deal moved (from D09 receipts)

| Date | Deal | What changed | New number | Receipt |
|---|---|---|---|---|
| 2026-02-09 | Deal L057 | close date moved from 2026-02-10 to 2026-03-13, still inside the quarter | 230,000 (kept) | `work/receipts/2026-02-09_D09_deal-change_deal-l057.md` |
| 2026-03-16 | Deal L057 | close date moved to 2026-04-30, out of the quarter | 175,000 (kept) | said by the practice owner in the Monday review of 2026-03-16 |
