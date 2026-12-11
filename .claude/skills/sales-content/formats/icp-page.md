# ICP page: one shared page on the best-fit customer, with chase and drop signals

Format 5 of 17 for the Sales content skill ([SKILL.md](../SKILL.md)). Kind: targeting. Length: under 400 words.
Reader: sales, marketing and product, whenever they ask "is this account a fit?".

## Inputs
Required (ask once for any that are missing, per the [Missing facts](../../missing-facts/SKILL.md) skill):
- The agreed ICP in `gtm/icp.md`: read it first. This page renders it; it never changes it.
- Us: company or product name, and what the product does in one sentence.
- Our best customers so far: two or three examples by type and size, and what makes them good (they stay, they expand, they get value fast).
- Hard filters: sectors; size (headcount or revenue band); regions (or "global"); business model (for example subscription, marketplace, services).
- Events that tend to come before a purchase (for example a funding round, a new sales leader, a hiring burst).
- The person who feels the pain and the person who signs: title and team for each.
- The problem, in their language: the business problem as a customer would describe it.
- Fit versus ready: what separates an account that could buy from one that will buy soon.
Optional (skipped if absent): customers who were a poor fit (who struggled or left, and why, if known); tools they tend to run (or "not yet known").
Where each comes from: `gtm/icp.md` first (read only); best and poor-fit customers from `data/customers.csv`; "us" from `gtm/facts.md`; the rest from the chat or a file the person names.

## Structure
1. A short name for the segment.
2. Profile: the hard filters and tools as a compact list a list-builder could use.
3. Why they buy: problem, trigger, desired outcome.
4. Buying group: who feels it, who signs, who could block it.
5. Chase signals: three to five checkable reasons to prioritise an account now.
6. Drop signals: three to five checkable reasons to walk away early.
7. First line: one sentence that would make this buyer stop scrolling, in their words.
8. If the page is a hypothesis: the data that would test it.
9. `## Open markers`: the checklist of every open marker, last in the file.

## Rules
- Reads `gtm/icp.md` and never changes it: the ICP is agreed by the person. Where the chat or `data/customers.csv` points away from `gtm/icp.md`, the page follows `gtm/icp.md` and the reply names the difference for the person to settle.
- Every signal must be something a person or a filter can verify: a number, a range, a named tool, a dated event. No feelings.
- The profile is built from the best and worst customers supplied. If none were supplied, the first line says it is a hypothesis, and the page ends with the data that would test it (for example win rate, sales cycle length and retention by segment from your CRM).
- Do not borrow industry averages or market statistics unless the person supplied them with a source.
- Gaps are never invented: a gap becomes `[ASK: what is missing]` (or `[DATA NEEDED: ...]` for a figure to gather) and is listed under `## Open markers`.
- In the reply, give the segment name.

## Self-check before handing back
- Could a rep decide in under a minute whether a new account qualifies?
- Are the drop signals as concrete as the chase signals?
- Does the first line use the customer's words rather than our product's?

## Sign-off
The person checks the page against the agreed ICP in `gtm/icp.md` before it is shared with sales, marketing or product.

## Source
Reused and adapted from Frontal's own prompt: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-content/skills/gtm-content/prompts/one-pagers/icp-one-pager.md#L1-L50
