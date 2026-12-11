---
name: find-contacts
description: Find contacts for the Lists & data agent. Maps the buying group at each target account, role by role, writes one title query per role for the person's own contact tool, records every contact found with its role and source, and leaves a visible gap row for every role with nobody. Use when building a new list from scored accounts, after the ICP and the metric definitions are agreed.
---

# Find contacts: the buying group per account

Tile: **Find contacts**, "the buying group per account". No chip.
Agent: Lists & data (stage 3). Workspace: the repo root, or the practice company with `--practice` on every command.

A list is people, not companies: the right people at each account, one per buying role, each tagged with the role they play.

## When to use

- When a new list is built from scored accounts (Tier 1 down).
- When Buying group map or a won deal shows a role you have not been reaching.

It refuses to start until the ICP's accept and reject rules and the metric definitions are agreed (`node scripts/gtm.mjs require lists-data`).

## Reads

- `work/market-icp/accounts-scored.csv`: the accounts, by tier.
- `gtm/icp.md`: Title accept and Title reject, the buying-group roles and their order.
- `work/market-icp/buying-group.csv` and `roles.md` (Buying group map): which roles take part in won deals.
- The person's own export from their CRM or contact tool, if they give one.
- `.claude/skills/find-contacts/title-queries.md`: how to write a query.

## Steps

1. **The roles**: the four core roles, the budget owner (economic buyer), the champion, the evaluator or user, and the blocker; a coach is optional. Take them from Buying group map, not from habit.
2. **One title query per role** (`title-queries.md`): synonyms by OR, function and seniority by AND, junk titles by NOT, exact phrases quoted, short and shallow.
3. **One search per role, never one combined search**: four searches, each saved as its own list, every contact tagged with its role.
4. **Split an oversized search** by region, industry, size band, seniority or a recent-change filter.
5. **Names**: proposed only from the company's own public pages, each with its URL, or taken from the person's own export with its source. The person confirms each proposed name before it moves on. A people-database search or export is the person's, or a connected data tool's after their yes (it spends).
6. **Gaps**: every role with nobody at an account gets a visible "to find (gap)" row. Say which role is missing across the list and give the person the call: search for it, or send to the roles found and reach the missing one later.
7. Write `work/lists/<list>/buying-group.csv` and `gaps.md`. Hand on in the order Never contact, Enrichment, Dedupe, Company cap, then the person's outside verifier and Verify.

## Frontal's rule

- The operators, and the limits of boolean title search [1].
- The buying committee: run 4 separate searches, one per role [2].
- Split an oversized search by region, industry, size, seniority or a recent change [3].
- The flow: build the list, export it, enrich it, verify it, then segment it [4]; the four roles to map [5].

[1]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/master-skills/list-building/.claude/skills/find-contacts/SKILL.md#L15-L25
[2]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/master-skills/list-building/.claude/skills/find-contacts/SKILL.md#L32
[3]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/master-skills/list-building/.claude/skills/find-contacts/SKILL.md#L36-L44
[4]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/master-skills/list-building/.claude/skills/find-contacts/SKILL.md#L62
[5]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/master-skills/list-building/.claude/skills/find-contacts/SKILL.md#L69-L70

## Output

- `work/lists/<list>/buying-group.csv`: per account and role, the query, the name and title found (or the gap), whether an email is on file, and the source.
- `work/lists/<list>/gaps.md`: the queries, what came back, the roles missing, and the person's call.
- Worked example (fictional practice data): [list L4's gaps](../../../examples/practice-company/work/lists/L4/gaps.md) and [buying group](../../../examples/practice-company/work/lists/L4/buying-group.csv): 280 role slots at 70 field service accounts, 210 found in the practice owner's export, and no technical evaluator at any account, the same gap Buying group map found in the won deals.

## Never

- Never searches or exports from a people database itself, and never spends without the person's yes.
- Never guesses a name or an email, and never takes a name from anywhere but the company's own pages or the person's own data.
- Never runs one combined search for the whole buying group.
- Never hides a gap: a role with nobody is a row.

## Hands over

None. The buying group goes to Never contact, then Enrichment.
