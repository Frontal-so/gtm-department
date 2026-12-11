# Wednesday reply scores, 2026-02-18

> Practice company: fictional practice data. Not a result, not a benchmark.

Made by `node scripts/gtm.mjs reply-rates` from `work/replies-meetings/first-replies.csv` (first replies only, labelled by Reply sorter) and `data/sends.csv`. Campaigns that sent in the 7 days 2026-02-12 to 2026-02-18.

Positive reply rate = first replies labelled interested, soft or referral, over all sends to date. Out-of-office and bounce messages are not replies. Opt-outs are the larger of the sending tool's count and the replies labelled unsubscribe. Under 500 sends the rate is reported and nothing is decided. The band is information: the keep, stop or test call is made at the day-21 retro against your baseline.

| Campaign | Sent to date | Sent this week | Positive (to date) | Positive reply rate | Band | Hostile | Opt-outs | Pause flag | Day 21 |
|---|---|---|---|---|---|---|---|---|---|
| C1 | 653 | 150 | 5 | 0.77% | under 1%: fix or stop (the sending setup first, then the copy, then the list) | 1 (0.15%) | 2 (0.31%) | no | 2026-02-08 |
| C2 | 332 | 80 | 2 | 0.60% | report only, decide nothing (under 500 sends) | 0 (0.00%) | 1 (0.30%) | no | 2026-02-15 |
| C3 | 615 | 105 | 15 | 2.44% | 2% to 5%: keep it running and iterate | 0 (0.00%) | 2 (0.33%) | no | 2026-02-16 (this week: the retro is due) |
| C3B | 615 | 105 | 19 | 3.09% | 2% to 5%: keep it running and iterate | 0 (0.00%) | 2 (0.33%) | no | 2026-02-16 (this week: the retro is due) |
| C4 | 120 | 120 | 0 | 0.00% | report only, decide nothing (under 500 sends) | 0 (0.00%) | 1 (0.83%) | no | 2026-03-08 |

## First replies this week, by label

| Campaign | positive_interested | positive_soft | positive_referral | neutral_question | negative_notnow | negative_notfit | negative_hostile | unsubscribe | ooo | bounce | other |
|---|---|---|---|---|---|---|---|---|---|---|---|
| C1 | 0 | 1 | 0 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 0 |
| C2 | 0 | 0 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 0 |
| C3 | 2 | 0 | 0 | 0 | 0 | 1 | 0 | 1 | 1 | 0 | 0 |
| C3B | 3 | 1 | 0 | 0 | 0 | 1 | 0 | 1 | 0 | 1 | 0 |
| C4 | 0 | 0 | 0 | 0 | 0 | 2 | 0 | 1 | 1 | 0 | 0 |

## Closer hand-off

7 positive first replies in the 7 days to 2026-02-18: 43 short of 50. No hand-off.

## Still to handle

Nothing waiting: every interested reply, referral, hostile reply and unsure reply has been handled.
