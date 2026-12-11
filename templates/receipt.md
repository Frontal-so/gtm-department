# The decision receipt

Every agent ends its stage on a receipt: one page that holds the evidence for a call and leaves the call to you. There are 14, one per decision on the canvas; each has its own template in `templates/receipts/`, and `scripts/lib/receipts.mjs` writes them in this shape. Receipts are saved in `work/receipts/<date>_<ID>_<slug>[_<subject>].md` and listed in `gtm/decision-log.md`.

## The fields, in order

| Field | What it holds | Who writes it |
|---|---|---|
| Title | The decision's ID, the hand-over and the call, as on the canvas, and the subject (an account, a list, a deal) when there is one | Claude Code |
| Labels | "Practice company" on practice receipts; "Repo evidence scaffold" where the receipt's shape is this repo's and not a Frontal method | Claude Code |
| Agent, rhythm, date | Which agent prepared it, how often this decision comes up, the day it was prepared | Claude Code |
| What changed | The event or the review that raised it | Claude Code |
| The evidence and its date | Each figure with the file or the read it came from and its date; "not available" with the reason when something is missing | Claude Code |
| Known | What the files show | Claude Code |
| Assumed | What is not measured, by name, pointing to `gtm/assumptions.md` | Claude Code |
| Options | The calls you can make, as the canvas words them | Claude Code |
| Recommendation | The option the evidence leans to and why, or "none" where no Frontal rule supports one | Claude Code |
| **Your decision** | **Blank until you decide.** The guard refuses any edit by Claude Code that fills or changes it | **You** |
| Owner and check date | Who owns the follow-through and when the result is read again, both proposed for you to confirm | Claude Code proposes, you confirm |
| Made from | The skills that prepared it, the method and where it comes from, and every input file read | Claude Code |

## How you record a decision

Type it on the "Your decision" line yourself, or say it in the chat and approve `node scripts/gtm.mjs decide <receipt> --decision "<what you decided>"`, which asks first. With `decide`, the decision log gets the same words; typed by hand, type them in the log entry too. A receipt that holds a decision is never overwritten: if the evidence changes, a new receipt is written beside it.

## The skeleton

```
# Decision receipt <ID>: <hand-over> → <call> (<subject>)

Agent: <agent> · Rhythm: <rhythm> · Prepared on: <YYYY-MM-DD>

## What changed
## The evidence and its date
## Known
## Assumed
## Options
## Recommendation
## Your decision
Your decision: (blank: yours to fill)
## Owner and check date
## Made from
```

## The 14 decisions

| ID | Agent | Hand-over → call | Rhythm | Template |
|---|---|---|---|---|
| D01 | Market & ICP | Wins and losses by segment → expand, hold or drop | Every month | [D01](receipts/D01-segments.md) |
| D02 | Market & ICP | Three scenarios → the quarter's plan | Every quarter | [D02](receipts/D02-quarter-plan.md) |
| D03 | Signals | A fresh signal + evidence → act, hold or drop | When it happens | [D03](receipts/D03-signal.md) |
| D04 | Lists & data | A data or bounce incident → pause, limit or restart | When it happens | [D04](receipts/D04-incident.md) |
| D05 | Outbound | A pipeline gap memo → the move and its owner | Every Monday | [D05](receipts/D05-pipeline-gap.md) |
| D06 | Replies & meetings | A positive reply → who owns it, what's next | When it happens | [D06](receipts/D06-positive-reply.md) |
| D07 | Deals | Deal exceptions → which deals get help | Every Monday | [D07](receipts/D07-deal-help.md) |
| D08 | Deals | The evidence per deal → the number we commit | Every Monday | [D08](receipts/D08-commit.md) |
| D09 | Deals | A deal changes → step in or reforecast | When it happens | [D09](receipts/D09-deal-change.md) |
| D10 | Deals | A win or a loss → one change to ICP or message | When it happens | [D10](receipts/D10-win-loss.md) |
| D11 | Content & ads | Channel results → scale, fix or stop | Every month | [D11](receipts/D11-channels.md) |
| D12 | Reporting & ops | The variance, explained → what we correct | Every month | [D12](receipts/D12-variance.md) |
| D13 | Reporting & ops | Ramp and attainment ranges → hiring and quotas | Every quarter | [D13](receipts/D13-capacity.md) |
| D14 | Reporting & ops | A one-page draft → the board memo | Every quarter | [D14](receipts/D14-board-memo.md) |
