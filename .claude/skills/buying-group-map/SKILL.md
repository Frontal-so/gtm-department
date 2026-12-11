---
name: buying-group-map
description: Buying group map for the Market & ICP agent. Reads who was on your won deals, defines each buying role (champion, economic buyer, technical evaluator, end user, blocker, coach) with its titles, goal, measure and the material it trusts, and maps every role for your top accounts, marking each one known or "to find". Use when drafting the ICP, before contacts are found, and when a deal shows a role nobody had mapped.
---

# Buying group map: every role in the deal

Tile: **Buying group map**, "every role in the deal". No chip.
Agent: Market & ICP (stage 1). Workspace: the repo root, or the practice company with `--practice` on every command.

## When to use

- While drafting `gtm/icp.md`, with ICP rules: the title accept list is built per buying role.
- Before Find contacts (Lists & data), so each top account is searched for the roles it lacks.
- When a deal review (Single-threaded, Lost deals) shows a role that nobody had mapped.

## Reads

- `data/deals.csv` and `data/deal-contacts.csv`: won deals, and who took which part in each (`part_played`: day-to-day contact, started it, signed, took part).
- `data/contacts.csv` and the contact lists in `data/lists/`: the people already known at each account.
- `gtm/icp.md`: Title accept, Title reject, Buying-group roles.
- `work/market-icp/accounts-scored.csv`: the tier of each account.

## Steps

1. **Start from won deals.** For each won deal, read who ran it day to day, who started the evaluation, who signed, who else took part, and their seniority. Count titles per part. Where the export does not record a part, say so and ask the person or the rep who owned the deal; never fill it in.
2. **Define six roles**: champion (drives the evaluation inside), economic buyer (owns the budget and signs), technical evaluator (checks the fit with their systems and security), end user (uses it every day), blocker (can slow or stop it), coach (tells you how the decision is really made). For each: the title patterns and seniority, the function, the goal they are trying to reach, their pains, how their own success is measured, the material they trust, and their part in the buy.
3. **Write title rules per role** as substrings a later check can match, taken from Title accept in `gtm/icp.md`, so every contact list is tagged with a role automatically. A title matching no rule is left untagged and listed for the person.
4. **Set the approach order**: the champion first; the economic buyer once the champion is warm; the technical evaluator at the demo or trial; end users through product material and the trial; a blocker early, by answering their concerns before they raise them.
5. **Give each role its own angle**: its goal, its pain, its material and its ask. The champion is offered a demo; the end user a trial; the cost case goes to the economic buyer.
6. **Map each top account**, one row per role: the person's name and title when they are in your own data, otherwise "to find". Never a guessed person, email or reporting line.
7. **Set the depth**: 2 to 4 contacts at a Tier 1 account, 1 to 2 at Tier 2, and never more than 3 people from one company on a cold list (Company cap in Lists & data enforces it).
8. Show the proposed roles as a change to the Buying-group roles section of `gtm/icp.md`. The guard asks before the edit, and an edit voids the ICP agreement until the person agrees again.
9. Stop. Find contacts (Lists & data) searches for the "to find" rows; a lookup that spends credits is the person's yes.

## Frontal's rule

- Start from closed-won deals: the primary contact, who started the buying, who signed, who else evaluated, their seniority [1].
- The roles and the order to reach them: champion first, economic buyer once the champion is warm, evaluator at the demo or trial, end user through product content, blocker by addressing concerns early [2]; the coach supplies insider information [3].
- Per role: titles and seniority, function, the job they need done, pains, success measures, content preferences, buying role [4]; each role gets its own pains and a fitting ask, a demo for the champion and a trial for the end user [5].
- Title keyword rules tag each contact with a role [6].
- Top-tier accounts get 2 to 4 contacts, second tier 1 to 2 [7].

[1]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/master-skills/list-building/resources/abm/persona-mapping-framework.md#L21-L29
[2]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/master-skills/list-building/resources/abm/persona-mapping-framework.md#L37-L41
[3]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/master-skills/list-building/.claude/skills/qualify-accounts/SKILL.md#L58
[4]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/master-skills/list-building/.claude/skills/persona-mapping/SKILL.md#L26-L33
[5]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/master-skills/list-building/.claude/skills/persona-mapping/SKILL.md#L48-L52
[6]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/master-skills/list-building/resources/abm/persona-mapping-framework.md#L74-L96
[7]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/master-skills/list-building/resources/templates/qualification-workflow.md#L84-L85

## Output

- `work/market-icp/roles.md`: who was on the won deals, one block per role, the gaps; proposed for the Buying-group roles section of `gtm/icp.md`.
- `work/market-icp/buying-group.csv`: one row per account and role, with `tier`, `contacts_target`, `name`, `title`, `source` and `status` (known or to find).
- Worked example (fictional practice data): [the practice company's roles](../../../examples/practice-company/work/market-icp/roles.md), read from 12 won deals (every signer an operations director; no technical evaluator, blocker or coach recorded, so the skill asks), and [its map of the first 20 accounts on list L1](../../../examples/practice-company/work/market-icp/buying-group.csv), with the evaluator, blocker and coach rows "to find".

## Never

- Never invents a person, an email, a title or a reporting line: an unknown role stays "to find".
- Never runs a paid lookup or contacts anyone.
- Never edits `gtm/icp.md` without showing the change.
- Never puts more than 3 people from one company on a cold list.

## Hands over

None as a receipt. Next: Account scoring if not done, then Find contacts (Lists & data) for the "to find" rows. Single-threaded (Deals) reads the same roles to see which deals rest on one person.
