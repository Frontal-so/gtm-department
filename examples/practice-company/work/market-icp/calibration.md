# Account scoring: calibration of the scoring model

> Practice company: fictional practice data. Not a result, not a benchmark.

Made by the Account scoring skill on 2026-01-07 from `data/accounts.csv` and the Scoring model section of `gtm/icp.md`. The 50 accounts in `calibration-sample.csv` are spread across the list (every 9th row or so) and scored by hand with the same ladders; the full run gives the same tiers for those rows.

| Tier | Sample of 50 | All 435 accounts | Frontal's aim |
|---|---|---|---|
| Tier 1 | 29 (58%) | 263 (60%) | 30 to 40% |
| Tier 2 | 11 (22%) | 86 (20%) | 40 to 50% |
| Tier 3 | 5 (10%) | 43 (10%) | 10 to 15% |
| Disqualified | 5 (10%) | 43 (10%) | under 5% |

## What the sample shows

- One signal decides the tier. All 263 accounts with five or more sites are Tier 1, and none with fewer sites is. Revenue and ownership rise with sites (the firms with five or more sites are also the ones in the 20M to 200M revenue band and privately held or investor-backed), and industry gives every account the same 15 points, because the export was already filtered to the three segments. So the model ranks by size of operation and nothing else, and Tier 1 is far above the aim.
- Disqualified is above the aim: 21 rows are staffing agencies, an excluded industry (minus 100), and 22 are single-site firms under 35 points. The scoring is right to drop both; the export let them in.

## Questions for the practice owner (nothing changes without your yes)

1. Keep the ladders and accept a Tier 1 this large, or move points from sites to a group that separates better on this list (for example a fresh signal bonus, or a narrower size band)? A change edits `gtm/icp.md` and voids the ICP agreement until you agree again.
2. Remove the staffing agencies at the source, so the next export does not carry them?

Until you answer, the full scores stand as written, and Lists & data builds from Tier 1 down.
