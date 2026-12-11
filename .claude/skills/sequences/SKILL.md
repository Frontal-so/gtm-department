---
name: sequences
description: Sequences for the Outbound agent. Builds each contact's sequence, steps, timing and channels, as version A (three emails over about 17 days, the default) or version B (seven touches over 21 days across email and a professional network), with 80-word bodies, one ask and a fresh angle per step, a plain opt-out line and short subjects. Use after First lines and Exec and team messages, before Spam scan.
---

# Sequences: steps, timing, channels

Tile: **Sequences**, "steps, timing, channels". No chip.
Agent: Outbound (stage 4). Workspace: the repo root, or the practice company with `--practice` on every command.

Most replies come after the first email, so the follow-ups matter as much as the opener. Each step earns its place with something new: context, a different angle, a lower ask.

## When to use

- After First lines and Exec and team messages, for every contact in a campaign.
- When an experiment tests one version against another (the version is set per campaign).

## Reads

- `work/outbound/campaigns/<campaign>/first-lines.csv` and `messages-by-level.csv`.
- `gtm/facts.md` (cleared proof only) and `gtm/icp.md` (the problem per segment).
- `data/campaigns.csv`: `version` (A or B) for the campaign.
- `.claude/skills/sequences/cadences.md`: version A and version B, step by step, and the rules for both.

## Steps

1. **Pick the version** from `data/campaigns.csv`: A, email only, three emails (the default); or B, seven touches over 21 days across email and a professional network. With no version set, ask.
2. **Build each step** from `cadences.md`: email 2 three to five days after email 1, in the same thread, with what email 1 left out; email 3 about 17 days after email 1, a new subject and thread, a lower ask. Version B: days 1, 3, 5, 8, 12, 17 and 21.
3. **Rules for every email**: 80 words or fewer, one ask, an angle no other step uses, a plain opt-out line, a subject of 5 words or fewer, no fake "Re:" on a first message.
4. **Proof only from `gtm/facts.md`**; with none, a placeholder that says so.
5. **A flagged first line** (NEEDS_REVIEW or an unchecked claim) marks step 1 for the person.
6. Write `work/outbound/campaigns/<campaign>/sequence.csv`: one row per contact per step, sorted by company then step. Nothing is sent, scheduled or uploaded. Every version then goes through Spam scan.

## Frontal's rule

- The 3-email framework is the standard [1]; email 2 adds context, 3 to 5 days after email 1, in the same thread; email 3 lowers the friction, about 17 days after, in a new thread [2].
- The seven touches over 21 days, step by step [3] [4].
- 80 words or fewer, one ask, a fresh angle, a plain opt-out in every email, no "Re:" on a first message; a talking point used once [5].
- A subject of 3 to 5 words at most, lower case, looking like a colleague wrote it [6].

[1]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/master-skills/cold-email/.claude/skills/follow-up/SKILL.md#L8
[2]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/master-skills/cold-email/.claude/skills/follow-up/SKILL.md#L21-L34
[3]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/agents/sequence-builder.md#L3
[4]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/agents/sequence-builder.md#L37-L51
[5]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/agents/sequence-builder.md#L53-L59
[6]: https://github.com/Frontal-so/gtm-os/blob/26e80adb414e3287994e03c4f41e2172affaa561/skills/cold-email-copy/SKILL.md#L18-L21

## Output

- `work/outbound/campaigns/<campaign>/sequence.csv`: per contact and step, the day, the channel, the thread, the subject, the body, the word count and any flag.
- Worked example (fictional practice data): [campaign C4's sequence](../../../examples/practice-company/work/outbound/campaigns/C4/sequence.csv): version A for the head of service at three field service accounts, days 1, 4 and 17, step 1 flagged because its first line rests on a site count the practice owner has not confirmed.

## Never

- Never sends, schedules or uploads a step.
- Never repeats an angle or a talking point inside one sequence.
- Never leaves out the opt-out line, and never fakes a reply prefix.

## Hands over

None. The sequence goes to Spam scan, then Campaign builder.
