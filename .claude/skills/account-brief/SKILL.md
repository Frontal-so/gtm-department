---
name: account-brief
description: Account brief for the Replies & meetings agent. Writes one page (under 500 words) for each booked call - who is in the room, why they said yes, a factual snapshot, three openers, five open questions, three objections answered only with cleared proof, a timed agenda for a discovery or demo call, and signs it went well. Anything not on file is "unknown". Use the day before every booked call.
---

# Account brief: who is in the room, on one page

Tile: **Account brief**, "who is in the room, on one page". Chip: **1 page**.
Agent: Replies & meetings (stage 5). Workspace: the repo root, or the practice company with `--practice` on every command.

Five minutes before the call, whoever takes it needs to know why this person agreed to talk, what to ask, what pushback to expect and how to use the time. One page, built only from what is on file.

## When to use

- The day before every booked call, discovery or demo.
- When a meeting's attendees change.

## Reads

- `data/meetings.csv`: the booked meeting, its type and its `attendees` (or a connected calendar's read calls).
- `work/replies-meetings/first-replies.csv` and `data/replies.csv`: what they wrote.
- `data/accounts.csv`, `gtm/icp.md` (the problem per segment), `gtm/facts.md` (the only proof).
- `.claude/skills/account-brief/brief.md`: the page layout, the questions to leave out, the two agendas.

## Steps

1. **Facts only from the files above.** Anything missing is written "unknown"; nothing is filled in from memory or a guess.
2. **Who is in the room**: every attendee with their title, from the `attendees` column (the source has one contact per meeting; the column is this repo's), and who attends from your side.
3. **Summary**: two or three sentences on who you are meeting, what in their reply made them say yes, and the one outcome to aim for.
4. **Snapshot**: two or three sentences of facts. **What the title is usually judged on**, marked as a likelihood.
5. **Three openers**, each tied to a real signal or to their reply; **five open questions** that make them describe how it works today, what failure costs, what better looks like and what happens if nothing changes. No budget, signer, date or rival-vendor questions in a first call.
6. **Three objections**, each answered only with proof in `gtm/facts.md`, cited by its F number.
7. **The agenda** for the meeting type from `brief.md`: discovery 30 minutes, demo 45 (stretched for 60). Another type: ask the person.
8. **Two or three signs the call went well.** Check the page is under 500 words.
9. Write `work/replies-meetings/briefs/<meeting_date>_<company>.md`.

## Frontal's rule

- One page for each booked call, discovery or demo, under 500 words [1] [2] [3].
- Everything comes from the meeting row; if something is not there, the brief says so [4].
- The summary, snapshot, likely priorities, three openers, five questions, three objections with only proof the rep has, the agenda and the signs of success [5].
- Questions that make them describe their situation, and the form questions to leave out [6].
- The two agendas: discovery 30 minutes, demo 45 [7].

[1]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/agents/meeting-prep.md#L3
[2]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/agents/meeting-prep.md#L20
[3]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/agents/meeting-prep.md#L64
[4]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/agents/meeting-prep.md#L10
[5]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/agents/meeting-prep.md#L25-L32
[6]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/agents/meeting-prep.md#L34-L38
[7]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/agents/meeting-prep.md#L40-L50

## Output

- `work/replies-meetings/briefs/<meeting_date>_<company>.md`: one page per booked call.
- Worked example (fictional practice data): [the brief for Practice Account L044](../../../examples/practice-company/work/replies-meetings/briefs/2026-02-03_practice-account-l044.md), a 30-minute discovery call on 2026-02-03 with its head of operations, who had written "Our planners rebuild the routes by hand most mornings". Recent changes are "unknown" (no signal on file), and the three objections are answered with F2, F3 and F4.

## Never

- Never adds a fact, name or number that is not on file.
- Never asks the budget, the signer, the decision date or rival vendors in a first call.
- Never books, moves or attends the call: the call is the person's.

## Hands over

None. The brief feeds D06 (who owns the reply and what's next) once a call is booked.
