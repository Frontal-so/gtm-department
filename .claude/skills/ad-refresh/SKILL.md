---
name: ad-refresh
description: Ad refresh for the Content & ads agent. Keeps new creative coming before your ads wear out. Plans a refresh for every live ad on a 14 to 21 day cycle (the replacement drafted by day 14, live beside the old ad by day 21), and every Monday reads the fatigue signals in your weekly ad export (frequency against the line for the audience type, CTR against the ad's first week, cost per thousand impressions over two weeks), classes each ad healthy, warning, urgent or depleted, and drafts the next creative briefs. Real fatigue brings a refresh forward. Analysis, briefs and recommendations only: the person makes every change in their ad system. Use every Monday after the weekly export, and before the monthly channel review.
---

# Ad refresh: new creative before ads wear out

Tile: **Ad refresh**, "new creative before ads wear out". Chip: **14 to 21 days**.
Agent: Content & ads (stage 7). Workspace: the repo root, or the practice company with `--practice` on every command.

B2B audiences are small, so the same people see the same ad week after week, and an ad that worked in week one costs more per lead by week four. The answer is a rhythm, not a rescue: new creative ready on a 14 to 21 day cycle, so a replacement is always waiting when the signals turn. This skill plans that rhythm, reads the signals every Monday and drafts the briefs; you make the ads and the changes in your ad system.

## When to use

- Every Monday, once the week's ad export is in `data/ads/ads.csv`, after Dead ads.
- When a new ad goes live, to set its refresh dates.
- Before the monthly channel review (D11).

## Reads

- `gtm/metric-definitions.md`: `currency` and `ad_lead`.
- `data/ads/ads.csv`: one row per ad per week, with `launch_date`, `status`, `spend`, `impressions`, `clicks`, `leads` and `frequency`.
- `data/ads/audiences.csv`: each ad's audience and its `type` (cold or retargeting), for the frequency line.
- The latest Dead ads output in `work/content-ads/ads/`, so an ad already recommended for a pause is not also refreshed.
- `.claude/skills/ad-refresh/signals.md`: the signal table, the frequency bands, the creative lifespans, the weekly check, the four classes and the rotation rules.
- `gtm/facts.md`, for any figure or claim a new creative brief would carry.

## Steps

1. **Read the export.** If `data/ads/ads.csv` is empty, say so and stop. Take every week that ended before the review date. Per ad: days live (the review date minus `launch_date`), and per week its CTR (clicks over impressions), cost per thousand impressions (spend over impressions x 1,000) and frequency. A blank cell is "unknown", never zero.
2. **The refresh dates.** For every live social ad: its replacement brief is due by day 14 and the new creative goes live beside it by day 21. A social ad at day 21 or past it with no newer creative live in its campaign is "refresh due now". Search text ads are shown per search, not again and again to one audience, and carry no frequency: read only their CTR trend (step 4), and refresh one when its CTR falls.
3. **The frequency line.** Each social ad's latest weekly frequency against the band for its audience type in `signals.md` (cold: warning from 2.5, critical over 4.0; retargeting: warning from 4.0, critical over 6.0; a contact list of named target accounts: warning from 5.0, critical over 8.0).
4. **The CTR trend.** The latest week's CTR against the two weeks before and against the ad's baseline, its CTR in its first week live. Down 15 to 20% or more: fatigue likely. Stable CTR with rising frequency: a refresh is needed within 7 days.
5. **The cost per thousand impressions.** Up 30% or more over two weeks with the audience unchanged: fatigue or more competition in the auction; say both.
6. **Class each ad** from the table in `signals.md`: healthy (keep running), warning (prepare the replacement, live within 7 days), urgent (frequency over the line and CTR down 20% or more: recommend a replacement now, live within 24 to 48 hours), depleted (4 weeks or more running, frequency over 5.0, well below baseline: recommend a pause, don't iterate; the person pauses it). An ad the latest Dead ads output recommends pausing is listed with that recommendation and its class, and gets no refresh of its own.
7. **Draft the briefs.** For each ad due, warning or urgent: one brief per new creative, keeping the rotation (about half proven winners, three in ten iterations on a winner with the same angle and a new hook, format or design, two in ten new concepts). Each brief names the concept, the format, the hook and what it iterates on. A figure or claim in a brief comes from `gtm/facts.md` and the finished copy passes `node scripts/gtm.mjs facts-check` before it goes anywhere.
8. **How to rotate**, in the output: launch the new ads beside the old ones in the same audience; don't swap the creative inside an ad that performs (editing resets what your ad system has learnt); pausing is not editing.
9. **Say what the rules are.** The bands, lifespans and percentages are repeatable rules of thumb from practice, not statistical tests.
10. Write `work/content-ads/ads/<YYYY-MM-DD>_ad-refresh.md`, with the person's call left blank on each row.

## Frontal's rule

- B2B audiences are smaller, so frequency builds faster, and people pay less attention to ads at work: net result, a 14 to 21 day refresh cycle for most B2B campaigns [1].
- Typical creative lifespans: static image 14 to 28 days, video under 30 seconds 21 to 35 days, carousel 21 to 35 days, customer video or testimonial 28 to 42 days [1].
- Fatigue signals: frequency over 4.0 on a cold audience or over 6.0 on retargeting (urgent); CTR down 20% or more from its baseline, or cost per thousand impressions up 30% or more over 2 weeks (warning); cost per lead rising with the audience unchanged (monitor) [1].
- Check the signals weekly on Monday, launch new creative variations every 2 weeks, test new concepts at least monthly, refresh the whole creative library quarterly [1].
- Run 4 to 6 variants at a time and rotate every 2 to 3 weeks [1].

Frontal paid-media source, commit 31656bd: https://github.com/Frontal-so/ads-skills/tree/31656bd

[1]: https://github.com/Frontal-so/ads-skills/tree/31656bd

## Output

- `work/content-ads/ads/<YYYY-MM-DD>_ad-refresh.md` (a second run the same day adds `-v2`; nothing is overwritten): per ad, the days live, the refresh dates (brief by day 14, live by day 21), the latest frequency against its line, the CTR against its first week and the two weeks before, the cost per thousand impressions over two weeks, the class, the recommendation and a blank column for the person's call; then the drafted briefs and the rotation notes. Every figure carries the file and weeks it came from.
- Worked example (fictional practice data): [the practice company's ad refresh on 2026-03-09](../../../examples/practice-company/work/content-ads/ads/2026-03-09_ad-refresh.md). A1's three ads reach day 21 that day with no newer creative live: the refresh is due now. A1-IMG is urgent (frequency 4.3 on a cold audience, CTR 0.62% against 0.90% in its first week, down 31%): replace now, with a brief that iterates on its angle. A1-VID and A1-DOC are in warning and carry Dead ads' pause recommendations. R1-PROOF, one week old, is healthy, its brief due by 2026-03-16 and its new creative by 2026-03-23. S1's search ads hold their CTR.

## Never

- Never creates, edits, pauses or launches an ad, and never changes a budget: the person makes every change in their ad system.
- Never presents a band or a lifespan as a test result, and never fills a blank cell with a guess.
- Never puts a figure or a claim in a brief that is not in `gtm/facts.md`.

## Hands over

None as a receipt of its own. The classes and refresh dates feed D11, the monthly channel review (hand-over "Channel results": scale, fix or stop), whose steps sit in the agent file `.claude/agents/content-ads.md`.
