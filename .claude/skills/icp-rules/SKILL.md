---
name: icp-rules
description: ICP rules for the Market & ICP agent. Drafts the company and title accept and reject lists in gtm/icp.md from what you sell, your best customers and your won and lost deals, and gets them agreed before any contact list is built. Use at the start, whenever the ICP is not agreed or changed, or after a win, a loss or a segment review changes who you sell to.
---

# ICP rules: accept and reject lists first

Tile: **ICP rules**, "accept and reject lists first". Chip: **before any list**.
Agent: Market & ICP (stage 1, the first stage). Workspace: the repo root, or the practice company with `--practice` on every command.

## When to use

- The first session in the repo: the work starts here, with Market & ICP (see `CLAUDE.md`).
- `node scripts/gtm.mjs status` says the ICP is "not agreed yet" or "changed after it was agreed".
- A decision on a win or a loss (D10) or on segments (D01) changes who you sell to.

## Reads

- `data/offer.md`: what is sold, to whom, the problem it solves.
- `data/customers.csv`: the best 10 to 20 customers, with why they bought.
- `data/deals.csv`: won and lost deals with the recorded reasons.
- `gtm/icp.md`: the current lists, if any.

## Steps

1. Run `node scripts/gtm.mjs status` and say where things stand.
2. Read the offer, the best 10 to 20 customers and the won and lost reasons. With fewer than 10 customers, say the profile rests on fewer than the method asks for, and ask the person whether to go on.
3. Describe the target company in three layers: company facts (industry, size, region, sites); the tools it runs (ones you connect to, ones you replace, a rival's), named generically; behaviour (hiring, a raise, new leaders, engagement).
4. Write four lists in `gtm/icp.md`, one reason per entry, and the two sections drawn from them:
   - **Company accept**: the segments, each with its size band, region and must-have.
   - **Company reject**: wrong industry, outside the size band, wrong market, agencies, competitors, current customers and accounts with an open deal. An excluded industry disqualifies outright; it is not a low score.
   - **Title accept**: per buying role, the exact strings or substrings a later check can match.
   - **Title reject**: intern, assistant, coordinator, student, trainee, part-time, retired, aspiring, freelance, volunteer, plus the false friends the person names (a title that sounds right and is not).
   - **List checks** and **Fit fields**, from the lists above: the industries a list may hold and the regulated industries (List grade reads them), and the four fit fields, industry, size band, regions and one must-have (Signal check reads them).
5. Ask for anything you cannot read from the files (the size band, regions, excluded industries). Never fill a band yourself; write `(to fill)` until the person answers.
6. Tell the person what these lists will be held to later: List grade's check 4 scores a list by the share of titles that match Title accept (full marks from 80%), and check 5 by the share of Title reject's junk words (full marks to 2%, none from 10%).
7. Show the change to `gtm/icp.md` as a diff before writing. The guard asks before any edit to this file, and an edit voids an earlier agreement.
8. Stop. Buying group map fills the Buying-group roles next, and Account scoring the Scoring model and the tiers; the file cannot be agreed while any field says `(to fill)`.
9. Once no field says `(to fill)`, ask the person to agree the file. The agreement is theirs: `node scripts/gtm.mjs agree icp --by "<their name or role>"` asks first, and refuses while any field says `(to fill)`. Lists & data also needs the metric definitions agreed (`agree metrics`); remind the person if they are not.

## Frontal's rule

- Both title lists exist before any contact list does, which is the tile's chip; a list where fewer than 80% of titles match is drifting [1].
- Junk titles: 2% is normal, 10% says the source filter is too loose [1].
- Title relevance is graded full, half or none at 80% and 40% [2]; the junk title words are the source's list [3].
- Company reject: wrong industry, size, geography, agencies, competitors, existing customers and pipeline [4]. The size figures in that file are an example; the person sets the band.
- An excluded industry is minus 100 points, an outright disqualification [5].
- Three layers of description, from the best 10 to 20 customers [6].

[1]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/list-quality-scorecard.md#L10-L11
[2]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/scripts/score-list.py#L155-L182
[3]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/scripts/score-list.py#L40-L42
[4]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/master-skills/list-building/resources/templates/qualification-workflow.md#L93-L97
[5]: https://github.com/Frontal-so/gtm-os/blob/26e80adb414e3287994e03c4f41e2172affaa561/skills/tam-scoring/SKILL.md#L64
[6]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/master-skills/list-building/.claude/skills/define-icp/SKILL.md#L14-L66

## Output

- `gtm/icp.md`: Offer, Segments, Company accept, Company reject, Title accept, Title reject, List checks and Fit fields (the buying-group roles and the scoring model are Buying group map's and Account scoring's sections of the same file).
- The agreement in `work/state/stage.json`, written only by `node scripts/gtm.mjs agree icp`.
- Worked example: [the practice company's ICP](../../../examples/practice-company/gtm/icp.md), agreed on 2026-01-06 (fictional practice data).

## Never

- Never builds, buys or loads a contact list. Until the ICP and the metric definitions are agreed, every list and campaign command refuses and the guard refuses the later stages.
- Never agrees the ICP for the person, and never edits `gtm/icp.md` without showing the change.
- Never sets a size band, a region or an excluded industry the person did not give.
- Never scores accounts: Account scoring owns the one scoring model.

## Hands over

None as a receipt: the agreement itself is the person's yes. Next: Account scoring (Market & ICP), then Lists & data once the metric definitions are agreed too.
