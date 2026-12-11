---
name: cold-calls
description: Cold calls for the Outbound agent. Writes the one-minute call script in five steps (open, ask permission for 30 seconds, relevance, proof, an open question) for each contact on a list, plus a voicemail under 20 seconds, a no-show call and the answers to common objections, with proof only from the cleared facts. Use when a campaign adds calls alongside email, or before a calling block.
---

# Cold calls: one-minute script, permission first

Tile: **Cold calls**, "one-minute script, permission first". Chip: **5 steps**.
Agent: Outbound (stage 4). Workspace: the repo root, or the practice company with `--practice` on every command.

A cold call interrupts someone. The script says so, asks for 30 seconds, and lets them choose, before any pitch.

## When to use

- When a campaign adds calls alongside email.
- Before a calling block, for the contacts on the day's list.
- After a no-show, and for voicemails.

## Reads

- `work/lists/<list>/enriched.csv` or the export: names, titles, levels.
- `gtm/icp.md`: the problem per segment and the kind of company.
- `gtm/facts.md`: the only proof a script may use.
- `.claude/skills/cold-calls/objections.md`: the principles and the answers.

## Steps

1. **Open**: your name and company, and say straight away that the call is unexpected.
2. **Permission**: "Mind if I take 30 seconds to tell you why I called? Then you can decide if it's worth going on." Permission comes before any pitch.
3. **Relevance**: the kind of company you work with and the problem they tend to have.
4. **Proof**: a similar company and its result, only from `gtm/facts.md`; with none, what the product does.
5. **An open question**: "Is that something you're dealing with right now?"
6. **Voicemail, under 20 seconds**: who you are, the kind of company and problem, the trigger if there is one, and that times will follow by email.
7. **No-show call**: check they are all right, no guilt, assume good intent, offer an easy new time.
8. **Objections** (`objections.md`): acknowledge, never argue, turn it into a question, stay curious; "no" three times means move on; leave the door open. Anyone who asks not to be called is added the same day with `node scripts/gtm.mjs suppress <email> --channel phone` (Opt-outs).
9. Write `work/outbound/calls/<segment>-call-scripts.csv` (one row per contact) and a readable `.md`.

## Frontal's rule

- The one-minute cold call in 5 steps: the opener, permission for 30 seconds, relevance, proof, an open question [1].
- The no-show call: no guilt, good intent, an easy new time [2].
- The voicemail, under 20 seconds [3].
- The objection principles: never argue, ask questions, stay curious, "no" three times means move on, leave the door open [4].

[1]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/skills/cold-call-scripts/SKILL.md#L10-L18
[2]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/skills/cold-call-scripts/SKILL.md#L34-L44
[3]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/skills/cold-call-scripts/SKILL.md#L46-L56
[4]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/skills/cold-call-scripts/references/objections.md#L83-L89

## Output

- `work/outbound/calls/<segment>-call-scripts.csv` and `.md`: per contact, the five steps, the proof and the voicemail.
- Worked example (fictional practice data): [the field services scripts](../../../examples/practice-company/work/outbound/calls/field-services-call-scripts.md) for the first three accounts of list L4: directors hear the overtime result (F5), managers hear what the tool does (F1, F2); nothing comes from outside `gtm/facts.md`.

## Never

- Never pitches before asking permission.
- Never uses a result that is not a cleared row in `gtm/facts.md`, and never invents one.
- Never calls anyone on the never-contact list; the calls are made by a person.

## Hands over

None. The scripts go to whoever makes the calls; a "do not call" goes to Never contact.
