---
name: lost-deals
description: Lost deals for the Deals agent. Lists lost deals worth reopening because something has changed since - on your side (a new capability or a fix for their exact objection) or theirs (a new public fact) - within a window of 3 to 6 months after the loss, and drafts a short message that names their objection in their own words, leads with the change and asks softly. Nothing changed, nothing drafted. Use once a month, and when a change lands that answers an old objection.
---

# Lost deals: reopened on what has changed

Tile: **Lost deals**, "reopened on what has changed". No chip.
Agent: Deals (stage 6). Workspace: the repo root, or the practice company with `--practice` on every command.

A lost deal is not a dead account. The reason it was lost can stop being true: the feature arrives, the budget opens, a new leader starts. A message is worth sending only when you can say what changed.

## When to use

- Once a month, on every deal lost 3 to 6 months ago.
- When a change lands (`data/changes.csv`) that answers an objection a lost deal gave.

## Reads

- `data/deals.csv`: status lost, the closed date and the lost reason in the buyer's words.
- `data/changes.csv`: what changed, on your side or the account's, with its date and evidence.
- `data/suppression.csv`, `data/do-not-contact.csv`, `gtm/facts.md`.

## Steps

1. **Settle the history** of each lost deal: when you last spoke, about what, and why it ended, in their words.
2. **Find what changed** since the loss, from `data/changes.csv`: on your side (a new capability, new evidence, a fix for the exact objection) or theirs (a new public fact about the account).
3. **Nothing changed, nothing drafted.** A message with no new reason is a check-in.
4. **The window**: 3 to 6 months after the loss by default (the person can name another window). A change outside the window is listed, not drafted.
5. **Check both lists** before drafting.
6. **The draft**: admit the gap; name their objection in their own words; lead with the change in one line; end on a very soft ask ("Worth another look?"). Any customer name, result or number only from `gtm/facts.md`, else a placeholder.
7. **A change you watched** (a site visit, a tool you saw them adopt) may rank the account but never appears in the message; only what they made public, or what changed on your side, goes in the words.
8. Write `work/deals/<date>_lost-reopen.md`: the drafts, the changes outside the window, and the lost deals with nothing new.

## Frontal's rule

- Understand the history, find what has changed, then draft [1]; for a lost deal, reference the original objection and what changed [2].
- Lead with what changed; name their objection in their words; a very soft ask [3].
- Best timing 3 to 6 months after the loss [4] [5]; always a new reason, never just checking in [6].
- A customer name, number or result only if your files hold it [7]; a lost deal is a watched signal: it ranks the account, and the email never mentions what was watched [8] [9] [10].

[1]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/master-skills/cold-email/.claude/skills/re-engagement/SKILL.md#L10-L14
[2]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/master-skills/cold-email/.claude/skills/re-engagement/SKILL.md#L25-L26
[3]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/master-skills/cold-email/.claude/skills/re-engagement/SKILL.md#L31-L37
[4]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/skills/cold-email-templates-34/references/re-engagement.md#L33
[5]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/skills/cold-email-templates-34/references/re-engagement.md#L72
[6]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/skills/cold-email-templates-34/references/re-engagement.md#L76
[7]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/skills/reply-classifier/SKILL.md#L48
[8]: https://github.com/Frontal-so/signal-engine/blob/85db8cb0f9f06201da0360ed830feea7480ba986/engine/signals.py#L3-L4
[9]: https://github.com/Frontal-so/signal-engine/blob/85db8cb0f9f06201da0360ed830feea7480ba986/engine/signals.py#L33
[10]: https://github.com/Frontal-so/signal-engine/blob/85db8cb0f9f06201da0360ed830feea7480ba986/engine/signals.py#L43

## Output

- `work/deals/<date>_lost-reopen.md`: the drafts, the changes outside the window, the lost deals with nothing new.
- Worked example (fictional practice data): [2026-03-09](../../../examples/practice-company/work/deals/2026-03-09_lost-reopen.md): Deal L048 was lost in December on "Your link to our depot scanners was not ready"; the link went live on 2026-02-10, so a three-line draft names the objection and the change. Deal L033 changed too (a new head of operations) but was lost 6.6 months ago, outside the window; the other nine have nothing new and get nothing.

## Never

- Never drafts without a change to name.
- Never mentions a site visit, a tool or anything else that was only watched.
- Never sends: reopening is the owner's call.

## Hands over

None. A reopened deal goes back into the pipeline; its loss reason already fed D10.
