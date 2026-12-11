# Find contacts: list L4, the gaps

> Practice company: fictional practice data. Not a result, not a benchmark.

Made by the Find contacts skill on 2026-02-09 for list L4 (field services, the 70 accounts after list L2's 30, Tier 1 and Tier 2 from `work/market-icp/accounts-scored.csv`). The ICP and the metric definitions were agreed on 2026-01-06.

## One search per role

The practice owner runs each query in their own contact tool and exports the result; nothing here searches a people database. Four searches, never one combined search.

| Role | Query |
|---|---|
| champion | `("head of service" OR "head of operations" OR "operations manager") AND field services NOT (intern OR assistant OR coordinator)` |
| economic buyer | `("operations director" OR "managing director" OR "chief operating officer" OR COO) AND field services NOT (assistant OR "project manager")` |
| technical evaluator | `("head of it" OR "it manager" OR "systems manager") AND field services NOT (intern OR assistant OR support)` |
| end user | `("service manager" OR planner OR dispatcher) AND field services NOT (intern OR trainee OR "account manager")` |

## What came back

- 280 role slots (70 accounts x 4 core roles): 210 found, 70 gaps.
- Champion, economic buyer and end user: at least one each at all 70 accounts, from the practice owner's CRM export of 2026-02-09.
- **Technical evaluator: nobody at any of the 70 accounts.** The same gap Buying group map found in the won deals (no head of IT recorded on any of them, `work/market-icp/roles.md`). Each account carries a "to find (gap)" row in `buying-group.csv`.
- A blocker and a coach are optional and were not searched.

## Your call

1. Run the technical evaluator query for the Tier 1 accounts first, or
2. send to three roles per account now and reach the evaluator at the trial (the order in `gtm/icp.md`: the evaluator at the trial).

Next, in order: Never contact, Enrichment, Dedupe, Company cap, then your outside verifier.
