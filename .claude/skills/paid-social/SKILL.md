---
name: paid-social
description: Paid social for the Content & ads agent. Reads your exported social ad files and checks three things. Audiences: each cold audience against the minimum of 15,000 per cold campaign, and its exclusions. Creative tests: how many tests a month your testing budget pays for (testing budget / (3 x target cost per lead)), the active ads per campaign, and the next tests drafted image first. Lead forms: questions, prefill, work email and confirmation against Frontal's setup rules, with sends over opens. Launch steps wait until the person confirms the retargeting lists exist. Analysis, drafts and recommendations only: the person makes every change in their ad system. Use before a social launch, every month, and before the monthly channel review.
---

# Paid social: audiences, creative tests, lead forms

Tile: **Paid social**, "audiences, creative tests, lead forms". Chip: none.
Agent: Content & ads (stage 7). Workspace: the repo root, or the practice company with `--practice` on every command.

On the social network's ads, three things decide what a lead costs: an audience big enough for your ad system to learn from, enough budget to test creative properly, and a lead form that brings people who remember filling it in. This skill checks all three from your exports and drafts what to change; you make the changes in your ad system.

## When to use

- Before launching a social campaign, to check the plan (after Retargeting lists).
- Every month, and before the monthly channel review (D11).
- When a social campaign's leads stop, or its leads go quiet when sales calls them.

## Reads

- `gtm/metric-definitions.md`: `currency`, `ad_lead`, `target_cost_per_lead`.
- `data/ads/audiences.csv`: every audience, its type, size and the date the size was read.
- `data/ads/ads.csv`: the `social` rows, for live ads per campaign.
- `data/ads/budgets.csv`: `testing_budget` per month.
- `data/ads/lead-forms.csv`: each form's questions, prefill, work email, opens and sends.
- `.claude/skills/paid-social/tests-and-forms.md`: the concept types, the image-first flow and the lead form tables.

## Steps

1. **The lead and the target first.** If `ad_lead` or `target_cost_per_lead` is still blank, ask the person for both and stop before judging any spend. A needed file that is empty: say so and stop at that step.
2. **Retargeting lists before any launch.** If a new campaign is planned, read the latest Retargeting lists output. The launch steps (the drafted plan for the new campaign) stop until the person confirms the lists exist.
3. **Audiences.** Each cold audience's `size` and `size_on` against the minimum of 15,000 per cold campaign. Under it: combine with a similar region or broaden, never split further. Too narrow kills performance: the cost per thousand impressions spikes, your ad system has too few data points to learn from, only a small share of the audience is ever reached, and the budget does not spend in full whatever the bid. Check that existing customers, competitors and people who already became leads are excluded from cold campaigns. After a broadening, lower costs per thousand impressions and per click with a lower CTR and engagement are the expected outcome, not a finding; the cost per lead may go either way.
4. **Creative tests.** Tests a month = the month's `testing_budget` / (3 x target cost per lead): each test needs 3 times the target in spend before it is read. Under 1: "fewer than one test a month at this budget", with the testing budget one test a month needs (3x the target). Count each campaign's live ads: keep 4 or more active, run 4 to 6 variants at a time, rotate every 2 to 3 weeks (Ad refresh times the rotation). Draft the next tests from `tests-and-forms.md`: one concept per test, its type, image first.
5. **Lead forms.** For each form and period: sends over opens, then the setup against the rules: 1 to 3 qualifying questions, multiple choice, easiest first (4 or more is too many: each question adds drop-off); contact fields prefilled from the profile, except the work email, which the person types; a review step before sending; a confirmation that says what happens next (the form file has no column for these two: ask the person, or mark them unknown). Recommend the changes, and the friction level that fits the campaign's goal.
6. **Form or page.** From the decision table in `tests-and-forms.md`, recommend a lead form or a landing page for each offer.
7. **Small numbers.** A test is read after 3x the target in spend; the rules are repeatable, not statistical tests. Spend with no leads goes to Dead ads.
8. Write `work/content-ads/ads/<YYYY-MM-DD>_paid-social.md`, with the person's call left blank on each recommendation.

## Frontal's rule

- No single ideal cold audience size, but too narrow kills performance; at least 15,000 members per cold campaign, combining similar regions to stay above it [1].
- Broadening lowers costs per impression and click and lowers CTR and engagement: expected, not unexpected [1].
- Tests a month = testing budget / (3 x target cost per lead); test new concepts as static images first, then take the proven concept into video and other formats [1].
- Run 4 to 6 variants at a time and rotate every 2 to 3 weeks; keep 4 or more active ads per campaign; test video, document, image and carousel formats [1].
- Lead forms: work email typed, 1 to 3 multiple-choice questions, a review step, and a confirmation with the next step: friction on purpose, so the lead remembers signing up [1].

Frontal paid-media source, commit 31656bd: https://github.com/Frontal-so/ads-skills/tree/31656bd

[1]: https://github.com/Frontal-so/ads-skills/tree/31656bd

## Output

- `work/content-ads/ads/<YYYY-MM-DD>_paid-social.md` (a second run the same day adds `-v2`; nothing is overwritten): the audiences against the minimum, the exclusions, tests a month with its sum, live ads per campaign, the drafted tests, each form's figures and setup with the drafted changes, and the launch plan if one is due (or the line saying it waits for the lists). Every figure carries the file and period it came from.
- Worked example (fictional practice data): [the practice company's paid social on 2026-03-09](../../../examples/practice-company/work/content-ads/ads/2026-03-09_paid-social.md). A1's cold audience of 42,000 is above the 15,000 minimum; tests a month = 1,000 / (3 x 720) = 0.46, fewer than one test a month at this budget; lead form LF1 asks 7 questions, is not prefilled and had 71 opens for 6 sends: cut it to 2 questions, prefill it and require a typed work email; and the cold audience does not exclude competitors.

## Never

- Never creates, launches, enables or changes a campaign, ad, audience, form or budget: the person makes every change in their ad system.
- Never drafts a launch before the person confirms the retargeting lists exist.
- Never presents a rule as a statistical test, and never fills a blank cell with a guess.

## Hands over

None as a receipt of its own. The audience, test and form findings feed D11, the monthly channel review (hand-over "Channel results": scale, fix or stop), whose steps sit in the agent file `.claude/agents/content-ads.md`.
