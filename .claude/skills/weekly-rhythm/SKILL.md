---
name: weekly-rhythm
description: Weekly rhythm for the Reporting & ops agent. Holds the operating week to 3 fixed days and one page per week - Monday inboxes (each campaign's bounce rate and total replies on the 7 days before, against the 7 days before that, the latest placement result, and on alternate Mondays the spare mailbox capacity), Wednesday replies (the positive reply scores and what still waits on a person), Friday retros (the week's day-21 retro pages, the Friday log, and the outcomes not yet logged). It reads, flags and links; every pause, purchase, reply and keep or stop call stays the person's. Use every Monday, Wednesday and Friday, by hand or as three scheduled tasks.
---

# Weekly rhythm: Mon inboxes, Wed replies, Fri retros

Tile: **Weekly rhythm**, "Mon inboxes, Wed replies, Fri retros". Chip: **3 days**.
Agent: Reporting & ops (stage 8). Workspace: the repo root, or the practice company with `--practice` on every command.

Frontal's GTM ops kit calls the week "the loop; everything else is a station on it" [1]. In this repo the loop is three days, each reading what the other skills already wrote, each on a full 7-day window, and one page a week that names the owner of every flag.

## When to use

- Every Monday, Wednesday and Friday once a campaign is recorded (`node scripts/gtm.mjs require reporting-ops`).
- As three recurring scheduled tasks, one per day (`schedules/` holds the prompts): the days are fixed slots in the calendar [3], so the week does not depend on someone remembering it.
- In the cloud: a cloud scheduled task starts from a fresh copy of the repo, which holds no data, so it needs a connector to your sending tool for the counts. Without one, run the three days as desktop scheduled tasks or by hand.
- Not for the quarter: Quarterly review is its own skill, on the first Monday of each quarter.

## Reads

- `data/sends.csv` (daily sent, bounced and opted out, per campaign) and `data/campaigns.csv`.
- `work/replies-meetings/first-replies.csv` (labelled by Reply sorter).
- `data/mailboxes.csv` (status, warm-up start, daily cap, health note) and `data/placement.csv` (seed results per sender group).
- The pages the day's other skills write: Deliverability and Inbox test (Outbound), Positive replies (Replies & meetings), Campaign retro.

## Steps

Each day writes its section of one page, `work/reporting-ops/weekly/<monday>.md`, started on the Monday. Every flag on the page names its owner and the skill that drafts the next move; the page itself changes nothing.

**Monday: the sending side** (`data/sends.csv`, `data/placement.csv`, `data/mailboxes.csv`).

1. **One table, one row per campaign** that sent in the 7 calendar days before the Monday: sent, bounced, the bounce rate, the same rate on the 7 days before that and which way it moved, then sent and total replies to date (out-of-office and bounce messages are not replies).
2. **What each bounce rate leads to here.** Over 5%: Deliverability runs `node scripts/gtm.mjs bounce-check data/sends.csv --campaign <id>`, which stops the campaign; the pause in the sending tool is taken under the standing rule only when the person approved it and a sending tool is connected, otherwise it is a flag and an ask, and Lists & data prepares D04. From 2% to 5%: a question to the person, whether to pause and re-verify the list, because no standing rule covers it (`gtm/decision-rights.md`). Under 2%: no flag [4].
3. **The reply column of the same table**: a campaign at 200 sends or more to date with total replies under 1% is flagged, at any volume; Small samples says why this check does not wait for 500 [4].
4. **Placement**: the newest result in `data/placement.csv` for the busiest sender group, with Inbox test's page linked. Inbox test holds the 90% and 80% lines and drafts any pause for the person. A result older than 7 days: the page says the next test is due.
5. **Alternate Mondays, spare capacity** from `data/mailboxes.csv`: the active sender group and its sends a day over the 7 days; the warmed spares, meaning mailboxes outside the group with 14 days of warm-up or more; and their daily caps added up, as a share of the volume sent. Under 50%, the page states how many sends a day of spare capacity are missing and that the order is due now, since a new mailbox needs 2 weeks or more of warm-up before it can carry volume [5]. Mailboxes whose status or note says degraded or blocked in warm-up are listed for the person to retire and replace with a warmed spare. Buying, setting up, retiring and promoting mailboxes all happen in the person's sending tool.
6. **No flag**: the Monday section is the one line "nothing to act on". Nothing is read day by day between Mondays [6].

**Wednesday: the reply side** (`work/replies-meetings/first-replies.csv`).

