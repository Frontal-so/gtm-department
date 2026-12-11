---
name: layoff-hold
description: Layoff hold for the Signals agent. Looks for layoff news on every watched account, records it with its quote, date and source, and holds the account for 90 days from the layoff whatever else is firing, so nobody writes to a company that has just cut its team. Use with every morning sweep and before any outreach to an account with fresh signals.
---

# Layoff hold: recent layoffs mean wait

Tile: **Layoff hold**, "recent layoffs mean wait". Chip: **90 days**.
Agent: Signals (stage 2). Workspace: the repo root, or the practice company with `--practice` on every command.

A layoff is a hold signal: a smaller team means a cancelled budget. It is always recorded and never a reason to reach out.

## When to use

- Every morning, as part of the sweep and Signal check.
- Before any message to an account with fresh signals.
- When a hold's release date comes: the account is judged normally again.

## Reads

- `work/signals/signals.csv`: every signal row, including layoffs (layoff, lay-off, redundancy, downsizing).
- `work/signals/signal-check.csv`: the account's other signals and its status.

## Steps

1. Look for layoff news on every watched account. Record it with its quote, date and URL, though it is never a reason to reach out: report it, never skip it.
2. **Age counts from the event date**, or from the day it was found when the source gives no date.
3. **A layoff 0 to 90 days old (day 90 included) holds the account**, whatever else is firing, and the reason shows the layoff's evidence. Only a fit failure outranks it: that account is suppressed instead.
4. A hold beats any stack: funding plus a layoff gives hold. A layoff carries 0 relevance, can never be the lead signal and never becomes the opener.
5. Write the hold to `work/signals/holds.csv`: the layoff date, the found date, the quote, the URL, the **release date (layoff date + 91 days: the first day past the 90-day window)**, and the other signals it is holding back.
6. On the release date the account is judged normally; its other signals count only if they are still inside their own windows.

## Frontal's rule

- Layoffs inside ninety days hold [1]; the layoffs window is 90 days, a hold window and not a send window, with 0 relevance points [2].
- A layoff is a hold signal: a smaller team means a cancelled budget [3]. Report them; never skip them [4].
- Only a fit failure comes before the hold [5]; a hold beats a stack: funding plus a layoff is hold [6]; age counts from the event date, else from the found date [7].

[1]: https://github.com/Frontal-so/signal-engine/blob/85db8cb0f9f06201da0360ed830feea7480ba986/README.md#L93
[2]: https://github.com/Frontal-so/signal-engine/blob/85db8cb0f9f06201da0360ed830feea7480ba986/config/frontal.yaml#L40-L58
[3]: https://github.com/Frontal-so/signal-engine/blob/85db8cb0f9f06201da0360ed830feea7480ba986/engine/signals.py#L29
[4]: https://github.com/Frontal-so/signal-engine/blob/85db8cb0f9f06201da0360ed830feea7480ba986/prompts/read.md#L22
[5]: https://github.com/Frontal-so/signal-engine/blob/85db8cb0f9f06201da0360ed830feea7480ba986/engine/rank.py#L87-L92
[6]: https://github.com/Frontal-so/signal-engine/blob/85db8cb0f9f06201da0360ed830feea7480ba986/tests/test_rank.py#L23-L27
[7]: https://github.com/Frontal-so/signal-engine/blob/85db8cb0f9f06201da0360ed830feea7480ba986/engine/rank.py#L43-L45

## Output

- `work/signals/holds.csv`: one row per held account and morning, with the release date.
- The hold status and its reason in `work/signals/signal-check.csv`.
- Worked example (fictional practice data): [the practice company's holds](../../../examples/practice-company/work/signals/holds.csv): Practice Account W047 confirmed 40 warehouse roles going on 2026-01-08; two planner roles posted on 2026-01-19 are held with it, and the hold runs through 2026-04-08 (day 90) and releases on 2026-04-09.

## Never

- Never reaches out to, or drafts for, a held account.
- Never uses a layoff as the lead signal or the opener.
- Never lets a stack, a funding round or a score override the hold.
- Never drops the layoff from the record.

## Hands over

None as a receipt: a held account gets no D03. Signal check, Signal stacking, Who first and Response time all read the hold.
