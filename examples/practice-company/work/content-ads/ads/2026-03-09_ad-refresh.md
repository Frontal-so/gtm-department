# Ad refresh, 2026-03-09

> Practice company: fictional practice data. Not a result, not a benchmark.

Made by the Ad refresh skill on 2026-03-09 from `data/ads/ads.csv` (the weeks starting 2026-02-02 to 2026-03-02), `data/ads/audiences.csv` (each ad's audience type), the Dead ads output of the same day (`2026-03-09_dead-ads.md`), `.claude/skills/ad-refresh/signals.md` and `gtm/facts.md` (for the briefs).

## Per ad

CTR: its first week / the two weeks before the latest / the latest week. Cost per thousand impressions: the latest week against two weeks before. Frequency: the latest week, against the line for the audience type (cold: warning from 2.5, over 4.0 critical; retargeting: warning from 4.0, over 6.0 critical).

| Ad | Format, audience | Days live | Refresh dates | Frequency | CTR | Cost per thousand | Class | Recommendation | Your call |
|---|---|---|---|---|---|---|---|---|---|
| S1-1 | search text | 35 | not on a cycle | no frequency | 2.97% / 2.92%, 3.01% / 2.99% (up 1%) | not read | healthy | keep; refresh when its CTR falls | |
| S1-2 | search text | 35 | not on a cycle | no frequency | 2.86% / 2.93%, 2.91% / 2.88% (up 1%) | not read | healthy | keep; refresh when its CTR falls | |
| A1-DOC | carousel, cold | 21 | refresh due now | 3.2 (warning band) | 0.90% / 0.90%, 0.80% / 0.70% (down 22%) | down 4% | warning | Dead ads recommends a pause: no refresh of its own | |
| A1-IMG | image, cold | 21 | refresh due now | 4.3 (over the line) | 0.90% / 0.90%, 0.75% / 0.62% (down 31%) | down 7% | urgent | replace now (within 24 to 48 hours): brief 1 | |
| A1-VID | video, cold | 21 | refresh due now | 2.9 (warning band) | 0.50% / 0.50%, 0.43% / 0.38% (down 23%) | down 4% | warning | Dead ads recommends a pause: no refresh of its own | |
| R1-PROOF | image, retargeting | 7 | brief by 2026-03-16, live by 2026-03-23 | 2.1 (safe) | 1.00% (one week: no trend yet) | under 3 weeks | healthy | keep running | |

- **A1's three ads reach day 21 today with no newer creative live in A1**: the refresh is due now. On the 14 to 21 day cycle, the briefs were due by 2026-03-02.
- **A1-IMG is urgent**: frequency 4.3 on a cold audience, over the 4.0 line, and CTR 0.62% against 0.90% in its first week, down 31%. It is also A1's only ad under the target (Dead ads): its angle is the proven one, so brief 1 iterates on it.
- **A1-VID and A1-DOC** are in the warning band, and Dead ads recommends pausing both; their concepts are not refreshed.
- **R1-PROOF**, one week old on a retargeting audience, is healthy: its brief is due by 2026-03-16 and its new creative by 2026-03-23.
- **S1's search ads** hold their CTR; search text ads are shown per search, not again and again to one audience, so they are refreshed when their CTR falls, not on the cycle.

## Briefs

The rotation keeps about half proven winners, three in ten iterations on a winner and two in ten new concepts. A1 has one proven angle (A1-IMG's) and two concepts recommended for a pause, so both briefs build on the winner.

1. **Iteration on A1-IMG** (image, cold audience). Same angle, the planner's early morning when the day has to be rebuilt; a new visual and a new hook, for example the morning told hour by hour. Claim: F1 only (the product re-plans the day when a driver, an engineer or a delivery slot changes). Launch it beside A1-IMG in the same audience; pause A1-IMG once it runs.
2. **The same angle in another format** (carousel, cold audience), once brief 1 has proven itself as an image (image first). Claims: F1, and F4 if a figure is wanted (a logistics operator with 14 depots cut daily planning from three hours to one in its first 8 weeks; approved for outside use, customer not named).

Each finished ad's copy passes `node scripts/gtm.mjs facts-check` before it goes anywhere.

## How to rotate

Launch the new ads beside the old ones, in the same audience. Don't swap the creative inside an ad that performs: editing resets what your ad system has learnt. Pausing is not editing.

The bands, lifespans and percentages are repeatable rules of thumb from practice, not statistical tests. Every change is yours, made in your ad system.
