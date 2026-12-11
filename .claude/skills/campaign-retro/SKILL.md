---
name: campaign-retro
description: Campaign retro for the Reporting & ops agent. Every day, reads each campaign on its day 21, on its first 21 days of figures, with node scripts/gtm.mjs retro - positive reply rate on first replies over all sends, against your baseline - and recommends keep (2x baseline or more), stop (under 50%) or one single-variable test (in between), only at 500 sends or more; under that it records the figures and reads again on day 28, 35 and on while the campaign sends. Writes one entry per campaign with the person's outcome left blank for them to log. Use every day (a daily scheduled task); Friday keeps the week's log.
---

# Campaign retro: 2x baseline keeps, under 50% stops

Tile: **Campaign retro**, "2x baseline keeps, under 50% stops". Chip: **day 21**.
Agent: Reporting & ops (stage 8). Workspace: the repo root, or the practice company with `--practice` on every command.

Every campaign gets the same read on the same day of its life, against the same baseline, and the outcome is written down that day. Without the written outcome there is nothing for next quarter to learn from.

## When to use

- Every day, for every campaign whose day 21 is today: the [day-21 retro](../../../schedules/day-21-retro.md) scheduled task runs it daily. A missed run is caught up by the next run within 7 days, still on the first 21 days of figures.
- Again on day 28, 35 and on for a campaign read on under 500 sends, each time it sent in the 7 days since (a paused campaign that restarts is read again).
- On Friday the run also keeps the week's log page, even when nothing is read, and Weekly rhythm's Friday lists the week's reads and every outcome still blank.

## Reads

- `data/campaigns.csv` (launch date, segment, owner), `data/sends.csv`, `data/experiments.csv` (the test a campaign belongs to).
- `work/replies-meetings/first-replies.csv`: first replies only, labelled by Reply sorter.
- `gtm/metric-definitions.md`: the positive reply rate definition and your baseline (`baseline_positive_reply_rate`, `baseline_set_on`, `baseline_from`).

## Steps

1. **Run `node scripts/gtm.mjs retro`** every day (`--today <date>` to run it for another date, `--print` to write nothing). It takes every campaign whose day 21, its launch date plus 20 days, is that date, and every campaign whose day 21 came after the latest earlier page in `work/reporting-ops/retros/` (a missed run), up to 7 days back, that day included; each is read on its first 21 days of figures. It also re-reads, on day 28, 35 and on, a campaign last read on under 500 sends that sent in the 7 days since. It writes `work/reporting-ops/retros/<date>.md` when a campaign is read, and every Friday. A page that exists for the date is kept, never rewritten, so an outcome logged on it stays. `--print` reads no earlier page: it shows that day's day-21 reads and re-reads only.
2. **Day 21 is fixed**: every campaign is read on the same day of its life, so two campaigns are compared like for like. It holds whatever the number of steps, because no Frontal rule moves it for a shorter or longer sequence [3].
3. **The figures, per campaign**: sent and bounced; first replies, with out-of-office and bounce messages left out; positive first replies (interested, soft, referral); the positive reply rate over all sends (Real reply rate).
4. **Small sample first**: under 500 sends, the figures are recorded and the line is "Insufficient sample (N sends, under 500), read again next week"; the re-read comes on day 28, 35 and on, each time the campaign sent in the 7 days before, on its figures to that day. If it has stopped sending, the figures stay a read and no call is made on them unless it sends again (Small samples).
5. **The baseline**: your agreed positive reply rate with its date, campaigns and sends. None set: the figures only, nothing recommended. A baseline resting on under 500 sends is printed with a warning.
6. **The ratio and the call** (at 500 sends or more): the rate over the baseline. 2.00x or more: keep, and consider scaling. Under 0.50x: stop. In between, 0.50x included: one change, tested through Experiments in Frontal's order (the list and segment first, then the offer, the subject line, the opening, the call to action, the timing, the length). A ratio that would round onto an edge it missed is printed to three decimals (1.999x is a change, not a keep).
7. **The band beside it, for information**: the absolute band from Real reply rate. When the band and the ratio point different ways, the entry says so and the person weighs it.
8. **A test arm**: when the campaign is the control or the variant of a registered test, the entry says so; the test is judged by Test verdict on its own measurement date.
9. **The entry**: launch, day 21, the day it was read (day 21; up to day 28 after a missed run; day 28, 35 and on for a re-read), the date its figures run to, sent, positive, rate, band, ratio, recommendation, the one change where there is one, owner, and "Your outcome, and why" left blank.
10. **The log**: the person writes the outcome and the reason that same day, writing "unknown" rather than an estimate where a figure is missing [5]. A retro with no logged outcome does not count, and the quarterly review reads nothing else. Stopping, changing or scaling a live campaign is done by the person in the sending tool (it asks, `gtm/decision-rights.md`).

