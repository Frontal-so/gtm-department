# Sales deck: five slides that frame a discovery or demo call

Format 13 of 17 for the Sales content skill ([SKILL.md](../SKILL.md)). Kind: buyer-facing. Length: five slides with presenter notes, presentable in ten minutes.
Reader: the buyer in a discovery or demo call, with the presenter working from the notes; the deck frames the conversation rather than replacing it, and each slide ends in a question that gets the buyer talking.

## Inputs
Required (ask once for any that are missing, per the [Missing facts](../../missing-facts/SKILL.md) skill):
- Seller: company and product name.
- The product in one sentence.
- Who is in the room: title and type of company.
- Their main problem: in their own words if available.
- Three capabilities that matter to this buyer.
- Proof: a result at a similar company, an approved quote, or a customer we may name (if none, slide 4 carries an ASK marker).
- How it is priced: the model, or "custom".
- What we want to happen after the call: trial, pilot, second meeting or proposal.
Optional (skipped if absent): call notes or a past exchange with this account.
Where each comes from: the product and capabilities from `gtm/facts.md`; the buyer and their problem from `gtm/icp.md` and the chat; proof from `data/proof-points.csv`; pricing from `data/offer.md`; the account and the room from the chat or call notes the person names.

## Structure
Slide by slide. For each slide give: a short title about the buyer's outcome, the one sentence the slide must land, three to five bullets of twelve words or fewer, a presenter note with what to say plus one open question to ask, and one line of visual direction.
1. Why we are talking: who we are, in one line, and why it matters to this buyer.
2. Their problem: described the way they describe it, and what it costs to leave it alone.
3. How it works for them: the core workflow in three steps, using their role as the example.
4. Proof: what happened at a comparable company, with supplied numbers only.
5. Next step: one action, what happens in the following two days, and who does what.
Last: `## Open markers`, the checklist of every open marker.

## Rules
- Presenter questions are open and about the buyer's process, not about our product.
- Address the buyer as "you" and "your team". Technical vocabulary only if the buyer is technical.
- No proof supplied: slide 4 says `[ASK: comparable customer result]`. Never stand in a generic success story.
- Exactly one next step, on slide 5.
- Slides 2 and 4 are tailored to each account before the call.
- Gaps are never invented: a gap becomes `[ASK: what is missing]` and is listed under `## Open markers`.
- Drafts only: the person builds the slides in their own slide tool and presents them.

## Self-check before handing back
- Could the deck be presented in ten minutes, leaving the rest of the call for the buyer?
- Does every presenter note end with a question?
- Is there exactly one next step on slide 5?

## Sign-off
The presenter checks the proof and the pricing, and tailors slides 2 and 4 to the account, before the call.

## Source
Reused and adapted from Frontal's own prompt: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-content/skills/gtm-content/prompts/pitch-decks/sales-deck.md#L1-L45
