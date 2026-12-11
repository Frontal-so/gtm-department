---
name: account-scoring
description: Account scoring for the Market & ICP agent. Builds one points model from the agreed ICP, calibrates it on a 50-account sample the person approves, then scores and tiers every account with a breakdown per row, so lists are built from Tier 1 down and disqualified accounts are never sent to. Use after the ICP is drafted, before any list, and whenever new account data arrives.
---

# Account scoring: every account scored and tiered

Tile: **Account scoring**, "every account scored and tiered". No chip.
Agent: Market & ICP (stage 1). Workspace: the repo root, or the practice company with `--practice` on every command.

## When to use

- After ICP rules has drafted `gtm/icp.md`, before Lists & data builds any list: Lists & data cannot start until `work/market-icp/accounts-scored.csv` exists.
- When `data/accounts.csv` gains new rows or new facts (a raise, new sites, an ownership change): re-run the scorer on the new data.
- When a segment review (D01) or a win or loss (D10) leads the person to change the model.

## Reads

- `data/accounts.csv`: the accounts, one row each (columns in `templates/data/README.md`).
- `gtm/icp.md`: the segments, Company reject, and the Scoring model section.

## Steps

1. **Clean first.** Set placeholder and test rows aside. Duplicates match on the account key, the `domain` column, never on the company name: two companies can share a name, and one company can be written two ways. Rows with the same domain go to the person to merge, both kept until they choose; rows with the same name and different domains stay separate accounts. Flag any row whose size or revenue cannot be true (a headcount or revenue far beyond any real company) for the person to check; never fix it yourself. Every row set aside or sent for a merge is listed in `work/market-icp/excluded.csv` with its reason, so nothing leaves the scoring unseen.
2. **Draft the model with the person** in the Scoring model section of `gtm/icp.md`: four to six evidence groups that can be read from the columns, 80 to 100 points in all, with the most points on the group that best separates good accounts from bad ones. Typical groups: size (headcount), revenue, industry (core, adjacent, other), a complexity measure such as sites or locations, ownership, and small bonuses for a fresh signal. For small private firms, headcount is the main scale signal, because revenue figures for them are often wrong.
3. **Unknown is not zero.** A blank cell scores a few points (3 to 5), never zero, and the row says so in `data_flags`.
4. **Excluded industries disqualify outright**: minus 100 points, whatever else the row scores. Company reject in `gtm/icp.md` lists them.
5. **Tiers.** On a 100-point model: 65 and over Tier 1, 50 to 64 Tier 2, 35 to 49 Tier 3, under 35 disqualified (do not send). Shift the cut-offs for a model that is not 100 points, and write them in `gtm/icp.md`.
6. **Calibrate on 50.** Score 50 accounts drawn across the segments, by hand, with the breakdown, into `work/market-icp/calibration-sample.csv`. Compare the shares with the aim: 30 to 40% Tier 1, 40 to 50% Tier 2, 10 to 15% Tier 3, under 5% disqualified. Where the sample is far off, propose a change to the ladders, not to the tiers, and say which group drives it.
7. **Ask for approval of the sample before the full run.** The model is part of `gtm/icp.md`, so any change to it asks and voids the ICP agreement until the person agrees again.
8. **Score every account.** For more than a few dozen rows, write the agreed ladders as a small script in `work/market-icp/score.mjs` (Node standard library only), show it to the person, run it, then check ten rows by hand against their breakdown. Every row carries `score`, `tier`, `breakdown` (points per group) and `data_flags`.
9. **Write one file per tier** beside the master file, and say the counts and shares per segment and tier in the chat.
10. Stop. Lists & data builds lists from Tier 1 down; disqualified accounts never go on a list.

## Frontal's rule

- A model runs 80 to 100 points across 4 to 6 signal groups [1], weighted toward the signal that separates best [2].
- Tiers: 65+ Tier 1, 50 to 64 Tier 2, 35 to 49 Tier 3, under 35 disqualified, "Do not send"; shift the cut-offs for a model that is not 100 points [3].
- Excluded industries score minus 100, an automatic disqualification [4].
- Aim for 30 to 40% Tier 1, 40 to 50% Tier 2, 10 to 15% Tier 3, under 5% disqualified; score 50 by hand, calibrate, and get approval before the full list [2].
- A breakdown column on every row, a file per tier, a small score (3 to 5) for unknown data, re-run on new data, headcount first for small private firms [5].

[1]: https://github.com/Frontal-so/gtm-os/blob/26e80adb414e3287994e03c4f41e2172affaa561/skills/tam-scoring/SKILL.md#L9
[2]: https://github.com/Frontal-so/gtm-os/blob/26e80adb414e3287994e03c4f41e2172affaa561/skills/tam-scoring/SKILL.md#L269-L273
[3]: https://github.com/Frontal-so/gtm-os/blob/26e80adb414e3287994e03c4f41e2172affaa561/skills/tam-scoring/SKILL.md#L17-L22
[4]: https://github.com/Frontal-so/gtm-os/blob/26e80adb414e3287994e03c4f41e2172affaa561/skills/tam-scoring/SKILL.md#L64
[5]: https://github.com/Frontal-so/gtm-os/blob/26e80adb414e3287994e03c4f41e2172affaa561/skills/tam-scoring/SKILL.md#L281-L286

## Output

- `work/market-icp/calibration-sample.csv`: the 50 hand-scored accounts.
- `work/market-icp/excluded.csv`: each placeholder, test or duplicate-domain row kept out of the scoring, with its reason.
- `work/market-icp/accounts-scored.csv`: every account with `score`, `tier`, `breakdown`, `data_flags`; and `tier-1.csv`, `tier-2.csv`, `tier-3.csv`, `disqualified.csv` beside it.
- Worked example (fictional practice data): [the practice company's scored accounts](../../../examples/practice-company/work/market-icp/accounts-scored.csv) and [its calibration note](../../../examples/practice-company/work/market-icp/calibration.md): the sample lands at 58% Tier 1 and 10% disqualified, far from the aim, because sites alone decide the tier on that list; the note says so and asks the practice owner before anything changes.

## Never

- Never builds a list or contacts anyone: scores only.
- Never runs the full list before the person approves the calibration sample, and never changes the model without showing the change to `gtm/icp.md`.
- Never scores a blank as zero, and never fills a missing fact with an estimate.
- Never uses outside data the person did not give or approve: a fact read from a page is proposed with its link and date first.

## Hands over

None as a receipt. Next: Lists & data (Find contacts, from Tier 1 down). The tiers also feed Account math (accounts on hand), Who first and the monthly segment review (D01).
