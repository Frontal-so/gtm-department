# Strategy deck: an internal deck that asks a group to approve one plan

Format 14 of 17 for the Sales content skill ([SKILL.md](../SKILL.md)). Kind: internal. Length: 8 slides with facilitator notes.
Reader: the room asked to decide (leadership, the board or the whole team); the deck earns the decision by showing the situation honestly, giving rejected options a fair hearing, and ending on a single clear ask.
It is the nearest format to the quarterly board memo, which the Reporting & ops agent drafts with its own skill.

## Inputs
Required (ask once for any that are missing, per the [Missing facts](../../missing-facts/SKILL.md) skill):
- Team or organisation: the name.
- The plan being proposed: its title.
- The room: leadership, board or whole team.
- Horizon: quarter, half or year.
- Where things stand: facts and metrics today.
- The goal: what success looks like at the end, and how it will be measured.
- Options looked at: two or three.
- The recommendation: which option, and why.
- What it needs: people, budget, tools, time.
- What could go wrong: two or three risks, and how each will be reduced.
- The decision wanted today: what the room is asked to approve.
Optional (skipped if absent): owners and dates for the plan's workstreams; a plan, notes or a metrics export the person names.
Where each comes from: today's metrics from `gtm/facts.md`; the rest from the chat or a file the person names.

## Structure
Slide by slide. For each slide give: a title, the one-sentence message, the content (bullets, a table or a simple framework), a facilitator note covering what to say, what to invite discussion on and what to write down as decided, and one line of visual direction.
1. Situation: where we are and why it matters now.
2. Goal: the target and the measure.
3. Options: each path with its trade-offs, side by side.
4. Recommendation: the chosen path and the reasoning.
5. Plan: workstreams, owners and dates in one table.
6. Cost: what is needed and what it costs.
7. Risks: likelihood, impact, mitigation.
8. The ask: the decision wanted from this group, as one question.
Last: `## Open markers`, the checklist of every open marker.

## Rules
- Where a figure is unknown, write `[DATA NEEDED: what to collect]` so the presenter knows what to bring to the meeting.
- The options not recommended get their strongest honest case. A deck that props up a straw man loses the room.
- The plan table names only owners the person named; otherwise `[ASK: owner]`.
- No consulting filler ("leverage synergies", "move the needle").
- The ask is phrased so the room can answer yes or no.
- Gaps are never invented: every open `[DATA NEEDED]` and `[ASK]` item is listed under `## Open markers`, to fill before the meeting.
- Drafts only: the person builds the slides in their own slide tool and presents them.

## Self-check before handing back
- Could someone who missed the meeting understand what was decided from slides 4 and 8 alone?
- Does every number in the deck come from the material or carry a `[DATA NEEDED]` marker?
- Is the final ask phrased so the room can answer yes or no?

## Sign-off
The plan owner checks every figure in the deck, with the open markers filled, before the meeting.

## Source
Reused and adapted from Frontal's own prompt: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-content/skills/gtm-content/prompts/pitch-decks/strategy-deck.md#L1-L51
