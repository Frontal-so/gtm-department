---
name: enrichment
description: Enrichment for the Lists & data agent. Fills in company facts (and, after the person's yes, contact data) on the rows Never contact kept, tests on 10 rows first and shows them before the rest, never invents a field, copies each account's tier from Account scoring, and adds a one-sentence signal note to Tier 1 and 2 rows. Use after Never contact and before Dedupe on every new list.
---

# Enrichment: tested on a sample first

Tile: **Enrichment**, "tested on a sample first". Chip: **10 rows**.
Agent: Lists & data (stage 3). Workspace: the repo root, or the practice company with `--practice` on every command.

Enrichment adds what the first line and the grade need: company facts with their sources, and contact data only where the person has it or says yes to paying for it. It invents nothing.

## When to use

- After Never contact, before Dedupe, on every new list.
- When a Tier 1 account needs a deeper pass before the first line is written.

## Reads

- `work/lists/<list>/kept.csv` (Never contact's output): never the raw export.
- `work/market-icp/accounts-scored.csv`: each account's tier.
- `data/accounts.csv`: what the person already holds about each account.
- `work/signals/`: fresh signals for the signal note.
- `gtm/icp.md`; `.claude/skills/enrichment/fields.md` (the columns and the rules).

## Steps

1. **Never contact runs first.** Nothing is enriched before it.
2. **Choose the level.** Basic: company facts from public pages, with web search and fetch, no spend. Full: contact data from the person's own export, or from a connected data tool after their yes.
3. **Before the first step that spends**: show how many records, which fields, which tool, and the cost per record (or "unknown"). Wait for a yes.
4. **10 rows first**, paid or not: enrich them, show them to the person in `enrich-sample.md`, and run the rest only when they say go.
5. **Company facts** with the source of anything not obvious; a deeper pass (recent news, interviews, stated priorities) for Tier 1 accounts.
6. **Never invent**: no email guessed from a name pattern shown as found; revenue only with its source and date; a field not read stays blank with the reason.
7. **The tier** is copied from Account scoring, not scored again. **A signal note** of one sentence goes on Tier 1 and 2 rows: the best sourced signal, or "no fresh signal on file".
8. Spreadsheet safety on every cell (`fields.md`). Rows dropped here go to `excluded.csv` with the reason.
9. **Summary**: processed, enriched, excluded by reason, tier counts, and the credits used if the tool reports them. The file stays in the repo: pushing rows into a CRM or a sending tool is a separate step the person approves.

## Frontal's rule

- Two levels, basic (public pages, no credits) and full (contact data, usually paid); never guess an email from a name pattern, never fill a field you did not read [1] [2].
- Before spending: how many records, which fields, which tool, the cost per record; wait for a yes; run about 10 records first and show them [3] [4] [5].
- Exclusions first; company facts with sources; a deeper pass for Tier 1; a one-sentence note on the top two tiers [6].
- Revenue only with a source and a date: "Never estimate it."; spreadsheet safety; the summary; nothing pushed to a CRM or a sending tool without approval [7].
- Missing emails: ask before filling them through a paid tool, and offer to test 10 first [8].

[1]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/skills/lead-enrichment/SKILL.md#L13-L17
[2]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/skills/lead-enrichment/SKILL.md#L19-L23
[3]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/skills/lead-enrichment/SKILL.md#L25-L31
[4]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/README.md#L52
[5]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/skills/campaign-builder/SKILL.md#L29
[6]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/skills/lead-enrichment/SKILL.md#L33-L41
[7]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/skills/lead-enrichment/SKILL.md#L43-L55
[8]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/skills/gtm-context/modules/data-hygiene.md#L44

## Output

- `work/lists/<list>/enrich-sample.md`: the 10 rows shown first, and the summary.
- `work/lists/<list>/enriched.csv`: every kept row with the company fields, the tier, the notes and the sources.
- Rows dropped here, added to `work/lists/<list>/excluded.csv` with the reason.
- Worked example (fictional practice data): [list L4's 10-row test](../../../examples/practice-company/work/lists/L4/enrich-sample.md): basic level only (the contact details came with the practice owner's export, so nothing was paid for); tools not found on any public page are left blank, never guessed; every tier is copied from Account scoring.

## Never

- Never enriches a row Never contact has not cleared.
- Never spends without the person's yes, and never runs the whole list before the 10-row test.
- Never guesses an email, estimates revenue or fills a field it did not read.
- Never pushes rows into a CRM or a sending tool.

## Hands over

None. `enriched.csv` goes to Dedupe.
