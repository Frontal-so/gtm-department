---
name: campaign-builder
description: Campaign builder for the Outbound agent. Packages a whole campaign (list, exclusions, copy, a sending check and the person's permission answers) from a list that passed the 90% gate, and records it as built paused or as a draft. It never launches. Use when a verified, exported list is ready and the person wants a campaign built from it.
---

# Campaign builder: built paused, never launched

Tile: **Campaign builder**, "built paused, never launched". Chip: **paused**.
Agent: Outbound (stage 4). Workspace: the repo root, or the practice company with `--practice` on every command.

## When to use

- A list passed Verify and has a send-ready export in `work/exports/<list>.csv`.
- The person asks for a campaign for a segment, or a pipeline gap memo (D05) asks for one.

## Reads

- `work/exports/<list>.csv` (written only by `node scripts/gtm.mjs export-list`).
- `gtm/icp.md` (the segment, its problem and its buying roles), `gtm/facts.md` (proof the copy may use).
- The Outbound drafts: Exec and team messages, First lines, Sequences, each through Spam scan.
- `data/campaigns.csv`: the campaigns already on record.
- `.claude/skills/campaign-builder/questions.md`: the intake, the sending check, the six permission questions and the package.

## Steps

1. Run `node scripts/gtm.mjs require outbound`. It refuses until the ICP and the metric definitions are agreed and a list passed the 90% gate unchanged.
2. Intake, in one message: segment, goal, volume, channel, sequence version, angle, sending tool (named generically).
3. List: check the export against Never contact and Company cap (at most 3 contacts per company on a cold list); leave Tier 3 accounts out unless the volume needs them, and say so.
4. Copy: take the drafts for each level and step; every version passes Spam scan.
5. Before packaging, Verify (90%), Data age and List grade (C or better) must hold, and Never contact runs again.
6. Sending check: name the gaps in the setup in general terms, and ask for what you cannot see (domain records, daily volume per domain).
7. Permission: settle six questions with the person and write their answers into the package: the recipients' countries; the legal basis, and whether their legal or privacy contact agreed; where each contact's data came from and whether it may be used; how long it is kept and where; how an opt-out is honoured in every tool; any company policy on outbound. Passing the sending check is not permission to contact anyone.
8. Package into `work/outbound/campaigns/<campaign>/`: `prospects.csv`, `sequence.csv`, `network-messages.csv` if that channel is used, `exclusions.log`, and `summary.md` (segment, volume, tiers, outline, angle, planned dates, sending gaps, three sample emails from strongest to weakest, and "Ready for approval: yes or no").
9. Record it as built paused or as a draft: `node scripts/gtm.mjs campaign-record <campaign> --list <list> --state paused --name "<name in the sending tool>" --segment <segment>`. The command refuses any other state, a list that failed or changed, an export that changed, or an export holding an opted-out address. Add the row to `data/campaigns.csv` with state draft or paused.
10. Stop and show the package. Only if the person then asks to create it in a connected sending tool: show exactly what will be created, wait for their yes (the guard asks), create it paused or as a draft, read its state back and show it, and tell the person that launching is theirs, in the tool. Never activate, start or schedule sending.

## Frontal's rule

- Campaigns are created paused or as drafts, never launched [1].
- In a connected sending tool: show exactly what will be created, wait for a yes, create it paused or as a draft, and leave the review and the launch to the person; never activate, start or schedule sending [2].
- The six permission questions, and passing authentication is not permission to contact [3].
- The package and its summary with three sample emails and "Ready for approval" [4].
- At most 3 contacts per company on a cold list [5]; a list grades C or better before upload [6].

[1]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/README.md#L54
[2]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/skills/campaign-builder/SKILL.md#L81
[3]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/skills/campaign-builder/SKILL.md#L63-L70
[4]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/skills/campaign-builder/SKILL.md#L26-L78
[5]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/list-quality-scorecard.md#L9
[6]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/skills/score-list/SKILL.md#L16

"Paused" is held in code, not only here: `node scripts/gtm.mjs campaign-record` refuses any state but paused or draft, and the guard refuses a connector call that asks to create a campaign active, live or launched, and refuses any load or send for a campaign not recorded here.

## Output

- `work/outbound/campaigns/<campaign>/` (the package) and a row in `data/campaigns.csv`.
- The campaign record in `work/state/gates.json` (state paused or draft, its list, the list's and the export's sha256), written by the script only.
- Worked example (fictional practice data): campaign C1 recorded as paused on list L1 on 2026-01-14, then rebuilt with `--rebuild` on the re-verified list L1b on 2026-02-06 after its bounce stop, still paused and still stopped until the practice owner restarted it; both are in [the practice company's state record](../../../examples/practice-company/work/state/gates.json) (`firstBuiltOn`, `builtOn`, `list`).

## Never

- Never launches, activates, schedules or resumes a campaign; launching is the person's, in their sending tool.
- Never builds from a list that failed the gate, changed since, or holds an opted-out address.
- Never answers the six permission questions for the person.
- Never promises a sending tool keeps a campaign paused: it reads the state back and shows it.

## Hands over

None as a receipt: the package stops at "Ready for approval", and the launch is the person's. The Monday pipeline gap memo (D05) lists the campaigns built and waiting.
