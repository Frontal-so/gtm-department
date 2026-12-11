---
name: sales-content
description: Sales content for the Content & ads agent. Drafts any of 17 GTM content formats (customer story, win recap, account card, role card, ICP page, product page, offer sheet, proof sheet, three social carousels, investor deck, sales deck, strategy deck, proposal, scope of work, pricing page) written from the person's facts only, with Missing facts asking for anything not on file. Loads one format file at a time, saves a dated draft and never publishes, posts or sends. Use when the person asks to write, draft, outline or rework any of these.
---

# Sales content: 17 formats, written from your facts only

Tile: **Sales content**, "written from your facts only". Chip: **17 formats**.
Agent: Content & ads (stage 7). Workspace: the repo root, or the practice company with `--practice` on every command.

One skill over a library of 17 formats. Each format file holds the inputs it needs, the structure the draft follows, its rules, three self-check questions and who signs it off. Load only the one file the request needs.

## When to use

- The person asks to write, draft, outline or rework any format below ("turn this win into a customer story", "a proof sheet for the trade fair", "a five-slide sales deck", "a proposal for this account").
- Not for cold emails or replies: Outbound and Replies & meetings draft those, and they call [Missing facts](../missing-facts/SKILL.md) the same way.

## Reads

- The format file for the request, in `.claude/skills/sales-content/formats/` (one only).
- `gtm/facts.md`, `data/proof-points.csv`, `data/offer.md`, `gtm/icp.md`, `data/customers.csv`: the only facts the draft may state. `facts-check` takes figures from the first four and only names from `data/customers.csv`; a figure from another file the person named passes with `--also <file>`.
- A brief, notes, a call record or a past document the person names.

## Steps

1. **Pick the format.** Match the request to a row of the table below. When two could fit, pick by reader for a customer result (customer story for a buyer doing research, proof sheet for a sales call, customer-result carousel for the social feed, win recap for your own team) and by scope for who to sell to (ICP page for the whole segment, role card for one role, account card for one company). If it still fits two, ask once which, with the difference in one line.
2. **Load only that format file.** Its inputs are the fields to fill; its rules add to the rules below.
3. **Pre-fill** every input you can from the shared ground and from what the person already said.
4. **Run [Missing facts](../missing-facts/SKILL.md)**: ask once for the required inputs still missing; skip optional ones; if the person says go ahead, draft with the gaps marked.
5. **Draft** to the format's structure and length. Decks and carousels come out as slide-by-slide copy with one line of visual direction per slide; the person designs them in their own slide or design tool.
6. **Run the format's three self-check questions** and fix what fails.
7. **Check the facts**: `node scripts/gtm.mjs facts-check <draft.md>` (with `--internal` for the win recap, the strategy deck and other drafts that stay inside the company). Exit 2 means a figure, date, quote or customer name is not on file: take it out or mark it.
8. **Save** to `work/content-ads/<format>/<YYYY-MM-DD>-<short-name>.md`, the format being the file name without `.md` (such as `work/content-ads/proof-sheet/2026-02-06-logistics-planning-time.md`). Never overwrite a file: add `-v2`, `-v3`.
9. **Reply with** the path, two or three lines on what the draft argues, every open marker, and the format's sign-off reminder. When the person sends a missing fact, fill it into the same file and check again.

### The 17 formats

