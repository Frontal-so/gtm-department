# Product page: one page that explains the product in about two minutes

Format 6 of 17 for the Sales content skill ([SKILL.md](../SKILL.md)). Kind: buyer-facing. Length: under 350 words.
Reader: a busy buyer deciding whether to take the next step; the page is sent after a call, attached to an email, or offered as a download.

## Inputs
Required (ask once for any that are missing, per the [Missing facts](../../missing-facts/SKILL.md) skill):
- Product and company: the names.
- Reader: job title and kind of company.
- Their problem, in their words.
- What the product does: one paragraph.
- Three capabilities, and what each one changes for the reader: capability, then outcome.
- Proof: a measured result, an approved quote or a citable case study (if none, the proof block carries an ASK marker).
- Pricing in one line: a starting price or model, or "on request".
- Next step: link, email or phone.
Optional (skipped if absent): what it connects to (only the integrations that really exist).
Where each comes from: the product, capabilities and integrations from `gtm/facts.md`; the reader and their problem from `gtm/icp.md`; proof from `data/proof-points.csv`; the pricing line from `data/offer.md`; the next step from the chat.

## Structure
1. Name, a tagline of six to ten words, company.
2. The problem: two or three sentences in the reader's voice.
3. What it does: three to five sentences that start from the reader's outcome, not the feature list.
4. Three capability blocks: a bold name, one line on what it does, one line on what it changes.
5. Proof: a pull quote or stat, set apart, or `[ASK: proof point]`.
6. Connects with: the supplied integrations.
7. Pricing: one or two sentences.
8. Next step: the action and how to take it.
9. `## Open markers`: the checklist of every open marker, last in the file.

## Rules
- Under 350 words. Talk to the reader as "you" and "your team". If a sentence would not help the reader decide, drop it.
- List only the integrations supplied, the ones that exist. "Fits your existing stack" does not count as one.
- An outcome under a capability gets a number only if the material supplies that number.
- Exactly one next step.
- Gaps are never invented: a gap becomes `[ASK: what is missing]` and is listed under `## Open markers`.
- Drafts only: the person lays the page out in their own design tool and sends it.

## Self-check before handing back
- Under 350 words?
- Could the reader say, after one read, what the product does and for whom?
- Is there exactly one next step?

## Sign-off
The product owner checks every claim, capability and integration on the page before it leaves the person's hands.

## Source
Reused and adapted from Frontal's own prompt: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-content/skills/gtm-content/prompts/one-pagers/product-one-pager.md#L1-L46
