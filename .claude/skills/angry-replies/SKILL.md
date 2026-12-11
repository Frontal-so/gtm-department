---
name: angry-replies
description: Angry replies for the Replies & meetings agent. Puts every first reply labelled hostile in front of a person with its full text, drafts no answer, marks legal threats for escalation, and checks the pause rule the day it arrives - hostile replies over 0.3% of a campaign's sends, or opt-outs over 2% - writing a pause request for the person (a D04 incident) when it fires. Use whenever a hostile reply is labelled.
---

# Angry replies: each one read by a person

Tile: **Angry replies**, "each one read by a person". Chip: **over 0.3%: pause**.
Agent: Replies & meetings (stage 5). Workspace: the repo root, or the practice company with `--practice` on every command.

One angry reply is a person having a bad day. A cluster is a signal: the list is wrong for the message, and your sending domain pays for it in complaints. Every one is read by a person, and the share of sends is checked the day it arrives.

## When to use

- The day Reply sorter labels a reply `negative_hostile`.
- At the Wednesday sweep, where the shares appear beside each campaign.

## Reads

- `work/replies-meetings/first-replies.csv`: `negative_hostile` and `unsubscribe` rows.
- `data/sends.csv`: sends to date per campaign, and the sending tool's opt-out count.

## Steps

1. **Every hostile first reply** (anger, a complaint, a spam accusation, insults, a legal threat) goes to a queue for a person, with the full text, campaign, step and contact. No answer is drafted. A legal threat is marked for escalation to whoever the person names.
2. **The shares, per campaign, to date**: hostile over all sends, and opt-outs over all sends (the larger of the sending tool's count and the replies labelled unsubscribe).
3. **The pause rule**: hostile **over 0.3%** of sends, or opt-outs over 2%. Strictly over: exactly 0.30% does not flag. It fires at any volume: under 500 sends, the raw counts and "small sample" are shown beside it.
4. **Read the targeting before the copy.** When several hostile replies come from one campaign, the first question is who was on its list and whether they fit the ICP (List grade's scorecard, ICP rules), not how the message was worded.
5. **When it fires**, write the pause request (the campaign, both shares, the replies behind them) as a D04 receipt for the person, with `node scripts/gtm.mjs receipt <spec.json>` (id D04, from `templates/receipts/D04-incident.md`; `incident` covers bounce and list incidents only): pause, limit or restart. Hand the flag to the coordinator, so nothing new is drafted for that campaign until the person answers.
6. **A hostile reply that also asks to stop** is labelled `unsubscribe` (the stop wins), counts toward the 2% half, not the 0.3% half, and is listed in a second section for a person to read.
7. Write `work/replies-meetings/<date>_hostile.csv`, and `<date>_pause-flags.md` when the rule fires.

## Frontal's rule

- What counts as hostile: anger, complaints and spam accusations, kept as a risk signal [1], and insults or legal threats [2].
- The pause line is hostile replies over 0.3% of sends, or opt-outs over 2% of sends, and a cluster points at the targeting first [3]; in this repo that pause is the person's, through a D04 incident.
- A person reads every hostile reply [4] [5].

[1]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/positive-reply-scoring.md#L27
[2]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/positive-reply-scoring.md#L40
[3]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/positive-reply-scoring.md#L47
[4]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/positive-reply-scoring.md#L53
[5]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/weekly-rhythm.md#L28

## Output

- `work/replies-meetings/<date>_hostile.csv`: per reply, the text, the shares to date and whether the rule fired.
- `work/replies-meetings/<date>_pause-flags.md`: the pause request, when it fires.
- Worked example (fictional practice data): three hostile replies. C1's on [2026-01-30](../../../examples/practice-company/work/replies-meetings/2026-01-30_hostile.csv) is 1 of 413 sends, 0.24%: no flag. C4's second, on 2026-03-05, makes 2 of 609 sends, 0.33%: [the pause request](../../../examples/practice-company/work/replies-meetings/2026-03-05_pause-flags.md) goes to the practice owner, who kept C4 sending; by 2026-03-11 it was back to 0.26%.

## Never

- Never answers a hostile reply on its own, and never drafts one by default.
- Never pauses a campaign: the standing pause covers bounces over 5% only, so this pause is the person's.
- Never counts a hostile reply that asks to stop toward the 0.3%.

## Hands over

D04 (an incident: pause, limit or restart) when the pause rule fires, with the shares and the replies behind them.
