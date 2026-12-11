---
name: list-grade
description: List grade for the Lists & data agent. Runs nine checks on a contact list before any send (verification, duplicates, company concentration, title match, junk titles, risky addresses, industry fit, names, gateway share), grades it A to F, and blocks anything below C or under a hard block, so export-list refuses it too. Use after enrichment and before every upload, after a campaign bounces over 2%, and on every list the person supplies or buys.
---

# List grade: 9 checks before any send

Tile: **List grade**, "9 checks before any send". Chip: **below C blocks**.
Agent: Lists & data (stage 3). Workspace: the repo root, or the practice company with `--practice` on every command.

List grade is the last look at a list before `export-list` writes a send-ready file: nine checks, one letter from A to F, and a refusal for anything below C.

## When to use

- As the last step before `node scripts/gtm.mjs export-list`, after Enrichment, Dedupe, Company cap and Verify (the agent's run order).
- Again on a list already used, when a campaign built on it bounces over 2% or draws hostile replies: the grade shows what it would have caught. Deliverability and Angry replies point here.
- On every list the person brings from outside (supplied by someone else or bought), before any other step trusts it.

## Reads

- The list (`data/lists/<list>.csv`, or the name of a list that has been through Verify).
- `gtm/icp.md`: Title accept, and the "List checks" section (the industries a list may hold, the regulated industries).
- `gtm/metric-definitions.md`: which verifier results count as verified.
- `.claude/skills/list-grade/checks.md`: the nine checks, their points and what each needs.

## Steps

1. **Run** `node scripts/gtm.mjs grade <list>`. It scores what it can of the nine checks in `checks.md` and writes the scorecard: the letter, the points and detail per check, the stops and the top issues.
2. **Stops first.** Under 90% verified in the last 42 days (or no verification data), or gateway rows mixed into a list for a regulated industry: the list is refused whatever its letter. Verify, or a separate list for the gateway rows, comes before anything else.
3. **Then the letter.** D or F: refused (exit 2), and `export-list` refuses the same list. C: it may be exported, because the tile's line is "below C blocks", but B is the target: work the top issues and grade again. A or B: ready for `export-list`.
4. **Unknown checks** say what they need (a Title accept list, an industry column, the gateway column); the scorecard says how many of the nine were scored, and an unscored check never counts as a pass.
5. **Route each top issue** to the skill that fixes it: duplicates to Dedupe, a flooded company to Company cap, stale or unverified rows to Data age and Verify, title drift and junk titles back to Find contacts.
6. **A list under about 100 rows**: the command warns that the shares are weak evidence; read the list by eye as well.

## Frontal's rule

- Grade below C: do not upload; fix the top issues and grade again until B or better [1] [2]. The grade letters, the straight-line points and each check's limits, as code [3] [4] [5].
- Checks 1 and 7 weigh double; two stops ignore the grade: verification under 90%, and gateway rows mixed into a regulated-industry list [6].
- When to grade: before any upload, again after a campaign bounces over 2% or replies turn hostile, and always on supplied or bought lists; under about 100 rows the figures are weak [7] [8].
- B is Frontal's target, and the source's own export step goes further: it exports only at B or better [9], and its hook asks for a fix below B [10]. This repo enforces the tile's line (below C blocks) and keeps B as the stated aim; it does not claim the B-only export.

[1]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/scripts/score-list.py#L286-L291
[2]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/skills/score-list/SKILL.md#L16
[3]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/scripts/score-list.py#L67-L73
[4]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/scripts/score-list.py#L106-L257
[5]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/scripts/score-list.py#L258-L263
[6]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/list-quality-scorecard.md#L19-L29
[7]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/list-quality-scorecard.md#L31-L37
[8]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/scripts/score-list.py#L95-L97
[9]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/skills/export-campaign/SKILL.md#L8
[10]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/README.md#L26

## Output

- `work/lists/<list>/scorecard.md`: the grade, each check's score and detail, the hard blocks and the top issues.
- A refusal (exit 2) when the list is blocked; `export-list` refuses it too.
- Worked example (fictional practice data): [list L3A's scorecard](../../../examples/practice-company/work/lists/L3A/scorecard.md): grade A (93) but only 66.7% of titles match Title accept, a drift to fix at the source; [list L2's](../../../examples/practice-company/work/lists/L2/scorecard.md) grades A on the average and is still blocked, at 84.4% verified.

## Never

- Never lets a list below C, or under a hard block, go to export.
- Never scores a check it has no data for: unknown is unknown.
- Never names a gateway vendor or guesses the gateway column: the person's verifier fills it.
- Never loads a list into a sending tool: `export-list` writes a file, and loading it is the person's step (Campaign builder prepares the paused campaign).

## Hands over

None as a receipt. A blocked list goes back to the skill its top issue names; a data incident that stops a list is D04, prepared by Verify and Deliverability.
