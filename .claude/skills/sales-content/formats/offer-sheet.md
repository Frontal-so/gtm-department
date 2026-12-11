# Offer sheet: what the buyer gets, what it costs, and what happens after signing

Format 7 of 17 for the Sales content skill ([SKILL.md](../SKILL.md)). Kind: buyer-facing. Length: one page (the source sets no word limit).
Reader: a buyer after a good call, with three questions: what exactly do I get, what does it cost, and what happens once I sign; it goes out as a leave-behind, an attachment to a proposal, or a web page.

## Inputs
Required (ask once for any that are missing, per the [Missing facts](../../missing-facts/SKILL.md) skill):
- Offer name and company: the names.
- Who it is for: role and type of company.
- The promise: the outcome the buyer gets, in one sentence.
- Packages (up to three), each with: name; price (amount and unit, or "talk to us"); best for (which buyer); includes (line items and limits).
- Not included: add-ons and exclusions, or "everything is included".
- How billing works: monthly, annual, one-off or usage.
- Help after signing: onboarding, support, check-ins.
- Next step for the buyer: link, email or action.
Optional (skipped if absent): any incentive (an annual discount, pilot terms, a guarantee); a package to recommend.
Where each comes from: packages, prices, limits, billing, incentives and onboarding from `data/offer.md`; who it is for from `gtm/icp.md`; the company and the promise from `gtm/facts.md`; the next step from the chat.

## Structure
1. Top: offer name, the promise, company name.
2. Side-by-side comparison of the packages (up to three): what is in each, the limits, the price.
3. What you get: a short paragraph on the core deliverables.
4. After you sign: three or four bullets on onboarding and support.
5. Before you decide: three questions buyers ask at this stage, answered directly.
6. Next step: the call to action.
7. `## Open markers`: the checklist of every open marker, last in the file.

## Rules
- Prices and terms are copied character for character.
- Each package line is specific and countable, with no adjectives.
- Never invent a guarantee, a free trial, a discount or a deadline to strengthen the page.
- An answer the material cannot support gets `[ASK: our policy on ...]` instead of a plausible policy.
- No vague value words ("robust", "enterprise-grade", "world-class"), nor any on the hype-word list in [SKILL.md](../SKILL.md).
- Gaps are never invented: a gap becomes `[ASK: what is missing]` and is listed under `## Open markers`.
- Drafts only: the person lays out the sheet and sends it or puts it on the site.

## Self-check before handing back
- Does every price on the page match the brief exactly?
- Is it obvious what is not included?
- Could a buyer compare the packages without asking a question?

## Sign-off
Whoever owns pricing checks every price and term on the sheet before a buyer sees it.

## Source
Reused and adapted from Frontal's own prompt: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-content/skills/gtm-content/prompts/one-pagers/offer-summary.md#L1-L50
