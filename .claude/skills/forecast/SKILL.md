---
name: forecast
description: Forecast for the Deals agent. Works out the open pipeline (value and count), the weighted value (only with the person's stage probabilities), coverage of the quota as a ratio (only when a quota is given), the value at risk in Red and Yellow deals and the movement since last week, and sets them beside the number the person committed, which it never changes. Use every Monday with Pipeline review, and before a commit (D08).
---

# Forecast: weighted value and quota coverage

Tile: **Forecast**, "weighted value and quota coverage". No chip.
Agent: Deals (stage 6). Workspace: the repo root, or the practice company with `--practice` on every command.

The number you commit is yours. What a forecast owes you is the figures behind it, each worked out the same way every week, with "not available" where the data cannot give one.

## When to use

- Every Monday, with Pipeline review.
- Before the person commits or changes a number (D08), or when a deal changes (D09).

## Reads

- `data/deals.csv` (or a read-only CRM export), `data/stages.csv` (stage order and the person's probabilities), `data/quota.csv`.
- `gtm/forecast.md`: the number committed, shown and never changed.
- That Monday's `work/deals/<date>_pipeline-review.md` and the flags in `.claude/skills/pipeline-review/SKILL.md`.

## Steps

1. **Run `node scripts/gtm.mjs pipeline-review`** (with `--quota`, the sum of the period's rows in `data/quota.csv`) if this Monday's review is not there yet: the figures below are its headline.
2. **Open pipeline**: value and count of open deals.
3. **Weighted value** = each amount times its stage's probability, only when the person gave probabilities; say where they came from. Never derive them from past wins.
4. **Coverage** = open value over the period's quota, as a ratio, only when a quota is given. No target ratio is assumed.
5. **Value at risk**: the value in Red and Yellow deals.
6. **Movement** since last week (created, moved forward, won, lost), only with last week's export or stage history.
7. **Anything the data cannot give** is "not available", with the reason.
8. **Beside the commit**: the number in `gtm/forecast.md`, and won to date. No Frontal method turns these into a commit, so none is proposed.
9. Write `work/deals/<date>_forecast.md`.

## Frontal's rule

- Ask for the stage probabilities and the quota, the quota only for coverage [1] [2].
- Every figure from the data, or "not available" with the reason [3]; open value and count [4]; weighted value only with given probabilities, their source named [5]; coverage only with a quota [6]; movement only with history [7]; value at risk in Red and Yellow [8].
- The headline: open value and count, weighted value, coverage, value at risk [9]; coverage shown as a ratio [10].

[1]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/skills/pipeline-reviewer/SKILL.md#L25
[2]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/skills/pipeline-reviewer/SKILL.md#L27
[3]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/skills/pipeline-reviewer/SKILL.md#L60
[4]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/skills/pipeline-reviewer/SKILL.md#L62
[5]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/skills/pipeline-reviewer/SKILL.md#L63
[6]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/skills/pipeline-reviewer/SKILL.md#L64
[7]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/skills/pipeline-reviewer/SKILL.md#L66
[8]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/skills/pipeline-reviewer/SKILL.md#L67
[9]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/skills/pipeline-reviewer/SKILL.md#L73
[10]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/skills/pipeline-reviewer/SKILL.md#L95

## Output

- `work/deals/<date>_forecast.md`: the figures, how each is worked out, and the committed number beside them.
- Worked example (fictional practice data): [2026-03-09](../../../examples/practice-company/work/deals/2026-03-09_forecast.md): 436,000 open in 14 deals, 126,100 weighted, 1.61 times the 270,000 quota, 294,000 at risk; 113,000 won so far in the quarter, against the 175,000 committed on 2026-03-02. The same figures as that Monday's pipeline review. The page of [2026-02-02](../../../examples/practice-company/work/deals/2026-02-02_forecast.md) comes before the quarter's first commit, so it shows none.

## Never

- Never writes or changes the committed number in `gtm/forecast.md`: that is the person's, after their yes (D08).
- Never invents a probability, a quota or a target coverage ratio.
- Never writes to a CRM.

## Hands over

None. The figures feed D07, D08 and D09.
