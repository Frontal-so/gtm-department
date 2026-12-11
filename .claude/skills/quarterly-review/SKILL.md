---
name: quarterly-review
description: Quarterly review for the Reporting & ops agent. On the first Monday of each quarter, reads only what was logged in the quarter just closed (the day-21 retros, test reads, the decision log, the lessons file), ranks the campaigns read at 500 sends or more whose retro outcome the person logged, against your baseline - top 3 and why, bottom 3 and what to avoid - proposes lessons (a lesson seen twice becomes the rule once the person says yes; a contradicted rule is proposed for demotion), drafts 3 to 5 hypotheses for next quarter and any ICP proposal, and feeds the one-page board memo (board-memo.md). Use on the first Monday of the quarter.
---

# Quarterly review: a lesson seen twice becomes the rule

Tile: **Quarterly review**, "a lesson seen twice becomes the rule". Chip: **top 3, bottom 3**.
Agent: Reporting & ops (stage 8). Workspace: the repo root, or the practice company with `--practice` on every command.

A quarter of retro logs is only worth something if it changes what the team does by default. This review reads that log once a quarter, names what worked and what to stop, and turns what was seen twice into the rule.

## When to use

- The first Monday of each quarter, for the quarter just closed, before the board memo and the quarter's plan (D02).

## Reads

- `work/reporting-ops/retros/*.md` and the outcomes the person logged on them.
- `work/reporting-ops/experiments/*.md`: the test reads and verdicts.
- `gtm/decision-log.md`, `gtm/lessons.md` (the rules so far), `gtm/metric-definitions.md` (the baseline).
- For the memo: the quarter's variance pages and D12 receipts, the capacity page and the decision log's D11 and D13 entries.

## Steps

The review writes to four places, each a proposal until the person says yes: lesson rows for `gtm/lessons.md`, the ranking on its own page, hypothesis rows for `data/experiments.csv`, and a note for Market & ICP's quarter plan (D02). The steps follow those four.

1. **Inputs: the log, nothing else.** The quarter's retro pages with the outcomes the person logged on them, the test reads, and the decision log's entries. What happened without an entry stays out, and the review lists what is missing from the log.
2. **Lesson rows, first, because they are the tile's line.** Match each logged retro outcome and test verdict against the rules already in `gtm/lessons.md`. A lesson met once is a row marked `seen once`. Met again, in a logged retro or test of a different campaign, it is proposed as a `rule`. A rule that a later logged result contradicts is proposed for demotion. A result under 500 sends confirms nothing. Every proposed rule names its weak point (for example, two arms of one test on one list are two campaigns but close to one observation). The rows sit in the review with `approved_by` blank and enter `gtm/lessons.md` only on the person's yes, one at a time.
3. **The ranking, the chip.** Campaigns with a day-21 retro at 500 sends or more whose outcome the person logged on the retro page, ordered by positive reply rate over the baseline at that retro: the top 3 with why, the bottom 3 with what to avoid. With fewer than six eligible, what exists is split between the two lists, no list is padded, and no campaign sits in both. Campaigns under 500 sends, or with no sends to rate, are listed apart and not ranked; a read at 500 sends or more with its outcome still blank is listed apart too, as not yet decided, and is neither ranked nor learned from.
4. **The why column**: beside each ranked campaign, the log's own record of it (the retro outcome and its reason, test verdicts, incidents, pause flags), linked. Where the log names no cause, the review says so: a suspected cause becomes a hypothesis, never a finding.
5. **Hypothesis rows**: 3 to 5, one sentence each, in the order Frontal tests (the list and segment first), ready for Experiments to register before any launch.
6. **The note for D02**: when the logged results show another segment converting better or worse, a proposal for Market & ICP's quarter plan. `gtm/icp.md` is never edited here: an ICP change asks the person.
7. **Write** `work/reporting-ops/quarterly/<YYYY-Qn>.md`: the lesson rows proposed, the ranking table with the reasons, the hypotheses, the ICP note, and what this review hands on.
8. **The board memo**: draft the quarter's D14 page from [board-memo.md](board-memo.md), using this review, the variance (D12) and the capacity review (D13). It is a draft for the person to edit, approve and send.

## Frontal's rule

- On the calendar: the first Monday of each quarter [1].
- Top 3 and bottom 3 from the quarter's logged retros and experiments; 3 to 5 hypotheses for the next quarter [2].
- A learning confirmed twice becomes default practice and a contradicted one is demoted; the ICP moves when another segment converts [2].
- Only logged outcomes count: each retro decision is written down with its reasoning [3].
- Why the record exists, in Frontal's words: so the next campaign can "build on what worked and stop repeating what did not" [5].
- The board memo borrows Frontal's decision-deck discipline: one clear ask answerable yes or no, a marker for every unknown figure, options not chosen given their strongest honest case, owners only where named [4].
- This repo's choices: the steps follow the four places the review writes to; the ranking metric is the positive reply rate against the baseline at day 21, 500 sends or more only (the source names no metric); "twice" means a second logged retro or test of another campaign; a short quarter is never padded; the ICP change is a proposal, because the ICP file is guarded; the one-page memo format is this repo's.

[1]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/weekly-rhythm.md#L16
[2]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/weekly-rhythm.md#L43-L45
[3]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/weekly-rhythm.md#L33
[4]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-content/skills/gtm-content/prompts/pitch-decks/strategy-deck.md#L3-L47
[5]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/skills/gtm-context/modules/campaign-history.md#L3

## Output

- `work/reporting-ops/quarterly/<YYYY-Qn>.md`, then the D14 draft (`work/receipts/<date>_D14_board-memo.md`, from `templates/receipts/D14-board-memo.md`, the page laid out as [board-memo.md](board-memo.md)).
- Worked example (fictional practice data): [2026-Q1](../../../examples/practice-company/work/reporting-ops/quarterly/2026-Q1.md), on 2026-04-06. Four campaigns qualify, so the top and the bottom take 2 each: C3B (2.91x) and C3 (2.29x), both wholesale, on top; C4 (0.26x) and C1 (0.59x) at the bottom; C2 (336 sends) and the trade fair stand E1 not ranked. LS1 ("wholesale operations leads answer at about twice the baseline or more") is proposed as a rule with its weak point named, three more lessons are noted as seen once, and four hypotheses go to Experiments, the list tests first.

## Never

- Never ranks or learns from anything that was not logged, or from a result under 500 sends.
- Never pads the top or the bottom list, and never puts one campaign in both.
- Never writes a rule into `gtm/lessons.md` or edits `gtm/icp.md` without the person's yes.
- Never sends the board memo: the person edits, approves and sends it.

## Hands over

D14, the board memo, as a one-page draft with "Your decision" blank, every quarter. The ranking and lessons also inform D13 (hiring and quotas) and Market & ICP's quarter plan (D02).