| # | Format file | Use it for | Kind |
|---|---|---|---|
| 1 | [customer-story.md](formats/customer-story.md) | The full story of one customer's result, 600 to 900 words | buyer-facing |
| 2 | [win-recap.md](formats/win-recap.md) | A closed deal, save or launch shared inside the team, with what to repeat | internal |
| 3 | [account-card.md](formats/account-card.md) | One target account: why it, why now, the angle, the first move | buyer-facing (rep prep) |
| 4 | [role-card.md](formats/role-card.md) | One buying role: what they care about, what loses them | targeting |
| 5 | [icp-page.md](formats/icp-page.md) | One shared page on the best-fit customer, read from `gtm/icp.md` | targeting |
| 6 | [product-page.md](formats/product-page.md) | A leave-behind that explains the product in two minutes | buyer-facing |
| 7 | [offer-sheet.md](formats/offer-sheet.md) | What is included, what it costs, what happens after signing | buyer-facing |
| 8 | [proof-sheet.md](formats/proof-sheet.md) | One customer result for a sales call, under 300 words | buyer-facing |
| 9 | [carousel-point-of-view.md](formats/carousel-point-of-view.md) | A point of view for the social feed, 10 slides | social |
| 10 | [carousel-how-to.md](formats/carousel-how-to.md) | One process taught step by step, 8 to 12 slides | social |
| 11 | [carousel-customer-result.md](formats/carousel-customer-result.md) | A customer result told for the social feed, 9 slides | social |
| 12 | [investor-deck.md](formats/investor-deck.md) | Fundraising, 10 slides with speaker notes | fundraising (not sales) |
| 13 | [sales-deck.md](formats/sales-deck.md) | A discovery or demo call, 5 slides with presenter notes | buyer-facing |
| 14 | [strategy-deck.md](formats/strategy-deck.md) | A plan for leadership, the team or the board | internal |
| 15 | [proposal.md](formats/proposal.md) | After discovery: their problem, your solution, scope, price, next steps | buyer-facing |
| 16 | [scope-of-work.md](formats/scope-of-work.md) | What is in, what is out, who does what, how work is accepted | buyer-facing |
| 17 | [pricing-page.md](formats/pricing-page.md) | Website pricing page copy: plans, questions, proof, one main action | buyer-facing |

The 17 are GTM content formats, not all of them sales collateral: 9 buyer-facing, 2 targeting, 2 internal, 3 social and 1 for fundraising.

### Words every format leaves out

Plain, specific language a buyer could check, in the buyer's own words. None of these: revolutionary, game-changing, robust, best-in-class, seamless, enterprise-grade, world-class, disruptive, leverage synergies, move the needle, unlock growth, drive efficiency, transformed, skyrocketed.

## Frontal's rule

- One skill over a library of 17 prompts, each loaded only when the request needs it [1] [2].
- The table of formats and how to pick between two that fit [3].
- The run: pick, load, pre-fill from the project's context, ask once for what is missing, draft, save a dated file that is never overwritten, reply with the path, the argument and the gaps [4].
- Facts only from the person, their files or a source they asked to have read and cited; quotes real or absent; names only with permission; no hype words; drafts only, never published, posted, sent, uploaded or scheduled [5].
- Decks and carousels as slide-by-slide copy with one line of visual direction per slide, designed by the person in their own tool [6].

[1]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-content/skills/gtm-content/SKILL.md#L9-L11
[2]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-content/.claude-plugin/plugin.json#L4
[3]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-content/skills/gtm-content/SKILL.md#L15-L41
[4]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-content/skills/gtm-content/SKILL.md#L43-L63
[5]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-content/skills/gtm-content/SKILL.md#L65-L89
[6]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-content/skills/gtm-content/SKILL.md#L91-L93

Each format file cites the prompt it was adapted from.

## Output

- `work/content-ads/<format>/<YYYY-MM-DD>-<short-name>.md`: one draft, its open markers at the end.
- Worked example (fictional practice data): [the proof sheet for the trade fair](../../../examples/practice-company/work/content-ads/proof-sheet/2026-02-06-logistics-planning-time.md), drafted on 2026-02-06 from fact F4 and claim P1 (a logistics operator with 14 depots cut daily planning from three hours to one in its first 8 weeks). The customer gave no written permission to be named, so the file describes them; their approved quote is used with its speaker's role; the set-up time and how they use it today are not on file, so each is an ASK; `facts-check` passes. For a draft with more gaps, see the worked example of [Missing facts](../missing-facts/SKILL.md).

## Never

- Never states a fact that is not on file, and never fills a gap: Missing facts asks.
- Never publishes, posts, sends, uploads, schedules or writes the draft to another tool. If the person then asks to move it into a connected tool, that is a separate request, and the connector call asks first.
- Never changes `gtm/icp.md` or `gtm/facts.md`: the ICP page reads the agreed ICP, and a new fact enters the facts file only with the person's yes.

## Hands over

None. The person reviews the draft, gets the sign-off its format names, designs it where needed and puts it where it goes.
