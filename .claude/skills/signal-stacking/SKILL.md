---
name: signal-stacking
description: Signal stacking for the Signals agent. Counts each account's distinct fresh signals and flags 3 or more at once as act now, then gives each account a compound score (points times recency) and a band from cold to red hot, so the warmest accounts are worked first. Use every morning after Signal check, and whenever a new signal lands on an account that already has one.
---

# Signal stacking: three at once means act now

Tile: **Signal stacking**, "three at once means act now". Chip: **3+ signals**.
Agent: Signals (stage 2). Workspace: the repo root, or the practice company with `--practice` on every command.

One signal is a hint; several distinct signals at once on one account is a buying moment. Stacks across categories (your own site, engagement with your content, company events, people moves) are the strongest.

## When to use

- Every morning, after Signal check, on the accounts it marks act.
- When a new signal lands on an account that already has a fresh one.

## Reads

- `work/signals/signals.csv` and `work/signals/signal-check.csv`: each account's signals and status.
- `data/site-visits.csv` (optional): your own site analytics.
- `.claude/skills/signal-stacking/points.md`: the points, the recency multipliers, the bands.

## Steps

1. **Fit failure and the layoff hold come first**: a suppressed or held account is not stacked.
2. **List each account's live signals** with their date and category (own site, engagement with your content, company events, people moves). Drop anything past its window first (`../signal-check/signal-types.md`): a stale signal does not count.
3. **Count distinct signals.** One event read twice, or several from one family (three job-board items), counts once.
4. **3 or more distinct fresh signals flags the account act now**, whatever its score. The signals are context for the message, never named in it.
5. **Compound score**: each signal's points times its recency multiplier, summed. A signal with no points in the tables still counts toward the 3+ rule; its points stay unset until the person sets them.
6. **Band it**: 150 or more, 100 to 149, 50 to 99, 20 to 49, 0 to 19 (`points.md`). Freshness beats count: one fresh top signal outranks three stale warm ones.
7. Write `work/signals/stack-queue.csv`, highest band first, then the freshest signal.
8. Start with 5 to 10 signal types; keep the band cut-offs for 30 days before changing them; review the weights monthly against won deals, with the person.

## Frontal's rule

- The points per signal, three tiers [1]; the recency multipliers, 1.5 for the last 24 hours down to 0.3 after 30 days [2]; the bands 150, 100, 50 and 20, each with its action, deadline and owner [3].
- 3+ signals are always worth immediate outreach; recency matters more than count; stack across categories; recalibrate monthly [4]. 3+ signals: reach out the same day [5].
- Start with 5 to 10 signals; adjust the thresholds after 30 days of data; review monthly against closed-won [6].
- Signals from one family count once toward a stack [7].

[1]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/master-skills/signal-sourcer/.claude/skills/multi-signal/SKILL.md#L25-L56
[2]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/master-skills/signal-sourcer/.claude/skills/multi-signal/SKILL.md#L60-L66
[3]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/master-skills/signal-sourcer/.claude/skills/multi-signal/SKILL.md#L68-L76
[4]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/master-skills/signal-sourcer/.claude/skills/multi-signal/SKILL.md#L105-L112
[5]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/master-skills/signal-sourcer/resources/buying-signals.md#L83
[6]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/master-skills/signal-sourcer/.claude/skills/multi-signal/SKILL.md#L87-L95
[7]: https://github.com/Frontal-so/signal-engine/blob/85db8cb0f9f06201da0360ed830feea7480ba986/engine/signals.py#L40-L42

## Output

- `work/signals/stack-queue.csv`: per account and morning, the distinct signals, each with its points and multiplier, the compound score, the band, and the act-now flag.
- Worked example (fictional practice data): [the practice company's stack queue](../../../examples/practice-company/work/signals/stack-queue.csv): on 2026-01-12 Practice Account W031 has three distinct fresh signals (a new leader, a hiring push, a pricing-page visit), so it is act now although its compound score is only 63: the new leader has no points in Frontal's tables.

## Never

- Never stacks a held or suppressed account.
- Never counts one event twice, or a stale signal at all.
- Never names the signals in the message ("I saw you visited our pricing page").
- Never changes the cut-offs before 30 days, or the weights without the person.

## Hands over

None as a receipt. Response time takes the bands and the act-now flags; Who first and the D03 receipts (Signal check) read the stack.
