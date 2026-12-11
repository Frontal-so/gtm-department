---
name: icp-fit
description: ICP fit for the Deals agent. Scores one account 0 to 100 against the person's own Fit score in gtm/icp.md (30 points from the account, 70 from what the call showed, plus or minus 10 for context), checks the hard gates first, and ends on keep, nurture or pass (or blocked), with the evidence for every point and an honest confidence. Use after a first call, or before spending more time on an account.
---

# ICP fit: keep, nurture or pass

Tile: **ICP fit**, "keep, nurture or pass". Chip: **0 to 100**.
Agent: Deals (stage 6). Workspace: the repo root, or the practice company with `--practice` on every command.

An account can look right on paper and still be one you cannot sell to or serve. A score earned with evidence, with hard gates that override the points, tells you whether the next hour belongs to this account.

## When to use

- After a first call, with its Call review.
- Before spending more time on a deal that has gone quiet.
- When the person asks whether an account is worth it.

## Reads

- `gtm/icp.md`: the **Fit score** section (the person's own criteria, points and gates), and the Company reject rules.
- `data/accounts.csv`, the Call review (`work/deals/calls/`), `data/do-not-contact.csv`.

## Steps

First run `node scripts/gtm.mjs require deals --skill icp-fit`. If it refuses, say why and stop: this skill follows Replies & meetings, once a campaign is recorded.

1. **The criteria are the person's.** Read the Fit score section of `gtm/icp.md`. If it is still blank, ask the person for their criteria; the starting split is 30 points from the account (industry 10, size 5, their own measure of maturity 15) and 70 from the call, with readiness (scaling something that works 20, replacing manual work 15, replacing something that failed 10, only looking 0) as one suggested criterion.
2. **Hard gates first.** Any one blocks the account whatever its points: their deal-killers, the Company reject rules, the do-not-contact list. Say which gate and why. A deal-killer is never buried under a high score.
3. **Score the evidence, not the impression**: each criterion's points with the one line of evidence behind it.
4. **Before any call**, score the account part only and show it out of 30, labelled a pre-call estimate: it is not stretched to 100.
5. **Context**, plus or minus up to 10, as the person defined it.
6. **The call**: 70 and over keep (put it first); 50 to 69 keep; 35 to 49 nurture; under 35 pass; a tripped gate is blocked. One sentence on why, and for nurture, what would have to change.
7. **Confidence** (high, medium, low), lowered when the inputs are thin; what pushes the score up and what drags it down.
8. Write `work/deals/fit/<date>_<company>.md`.

## Frontal's rule

- A 100-point model with hard gates; skeptical by default, a high score earned with evidence [1].
- 30 points from the account and 70 from the conversation, plus or minus 10 for context; any hard gate blocks regardless of score [1].
- The output: score, tier and call, the gates, the breakdown with evidence, what pushes it up and drags it down, the confidence, the call [1].
- The tiers: 70 to 100 prioritise, 50 to 69 pursue, 35 to 49 nurture, under 35 decline; fill the profile from your won and lost deals [1].

Source: Frontal's public sales-agent pack.

[1]: https://frontal.so/resources/get-5-claude-code-sales-agents-for-free

## Output

- `work/deals/fit/<date>_<company>.md`: the score, the call, the gates, the evidence per criterion, the confidence.
- Worked example (fictional practice data): [Practice Account L044 after its discovery call](../../../examples/practice-company/work/deals/fit/2026-02-03_practice-account-l044.md): 57 out of 100, keep. All 30 account points; 27 of 70 from the call, because the problem was said without a cost, and nobody who decides and no date came up. Confidence medium.

## Never

- Never uses criteria the person did not set: no sectors, prices, revenue bands or market sizes of its own.
- Never lets points outweigh a hard gate.
- Never turns a pre-call estimate into a 0 to 100 score.

## Hands over

None. The call feeds the Monday deal review (D07) and Win patterns.
