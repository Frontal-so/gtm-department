# Wednesday reply scores, 2026-02-04

> Practice company: fictional practice data. Not a result, not a benchmark.

Made by `node scripts/gtm.mjs reply-rates` from `work/replies-meetings/first-replies.csv` (first replies only, labelled by Reply sorter) and `data/sends.csv`. Campaigns that sent in the 7 days 2026-01-29 to 2026-02-04.

Positive reply rate = first replies labelled interested, soft or referral, over all sends to date. Out-of-office and bounce messages are not replies. Opt-outs are the larger of the sending tool's count and the replies labelled unsubscribe. Under 500 sends the rate is reported and nothing is decided. The band is information: the keep, stop or test call is made at the day-21 retro against your baseline.

| Campaign | Sent to date | Sent this week | Positive (to date) | Positive reply rate | Band | Hostile | Opt-outs | Pause flag | Day 21 |
|---|---|---|---|---|---|---|---|---|---|
| C1 | 413 | 116 | 3 | 0.73% | report only, decide nothing (under 500 sends) | 1 (0.24%) | 2 (0.48%) | no | 2026-02-08 (this week: the retro is due) |
| C2 | 188 | 128 | 1 | 0.53% | report only, decide nothing (under 500 sends) | 0 (0.00%) | 0 (0.00%) | no | 2026-02-15 |
| C3 | 310 | 240 | 7 | 2.26% | report only, decide nothing (under 500 sends) | 0 (0.00%) | 1 (0.32%) | no | 2026-02-16 |
| C3B | 310 | 240 | 8 | 2.58% | report only, decide nothing (under 500 sends) | 0 (0.00%) | 1 (0.32%) | no | 2026-02-16 |

## First replies this week, by label

| Campaign | positive_interested | positive_soft | positive_referral | neutral_question | negative_notnow | negative_notfit | negative_hostile | unsubscribe | ooo | bounce | other |
|---|---|---|---|---|---|---|---|---|---|---|---|
| C1 | 0 | 0 | 1 | 0 | 1 | 0 | 1 | 1 | 0 | 1 | 0 |
| C2 | 1 | 0 | 0 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 0 |
| C3 | 5 | 1 | 1 | 0 | 0 | 1 | 0 | 1 | 1 | 0 | 0 |
| C3B | 5 | 1 | 1 | 0 | 0 | 2 | 0 | 1 | 0 | 0 | 0 |

## Closer hand-off

16 positive first replies in the 7 days to 2026-02-04: 34 short of 50. No hand-off.

## Still to handle

Nothing waiting: every interested reply, referral, hostile reply and unsure reply has been handled.
