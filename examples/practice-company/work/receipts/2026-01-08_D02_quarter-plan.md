# Decision receipt D02: Three scenarios → the quarter's plan

> Practice company: fictional practice data. Not a result, not a benchmark.

Agent: Market & ICP · Rhythm: Every quarter · Prepared on: 2026-01-08

## What changed
- The quarter 2026-Q1 starts: the plan for it needs a decision. The goal is 270,000 won value (logistics 120,000, field services 60,000, wholesale 90,000), and at every one of the three rate sets the accounts on hand cannot carry it.

## The evidence and its date
- Goal and split: data/quota.csv for 2026-Q1, read 2026-01-08 (270,000 in all). Average deal value 30,000, the practice owner's figure in gtm/forecast.md; the 2025 wins in data/deals.csv average 35,250.
- Rate sets (work/market-icp/scenarios/2026-Q1.md, made 2026-01-08 from data/funnel-rates.csv, the practice owner's own rates for 2025-Q2, 2025-Q3 and 2025-Q4, read from the practice CRM's quarterly report on 2026-01-05): base is 2025-Q4 (90%, 11%, 58%, 60%, 33%); low and high are the lowest and highest rate at each step across the three quarters (low 85%, 9%, 58%, 58%, 28%; high 92%, 11%, 62%, 62%, 35%).
- Low: 9 deals need about 1,251 accounts (logistics 556, field services 278, wholesale 417); 392 on hand; 859 short.
- Base: 9 deals need about 792 accounts (logistics 352, field services 176, wholesale 264); 392 on hand; 400 short (logistics 257, field services 41, wholesale 102). The same as Account math's chain of 2026-01-07 (work/market-icp/account-math.md).
- High: 9 deals need about 662 accounts (logistics 294, field services 147, wholesale 221); 392 on hand; 270 short.
- Accounts on hand by tier (work/market-icp/accounts-scored.csv, scored 2026-01-07, not disqualified): logistics 95 (65 / 20 / 10), field services 135 (90 / 30 / 15), wholesale 162 (108 / 36 / 18).
- Which rate moves the plan most (work/market-icp/account-math.md): between quarters the opportunity-to-won rate moved most, 28% to 35%; one rate 10% lower needs about 10% more accounts.
- More accounts on offer (work/market-icp/lookalike-profile.md, 2026-01-07): 15 lookalike candidates, 5 of them missing nothing (Practice Candidates K05 and K09 at 5 of 5; K03, K04 and K15 at 4 of 5 with their tools unknown). Their site counts are not in the export, so each needs asking before it is added.
- Coverage and weighted value: not part of this calculation. The quota (data/quota.csv) and the stage probabilities (data/stages.csv) are read by the Monday deal review on the open deals (D07, D08).
- The latest segment review (D01): none on file yet; the first is due at the end of February.

## Known
- The goal and its split, from data/quota.csv.
- The practice owner's own rates for three quarters of 2025, with their periods, from data/funnel-rates.csv.
- The accounts on hand by segment and tier, from the scoring of 2026-01-07.

## Assumed
- Average deal value for the quarter's plan, 30,000 (gtm/assumptions.md: the practice owner's estimate, below the 2025 average of 35,250 on purpose; check on 2026-04-06).
- Funnel rates per segment (gtm/assumptions.md): the rates are company-wide, so each segment is assumed to convert like the whole company.
- Win probability by stage (gtm/assumptions.md): set by the practice owner, not measured; not used in this calculation.

## Options
- Low: plan on the lowest rates; 1,251 accounts needed, 859 short.
- Base: plan on the latest quarter's rates (2025-Q4); 792 accounts needed, 400 short.
- High: plan on the highest rates; 662 accounts needed, 270 short.
- Hypotheses for the quarter, one test at a time through Experiments, each registered before its launch. 1 (wholesale, copy): opening on missed delivery windows gets more positive replies from wholesale operations leads than opening on their fleet, because two wholesale customers bought over missed or overpromised delivery windows (Practice Customers C05 and C08, data/customers.csv). 2 (logistics, copy): a subject line naming the morning a driver calls in sick gets more positive replies from logistics operations leads than the current one, because that morning is why Practice Customer C02 bought. 3 (field services, copy): opening on second visits gets more positive replies from field service leads than the current opener, because Practice Customers C04 and C11 bought over second visits. 4 (targeting): accounts with five or more sites reply positively more often than accounts with two to four, because five or more sites is the strongest pattern in won deals (work/market-icp/lookalike-profile.md). Each is read against the agreed baseline of 1.2% (gtm/metric-definitions.md).

## Recommendation
Base. It is the latest quarter of the practice owner's own data, and it sits inside the low and high range at every step. Whichever scenario is chosen, every segment is short of accounts, logistics most (257 short at base), so the plan needs more accounts as well as a scenario: ask the site counts of the five lookalike candidates that miss nothing, then score any the practice owner adds; if the gap stays, a smaller goal is the other lever. The plan chosen goes into gtm/forecast.md only with the practice owner's yes.

## Your decision
Your decision: (blank: yours to fill)

## Owner and check date
- Owner (proposed): Practice owner (forecast and board memo, in gtm/decision-rights.md)
- Check date (proposed): 2026-04-06

## Made from
- Skill(s): account-math, account-scoring, lookalikes (node scripts/gtm.mjs scenarios --period 2026-Q1)
- Method: Frontal's account math chain, run on three rate sets from your own past periods; the three-scenario rule is this repo's.
- Input: gtm/forecast.md
- Input: data/quota.csv
- Input: data/funnel-rates.csv
- Input: data/deals.csv
- Input: work/market-icp/accounts-scored.csv
- Input: gtm/assumptions.md
- Input: work/market-icp/scenarios/2026-Q1.md
- Input: work/market-icp/account-math.md
- Input: work/market-icp/lookalike-profile.md
- Input: data/customers.csv
- Input: gtm/metric-definitions.md
- Input: gtm/decision-rights.md
