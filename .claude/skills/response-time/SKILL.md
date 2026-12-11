---
name: response-time
description: Response time for the Signals agent. Turns each act account's stack band into a lane (under 1 hour, 24 hours, 72 hours, this week, keep watching) with an owner and a deadline counted from when the signal was found, ranks the queue top lane first, drafts the first message for top-lane accounts, and reports which were reached on time, late or not at all. Use every morning after Signal stacking, and whenever a touch is logged.
---

# Response time: hottest accounts reached within the hour

Tile: **Response time**, "hottest accounts reached within the hour". Chip: **under 1 hour**.
Agent: Signals (stage 2). Workspace: the repo root, or the practice company with `--practice` on every command.

Speed is the lever: a signal is worth most on the day it is found. This skill gives every act account a deadline and an owner, and keeps score of whether the deadline was met. Reaching the account stays with the person.

## When to use

- Every morning, after Signal stacking.
- When a touch is logged in `data/touches.csv`: the row is marked on time or late.

## Reads

- `work/signals/stack-queue.csv`: each account's band and act-now flag.
- `work/signals/signal-check.csv`: status, owner, the opener quote.
- `data/touches.csv`: the first touch per account (when, which channel, who).
- `gtm/facts.md`: the proof a draft may use (cleared for external use only).

## Steps

1. **Only act accounts enter.** Held and suppressed accounts never do.
2. **The lane comes from the stack band**:

   | Band | Lane | Action | Owner |
   |---|---|---|---|
   | 150 or more | under 1 hour | manual outreach | the account executive |
   | 100 to 149 | under 24 hours | a personalised sequence | a prospecting rep |
   | 50 to 99 | under 72 hours | automated nurture, with a rep watching | a rep and marketing |
   | 20 to 49 | this week | marketing nurture | marketing |
   | 0 to 19 | keep watching | no deadline | (none) |

   Owners are roles: the person names who fills each (the "Signals marked act" owner in `gtm/decision-rights.md` takes the act lane).
3. **Single signals that go straight to the one-hour lane**: a demo request; 3 or more pricing-page visits by a vice-president or above; a champion's move to a target account (once inside its timing window, Job changes); several people from one company. **An account Signal stacking flags (3+) goes no slower than the 24-hour lane.**
4. **Deadline = the time the morning run found the signal + the lane's time.** It counts from when the signal was found, not from when it happened, and it holds only if someone reads the queue.
5. **Sort** the top lane first, then by the freshest signal. **Daily capacity**: the account executive takes the top 5 top-lane accounts a day, a prospecting rep the top 20 of the next lane; beyond that, the queue says how many are over.
6. **Draft the first message at once for top-lane rows**, from the evidence: about the problem the signal creates, never about the signal or the move; one proof point cleared in `gtm/facts.md`; written for the owner to edit. Save it to `work/signals/drafts/<account>.md`. It is never sent from here.
7. **Keep score**: when a touch is logged, mark the row on time or late (by how many hours); list rows past their deadline with no touch logged.
8. An alert through a connected chat or email tool is a send: ask the person every time.

## Frontal's rule

- The lanes: 150 or more, manual outreach by the account executive in under 1 hour; 100 to 149, a personalised sequence under 24 hours; 50 to 99, automated nurture under 72 hours; 20 to 49, this week; 0 to 19, keep watching [1].
- Drop-everything signals (under 1 hour): a demo request, 3+ pricing-page visits by a vice-president or above, a champion's move to a target account, several people from one company [2].
- 3+ signals: reach out the same day [3].
- Sort by score, then the freshest signal; the account executive takes the top 5 top-lane accounts a day, a prospecting rep the top 20 of the next [4].

[1]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/master-skills/signal-sourcer/.claude/skills/multi-signal/SKILL.md#L68-L76
[2]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/master-skills/signal-sourcer/resources/signal-scoring.md#L111-L120
[3]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/master-skills/signal-sourcer/resources/buying-signals.md#L83
[4]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/master-skills/signal-sourcer/.claude/skills/multi-signal/SKILL.md#L123

## Output

- `work/signals/response-queue.csv`: per act account, when it was found, the band, the lane, the reason, the owner, the deadline, the first touch, and on time, late or missed.
- `work/signals/drafts/<account>.md`: the first-message draft for each top-lane row.
- Worked example (fictional practice data): [the practice company's response queue](../../../examples/practice-company/work/signals/response-queue.csv): Practice Account W031 (3+ signals) is reached in 3.5 hours, on time for its 24-hour lane; Practice Account L090 (a champion's move) gets [a draft](../../../examples/practice-company/work/signals/drafts/practice-account-l090.md) at 07:05 for a 08:00 deadline, and the touch comes 26 hours late; three accounts in slower lanes were never touched by their deadlines.

## Never

- Never sends, posts or alerts on its own: an alert through a connected tool is asked every time.
- Never puts a held or suppressed account in the queue.
- Never mentions in a draft that the signal or the move was tracked.
- Never uses a fact in a draft that `gtm/facts.md` has not cleared for external use.

## Hands over

None as a receipt. The queue and the drafts go to the owners; missed and late rows go to the weekly review (Reporting & ops).
