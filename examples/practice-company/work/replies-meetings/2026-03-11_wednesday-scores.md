# Wednesday reply scores, 2026-03-11

> Practice company: fictional practice data. Not a result, not a benchmark.

Made by `node scripts/gtm.mjs reply-rates` from `work/replies-meetings/first-replies.csv` (first replies only, labelled by Reply sorter) and `data/sends.csv`. Campaigns that sent in the 7 days 2026-03-05 to 2026-03-11.

Positive reply rate = first replies labelled interested, soft or referral, over all sends to date. Out-of-office and bounce messages are not replies. Opt-outs are the larger of the sending tool's count and the replies labelled unsubscribe. Under 500 sends the rate is reported and nothing is decided. The band is information: the keep, stop or test call is made at the day-21 retro against your baseline.

| Campaign | Sent to date | Sent this week | Positive (to date) | Positive reply rate | Band | Hostile | Opt-outs | Pause flag | Day 21 |
|---|---|---|---|---|---|---|---|---|---|
| C4 | 769 | 160 | 2 | 0.26% | under 1%: fix or stop (the sending setup first, then the copy, then the list) | 2 (0.26%) | 5 (0.65%) | no | 2026-03-08 |

## First replies this week, by label

| Campaign | positive_interested | positive_soft | positive_referral | neutral_question | negative_notnow | negative_notfit | negative_hostile | unsubscribe | ooo | bounce | other |
|---|---|---|---|---|---|---|---|---|---|---|---|
| C4 | 0 | 0 | 0 | 0 | 0 | 1 | 1 | 1 | 0 | 0 | 1 |

## Closer hand-off

0 positive first replies in the 7 days to 2026-03-11: 50 short of 50. No hand-off.

## Still to handle

Nothing waiting: every interested reply, referral, hostile reply and unsure reply has been handled.

Handled after the due time:
- R0100, Practice Account F060, positive_referral: due 2026-03-04T12:40:00Z, handled 2026-03-05T13:40:00Z.
