---
name: account-math
description: Account math for the Market & ICP agent. Works your revenue goal backward through your own conversion rates, step by step, to the number of accounts you need, per segment, and compares it with the scored accounts you have. Use when planning a quarter (it feeds the D02 plan), when the goal, the average deal value or a rate changes, and before buying or building more accounts.
---

# Account math: how many accounts your goal needs

Tile: **Account math**, "how many accounts your goal needs". No chip.
Agent: Market & ICP (stage 1). Workspace: the repo root, or the practice company with `--practice` on every command.

Start from the revenue goal and work backward through the conversion rates.

```
Revenue goal / average deal value = deals needed
Deals / each step's rate, from the last step back to the first
= accounts that must enter at the top
```

## When to use

- Planning a quarter: the result is an input to the three scenarios of the quarter's plan (D02).
- When the goal, the average deal value or one of your rates changes.
- Before buying, building or researching more accounts (Lookalikes): it says how many you are short.

## Reads

- `data/quota.csv`: the goal per segment and period; `scenarios` reads it there and refuses without it.
- The average deal value: the person's own figure, or the average of their won deals in `data/deals.csv`, said which.
- `data/funnel-rates.csv`: the person's own rate at each step, from first touch to won, by period.
- `work/market-icp/accounts-scored.csv`: the accounts on hand, by segment and tier.

## Steps

1. Ask for anything missing: the goal, the period, the average deal value, and the person's own rate at each step. Never fill a rate yourself.
2. **Deals needed** = goal divided by the average deal value.
3. **Walk back up**: divide by the close rate, then by each earlier step's rate, to the number of accounts that must enter at the top. Show every step with its number. Name each rate by its from and to stage, and mark it own data or default.
4. **Defaults only where the steps match.** Frontal's account-programme benchmarks (identified to aware 55%, aware to interested 32%, interested to considering 18%) come from ad-led account programmes, where "aware" means 50 or more ad impressions and "interested" means 5 or more ad clicks or 10 or more engagements. Offer them only when the person runs that kind of programme and has no rate of their own, labelled as such, and list each one in `gtm/assumptions.md`.
5. **By segment.** Repeat the math for each segment's share of the goal.
6. **Against what you have.** Compare with the accounts on hand (scored and not disqualified, by tier) and state the gap per segment.
7. **Sensitivity.** Run the same goal through each earlier period's rates and show the range. Every rate counts the same way: a rate 10% lower needs about 11% more accounts.
8. Hand the result to the quarter's plan (D02): `node scripts/gtm.mjs scenarios --period <YYYY-Qn>` reads each segment's goal for the period from `data/quota.csv` and runs this chain on three rate sets (base, your latest period; low and high, your lowest and highest rate at each step across your periods) into `work/market-icp/scenarios/<YYYY-Qn>.md`. The person chooses between more accounts, a better rate at one step, or a smaller goal.

## Frontal's rule

- Start with the revenue target and work backward through stage conversion rates [1].
- Revenue target divided by deal value gives the deals needed; divide by each stage's rate back to the total target accounts [2].
- Worked example: 1,000,000 / 50,000 = 20 deals; 20 / 0.25 / 0.75 / 0.18 / 0.32 / 0.55 = about 3,367 accounts [2]. The 25% close and 75% qualification rates are the example's inputs, not defaults.
- Account-programme benchmarks, labelled as Frontal's from real client programmes: identified to aware 55%, aware to interested 32%, interested to considering 18%, with "aware" and "interested" defined by ad impressions and clicks [2].

[1]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/master-skills/list-building/.claude/skills/account-selection/SKILL.md#L14-L20
[2]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/master-skills/list-building/resources/abm/account-selection-framework.md#L11-L42

## Output

- `work/market-icp/account-math.md`: the inputs, each rate marked own data or default, the math step by step, the result per segment against the accounts on hand, the gap, and the range across periods.
- Any default rate used, listed in `gtm/assumptions.md`.
- Worked example (fictional practice data): [the practice company's account math](../../../examples/practice-company/work/market-icp/account-math.md) on 2026-01-07: 270,000 / 30,000 = 9 deals; through its own 2025-Q4 rates, about 792 accounts against 392 on hand, short in every segment.

## Never

- Never invents a rate, a deal value or a goal; a missing input is asked for.
- Never uses a default without its label, or where the person's steps do not match it.
- Never sets the plan: the scenarios and the choice are the D02 receipt's and the person's.

## Hands over

Prepares D02 (the quarter's plan, three scenarios), with the gap per segment. Lookalikes can find accounts to close the gap; Account scoring scores them.
