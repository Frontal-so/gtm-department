---
name: single-threaded
description: Single-threaded for the Deals agent. Finds the open deals that rest on one engaged contact, largest first with no size cut-off, proposes the title of a second person to bring in from the buying roles the deal lacks, and drafts the ask to the current contact for the owner to send. Use at the Monday deal review, or when a deal's only contact goes quiet.
---

# Single-threaded: a second contact brought in

Tile: **Single-threaded**, "a second contact brought in". No chip.
Agent: Deals (stage 6). Workspace: the repo root, or the practice company with `--practice` on every command.

A deal that rests on one person ends when that person changes jobs, goes on leave or loses the argument inside. The bigger the deal, the more it matters that a second person knows it.

## When to use

- At the Monday deal review, beside Pipeline review.
- When a deal's only contact goes quiet, or leaves.

## Reads

- `data/deals.csv` (or a read-only CRM export) and `data/deal-contacts.csv`.
- `gtm/icp.md`: the buying roles and their titles.
- `.claude/skills/pipeline-review/SKILL.md`: the one-thread flag and the colours.
- `data/suppression.csv` and `data/do-not-contact.csv`: no ask names someone who opted out or is on the do-not-contact list.

## Steps

1. **Find the open deals with a single engaged contact.** Engaged means a logged activity with that contact on the deal in `data/deal-contacts.csv`. With only the `contacts` count in the deals file, a count of 1 is one thread, printed "engagement not verified".
2. **Rank by amount, largest first.** No size cut-off: none is sourced, and the risk grows with the amount.
3. **Propose a title to bring in**: the buying role the deal lacks, from `gtm/icp.md` (the budget owner when the only contact is the champion; the champion who will run it day to day when the only contact is the budget owner). The person may change it.
4. **Draft the ask** to the current contact: a short note asking them to bring that person into the next call, or to introduce them. The owner sends it.
5. **The colour**: one thread alone makes a deal Yellow; with another flag it is Red. The flag clears when a second engaged contact is logged; Green needs more than one person.
6. Write `work/deals/<date>_single-threaded.md`, or a section of that Monday's pipeline review.

## Frontal's rule

- The deals file's `contacts` field: how many people are involved [1].
- One thread: a single engaged contact; the bigger the deal, the more it matters [2].
- Red, Yellow and Green; Green needs more than one person involved [3].
- The move: ask the current contact to bring in a second person, and propose a title [4]; the budget owner is the meeting brief's own example of who to bring in [5].

[1]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/skills/pipeline-reviewer/SKILL.md#L23
[2]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/skills/pipeline-reviewer/SKILL.md#L36
[3]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/skills/pipeline-reviewer/SKILL.md#L42-L44
[4]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/skills/pipeline-reviewer/SKILL.md#L53
[5]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/agents/meeting-prep.md#L32

## Output

- `work/deals/<date>_single-threaded.md`: per deal, the one contact and their role, the title to bring in, and the drafted ask.
- Worked example (fictional practice data): [2026-04-06](../../../examples/practice-company/work/deals/2026-04-06_single-threaded.md): Deal L090 (33,000) and Deal F044 (16,000) each rest on their head of operations or head of service, so the proposal is to bring in the operations director.

## Never

- Never contacts the second person directly, and never sends the ask.
- Never proposes someone on the opt-out or do-not-contact list.
- Never sets a deal-size threshold of its own.

## Hands over

None. The one-thread deals feed the Monday deal review (D07).
