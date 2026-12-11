# Investor deck: a ten-slide fundraising outline with what to say on each slide

Format 12 of 17 for the Sales content skill ([SKILL.md](../SKILL.md)). Kind: fundraising (not sales). Length: ten slides, each with a speaker note of two or three sentences.
Reader: investors in a pre-seed, seed or Series A raise, with the founder presenting; the deck should be specific, honest about what is not yet proven, and easy to check. It is not a sales asset and not a board update.

## Inputs
Required (ask once for any that are missing, per the [Missing facts](../../missing-facts/SKILL.md) skill):
- Company: the name.
- What it does, for whom: one sentence.
- The problem: who has it and what it costs them, with numbers if available.
- The product: how it solves the problem.
- Why this is possible or urgent now: the change in technology, market or regulation.
- How it makes money: subscription, usage, services or marketplace fee.
- Traction: each metric with the month it was measured (revenue, customers, usage, growth), and which customers may be named.
- Market: a bottom-up count of target accounts and price, or a sourced figure.
- Alternatives buyers have: competitors, in-house builds, spreadsheets, doing nothing.
- Team: founders and key hires, one line each on why they fit.
- The raise: amount, round, main uses of the money.
Optional (skipped if absent): unit economics.
Where each comes from: the company, model, traction (with months) and any sourced market figure from `gtm/facts.md`; customer counts and names cleared for use from `data/customers.csv`; the target-account count and the expected annual price for a bottom-up market from `gtm/icp.md` and `data/offer.md`; team and raise from the chat or a file the person names.

## Structure
Slide by slide. For each slide give: the title, the single point the slide must make, the slide content (bullets or a short layout), a speaker note of two or three sentences that pre-empts the obvious investor question, and one line of visual direction.
1. Cover: name, one-line description, contact.
2. Problem: who suffers, how often, at what cost.
3. Solution and why now.
4. Product: the core workflow through one concrete use case.
5. Market: the size with the method shown.
6. Model: how revenue works, unit economics if supplied.
7. Traction: the chart to draw (axes and data points named) and the milestones.
8. Landscape: the alternatives and where the company wins.
9. Team: why these people for this problem.
10. The raise: amount, use of funds, and what it gets the company to in the next 18 months (the slide's structure, not a benchmark: the milestones are the founder's own plan).
Last: `## Open markers`, the checklist of every open marker.

## Rules
- Never invent traction, market size, customers, competitor figures or use-of-funds splits. One made-up number discredits every other slide.
- Prefer a bottom-up market estimate (number of target accounts times expected annual price) and show the calculation; flag a top-down figure without a source as `[ASK: source]`.
- Each traction figure carries the month it was measured and where it came from.
- Unproven parts of the plan are labelled as plans, not results.
- Gaps are never invented: where data is missing, write `[ASK: what is needed]` (or `[DATA NEEDED: ...]`) so the founder sees exactly what to gather; every open marker is listed under `## Open markers`.
- Drafts only: the founder builds the slides in their own slide tool and sends the deck.

## Self-check before handing back
- Does every slide make one point only?
- Do the speaker notes answer the question an investor would ask next?
- Are all ten slides free of hype words ("revolutionary", "disruptive", "game-changing", and the rest of the list in [SKILL.md](../SKILL.md))?

## Sign-off
The founder checks every figure against their own data before building the slides or sending the deck.

## Source
Reused and adapted from Frontal's own prompt: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-content/skills/gtm-content/prompts/pitch-decks/investor-deck.md#L1-L54
