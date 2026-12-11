# Board memo: the one-page format (D14)

Reference for Quarterly review and the Reporting & ops agent's quarterly steps. One page for a board, written so that a director who missed the meeting can read it alone and know what is being asked. It is a draft: the person edits it, approves it and sends it (a send asks).

This is not one of Sales content's 17 formats: it is a decision page, made from receipts and logs, not from sales facts.

## Where each part comes from

| Part | Comes from | Rule |
|---|---|---|
| The ask | The person, or the open decision the quarter's receipts point to | One question the board can answer yes or no |
| Where we stand against plan | The quarter's D12 receipts and `work/reporting-ops/variance/` pages | Plan, actual and gap per line; causes only as logged; a line with no plan number is DATA NEEDED |
| What worked, what to avoid | The quarterly review's top and bottom lists | As logged, with the retro dates |
| What we now do by default | `gtm/lessons.md` | Only rows the person approved this quarter (promoted or demoted); a proposed row is named as proposed |
| Calls already made | `gtm/decision-log.md`: D02 (the plan), D11 (channels), D13 (hiring and quotas) | Each with its date and who decided |
| Options for the ask | The receipts behind the ask | Every option, the recommended one and the others, at its strongest honest case |
| Open figures | Everything above that has no source | `[DATA NEEDED: what to collect]` |

## The page

```
# Board memo, <YYYY-Qn> (draft)

Prepared on <date> from <the receipts and logs used, each with its date>.

**The ask:** <one question, answerable yes or no>

## Where we stand against plan
- <plan line>: plan <n>, actual <n>, gap <n> [<receipt or page, date>]
- Why, as logged: <entry> [<log, date>]. Not in the log: <cause>, assumed.

## What worked, and what to avoid
- Worked: <campaign or segment>, <figure> [retro <date>]: <why, as logged>
- Avoid: <campaign or segment>, <figure> [retro <date>]: <what to avoid, as logged>

## What we now do by default
- <lesson> (rule from <date>, approved by <role>)
- Demoted: <lesson> (<date>)

## Calls already made this quarter
- <call> on <date> (<decision id>, <who>)

## Options for the ask
- A (recommended): <its strongest case>. Risk: <one line>.
- B: <its strongest honest case>. Risk: <one line>.

## Open figures
- [DATA NEEDED: <what to collect>]
- [ASK: owner] where no owner was named
```

## Rules for the draft

- One page. No word cap is set by default; if the person gives one, keep under it.
- Every figure comes from a receipt or a log entry and carries its date in brackets. An unknown figure is `[DATA NEEDED: what to collect]`, never estimated.
- Owners appear only where the person named them; otherwise `[ASK: owner]`.
- Options not recommended get their strongest honest case: a page that argues against a weak version of the alternative loses the room.
- Customer names, quotes and outside figures come only from `gtm/facts.md` within their permissions (Missing facts asks for the rest).
- Plain words, no filler phrases.

## Check before handing back

- Could a director who missed the meeting tell what is asked, and what is recommended, from the ask and the options alone?
- Does every number trace to a receipt or a log entry, or carry a `[DATA NEEDED]` marker?
- Can the ask be answered yes or no?

## Hand back

The receipt's file path, and the list of `[DATA NEEDED]` and `[ASK]` items to fill before the meeting. The decision on the memo, and sending it, are the person's.

Source of the discipline: Frontal's decision deck for leadership ([go-to-market-orchestrator at 3bccea9](https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-content/skills/gtm-content/prompts/pitch-decks/strategy-deck.md#L37-L51)): the room can be the board, one ask answered yes or no, `[DATA NEEDED]` for every unknown figure, rejected options at their strongest, owners only where named. The one-page layout is this repo's.
