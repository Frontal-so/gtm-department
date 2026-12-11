---
name: pipeline-review
description: Pipeline review for the Deals agent. A read-only Monday review of the open deals: flags every deal that is stale, slipping or at risk, colours it, suggests one move per flagged deal and the three moves that protect the most value, and lists CRM changes without making any. Use for the Monday deal review, locally or as a cloud scheduled task.
---

# Pipeline review: stale, slipping, at risk

Tile: **Pipeline review**, "stale, slipping, at risk". Chip: **read only**.
Agent: Deals (stage 6). It runs on its own, with nothing before it, so the Monday deal review can run in a fresh cloud clone. Workspace: the repo root, or the practice company with `--practice` on every command.

## When to use

- Every Monday before the deal meeting (the scheduled Monday deal review in `schedules/`).
- When the person asks which deals need them this week.

## Reads

- Deals: `data/deals.csv`, or the person's CRM connector through its read and search calls only.
- `data/stages.csv`: stage order, the person's win probability per stage, the usual days in each stage.
- `data/quota.csv` (only for coverage), `gtm/metric-definitions.md` (the person's limits), the latest file in `work/deals/snapshots/`.

## Steps

1. Run `node scripts/gtm.mjs require deals --skill pipeline-review`. It passes with nothing before it.
2. Ask once for what is missing: stage order, a win probability per stage if they use one, scope (every deal, the person's own, or one team: applied when the deals file or the CRM read is made), and the quota only if they want coverage.
3. Run `node scripts/gtm.mjs pipeline-review --quota <the period's quota: the sum of its rows in data/quota.csv>`; in a scheduled run add `--print`, which writes no file and gives the review as the run's final message. In a cloud scheduled task with a CRM connector, the [Monday deal review prompt](../../../schedules/monday-deal-review.md) writes the connector's read and the person's settings into the git-ignored `work/scheduled/` of the run's own copy and adds `--root work/scheduled`. With no deal data it writes nothing and names the two safe paths: a CRM connector, or a private copy of the repo.
4. Each open deal is checked against six flags (limits from `gtm/metric-definitions.md`, defaults below): gone quiet; close date at risk; parked in a stage; one thread; no real plan; light for its stage (not computed yet: the review says "not available" even when the limit is set).
5. Each deal is coloured: **Red** at two or more flags, quiet 21 days or more, or a close date passed; **Yellow** at exactly one flag; **Green** otherwise. The canvas words map as: stale = gone quiet or parked; slipping = close date at risk; at risk = Red.
6. Read the report out in order: the headline figures (open value, weighted value, coverage, value in Red and Yellow, movement since the last read, each "not available" with the reason when the data does not give it), Red then Yellow with one move each, by stage, closed in the last 7 days, the three moves that protect the most value, what the data could not show, and CRM changes to consider.
7. CRM changes are listed in the review's "CRM changes to consider" section and never made here: this skill only reads. Applying one is a separate step outside this skill: the person makes it in their CRM, or asks the main session for that one change, which shows it exactly and waits for their yes (the guard asks before any CRM write).
8. Prepare the Monday receipts from the review: D07 (which deals get help) and D08 (the number to commit), each with the decision blank.

## Frontal's rule

- The review only reads; a CRM change stays a suggestion until the person approves it [1] [2], and this skill never applies it.
- Gone quiet: 14 days or more since the last logged activity [3].
- Close date at risk: passed, or within 7 days while quiet [3].
- Parked: more than double the usual days in its stage [3].
- One thread: a single engaged contact; no real plan: a next step blank or vague; light for its stage: a question to the owner [3].
- Red: two or more flags, quiet 21 days or more, or a close date passed; Yellow: exactly one flag [4].
- The three moves for this week protect the most value; CRM changes are listed, not made [5].
- The person's own values replace every default limit [6] (here in `gtm/metric-definitions.md`).

[1]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/skills/pipeline-reviewer/SKILL.md#L9
[2]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/skills/pipeline-reviewer/SKILL.md#L85
[3]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/skills/pipeline-reviewer/SKILL.md#L33-L38
[4]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/skills/pipeline-reviewer/SKILL.md#L42-L44
[5]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/skills/pipeline-reviewer/SKILL.md#L80-L81
[6]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/skills/pipeline-reviewer/SKILL.md#L31

The flags, colours and moves are code: `scripts/lib/pipeline.mjs`, called by `node scripts/gtm.mjs pipeline-review`. "Close to the limit" and "far under" have no number in the source, so they stay off unless the person sets one, and the report says so.

## Output

- `work/deals/<date>_pipeline-review.md` and `work/deals/snapshots/<date>_deals.csv` (local runs); in a scheduled run, the final message only.
- Worked example (fictional practice data): [the practice company's review of 2026-02-02](../../../examples/practice-company/work/deals/2026-02-02_pipeline-review.md), 2 Red, 4 Yellow, 3 Green.

## Never

- Never writes to a CRM, even when asked: applying a listed change is a separate step outside this skill, and never part of a scheduled run (an ask makes a cloud run wait).
- Never commits deal data to a public fork; never asks the person to.
- Never assumes a coverage target, a win probability or a benchmark the person did not give.

## Hands over

D07 (deal exceptions: which deals get help) and D08 (the evidence per deal: the number we commit), every Monday, decisions blank.
