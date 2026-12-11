---
name: next-campaign
description: Next campaign for the Deals agent. Picks the next outbound campaign from a menu of 13 plays (signal, content and operational), choosing 3 to 5 whose prerequisites your own data meets, spread across the groups, each tailored with its signal, its motion and an example first line, plus the single best qualifying signal, a 90-day plan and who to write to. Plans only: nothing is built or launched. Use at the end of a quarter, after a run of wins or losses, or when a campaign is stopped.
---

# Next campaign: picked from a play menu

Tile: **Next campaign**, "picked from a play menu". No chip.
Agent: Deals (stage 6). Workspace: the repo root, or the practice company with `--practice` on every command.

"More outbound" is not a campaign. A campaign starts from a play (a signal you can watch, a group of people you can reach) that your own data says you can actually run.

## When to use

- At the end of a quarter, with the deals and the reply scores in.
- After a run of wins or losses (Win patterns, D10).
- When a campaign is stopped and its slot is free.

## Reads

- `.claude/skills/next-campaign/plays.md`: the 13 plays, what each needs, and how to choose.
- `gtm/icp.md` (segments, buying roles), `gtm/facts.md`, `work/market-icp/` (Win patterns, when present).
- The files each play needs: `data/customers.csv`, `data/moves.csv`, `data/site-visits.csv`, `data/people-watch.csv`, `data/events.csv`, `data/meetings.csv`.

## Steps

First run `node scripts/gtm.mjs require deals --skill next-campaign`. If it refuses, say why and stop: this skill follows Replies & meetings, once a campaign is recorded.

1. **Pick 3 to 5 plays** from `plays.md`: quality over quantity, spread across the signal, content and operational groups.
2. **Check what each needs** against the files; never pick a play whose need is clearly not met, and say why each other play was left out.
3. **Match your stage** (company size) when it is on file; otherwise skip and say so.
4. **Tailor each play** to your product, segments and buyers: why it fits, the signal to watch, how it runs end to end, an example first line in your buyers' words. Proof only from `gtm/facts.md`.
5. **The single best qualifying signal**: the one data point that best picks out a great account, marked a hypothesis with its evidence.
6. **A 90-day plan**: month 1 set-up (lists through Lists & data, drafts through Outbound), month 2 the campaigns the person launches, month 3 the day-21 retros and the next call.
7. **Who to write to**: two or three titles from the buying roles, and the part each plays.
8. **Flag every assumption** where the data is thin. Write `work/deals/<date>_next-campaign.md`.

## Frontal's rule

- Design a concrete campaign by picking the best 3 to 5 plays from a catalogue and tailoring each to the company [1].
- The catalogue: signal plays, content plays and operational plays, each with what it needs [1].
- Pick 3 to 5; diversify; respect prerequisites; match the company stage [1].
- The output: the pitch, the single best qualifying signal, the plays with signal, motion and opener, a 90-day roadmap, the personas; be specific and flag assumptions [1].

Source: Frontal's public sales-agent pack.

[1]: https://frontal.so/resources/get-5-claude-code-sales-agents-for-free

## Output

- `work/deals/<date>_next-campaign.md`: the pitch, the signal, the plays and why the others were left out, 90 days, who to write to, the assumptions.
- Worked example (fictional practice data): [the practice company's next campaign](../../../examples/practice-company/work/deals/2026-03-30_next-campaign.md), at the end of 2026-Q1: customer alumni (one person moved from a customer to an account in the ICP), website visits (met, but thin: four visits) and event attendees (the February trade fair), with "someone who already trusts the product, or a new operations leader, has just arrived" as the signal to test.

## Never

- Never picks a play that needs scraping, a named platform or a step that launches anything.
- Never builds a list, writes a campaign or launches one: Lists & data and Outbound do the work, and the person launches.
- Never claims a play's results: there are none until the person runs it.

## Hands over

None. An approved play goes to Lists & data and Outbound; its segment call goes to D01 at month end.
