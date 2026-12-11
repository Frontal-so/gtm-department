# Wednesday reply scores, 2026-03-04

> Practice company: fictional practice data. Not a result, not a benchmark.

Made by `node scripts/gtm.mjs reply-rates` from `work/replies-meetings/first-replies.csv` (first replies only, labelled by Reply sorter) and `data/sends.csv`. Campaigns that sent in the 7 days 2026-02-26 to 2026-03-04.

Positive reply rate = first replies labelled interested, soft or referral, over all sends to date. Out-of-office and bounce messages are not replies. Opt-outs are the larger of the sending tool's count and the replies labelled unsubscribe. Under 500 sends the rate is reported and nothing is decided. The band is information: the keep, stop or test call is made at the day-21 retro against your baseline.

| Campaign | Sent to date | Sent this week | Positive (to date) | Positive reply rate | Band | Hostile | Opt-outs | Pause flag | Day 21 |
|---|---|---|---|---|---|---|---|---|---|
| C1 | 863 | 60 | 6 | 0.70% | under 1%: fix or stop (the sending setup first, then the copy, then the list) | 1 (0.12%) | 3 (0.35%) | no | 2026-02-08 |
| C4 | 609 | 166 | 2 | 0.33% | under 1%: fix or stop (the sending setup first, then the copy, then the list) | 1 (0.16%) | 4 (0.66%) | no | 2026-03-08 (this week: the retro is due) |

## First replies this week, by label

| Campaign | positive_interested | positive_soft | positive_referral | neutral_question | negative_notnow | negative_notfit | negative_hostile | unsubscribe | ooo | bounce | other |
|---|---|---|---|---|---|---|---|---|---|---|---|
| C1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| C4 | 0 | 0 | 1 | 0 | 0 | 2 | 1 | 1 | 0 | 0 | 0 |

## Closer hand-off

1 positive first replies in the 7 days to 2026-03-04: 49 short of 50. No hand-off.

## Still to handle

- R0100, Practice Account F060, positive_referral, due 2026-03-04T12:40:00Z: draft for the person, due within 24 h: a note to the named person that names the referrer, and a thank-you to the referrer; the person sends both
