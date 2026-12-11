---
name: closer-hand-off
description: Closer hand-off for the Replies & meetings agent. At the Wednesday sweep, counts positive first replies (interested, soft and referral) over the last 7 days across all campaigns; at 50 or more, flags that a dedicated closer is needed with the hand-off due Wednesday morning, and builds the pack of every open positive thread with its next step, due time and a blank owner column. Use every Wednesday.
---

# Closer hand-off: a closer joins when replies pile up

Tile: **Closer hand-off**, "a closer joins when replies pile up". Chip: **50+ a week**.
Agent: Replies & meetings (stage 5). Workspace: the repo root, or the practice company with `--practice` on every command.

Fifty people a week who want to talk is more than whoever runs the campaigns can answer the same day. Past that point, interested replies wait, and a reply that waits goes cold. The count says when someone else needs to take the conversations.

## When to use

- Every Wednesday, before the sweep, so the count is ready at the start of the day.
- When the person asks whether they need help with replies.

## Reads

- `work/replies-meetings/first-replies.csv` and the latest `<date>_referrals.csv`.
- The week's count from `node scripts/gtm.mjs reply-rates` (the "Closer hand-off" section).

## Steps

1. **Count positive first replies** (interested, soft and referral) received in the 7 days to Wednesday, across all campaigns. Positive replies, not all replies.
2. **50 or more**: flag that a dedicated closer is needed and that the hand-off is due Wednesday morning. Exactly 50 flags.
3. **Build the pack**: every open positive thread with its label, received time, company, what they asked for, the drafted next step, the due time (interested the same day, referral 24 h) and an overdue flag, and a blank owner column.
4. **Under 50**: the count and how far it is from 50. No flag, no pack.
5. Write `work/replies-meetings/<date>_closer-hand-off.csv` when the rule is met, and the count in the chat.

## Frontal's rule

- At 50 or more positive replies in one week, a dedicated closer joins, and the hand-off happens on Wednesday morning [1].
- Positive means interested, soft or referral [2]; interested the same day, referrals within 24 h [3].

[1]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/weekly-rhythm.md#L24-L29
[2]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/positive-reply-scoring.md#L6
[3]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/positive-reply-scoring.md#L51-L52

## Output

- `work/replies-meetings/<date>_closer-hand-off.csv` at 50 or more: the open positive threads, with a blank owner column.
- The count in that Wednesday's scores either way.
- Worked example (fictional practice data): the practice company never reaches 50. Its busiest week is the 7 days to [2026-02-04](../../../examples/practice-company/work/replies-meetings/2026-02-04_wednesday-scores.md), with 16 positive first replies, 34 short of 50, so there is no flag and no pack.

## Never

- Never names the closer or assigns a thread: the owner column stays blank for the person.
- Never counts raw replies toward the 50.

## Hands over

None. The pack goes to the person, who decides who the closer is.
