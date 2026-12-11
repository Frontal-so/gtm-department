# Proof sheet: one page that proves one customer result fast

Format 8 of 17 for the Sales content skill ([SKILL.md](../SKILL.md)). Kind: buyer-facing. Length: under 300 words.
Reader: a buyer in a sales call, reading a proposal or following a link from the website, who should get the point in under a minute.

## Inputs
Required (ask once for any that are missing, per the [Missing facts](../../missing-facts/SKILL.md) skill):
- The customer: the real name only with their written OK, otherwise a description of their type and size.
- Their profile: industry, size, and region if it matters.
- What we provided: product or service.
- The problem they had: specific and concrete.
- What we did: a short summary.
- How long it took: weeks or months.
- Results: each with before, after and the period.
- Quote: exact words, speaker role, and confirmation the customer approved it (if none, the quote line carries an ASK marker).
- Where they are now: one sentence on how they use it today.
Optional (skipped if absent): why us (one or two reasons, as they put it).
Where each comes from: results, quote, customer label and naming permission from `data/proof-points.csv` (its `name_permission_written` and `quote_approved` columns); the profile from `data/customers.csv`; what we provided and the about-us lines from `gtm/facts.md`; the rest from the chat or a file the person names.

## Structure
1. Top line: the customer and the result.
2. Problem: two or three sentences.
3. What we did: two or three sentences.
4. Numbers: up to three supplied results in a stat strip, each labelled with its period.
5. Quote: attributed, or `[ASK: approved quote]`.
6. Today: one short paragraph.
7. About us: two sentences.
8. `## Open markers`: the checklist of every open marker, last in the file.

## Rules
- Under 300 words. Lead with the outcome. Each line should give a buyer in a similar company a reason to believe it could work for them, without going past what the material supports.
- The result in the top line is one of the supplied numbers, unchanged.
- No permission to name the customer: keep the name out of the file, not just off the page.
- No approved quote: leave the placeholder; never draft a quote for the customer.
- Gaps are never invented: a gap becomes `[ASK: what is missing]` and is listed under `## Open markers`.
- Drafts only: the person lays out the page and attaches or links it.

## Self-check before handing back
- Under 300 words?
- Is each stat labelled with what it measures and over what period?
- Would the page still make sense if someone read only the top line and the stat strip?

## Sign-off
The customer approves the numbers, the quote and the use of their name before the page leaves the company.

## Source
Reused and adapted from Frontal's own prompt: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-content/skills/gtm-content/prompts/one-pagers/case-study-one-pager.md#L1-L47
