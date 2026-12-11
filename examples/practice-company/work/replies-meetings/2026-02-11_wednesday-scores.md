# Wednesday reply scores, 2026-02-11

> Practice company: fictional practice data. Not a result, not a benchmark.

Made by `node scripts/gtm.mjs reply-rates` from `work/replies-meetings/first-replies.csv` (first replies only, labelled by Reply sorter) and `data/sends.csv`. Campaigns that sent in the 7 days 2026-02-05 to 2026-02-11.

Positive reply rate = first replies labelled interested, soft or referral, over all sends to date. Out-of-office and bounce messages are not replies. Opt-outs are the larger of the sending tool's count and the replies labelled unsubscribe. Under 500 sends the rate is reported and nothing is decided. The band is information: the keep, stop or test call is made at the day-21 retro against your baseline.

| Campaign | Sent to date | Sent this week | Positive (to date) | Positive reply rate | Band | Hostile | Opt-outs | Pause flag | Day 21 |
|---|---|---|---|---|---|---|---|---|---|
| C1 | 503 | 90 | 4 | 0.80% | under 1%: fix or stop (the sending setup first, then the copy, then the list) | 1 (0.20%) | 2 (0.40%) | no | 2026-02-08 |
| C2 | 252 | 64 | 2 | 0.79% | report only, decide nothing (under 500 sends) | 0 (0.00%) | 1 (0.40%) | no | 2026-02-15 (this week: the retro is due) |
| C3 | 510 | 200 | 13 | 2.55% | 2% to 5%: keep it running and iterate | 0 (0.00%) | 1 (0.20%) | no | 2026-02-16 |
| C3B | 510 | 200 | 15 | 2.94% | 2% to 5%: keep it running and iterate | 0 (0.00%) | 1 (0.20%) | no | 2026-02-16 |

## First replies this week, by label

| Campaign | positive_interested | positive_soft | positive_referral | neutral_question | negative_notnow | negative_notfit | negative_hostile | unsubscribe | ooo | bounce | other |
|---|---|---|---|---|---|---|---|---|---|---|---|
| C1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | 0 | 0 |
| C2 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 1 | 0 | 0 | 0 |
| C3 | 3 | 2 | 1 | 0 | 1 | 3 | 0 | 0 | 0 | 0 | 0 |
| C3B | 5 | 1 | 1 | 0 | 1 | 1 | 0 | 0 | 1 | 0 | 0 |

## Closer hand-off

15 positive first replies in the 7 days to 2026-02-11: 35 short of 50. No hand-off.

## Still to handle

Nothing waiting: every interested reply, referral, hostile reply and unsure reply has been handled.
