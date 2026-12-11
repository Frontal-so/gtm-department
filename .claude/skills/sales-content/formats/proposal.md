# Proposal: the document sent after discovery, tying the offer to what the buyer said

Format 15 of 17 for the Sales content skill ([SKILL.md](../SKILL.md)). Kind: buyer-facing. Length: under 800 words.
Reader: the buyer after discovery calls; a good proposal reads like proof that the seller listened: it restates the buyer's situation in the buyer's words, ties every part of the offer to something they said, and makes the next step obvious.

## Inputs
Required (ask once for any that are missing, per the [Missing facts](../../missing-facts/SKILL.md) skill):
- From: our company and what we are proposing.
- To: buyer company, contact name and title.
- Date: the date, or "to be filled".
- What discovery showed: facts, problems and goals from the calls, or the path to the notes.
- What they want to achieve: their goals, in their words where possible.
- What we propose: the package, product or engagement.
- Included (deliverables, access, services) and not included (explicit exclusions).
- Timeline: start, milestones, end or renewal.
- Price and terms: amount, payment terms, billing schedule.
- Why start now: the reason, from what the buyer said.
- What has to happen next: the steps to move forward.
Optional (skipped if absent): risk reducers (a pilot, service levels, onboarding help).
Where each comes from: call notes or a transcript the person names; the package, inclusions, price and terms from `data/offer.md`; our company from `gtm/facts.md`; the buyer's details from the chat, only as the person gives them.

## Structure
9 sections:
1. Cover: to, from, date, title.
2. Where you are: three to five sentences on their situation, their goal and our proposal, in their language.
3. The problem: two or three paragraphs, including what it costs to wait if the buyer said so or the numbers to work it out were supplied.
4. What we propose: each element mapped to a need heard in discovery.
5. Scope: included and not included, as a two-column table.
6. Timeline: phase, what happens, target date.
7. Price: the amount, the payment terms, the billing schedule.
8. Why now: the business case for starting this quarter.
9. Next steps: numbered, each with an owner and a date.
Last: `## Open markers`, the checklist of every open marker.

## Rules
- Write to the buyer as "you". Every paragraph in sections 2 to 4 points back to something from discovery.
- No assumptions about the buyer's business. A cost of waiting goes in only if the buyer stated it or the person gave the numbers to calculate it; show the calculation.
- Price and terms copied exactly. No discount, guarantee or deadline the person did not give.
- No vague value claims ("unlock growth", "drive efficiency").
- Gaps are never invented: a gap becomes `[ASK: what is missing]` and is listed under `## Open markers`.
- Drafts only: the person reviews it and sends it from their own email or proposal tool. Updating the deal in your CRM is a separate step the person does or asks for.

## Self-check before handing back
- Would the buyer recognise their own words in section 2?
- Is every proposed element tied to a stated need?
- Is the scope table clear enough to settle a dispute later?

## Sign-off
Whoever owns pricing checks the price and terms before the person sends the proposal.

## Source
Reused and adapted from Frontal's own prompt: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-content/skills/gtm-content/prompts/proposals/sales-proposal.md#L1-L52
