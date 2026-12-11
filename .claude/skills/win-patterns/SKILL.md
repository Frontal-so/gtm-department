---
name: win-patterns
description: Win patterns for the Market & ICP agent. Compares your closed-won and closed-lost deals on twelve variables (deal, account and stakeholder) to find what your best deals share and your worst deals lack, which losses were preventable, what speeds a deal up and what makes it larger, and draws the ideal deal profile with red and green flags. Use at the quarterly review, when refining the ICP from what actually closes, and when the pipeline has meetings but does not close.
---

# Win patterns: what your best deals share

Tile: **Win patterns**, "what your best deals share". No chip.
Agent: Market & ICP (stage 1). Workspace: the repo root, or the practice company with `--practice` on every command.

Every company has patterns hidden in its deal data. The core question: **what do your best deals have in common that your worst deals do not?** Answered with data, it lets you target more prospects that look like your best deals, disqualify the ones that look like your worst, shape the sales process around what actually drives a close, and forecast from deal characteristics.

## When to use

- The quarterly review: what closed, and why.
- Refining the ICP from the deals that actually close, not the ones you thought would.
- Showing a new rep what "good" looks like here.
- Diagnosing a pipeline that has meetings but cannot close.

## Reads

- `data/deals.csv`: closed deals, won and lost, with amount, dates, source, contacts, segment and `lost_reason`.
- `data/deal-contacts.csv`: who started each deal, ran it and signed it.
- `data/accounts.csv` and `data/customers.csv`: company size, sites, industry, ownership, funding stage, tools.
- `data/events.csv`, `data/touches.csv` and `data/calls/` where they cover the deals: trigger events, touches, and the objections heard (Objection mining).

## Steps

1. **Count the sample.** The analysis wants the last 20 to 50 closed-won deals and the same of closed-lost. With fewer, say so at the top: every pattern is a hypothesis to check next quarter, and two things that show up together are not proof that one causes the other.
2. **Capture twelve variables for every closed deal**, won or lost. Where the export lacks one, write "not in the export" and ask for it; never estimate it.

   | Group | Variable | Why it matters |
   |---|---|---|
   | Deal | 1. Deal size (final value) | Revenue per deal affects everything downstream |
   | Deal | 2. Sales cycle (days from first touch, or creation, to close) | Longer cycles cost more to serve |
   | Deal | 3. Source channel (outbound, inbound, referral, event, partner) | Which channels produce the best deals |
   | Deal | 4. Number of touches before close | Effort per deal |
   | Deal | 5. Decision group size (people involved) | More people can mean slower, riskier deals |
   | Account | 6. Company size (employees at the time of the deal) | Which sizes close best |
   | Account | 7. Industry or segment | Which industries convert best |
   | Account | 8. Growth stage (early, investor-backed, listed) | Stage affects urgency and budget |
   | Account | 9. The kinds of tool they ran | Tool affinity patterns |
   | Account | 10. Trigger event (what started the evaluation) | Which events produce deals |
   | People | 11. Champion title (who pushed for it inside) | Which roles champion best |
   | People | 12. Economic buyer title (who signed) | Which titles hold budget |

3. **Win patterns.** For the won deals: company size buckets (deals won, share of wins, average deal size, average cycle) and the sweet spot; source channels (won, average size, cycle, win rate, revenue; the best channel by revenue, by win rate and by speed); trigger events; champion titles. Show each table won against lost, never wins alone.
4. **Loss patterns.** The loss reasons by frequency, average size and the stage lost at, and for each: could it have been prevented, and how.

   | Loss | How it might have been prevented |
   |---|---|
   | Lost to an alternative | Position against it earlier, from `gtm/facts.md` |
   | No decision (stuck) | Qualify better up front; find what makes it urgent; agree a joint plan |
   | Budget rejected | Confirm who holds the budget earlier; a cost case; reach the economic buyer |
   | Champion left | Several people on the deal from day one; never rely on one contact |
   | Bad fit found late | Tighter qualification; disqualify faster |

5. **Speed.** What the deals that closed in under 30 days share (traits, group size, trigger, champion), what the deals that took 90 days or more share (the friction, what slowed them); then the accelerators and the brakes.
6. **Deal size.** The top quarter of wins against the bottom quarter: company size, industry, champion, trigger, number of people involved; what goes with larger deals.
7. **The ideal deal profile.** Combine the analyses into one composite: the company (size, industry, stage, trigger), the people (champion and when they enter, economic buyer and when they enter, group size), the deal (expected size, cycle, channel, touches), red flags to walk away on and green flags to speed up on.
8. **Back into outbound.** Turn each pattern into a possible action: a segment to favour in the ICP, a trigger to watch (Signals), a role to target first (Buying group map), multi-threading where wins had more people, a loss reason to answer in steps 2 and 3 of a sequence (Sequences). Each one is a proposal for the person; an ICP change goes through ICP rules and asks first.
9. Stop. The person decides what changes.

**Cadence:** monthly, a quick look at the new wins and losses; quarterly, the full analysis on the last 50 or more closed deals; yearly, how the patterns are shifting; ad hoc, a specific question ("why are larger deals stalling?") on the relevant deals.

## Frontal's rule

- The core question: what do your best deals have in common that your worst deals do not [1]?
- Capture twelve variables for every closed deal, won or lost: deal size, cycle, source, touches, decision group size, company size, industry, growth stage, tools, trigger, champion title, economic buyer title [1].
- Analyse the last 20 to 50 closed-won and closed-lost deals: wins, losses and preventable losses, speed to close, deal size, then one ideal deal profile with red and green flags [1].
- Feed the patterns back into targeting and messaging; full analysis each quarter on the last 50 or more closed deals [1].

Source: Frontal's earlier public GTM loop repository, commit ba67446.

[1]: https://github.com/kenny589/gtm-flywheel/tree/ba67446

## Output

- `work/market-icp/win-patterns.md`: the sample and its limits, the twelve variables won against lost, the loss reasons with prevention, speed, deal size, the ideal deal profile, and the possible actions.
- Worked example (fictional practice data): [the practice company's win patterns](../../../examples/practice-company/work/market-icp/win-patterns.md) on 2026-04-06, from 16 won and 12 lost deals (under the sample the method asks for, and it says so): 15 of 16 wins had three or more people on the deal and no loss did; no win had fewer than five sites.

## Never

- Never states a pattern as a cause, and never hides a small sample.
- Never fills a missing variable with an estimate.
- Never changes `gtm/icp.md`, a campaign or a sequence: it proposes, and the person decides.
- Never names a real company, customer or person outside your own data.

## Hands over

None as a receipt. ICP rules and Account scoring take the proposed ICP changes (with the person's yes); Buying group map and Single-threaded (Deals) take the people pattern; the segment review (D01) and the quarterly review read the findings.
