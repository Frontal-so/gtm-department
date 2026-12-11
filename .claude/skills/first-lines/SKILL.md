---
name: first-lines
description: First lines for the Outbound agent. Writes the opening sentence of each cold email from one sourced fact about that company (120 characters or fewer, counted), rates it 1 to 10, marks NEEDS_REVIEW at 5 or below, and records where every detail came from, flagging anything taken from the person's own file that was never checked. Use after the list is exported and before Sequences.
---

# First lines: each with its source

Tile: **First lines**, "each with its source". No chip.
Agent: Outbound (stage 4). Workspace: the repo root, or the practice company with `--practice` on every command.

The first sentence decides whether the rest is read. It is about one company, rests on one fact, and says where that fact came from. Proof is borrowed, never made up.

## When to use

- After `export-list`, before Sequences, for every contact the campaign reaches.
- When Signals finds a fresh event at an account already on a list.

## Reads

- `work/lists/<list>/enriched.csv` (the signal note, the company facts and their sources) and the export.
- `work/signals/`: dated signals with their quotes.
- `gtm/facts.md`: the sender's real results, for a pattern line.

## Steps

1. **One signal per row**: the one that best says why now.
2. **Four ways in**, in this order: a dated signal; what that change does to teams like theirs; a pattern from the sender's real results in `gtm/facts.md`; a precise question about the problem.
3. **At most one web search** for a thin row, with its URL kept.
4. **A detail that came only from the person's file and was never checked is their claim**: use a sourced detail instead, or write the line and flag the row for them to confirm.
5. **The rules a line must pass**: 120 characters or fewer, spaces and punctuation included, counted, not estimated (too long means rewrite); one fact; every name, number and date in it appears in the profile or the results; no worn opener; it must fail if another company's name is swapped in; the reader's style.
6. **Rate 1 to 10**: 8 to 10 only this company could receive it and it rests on a dated fact; 6 or 7 it is about them but general or older; 5 or below it would fit others. At 5 or below, write NEEDS_REVIEW in place of the line and set the review flag; never raise a score to avoid it.
7. **Every line carries its source**: a URL, or "input: <column> (not checked)".
8. Show the person the best, a middle and the weakest line. Spreadsheet safety on every cell. Write `work/outbound/campaigns/<campaign>/first-lines.csv`.

## Frontal's rule

- Writing one message: the way in, one fact, proof borrowed and never made up [1].
- The source of every personal detail: a URL, or "input: <column> (not checked)" [2].
- Four ways in; 120 characters or fewer, counted; it must not survive a name swap [3].
- The 1 to 10 rating, and NEEDS_REVIEW at 5 or below [4].

[1]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/skills/personalization-writer/SKILL.md#L24-L34
[2]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/skills/personalization-writer/SKILL.md#L52-L65
[3]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/agents/hook-writer.md#L21-L38
[4]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/agents/hook-writer.md#L40-L48

## Output

- `work/outbound/campaigns/<campaign>/first-lines.csv`: per contact, the line, its character count, the rating, the review flag and the source.
- Worked example (fictional practice data): [campaign C4's first lines](../../../examples/practice-company/work/outbound/campaigns/C4/first-lines.csv): with no signal at these accounts in February, the best detail is the site count, which came from the practice owner's own account list and was never checked, so each line rates 6 and is flagged for them to confirm; two accounts with nothing specific get NEEDS_REVIEW.

## Never

- Never invents a fact, a result or a name.
- Never uses an unchecked detail from the person's file without flagging it.
- Never raises a rating to dodge NEEDS_REVIEW.
- Never sends.

## Hands over

None. The lines go to Sequences; flagged rows go to the person to confirm.
