---
name: positive-replies
description: Positive replies for the Replies & meetings agent. Every Wednesday, scores each campaign that sent in the last 7 days with node scripts/gtm.mjs reply-rates - positive reply rate (interested, soft and referral first replies over all sends), the band at 500 sends or more, hostile and opt-out shares, campaigns reaching day 21 - and lists what is still waiting to be answered. Decides nothing. Use every Wednesday.
---

# Positive replies: scored every Wednesday

Tile: **Positive replies**, "scored every Wednesday". Chip: **Wed**.
Agent: Replies & meetings (stage 5). Workspace: the repo root, or the practice company with `--practice` on every command.

People can answer a campaign without wanting anything from it, so a count of replies flatters it. This skill reads the share of sends that drew a positive first reply, the same way every week, over seven days and never day by day.

## When to use

- Every Wednesday, by hand or as a scheduled task the person sets up.
- Before the day-21 retros of the days ahead, so the first replies they count are labelled.

## Reads

- `work/replies-meetings/first-replies.csv` (Reply sorter runs first on anything unlabelled).
- `data/sends.csv`, `data/campaigns.csv`.
- `gtm/metric-definitions.md`: the agreed definition of the positive reply rate, and your baseline.

## Steps

1. **Run Reply sorter** on anything not yet labelled.
2. **Run `node scripts/gtm.mjs reply-rates`.** It takes every campaign that sent in the 7 days to today and writes `work/replies-meetings/<date>_wednesday-scores.md`.
3. **Per campaign**: positive reply rate = (interested + soft + referral first replies) over all sends to date, with this week's first replies by label beside it. Out-of-office and bounce messages are not replies. The definition used is printed with the rate.
4. **The band, as information only.** Under 500 sends: report, decide nothing. At 500 or more: under 1%, fix or stop (the sending setup first, then the copy, then the list); 1% to under 2%, no rule in the source, so no call; 2% to 5%, keep and iterate; above 5%, scale.
5. **Beside each**: the hostile and opt-out shares of sends (Angry replies owns the pause rule).
6. **Day 21**: campaigns reaching day 21 this week are flagged; the keep, stop or test call belongs to that retro, against your baseline, not to Wednesday.
7. **What is still waiting**: interested replies (due the same day), referrals (24 h), hostile and unsure replies to read, overdue first; and this week's positive count for Closer hand-off.

## Frontal's rule

- Wednesday is reply day in Frontal's week [1]: every campaign that sent in the last 7 days is scored, and each label's next step follows [2].
- The positive reply rate's formula [3]; machine replies in no count, and no decision below about 500 sends [4].
- At 500 sends or more, the bands (under 1%, 2 to 5%, above 5%) and the hostile and opt-out lines [5].
- Scored every week, and again at day 21 before any keep, iterate or stop call [6]; read over 7 days, never daily [7].

[1]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/weekly-rhythm.md#L12
[2]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/weekly-rhythm.md#L22-L29
[3]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/positive-reply-scoring.md#L6
[4]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/positive-reply-scoring.md#L36-L37
[5]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/positive-reply-scoring.md#L42-L47
[6]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/positive-reply-scoring.md#L58
[7]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/weekly-rhythm.md#L49

## Output

- `work/replies-meetings/<date>_wednesday-scores.md`: per campaign, the rate to date, the band, hostile and opt-out shares, day 21; this week's labels; the closer count; what is still waiting.
- Worked example (fictional practice data): [2026-02-11](../../../examples/practice-company/work/replies-meetings/2026-02-11_wednesday-scores.md): C3 at 2.55% and C3B at 2.94% after 510 sends each (2% to 5%: keep and iterate), C1 at 0.80% after 503 sends (under 1%), C2 under 500 sends (report only). [2026-03-04](../../../examples/practice-company/work/replies-meetings/2026-03-04_wednesday-scores.md): C4 reaches day 21 on 2026-03-08 at 0.33%, and one referral is still waiting.

## Never

- Never makes a keep, stop or scale call: the band is information, the call is the day-21 retro's and the person's.
- Never reads a rate over less than 7 days.
- Never labels a reply here: that is Reply sorter's.

## Hands over

None. The scores feed D06 (the band for a positive reply's campaign), Closer hand-off and the day-21 retro.
