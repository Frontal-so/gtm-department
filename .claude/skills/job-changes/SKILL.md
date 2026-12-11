---
name: job-changes
description: Job changes for the Signals agent. Watches the people who already know you (past champions and users) and the buyer roles at your target accounts, records each move with its start date and source, and times the outreach by days in the new role (days 14 to 45 are the peak), routing a former champion to whoever owned the relationship. Use every week, and whenever a move is reported.
---

# Job changes: a buyer starts a new role

Tile: **Job changes**, "a buyer starts a new role". Chip: **days 14 to 45**.
Agent: Signals (stage 2). Workspace: the repo root, or the practice company with `--practice` on every command.

Why job changes work: trust is already there with a former champion, and a new leader builds their way of working in their first 90 days. Days 14 to 45 after the change are the peak.

## When to use

- Every week, on the watch list (a backward check and a forward watch).
- When someone reports a move, or Morning sweep finds an appointment at a target account.

## Reads

- `data/people-watch.csv`: the people whose next job you want to hear about (past champions and users at customers, prospects who knew you), with their last company, relationship and owner.
- `data/moves.csv`: moves you or a connected tool found (person, old company, new company, new title, start date, source URL, found date).
- `gtm/icp.md` and `data/accounts.csv`: does the new employer fit.

## Steps

1. **Two watch lists**: people who already know you (past champions and users at customers), and buyer roles at target accounts.
2. **Two modes**: a backward check (has a known person already moved: their recorded company against their current one) and a forward watch (new moves as they happen).
3. **Per move, record**: the person, the old company, the new company, the new title, the start date, and the source URL. Never a move without a source.
4. **Qualify**: the person moved, the new employer fits the ICP, and the new role owns the problem you solve. Record the new remit, which the title may not show.
5. **Time it by days since the start date**:

   | Days in the new role | Timing | Action |
   |---|---|---|
   | 0 to 13 | Too early | Watch only: they are still settling in |
   | 14 to 45 | Peak | Reach out now: the draft is ready, the person sends it |
   | 46 to 90 | Good | Standard outreach; counts as an act signal only to day 60 |
   | 90 and more | Declining | Lower priority: their way of working is likely set |

6. **Route**: a former champion goes to whoever owned the relationship; a new contact at a target account is proposed to the account owner for their prospecting sequence. A champion's move to a target account carries 75 points into Signal stacking and goes to the one-hour lane in Response time.
7. **The message** is about the new remit and a likely problem in it, never about the move being tracked. Never write "I saw you moved to...". A starting shape: "As you take over {department} at {company}, how are you handling {the problem}?", plus one proof point from `gtm/facts.md`. The person writes and sends it.
8. Write each move to `work/signals/job-changes.csv`, and its signal row (type job_change) to `work/signals/signals.csv` for Signal check.

## Frontal's rule

- Peak engagement is days 14 to 45 after the change; new leaders build their way of working in the first 90 days; a champion's move to a target account is 75 points [1].
- The timing: days 0 to 13 too early, monitor only; 14 to 45 peak, reach out now; 46 to 90 good; 90 and more declining [2].
- Never mention that you tracked the move; reference the role and the department, not the signal; former champions get outreach from the person who owns the relationship, new contacts get the prospecting sequence [3].
- The evidence a job change needs: the person moved, and the new employer fits the ICP [4].

[1]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/master-skills/signal-sourcer/.claude/skills/job-changes/SKILL.md#L15-L22
[2]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/master-skills/signal-sourcer/.claude/skills/job-changes/SKILL.md#L39-L46
[3]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/master-skills/signal-sourcer/.claude/skills/job-changes/SKILL.md#L59-L65
[4]: https://github.com/Frontal-so/signal-engine/blob/85db8cb0f9f06201da0360ed830feea7480ba986/engine/signals.py#L17

## Output

- `work/signals/job-changes.csv`: per move, days since start, the timing, the peak window's dates, fit, the route and the source.
- A job_change row per qualified move in `work/signals/signals.csv`.
- Worked example (fictional practice data): [the practice company's moves](../../../examples/practice-company/work/signals/job-changes.csv): Contact L031-1, the champion of lost Deal L031, starts as head of operations at Practice Account L090 and is found on day 14 (peak, routed to Rep 1); Contact C06-3, a user at a customer, is found on day 7 at Practice Account W077 (too early: watch until 2026-03-09).

## Never

- Never mentions that the move was tracked.
- Never records a move without a source, and never guesses a start date.
- Never looks up a person's new email or phone: contact details come from the person's own tools, after Verify.
- Never sends: the message is the person's.

## Hands over

None as a receipt itself: the move becomes a signal row, and Signal check writes the D03 receipt if the account acts. Signal stacking and Response time take champion moves first.
