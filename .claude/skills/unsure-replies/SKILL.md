---
name: unsure-replies
description: Unsure replies for the Replies & meetings agent. Files every first reply whose stated confidence is under 0.7 apart as "other", with the text, the best guess and what made it unclear, so a person reads it and gives the label; drafts at most one easy question the buyer can answer with yes, later or no. Never guesses. Use in the same pass as Reply sorter.
---

# Unsure replies: filed apart, never guessed

Tile: **Unsure replies**, "filed apart, never guessed". Chip: **under 0.7 confidence**.
Agent: Replies & meetings (stage 5). Workspace: the repo root, or the practice company with `--practice` on every command.

A guess dressed as a label moves a reply into the wrong queue: a complaint answered like a question, or a "maybe" counted as a yes. When Claude is not sure, the reply goes to a person.

## When to use

- In the same pass as Reply sorter, whenever replies come in.
- When the person asks what is still waiting for them.

## Reads

- `work/replies-meetings/first-replies.csv`: the labels and stated confidences.
- `.claude/skills/reply-sorter/labels.md`: the questions that decide a label, in order (a stop request first, then a confidence under 0.7).

## Steps

1. **Under 0.7 is `other`.** A first reply whose stated confidence is under 0.7 is labelled `other`, whatever the best guess. Exactly 0.70 keeps its label.
2. **The best guess** goes in its own column for the person, and counts toward no rate and no handling.
3. **File it apart**: the text, the campaign and step, the best guess, and one line on what made it unclear.
4. **At most one easy question**, drafted for the person: one the buyer can answer with yes, later or no. Nothing that commits to a reading of the reply.
5. **`other` stays in the reply count** and out of the positive count.
6. Write `work/replies-meetings/<date>_unsure.csv`, and say in the chat how many replies wait for a person.
7. The 0.7 is Claude's own stated confidence, not a measured probability: say so when a person asks why a reply was filed apart.

## Frontal's rule

- `other` means the classifier's confidence is under 0.7; it counts as a reply and is not positive [1] [2] [3].
- An unclear reply is read by a person [4]; at most one easy question they can answer with yes, later or no [5] [6]; the chat says how many wait for a person [7].
- Short, polite or vague replies are unclear, not a no [8].

[1]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/positive-reply-scoring.md#L31
[2]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/positive-reply-scoring.md#L36
[3]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/positive-reply-scoring.md#L40
[4]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/skills/reply-classifier/SKILL.md#L33
[5]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/skills/reply-classifier/SKILL.md#L46
[6]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/agents/reply-classifier.md#L52
[7]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/skills/reply-classifier/SKILL.md#L59
[8]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/agents/reply-classifier.md#L34

## Output

- `work/replies-meetings/<date>_unsure.csv`: per reply, the text, the best guess, what made it unclear and the easy question.
- Worked example (fictional practice data): [2026-02-19](../../../examples/practice-company/work/replies-meetings/2026-02-19_unsure.csv) and [2026-03-10](../../../examples/practice-company/work/replies-meetings/2026-03-10_unsure.csv): "Who gave you my address?" could be curiosity or the start of a complaint, so it is filed at 0.55 with `neutral_question` as the best guess, and the drafted question is "Your address came from {where it came from}. Would you like me to stop writing to you?"

## Never

- Never turns a best guess into a label, a count or a next step.
- Never sends the question: the person edits and sends it.

## Hands over

None. The person reads each one and gives the label; a stop request then goes to Opt-outs, a positive one to D06.
