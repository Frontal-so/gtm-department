---
name: dead-ads
description: Dead ads for the Content & ads agent. Reads your weekly ad export against the lead and the target cost per lead you set, and recommends a pause for every ad that has spent 2 to 3x your target with zero leads (at any time), and for every ad live 14 days or more whose cost per lead runs at 1.5x your target or more. Each verdict shows its spend, leads, cost per lead, the file and weeks behind it, and the rule that fired. The person decides each one and makes the pause in their ad system. Use every Monday after the weekly export, when a new ad has spent without a lead, and before the monthly channel review.
---

# Dead ads: spend with no leads gets paused

Tile: **Dead ads**, "spend with no leads gets paused". Chip: **2 to 3x target**.
Agent: Content & ads (stage 7). Workspace: the repo root, or the practice company with `--practice` on every command.

An ad that spends and brings no leads keeps spending until someone stops it. Two rules, read against your own target, say when: a new ad that has spent 2 to 3 times your target cost per lead with no lead, and an older ad whose cost per lead has drifted to 1.5 to 2 times the target. Spend with no leads gets paused by you, in your ad system, on this skill's recommendation. Claude Code reads, computes and recommends; it changes nothing in your ad system.

## When to use

- Every Monday, once the week's ad export is in `data/ads/ads.csv`.
- When a new ad has been live a few days and has spent without a lead.
- Before the monthly channel review (D11), so its verdicts are current.

## Reads

- `gtm/metric-definitions.md`: `currency`, `ad_lead` (what counts as one lead) and `target_cost_per_lead`.
- `data/ads/ads.csv`: one row per ad per week, with `spend`, `clicks`, `leads`, `launch_date` and `status`.

## Steps

1. **The lead and the target are yours, first.** Read `ad_lead` and `target_cost_per_lead`. If either is still blank, ask the person for both and stop: no spend is judged against a target nobody set. To help them set it: breakeven cost per lead = average deal size x lead to won rate, and the target sits at or under it.
2. **Read the export.** If `data/ads/ads.csv` is empty, say so and stop. Take every week that ended before the review date. Per ad: days live (the review date minus `launch_date`), spend, clicks and leads since launch, cost per lead (spend over leads; "none" with zero leads), and spend as a multiple of the target (spend over target). A blank cell is "unknown", never zero.
3. **The non-performer rule, at any time.** An ad with zero leads whose spend since launch is 2x the target or more: recommend a pause. Exactly 2x counts. Over 3x: recommend the pause and say it is overdue. Zero leads under 2x: "too early", with the spend still to go before 2x, and beside it the ad's cost per click against the breakeven cost per click (the target x its campaign's leads over clicks in the same weeks; "unknown" while the campaign has no lead): an early read, not a verdict. Zero-lead ads are judged by this rule only.
4. **The maintenance rule, past 7 to 14 days.** An ad with leads, live 14 days or more (7, if the person says their volume allows it), whose cost per lead over its latest four weeks (or since launch, if shorter) is 1.5x the target or more: recommend a pause. Exactly 1.5x counts. Under 1.5x: keep. Younger than that: "too early" for this rule.
5. **Per campaign**, the same totals, so the channel review sees each campaign's cost per lead beside its ads.
6. An ad already `paused` in the latest week is listed as paused, with its figures; nothing is recommended.
7. **Say what the rules are.** They are not statistically significant but repeatable: easy to follow, and they keep emotion out of the call. With a handful of leads, a verdict is a recommendation from a rule, never a test result.
8. Write `work/content-ads/ads/<YYYY-MM-DD>_dead-ads.md`, with the person's call left blank on each row.

## Frontal's rule

- Breakeven cost per lead = average deal size x lead to won rate; breakeven cost per click = target cost per lead x landing page conversion rate [1].
- The non-performer rule, at any time: pause an ad that has spent 2 to 3x the target cost per lead with zero leads; it catches the new ads you are testing [1].
- The maintenance rule, past 7 to 14 days depending on volume: pause an ad whose cost per lead is 1.5 to 2x over the target; it catches older ads that start to underperform [1].
- These rules are not statistically significant but repeatable, easy to follow, and they prevent emotional decision-making [1].

Frontal paid-media source, commit 31656bd: https://github.com/Frontal-so/ads-skills/tree/31656bd

[1]: https://github.com/Frontal-so/ads-skills/tree/31656bd

## Output

- `work/content-ads/ads/<YYYY-MM-DD>_dead-ads.md` (a second run the same day adds `-v2`; nothing is overwritten): per ad and per campaign, the days live, spend, leads, cost per lead and multiple of the target, each with the file and weeks it came from; the rule that fired; the recommendation (pause, keep, too early, already paused); and a blank column for the person's call.
- Worked example (fictional practice data): [the practice company's dead ads on 2026-03-09](../../../examples/practice-company/work/content-ads/ads/2026-03-09_dead-ads.md). Against a target of 720, A1-VID spent 1,800 with no lead (2.5x: pause recommended), A1-DOC's cost per lead of 1,260 after 21 days (1.75x) brings the maintenance rule, A1-IMG and S1 are kept, and R1, one week old, is too early; the practice owner decides each.

## Never

- Never pauses, edits or deletes an ad, and never changes a budget: the spend is the person's, and so is every pause, made in their ad system.
- Never judges spend before the person has set `ad_lead` and `target_cost_per_lead`.
- Never presents a rule as a statistical test, and never fills a blank cell with a guess.

## Hands over

None as a receipt of its own. The verdicts feed D11, the monthly channel review (hand-over "Channel results": scale, fix or stop), whose steps sit in the agent file `.claude/agents/content-ads.md`.
