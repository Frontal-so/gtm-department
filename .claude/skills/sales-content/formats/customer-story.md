# Customer story: the long-form account of one customer's result, for a buyer close to a decision

Format 1 of 17 for the Sales content skill ([SKILL.md](../SKILL.md)). Kind: buyer-facing. Length: about 600 to 900 words.
Reader: a buyer close to a decision who wants to see, in detail, that a company like theirs got a result like the one they need; it lives on a website, inside a proposal, or in a follow-up email after a late-stage call.

## Inputs
Required (ask once for any that are missing, per the [Missing facts](../../missing-facts/SKILL.md) skill):
- The customer: how to refer to them (the real name only if they agreed in writing to be named, otherwise a description of their type, size and place); what they do, how big they are, where; the people involved on their side (roles, and names only with permission).
- The story: life before (what was not working, how often it hurt, what it cost them in time, money, risk or customers); the moment they decided to act (the event or deadline that made it a priority); what we did together, in order, with dates or weeks; the first sign it was working, and when.
- The proof: each number as before, after, period and how it was measured; quotes as exact words, the speaker's role and confirmation that the customer approved them.
- What happens next for them: a renewal, a rollout to more teams, or a new use case.
- About us: our company and what we sold or delivered.
Optional (skipped if absent): how they chose (what else they looked at, and the reason they picked us); things that changed but are hard to count (what is easier or newly possible).
Where each comes from: numbers, quotes, the customer label and the naming permission from `data/proof-points.csv` (its `name_permission_written` and `quote_approved` columns); the customer's profile from `data/customers.csv`; what we sold from `gtm/facts.md` or `data/offer.md`; the story from the chat or a file the person names (call notes, a transcript, a past document). That material is the only source of truth.

## Structure
Write it as a story a skeptical reader can check:
1. Title that carries the strongest supplied result and its timeframe.
2. A short line under the title saying who the customer is and what changed.
3. A fact box: industry, size, region, what they used us for.
4. Before: the problem told through a concrete day or moment, then what it cost.
5. The decision: why they acted then and why they chose us, in their terms.
6. The work: what was done, in sequence, with the dates given.
7. After: lead with a block of the supplied numbers (three to five, never padded), then explain what they mean.
8. Their voice: the approved quote, set apart from the text.
9. Next chapter: one paragraph.
10. Two sentences about us.
11. `## Open markers`: the checklist of every open marker, last in the file.

## Rules
- Every number keeps its period and its comparison. Never combine or round figures into a bigger claim. No adjective that a reader could not verify.
- Fewer than three numbers is fine. Show what exists; do not invent a third.
- No approved quote supplied: the quote block reads `[ASK: approved quote from the customer's main contact]`. Never write a sample, "typical" or "representative" quote.
- No written permission to name the customer: use the description, and keep the real name out of the file entirely, file name included.
- Gaps are never invented: a blank or vague field gets `[ASK: the missing fact]` at that spot (or `[RESEARCH NEEDED: ...]`, `[DATA NEEDED: ...]`) and the draft keeps going. Close the file with a checklist of every open `[ASK: ...]` and other marker under `## Open markers`.
- In the reply, give the headline.
- Drafts only: the person places the approved story on the website, in a proposal or in an email.

## Self-check before handing back
- Could each sentence be traced to a line in the material? Delete any that could not.
- Does the title number match the number in the results block exactly?
- Is the before state specific enough that a reader in the same job would recognise it?

## Sign-off
The customer approves every number, every quote and the use of their name before the story leaves the person's hands.

## Source
Reused and adapted from Frontal's own prompt: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-content/skills/gtm-content/prompts/case-studies/customer-case-study.md#L1-L61
