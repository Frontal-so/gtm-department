---
name: missing-facts
description: Missing facts for the Content & ads agent, called by every other content skill and by any agent that drafts copy. Looks for each fact a draft needs in three places only (the chat, the shared ground, a file the person names), asks once for every missing one, and if the person says go ahead, drafts with the gap marked ASK, RESEARCH NEEDED or DATA NEEDED. Never invents a figure, result, customer name, quote, price, guarantee or date. Runs node scripts/gtm.mjs facts-check on the draft before it is handed back. Use before and after any draft that states a fact.
---

# Missing facts: asked, never guessed

Tile: **Missing facts**, "asked, never guessed". Chip: none.
Agent: Content & ads (stage 7). Workspace: the repo root, or the practice company with `--practice` on every command.

A draft with honest gaps is worth more than a finished-looking one with made-up numbers. This skill is the gate every piece of copy goes through: what the person's files hold may be said; anything else is asked, or marked in the draft and asked.

## When to use

- Before any draft that states a fact: the 17 formats of [Sales content](../sales-content/SKILL.md), a first line, a reply, an account brief, an ad.
- After the draft is written, to check it with `facts-check` before it is handed back.
- When the person answers an open marker: fill it into the same file and check again.

## Reads

- The chat: what the person has said in this conversation.
- `gtm/facts.md`: the facts the person approved (`approved_external: no` keeps a fact for internal drafts only).
- `data/proof-points.csv`: customer results, with what may be quoted (`quote_approved`) and named (`name_permission_written`).
- `data/offer.md`, `gtm/icp.md`, `data/customers.csv` (`facts-check` takes only names from it; a figure from a file the person named passes with `--also <file>`).
- A file the person names for this draft (notes, a call record, a past document).

Nowhere else. A fact from memory, a similar company or a typical figure is not a fact.

## Steps

1. **List the inputs the draft needs.** The calling format names them as required or optional. Skip optional ones that are absent.
2. **Look for each required input** in the chat, the shared ground above and the file the person named. Pre-fill every one found.
3. **Ask once.** One message, listing only the required inputs still missing, each as a question the person can answer in a line. Never ask the same thing twice.
4. **If the person says go ahead without them**, draft with each gap marked in the text:
   - `[ASK: what is needed]`: a fact only the person or the customer can give (a result, a quote, a name, a price).
   - `[RESEARCH NEEDED: what to look up]`: something public to read, looked up only if the person asks.
   - `[DATA NEEDED: the number and where it would come from]`: a figure to gather.
5. **Research only when asked.** Each fact looked up carries its URL and the date it was read, next to it in the draft. A guess is marked as a guess.
6. **Quotes are real or absent.** A quote is used only from `data/proof-points.csv` with `quote_approved` yes, or as the person supplied it and says the customer approved it. Otherwise: `[ASK: approved quote from <role>]`. Never a sample, "typical" or "representative" quote.
7. **A customer is named only with written permission** (`name_permission_written` yes). Otherwise use the description (`customer_label`) and keep the real name out of the file entirely.
8. **Never pad numbers.** Fewer than three numbers is fine: show what exists, never invent a third.
9. **Close every draft with its open markers**, under a heading `## Open markers`: one checklist line per marker, so the person sees every question in one place.
10. **Check the draft**: `node scripts/gtm.mjs facts-check <draft.md>` (add `--internal` for a draft that stays inside the company, `--also <file>` for the file the person named). It lists every figure in digits, date, quote of four words or more and customer name that is not in the files above and not inside a marker, and exits 2 if any is found. Customer names match in any case. Notes for the person go only in lines just under the title that open with ">" and one of "Made by", "Made on", "Practice company" or "Note"; those are set aside. Every other blockquote is copy, so it is checked, a quote or a claim led with ">" under the title included. Fix each one: take it out, or turn it into a marker. It does not catch a number written in words, or a claim made without a figure, quote or name, so read the draft once more yourself.
11. **Hand back** the path, two or three lines on what the draft argues, and every open marker. When the person answers one, fill it into the same file and run step 10 again. A fact the person wants kept for later copy goes into `gtm/facts.md` only with their yes.

## Frontal's rule

- Pick the brief, pre-fill from the project's own context, ask once for what is still missing, skip optional inputs, and if told to go ahead, draft with the gaps marked [1].
- Facts come from the person, not from Claude: never invent metrics, results, customer names, logos, quotes, market sizes, prices, guarantees or dates; mark every gap as ASK, RESEARCH NEEDED or DATA NEEDED [2].
- Research only when asked, with the source URL and the date read next to each fact [3].
- Quotes are real or absent; a customer is named only with permission, otherwise described [4]. "Written" permission is the stricter wording of the case study brief [5].
- "Fewer than three numbers is fine", and the file closes with a checklist of every open marker [6].

[1]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-content/skills/gtm-content/SKILL.md#L43-L63
[2]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-content/skills/gtm-content/SKILL.md#L67-L73
[3]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-content/skills/gtm-content/SKILL.md#L74-L76
[4]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-content/skills/gtm-content/SKILL.md#L77-L82
[5]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-content/skills/gtm-content/prompts/case-studies/customer-case-study.md#L11
[6]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-content/skills/gtm-content/prompts/case-studies/customer-case-study.md#L46-L51

The `facts-check` command is this repo's own addition, so the rule above has a check that runs.

## Output

- The calling draft, with its markers in the text and the `## Open markers` block at its end, under `work/content-ads/<format>/`.
- The question message in the chat (step 3).
- Worked example (fictional practice data): [the customer story for a field service firm](../../../examples/practice-company/work/content-ads/customer-story/2026-03-16-field-service-second-visits.md). The practice owner asked for a story from claim P4, whose result is not measured yet and whose customer gave neither a quote nor permission to be named. The story says what is known, marks the result, the quote, the decision and the work as ASK or DATA NEEDED, names the customer only by description, and ends with seven open markers; `facts-check` passes because every gap is marked and comes back as a question.

## Never

- Never fills a gap itself: no estimate, no typical figure, no figure from a similar company, no "about".
- Never writes a quote nobody said, or names a customer without written permission.
- Never adds a fact to `gtm/facts.md` without the person's yes.
- Never publishes, posts or sends the draft: the person does.

## Hands over

None: it is called by the other content skills and hands the draft and its open markers back to the person. Getting a customer's approval of a quote or a result, and their written permission to be named, is the person's, outside Claude Code.