7. Positive replies runs `node scripts/gtm.mjs reply-rates` for every campaign that sent in the last 7 days and writes `work/replies-meetings/<date>_wednesday-scores.md`. The weekly page links it; the rate and its bands are Real reply rate's.
8. **Still waiting on a person**: the scores page's "Still to handle" list, copied with its clocks: an interested reply gets a person's answer the same day, and a referral's named contact is written to within 24 hours, naming who referred them [7]. Replies & meetings drafts each one (Positive replies, Referrals, Angry replies, Unsure replies); the person sends.
9. **The closer count**: positive first replies in the 7 days. At 50 or more in a week, Closer hand-off proposes a dedicated closer and prepares the threads' hand-off for that Wednesday morning, the owner left to the person [7].

**Friday: the retro side.**

10. Campaign retro runs every day (`node scripts/gtm.mjs retro`, the [day-21 retro](../../../schedules/day-21-retro.md) task), so each campaign is read on its own day 21 in `work/reporting-ops/retros/<date>.md`. On Friday the same command writes the Friday log page, also when nothing is read that day. The weekly page links every retro page of the 7 days to Friday and the Friday log.
11. **Outcomes not yet logged**: the weekly page lists every retro entry whose "Your outcome, and why" is still blank, for the person to fill that day. The quarterly review counts logged outcomes only [8].
12. **The page's last section**: what was left alone on purpose, such as a daily read or a reaction to one bad day [6].

## Frontal's rule

- The week, in Frontal's words: "Monday deliverability review, Wednesday reply sweep, Friday retros, biweekly rotation, quarterly review" [2], each a recurring slot in the calendar [3].
- Monday's numbers: bounce rate on the last 7 days per campaign, under 2%, 2% to 5% and over 5%; 200 sends with total replies under 1% is a circuit breaker [4].
- Spare mailbox capacity between 50% and 100% of the active volume, and 2 weeks or more of warm-up for a new mailbox [5].
- 7-day windows only, never a single day, and the Friday log is never skipped [6].
- Wednesday's clocks: the same day for an interested reply, 24 hours for a referral; 50 positive replies a week calls for a dedicated closer [7].
- In the source, Friday reads each campaign at day 21; only a logged outcome reaches the quarterly review [8].
- This repo's choices: the placement result is read on Monday and judged by Inbox test; the Monday window is the 7 calendar days before the Monday; the 2% to 5% pause is asked, never taken (decision rights); the source's minutes per slot are left out; the retro read itself runs every day, so a campaign is read on its own day 21 and never waits for Friday, and Friday gathers the week's reads and keeps the log; the day-by-day steps are this repo's, built on its own files and commands.

[1]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/README.md#L54
[2]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/README.md#L46
[3]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/weekly-rhythm.md#L5-L16
[4]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/weekly-rhythm.md#L18-L20
[5]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/weekly-rhythm.md#L35-L37
[6]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/weekly-rhythm.md#L47-L51
[7]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/weekly-rhythm.md#L22-L29
[8]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/weekly-rhythm.md#L31-L33

## Output

- `work/reporting-ops/weekly/<monday>.md`: Monday's 7-day table per campaign (bounces, band, the week before, the direction, the reply check), the placement read, the spare capacity on alternate weeks, the Wednesday and Friday links with what still waits on the person, and what was left alone.
- Worked examples (fictional practice data): [week of 2026-02-02](../../../examples/practice-company/work/reporting-ops/weekly/2026-02-02.md): C1 at 16 bounces on 274 sends in the 7 days, 5.84%, over 5%: stopped that Monday with its D04 receipt; the latest placement test is 17 days old and at 87.50%, so one is due. [Week of 2026-02-09](../../../examples/practice-company/work/reporting-ops/weekly/2026-02-09.md): every sending campaign under 2%; the 2026-02-04 placement test at 75%, under 80%, and no pause recorded since (restated as the owner's call); the rotation finds one warmed spare at 30 a day, 26% of the volume sent, under 50%: about 28 a day more is due to be ordered now.

## Never

- Never reads a rate or a bounce figure over less than 7 days, and never reacts to one day.
- Never pauses a campaign at 2% to 5% without the person's yes; never buys, sets up, retires or rotates a mailbox; never sends a reply.
- Never skips a Friday page, even when nothing reaches day 21.
- Never makes the keep, stop or scale call: Campaign retro recommends it, the person makes it.

## Hands over

None of its own. Monday's flags go to Outbound (Deliverability, Inbox test) and to Lists & data for D04; Wednesday's page feeds D06 and D11; the week's retros feed D01, D11 and the Quarterly review.
