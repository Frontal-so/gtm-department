# Customer result carousel: one customer's before and after, told for the social feed

Format 11 of 17 for the Sales content skill ([SKILL.md](../SKILL.md)). Kind: social. Length: nine slides, plus post text of three to five short lines.
Reader: the reader the person wants in the social feed; the carousel earns trust by showing a specific before and after instead of claiming expertise.

## Inputs
Required (ask once for any that are missing, per the [Missing facts](../../missing-facts/SKILL.md) skill):
- Posting as: a person or a company page.
- The customer: the real name only with their written OK, otherwise a description of their type and size.
- Their sector and size.
- Before: the concrete problem.
- Why they picked this route over the alternatives, and the first sign it was working.
- What was done: two or three sentences; how long it took.
- Results: up to three, each with before, after and period.
- Quote: exact words, role, and confirmation it was approved (if none, slide 8 carries an ASK marker).
- The reader we want: who in the social feed this is for.
Optional (skipped if absent): what the problem cost, if the material says.
Where each comes from: results, quote, customer label and naming permission from `data/proof-points.csv` (its `name_permission_written` and `quote_approved` columns); sector and size from `data/customers.csv`; the reader from `gtm/icp.md`; the rest from the chat or a file the person names.

## Structure
Slide by slide. For every slide give: a headline of eight words or fewer, three to five short body lines, and one line of visual direction.
1. The result in one line, plus a reason to swipe.
2. Who the customer is, in plain words.
3. What was going wrong, and what it cost if the material says.
4. Why they picked this route over the alternatives.
5. What was done, as two or three moves.
6. The first sign it was working.
7. The full results, before and after.
8. The customer in their own words, or `[ASK: approved quote]`.
9. What this means for the reader, and one specific next step.
Post text: three to five short lines that state the result and why the reader should care. No link in the first line.
Last: `## Open markers`, the checklist of every open marker.

## Rules
- Slide 1 has to make sense alone in the social feed.
- Slides 1 and 7 use identical numbers. Never round a result upward.
- The customer is named only with their written OK. Without it, the description is used everywhere, including the post text, and the real name stays out of the file.
- No result inflation through wording ("transformed", "skyrocketed").
- Gaps are never invented: a gap goes on the slide as `[ASK: what is missing]` and is listed under `## Open markers`.
- In the reply, give the slide 1 line.
- Drafts only: the person designs the slides in their own design tool, exports them and publishes the carousel post themselves.

## Self-check before handing back
- Could each slide be read in about five seconds?
- Does slide 9 ask for one action only?
- Are all numbers traceable to the material?

## Sign-off
The customer approves every number, the quote and the use of their name before the person designs and publishes the carousel.

## Source
Reused and adapted from Frontal's own prompt: Frontal's go-to-market orchestrator repository at commit 3bccea9 (its content plugin's carousel prompts): https://github.com/Frontal-so/go-to-market-orchestrator/tree/3bccea9be97cbdb3da549b3551d0a1ad393f77c1
