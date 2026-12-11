---
name: company-cap
description: Company cap for the Lists & data agent. Keeps at most 3 contacts per company on a list (unless the person declares deliberate multi-threading for that campaign), keeping the buying roles in the order the ICP sets, holding the rest with their reason, and naming the companies the source over-weighted. Use after Dedupe and before the outside verifier, on every list.
---

# Company cap: no list floods one company

Tile: **Company cap**, "no list floods one company". Chip: **3 max**.
Agent: Lists & data (stage 3). Workspace: the repo root, or the practice company with `--practice` on every command.

Six cold emails landing at one company on the same day read as a blast from inside their own inbox. Company cap trims each company to 3 contacts, picks who stays by the buying roles in `gtm/icp.md`, and holds the rest with their reason.

## When to use

- After Dedupe, before the list goes to the outside verifier.
- When Campaign builder prepares a campaign (it calls this skill).
- When List grade's company check scores under full marks.

## Reads

- `work/lists/<list>/clean.csv` (Dedupe's output).
- `gtm/icp.md`: the buying-group roles and the order to approach them.
- `data/campaigns.csv`: `multi_thread` for the campaign this list feeds.

## Steps

1. **The company key**: the company domain cleaned (lowercase, no `http://` or `https://`, no `www.`, nothing after the first slash), else the email's domain. Rows with neither are left out of the count.
2. **The cap is 3 per company.** It is lifted only when the person sets `multi_thread` to yes for that campaign in `data/campaigns.csv`: deliberate multi-threading is their call, never the skill's.
3. **Measure**: the rows above the cap, over all rows. Full marks in List grade up to 2%, nothing at 20%.
4. **Name the three worst companies** (the scorecard prints them as `domain xN`). Flag any company at 5 rows or more as a sourcing problem, so the person fixes the search or export as well as this list.
5. **Trim** each company over the cap to 3, keeping the roles in the order `gtm/icp.md` sets (for example the champion, then the economic buyer, then the evaluator, then end users). If the order is not set, stop and ask.
6. Write the kept rows to `capped.csv` and the held rows to `held-over-cap.csv`, each with its reason. Nothing is deleted.

## Frontal's rule

- The cap: 3 a company, lifted only for deliberate multi-threading; 5 or more from one company points at the source filter [1].
- The company key, the default cap of 3, and the share over the cap scored from 2% to 20% [2] [3] [4].
- Keep 2 to 3 contacts per company who match the target roles [5].

[1]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/list-quality-scorecard.md#L9
[2]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/scripts/score-list.py#L54-L60
[3]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/scripts/score-list.py#L83
[4]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/scripts/score-list.py#L137-L153
[5]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/skills/campaign-builder/SKILL.md#L30

## Output

- `work/lists/<list>/capped.csv`: the list, at most 3 per company.
- `work/lists/<list>/held-over-cap.csv`: the rows held, with the reason.
- `work/lists/<list>/cap.md`: companies over the cap, the share over, the worst three, and the multi-threading setting read.
- The same count is List grade's check 3 (`scripts/lib/grade.mjs`).
- Worked example (fictional practice data): [list L4's cap](../../../examples/practice-company/work/lists/L4/cap.md): one company had five rows (a second team's records in the export); its champion, economic buyer and first end user are kept and two end users are held, leaving the 210 rows that went to the verifier.

## Never

- Never lifts the cap on its own: only `multi_thread` set to yes by the person does.
- Never deletes the rows it holds.
- Never picks which roles to keep without the order in `gtm/icp.md`.

## Hands over

None. The person runs `capped.csv` through their outside verifier and saves the result as `data/lists/<list>.csv`; Verify reads it there.
