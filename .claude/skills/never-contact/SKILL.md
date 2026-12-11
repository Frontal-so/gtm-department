---
name: never-contact
description: Never contact for the Lists & data agent. Removes opted-out people, the do-not-contact list, customers, accounts in an open deal, competitors and hard bounces from a list before any enrichment, plus the attribute rules from the ICP's reject list, writing every removed row with its reason. Use on every new list before research or enrichment, and again just before copy is written.
---

# Never contact: customers, open deals, rivals kept out

Tile: **Never contact**, "customers, open deals, rivals kept out". Chip: **before enriching**.
Agent: Lists & data (stage 3). Workspace: the repo root, or the practice company with `--practice` on every command.

The list every skill checks before it puts a name on a list, writes a line of copy or suggests an action. Anyone on it is dropped, and the output says why.

## When to use

- **Before enriching**: on every new list, before any research or enrichment, so nothing is spent on people who will be dropped.
- Again just before copy is written: a list may have changed since the file was built.
- On every list the person supplies or buys.

## Reads

- The list: `work/lists/<list>/buying-group.csv`, the person's export, or `data/lists/<list>.csv`.
- `data/suppression.csv`, `data/do-not-contact.csv`, `data/customers.csv`, `data/deals.csv` (open rows), `data/bounces.csv` (hard rows).
- `gtm/icp.md`: the reject rules (regions, industries, Title reject and false friends, role and free mail domains, size or stage).
- `.claude/skills/never-contact/lists.md`: the six lists, their owners, rhythms, match keys and precedence.

## Steps

1. **Check the lists are there.** With no opt-out file at all, stop and ask: that list always wins. Warn when any other list file is missing, and show the date each list last had a row added, so its owner can confirm it is current.
2. **Match**: accounts on the company domain, people on the email, competitor staff also on their current employer.
3. **Drop**, in this order: opted out; person on do-not-contact; company on do-not-contact (customer, open deal, competitor, partner); current customer; account in an open deal (all of them, whoever owns the deal); hard bounce; then the attribute rules from `gtm/icp.md`.
4. A single person's opt-out or bounce removes that address, never the whole company.
5. **Write every removed row to `excluded.csv` with its reason**, and the rest to `kept.csv`. Nothing is deleted from the original.
6. Report: rows in, kept, removed by reason, and the state of each list (`never-contact.md`).
7. If asked to put an opted-out person back, say it cannot be done and point to `lists.md`.

## Frontal's rule

- The six lists, each with who keeps it current and how often: opted out the same day, do not contact on change, customers weekly, open deals before each campaign, competitors quarterly, bounces after each send [1].
- The first two lists always win; nothing puts someone back after they opted out [2].
- Rules by attribute: regions, industries, titles never emailed, free and role mail domains, size or stage [3].
- Before research or enrichment, so no credits are spent on people you will never contact; again before copy; removed rows to `excluded.csv` with the reason; say so when a list file is missing or old [4] [5] [6].

[1]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/skills/gtm-context/modules/exclusion-rules.md#L7-L16
[2]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/skills/gtm-context/modules/exclusion-rules.md#L18
[3]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/skills/gtm-context/modules/exclusion-rules.md#L20-L28
[4]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/skills/gtm-context/modules/exclusion-rules.md#L30-L35
[5]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/skills/lead-enrichment/SKILL.md#L36
[6]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/skills/gtm-context/modules/data-hygiene.md#L17-L18

## Output

- `work/lists/<list>/kept.csv`: the rows that go on to Enrichment.
- `work/lists/<list>/excluded.csv`: every removed row, with the step and the reason.
- `work/lists/<list>/never-contact.md`: the counts by reason and the state of the six lists.
- Worked example (fictional practice data): [list L4's check](../../../examples/practice-company/work/lists/L4/never-contact.md): of 226 rows in the practice owner's export, 8 are removed before any enrichment (two at a customer, one at an account in an open deal, one at a competitor, one opted out, one hard bounce, one role mailbox, one "project manager", a false friend), each in [`excluded.csv`](../../../examples/practice-company/work/lists/L4/excluded.csv) with its reason.

## Never

- Never puts an opted-out person back, whoever asks.
- Never enriches or researches a row before this check.
- Never deletes a row from the person's file: removed rows are moved, with their reason.
- Never removes a whole company for one person's bounce or opt-out.

## Hands over

None as a receipt. The kept rows go to Enrichment; a list owner whose file is missing gets the warning.
