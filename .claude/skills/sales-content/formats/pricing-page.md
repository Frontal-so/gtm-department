# Pricing page: website copy for the plans, the doubts, the proof and the final call to action

Format 17 of 17 for the Sales content skill ([SKILL.md](../SKILL.md)). Kind: buyer-facing. Length: one page of copy, up to four plans (the source sets no word limit).
Reader: visitors close to a decision, so clarity beats persuasion.

## Inputs
Required (ask once for any that are missing, per the [Missing facts](../../missing-facts/SKILL.md) skill):
- Product and company: the names.
- Who visits this page: role, company type, how far along they are.
- Pricing model: flat, tiered, per seat, usage, contact us, or mixed.
- Plans (up to four), each with: name; price (amount and unit); best for (who); includes (features and limits).
- In every plan: the shared features.
- Monthly or annual: the annual discount, or "monthly only".
- Billing, cancellation, refunds: how they work.
- The three doubts buyers raise most.
- Main action: start a trial, book a demo, or talk to sales.
Optional (skipped if absent, never filled in): a plan to highlight; a free plan or trial (its terms); a guarantee (its terms); proof we may display (logos we have permission for, a review count with where it comes from, approved quotes).
Where each comes from: plans, prices, limits, billing, trial and guarantee terms from `data/offer.md`; approved quotes from `data/proof-points.csv` and logo permissions from the person; a review count and its source from `gtm/facts.md`; visitors and their doubts from `gtm/icp.md` and the chat.

## Structure
1. Headline about the outcome the buyer pays for, not the product, and only a claim the pricing model really supports.
2. One or two lines under it that help the visitor choose.
3. Plan table: one column per plan, every price and included item, the highlighted plan marked.
4. Questions: the three doubts answered first, then two or three practical ones (billing cycle, cancelling, support level). Two to four sentences each, answering the follow-up question too.
5. Proof: what goes where (logos, review count, a short quote), or a placeholder when there is none.
6. Closing block: a short headline, one line that lowers the risk of acting (only if true), and the button label.
7. `## Open markers`: the checklist of every open marker, last in the file.

## Rules
- Prices, limits and terms are copied exactly, character for character.
- A reassurance line appears only if the material says it is true.
- Never invent review counts, ratings, customer logos or quotes.
- Plain answers that say what happens, never a pleasantry in place of an answer.
- One main action, repeated at the end.
- Gaps are never invented: a gap becomes `[ASK: what is missing]` and is listed under `## Open markers`.
- Drafts only: the person hands the copy to whoever builds the site.

## Self-check before handing back
- Does every price, limit and term match the brief character for character?
- Could a visitor pick a plan without contacting anyone?
- Is there one main action, repeated at the end?

## Sign-off
Whoever owns pricing checks every price, limit and term before the person hands the copy to whoever builds the site.

## Source
Reused and adapted from Frontal's own prompt: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-content/skills/gtm-content/prompts/proposals/pricing-page.md#L1-L47
