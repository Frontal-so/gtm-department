# Account math: how many accounts the goal needs

> Practice company: fictional practice data. Not a result, not a benchmark.

Made by the Account math skill on 2026-01-07 from `gtm/forecast.md` (the goal), `data/quota.csv` (the segment split), `data/funnel-rates.csv` (the practice company's own rates) and `work/market-icp/accounts-scored.csv` (accounts on hand). Start from the revenue goal and work backward.

## The inputs

- Goal: 270,000 won value in 2026-Q1; by segment, the quotas in `data/quota.csv`: logistics 120,000, field services 60,000, wholesale 90,000.
- Average deal value: 30,000 (the practice owner's figure; listed in `gtm/assumptions.md`).
- Rates: the latest quarter of own data, 2025-Q4. Every rate below is own data; no default is used, because the practice company has its own rate at every step.

| Step | Rate (2025-Q4, own data) |
|---|---|
| account to contacted | 90% |
| contacted to positive reply | 11% |
| positive reply to meeting | 58% |
| meeting to opportunity | 60% |
| opportunity to won | 33% |

## The math, step by step (whole company)

```
270,000 / 30,000 = 9 deals
9 / 0.33 = 27.3 opportunities
27.3 / 0.6 = 45.5 meetings
45.5 / 0.58 = 78.4 positive replies
78.4 / 0.11 = 712.5 accounts contacted
712.5 / 0.9 = 791.6, so about 792 accounts
```

## By segment, against the accounts on hand

| Segment | Goal | Deals needed | Accounts needed | Accounts on hand (Tier 1 / 2 / 3) | Gap |
|---|---|---|---|---|---|
| logistics | 120,000 | 4 | 352 | 95 (65 / 20 / 10) | 257 short |
| field-services | 60,000 | 2 | 176 | 135 (90 / 30 / 15) | 41 short |
| wholesale | 90,000 | 3 | 264 | 162 (108 / 36 / 18) | 102 short |
| all | 270,000 | 9 | 792 | 392 | 400 short |

"On hand" counts scored accounts that are not disqualified. Every segment is short: the accounts on the list cannot carry the goal at these rates, even if every one of them is contacted.

## How much the rates matter

The same goal through each quarter's own rates: 2025-Q2 1,017 accounts, 2025-Q3 864 accounts, 2025-Q4 792 accounts. Every rate counts the same way: one 10% lower needs about 10% more accounts. Between quarters the opportunity-to-won rate moved most (28% to 35%), so the D02 scenarios should show it.

## For the quarter's plan (D02)

The gap goes into the three scenarios of the quarter's plan: more accounts (Lookalikes, a wider ICP), a better rate at one step, or a smaller goal. Which one is the practice owner's call in the D02 receipt; the numbers above are its inputs.
