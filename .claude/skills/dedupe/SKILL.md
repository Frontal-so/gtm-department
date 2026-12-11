---
name: dedupe
description: Dedupe for the Lists & data agent. Measures the duplicate rate of a list (1% or less passes; above 5%, the sourcing is fixed, not the list), keeps one row per person on exact match keys, sends last-resort matches to the person to confirm, moves rows with no email to needs-data, and checks the list against the contact history before a campaign. Use after Enrichment and before Company cap, on every list.
---

# Dedupe: duplicates out

Tile: **Dedupe**, "duplicates out". Chip: **under 1%**.
Agent: Lists & data (stage 3). Workspace: the repo root, or the practice company with `--practice` on every command.

A duplicate is the same person written to twice: one complaint, two bounces, and a wrong count everywhere downstream. Dedupe keeps one row per person and leaves the original file as it was.

## When to use

- After Enrichment, before Company cap, on every list.
- Before each campaign, against the contact history.
- When List grade's duplicate check scores under full marks.

## Reads

- `work/lists/<list>/enriched.csv` (or `data/lists/<list>.csv` for a list the person supplies).
- `data/contact-history.csv`: who was contacted, bounced, unsubscribed or said no before.

## Steps

1. **Measure the rate**: the non-blank emails minus the distinct emails (lowercased, trimmed), over the non-blank emails.
2. **Judge it** against two limits: at 1% or less, go on; above 1%, take the duplicates out before upload; above 5%, stop and go back to how the list was sourced, since a list that repeats itself that often was built wrong.
3. **Match keys, in order of trust**: the email; the profile URL; first name, last name and company domain; the phone, as a cross-check only; first name, last name, title and location last, because it makes false matches. The same person at the same company spelled two ways counts.
4. **Keep one row per person**; move the rest to `duplicates.csv` with the row kept and the key that matched. Per field, keep the most recently verified value; on a tie, the source with the better record for that field.
5. **Last-resort matches** (name, title, location) go to `possible-duplicates.csv`: the person confirms each before any row moves.
6. **Rows with no email** (or a placeholder such as "unknown" or "test") go to `needs-data.csv`.
7. **Before each campaign**, check the kept rows against the contact history: contacted, bounced, unsubscribed, not interested.
8. Never edit the original file. Report rows in, kept, moved and why, and the rate before and after, in `dedupe.md`.

## Frontal's rule

- The rate, counted on non-blank emails [1]; under 1% acceptable, "over 5% means the build is broken" [2].
- The checks before a list is used, the original left as it was, one row kept and the others in `duplicates.csv`, missing basics to `needs-data.csv`, and the report [3].
- The match keys in order of trust, the last resort risking false matches [4]; the most recently verified value wins [5]; the check against everyone contacted before, before every campaign [6].

[1]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/scripts/score-list.py#L126-L135
[2]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/list-quality-scorecard.md#L8
[3]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/skills/gtm-context/modules/data-hygiene.md#L7-L21
[4]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/master-skills/list-building/.claude/skills/deduplicate/SKILL.md#L24-L32
[5]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/master-skills/list-building/.claude/skills/deduplicate/SKILL.md#L51
[6]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/master-skills/list-building/.claude/skills/deduplicate/SKILL.md#L53-L57

## Output

- `work/lists/<list>/clean.csv`: one row per person.
- `duplicates.csv`, `possible-duplicates.csv`, `needs-data.csv` in the same folder, each row with its reason.
- `work/lists/<list>/dedupe.md`: the counts and the rate before and after.
- Worked example (fictional practice data): [list L4's dedupe](../../../examples/practice-company/work/lists/L4/dedupe.md): 3 of 216 emails were the same people exported twice with different capitals (1.4%, over 1%, so deduped; under 5%, so the build was sound); one row with the same name and title but no company waits for the practice owner; two rows with no email go to needs-data.

## Never

- Never edits the original file.
- Never merges on the last-resort key without the person.
- Never patches a list over 5%: the sourcing is fixed instead.

## Hands over

None. `clean.csv` goes to Company cap.