## Frontal's rule

- The three outcomes at the day-21 read: 2x the baseline or more keeps, under 50% stops, one single-variable change in between; the outcome is logged with its reason, and only logged outcomes reach the quarterly review [1].
- Friday is the retro slot, per campaign at day 21 [2]. This repo runs the read every day instead, so no campaign waits past its day 21, and keeps Friday for the week's log.
- Day 21 is the read date for any keep, change or stop call [3].
- The baseline: one campaign run for three weeks [4].
- What a campaign's record holds, in Frontal's words: "who it went to, what it said, what came back, and what we will do differently", ending on "keep / change / drop" [5].
- "Below roughly 500 sends, your reply rate is noise. Decide nothing from it." [6]
- This repo's choices: the steps follow `node scripts/gtm.mjs retro` and its entry; 2.00x keeps and exactly 0.50x is the middle; under 500 sends there is no call; the person sets the baseline (no averaging rule exists in the source, so none is applied).

[1]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/weekly-rhythm.md#L31-L33
[2]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/weekly-rhythm.md#L13
[3]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/positive-reply-scoring.md#L56-L58
[4]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/experiment-design.md#L48
[5]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/skills/gtm-context/modules/campaign-history.md#L3-L18
[6]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/README.md#L63

## Output

- `work/reporting-ops/retros/<date>.md`: on a day with a read, the table, then one entry per campaign with the outcome blank; on a Friday with none, the page says so and is kept as the week's log.
- Worked examples (fictional practice data), against a 1.2% baseline: [2026-02-08](../../../examples/practice-company/work/reporting-ops/retros/2026-02-08.md), C1 at day 21 on 413 sends, paused since its bounce stop: too small, a read. [2026-02-15](../../../examples/practice-company/work/reporting-ops/retros/2026-02-15.md), C1 re-read on day 28 after its restart, 563 sends, 0.71%, 0.59x: one change; C2 at day 21 on 272 sends: too small. [2026-02-16](../../../examples/practice-company/work/reporting-ops/retros/2026-02-16.md), C3B at 545 sends, 3.49%, 2.91x: keep; C3 at 2.75%, 2.29x: keep (both arms of test X1). [2026-03-02](../../../examples/practice-company/work/reporting-ops/retros/2026-03-02.md): the trade fair stand E1 listed apart because it has no sends to rate. [2026-03-08](../../../examples/practice-company/work/reporting-ops/retros/2026-03-08.md), C4 at 649 sends, 0.31%, 0.26x: stop. [2026-03-06](../../../examples/practice-company/work/reporting-ops/retros/2026-03-06.md): a Friday with nothing read, the page kept as the week's log.

## Never

- Never makes a keep, stop or change call under 500 sends, or without a baseline.
- Never fills in the person's outcome, and never stops, edits or scales a campaign itself.
- Never reads a campaign before its day 21, and never judges a test arm in place of Test verdict.

## Hands over

None. The logged outcomes feed the segment review (D01), the monthly channel review (D11), the variance review (D12) and the Quarterly review.
