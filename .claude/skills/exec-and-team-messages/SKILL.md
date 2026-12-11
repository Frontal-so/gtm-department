---
name: exec-and-team-messages
description: Exec and team messages for the Outbound agent. Decides for each contact whether to write at the executive level (direction, revenue, risk, two to three sentences) or the team level (today's work, time saved, three to four sentences), drafts one message per level per account with proof only from the cleared facts, and asks for interest, never a meeting. Use when drafting a campaign's first messages, after the list is exported.
---

# Exec and team messages: one per level

Tile: **Exec and team messages**, "one per level". No chip.
Agent: Outbound (stage 4). Workspace: the repo root, or the practice company with `--practice` on every command.

A director and a manager at the same company read the same email differently. Executives think about the past and the future and want a direction confirmed; the team thinks about today and wants a problem gone. One message per level, each written for its reader.

## When to use

- When drafting a campaign's first messages, after `export-list` has written the send-ready list.
- When a campaign reaches both the budget owner and the people who use the tool.

## Reads

- `work/exports/<list>.csv` and `work/lists/<list>/enriched.csv`: titles, roles, tiers.
- `gtm/icp.md`: the problem per segment, the buying roles.
- `gtm/facts.md`: the only proof a message may use (cleared rows).
- `gtm/assumptions.md`: your deal-size bar for writing to executives.

## Steps

1. **Two levels.** Executive: vice-presidents, the C-level, directors. Team: managers, individual contributors, end users.
2. **Whom to write to.** Executives when the deal is large, strategic, approved from the top and a long cycle is fine; the team when the motion is product-led or usage-led, the sale is bottom-up, or a champion is needed first; both when the sale is complex with several people to win. The deal-size bar is Frontal's starting point, an annual contract above 50,000 (the source states it in dollars): ask the person to confirm or change it in `gtm/assumptions.md` before routing anyone.
3. **The executive message**: the direction confirmed, revenue, risk, position, how it reads to the board; two to three sentences only.
4. **The team message**: today's pain, hours saved, a smoother day, looking good to their manager; three to four sentences.
5. **One message per level per account**, each contact tagged with its level and the reason.
6. **The first message asks for interest, never a meeting.** Proof only from cleared rows of `gtm/facts.md`; with none, leave a placeholder and say so.
7. Write `work/outbound/campaigns/<campaign>/messages-by-level.csv`. Every version then goes through Spam scan.

## Frontal's rule

- Executives: past and future, validation, the big picture; revenue, risk, strategy, position, the board; 2 to 3 sentences only [1].
- The team: the present, problems solved now, the daily work; pain, time saved, an easier job, looking good to the boss; 3 to 4 sentences [2].
- Whom to target, and when to write to both [3].
- "A meeting request is too big for a first message." [4]

[1]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/skills/atl-btl-messaging/SKILL.md#L8-L22
[2]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/skills/atl-btl-messaging/SKILL.md#L48-L62
[3]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/skills/atl-btl-messaging/SKILL.md#L87-L104
[4]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/skills/personalization-writer/SKILL.md#L42

## Output

- `work/outbound/campaigns/<campaign>/messages-by-level.csv`: per contact, the level, why, the message and the proof it uses.
- Worked example (fictional practice data): [campaign C4's messages](../../../examples/practice-company/work/outbound/campaigns/C4/messages-by-level.csv): the operations director at each field service account gets two sentences on re-planning across their sites and the overtime result (F5); the head of service and the service manager get the team message about the morning rebuild (F1, F2).

## Never

- Never asks for a meeting in a first message.
- Never uses proof that is not a cleared row in `gtm/facts.md`, and never invents a result.
- Never sends: the drafts are the person's to edit and send.

## Hands over

None. The messages go to Sequences, then Spam scan, then Campaign builder.
