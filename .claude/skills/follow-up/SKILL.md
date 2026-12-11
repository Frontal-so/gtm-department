---
name: follow-up
description: Follow-up for the Deals agent. Writes the email after a sales call from what the buyer actually said - their own phrases, the problem and cost they admitted, the next step you agreed - with anything not said left in [brackets] for the person, plus two other angles (something useful first, and an honest test of fit). Never invents a fact or promises a result. Use the day of every call.
---

# Follow-up: in the buyer's own words

Tile: **Follow-up**, "in the buyer's own words". No chip.
Agent: Deals (stage 6). Workspace: the repo root, or the practice company with `--practice` on every command.

A follow-up written from memory says "great call, here is our deck". One written from the buyer's words proves you listened: it gives back the problem they named, in their phrasing, and makes the next step easy to say yes to.

## When to use

- The day of every discovery or demo call, after Call review.
- When a deal has gone quiet and the last call is the best thing to build on.

## Reads

- `data/calls/<date>_<meeting>_<company>.md` and the Call review (`work/deals/calls/`).
- `gtm/facts.md`: any fact about your product must be a cleared row; otherwise it stays in brackets.
- `.claude/skills/spam-scan/rules.md`: the words to avoid.

## Steps

First run `node scripts/gtm.mjs require deals --skill follow-up`. If it refuses, say why and stop: this skill follows Replies & meetings, once a campaign is recorded.

1. **Their language.** Take the exact phrases they used; never swap them for your category's words.
2. **Open on their situation**, not your product, and never on thanks for the call.
3. **One idea per email**: if there are two threads, pick the one that matters most. Short, one sentence per line.
4. **Give back the cost or urgency they admitted.** No number they did not give.
5. **A soft ask**: for the truth or a clear next step ("Did I capture that right?"), not a slot of their time.
6. **Recap the next step you agreed**, so replying is all they have to do.
7. **A short lower-case subject** that reads like an internal note (5 words or fewer, so it passes Spam scan); match their energy, terse or warm.
8. **Three versions**: A, their words (the main one); B, something genuinely useful first (a plan, an example, an introduction); C, an honest test of fit ("this may not be for you if..."). One line on when each is best.
9. **Evidence**: only what was said on the call. Anything else, including a product fact not yet cleared in `gtm/facts.md`, goes in [brackets] for the person to fill. If the notes are thin, say what is missing.
10. Write `work/deals/follow-ups/<date>_<company>.md`. No buzzwords ("seamless", "leverage", "circle back", "just checking in" and the like).

## Frontal's rule

- The follow-up is proof that you listened: the pain they named, in their words, and a frictionless next step [1].
- Their language; their situation first; one idea; the impact they admitted, no invented numbers; no buzzwords; a soft ask; the agreed next step; a casual lower-case subject; match their energy [1].
- The main email and two alternate angles, the value-add and the disqualifier, with when each is best [1].
- Only what was said on the call; anything else in a marked bracket; never a made-up metric, name, deadline or connection [1].

Source: Frontal's public sales-agent pack.

[1]: https://frontal.so/resources/get-5-claude-code-sales-agents-for-free

## Output

- `work/deals/follow-ups/<date>_<company>.md`: versions A, B and C, each with its subject and when it is best.
- Worked example (fictional practice data): [the follow-up to Practice Account L044](../../../examples/practice-company/work/deals/follow-ups/2026-02-03_practice-account-l044.md) gives back "Mondays run into overtime most weeks" and the scanner condition, recaps the demo on 17 February with the transport manager, and leaves the scanner link in brackets: on 2026-02-03 it was not yet a cleared fact (F7 is dated 2026-02-10).

## Never

- Never invents a fact, a number, a name, a deadline or a mutual connection.
- Never promises a result or quotes a reply rate.
- Never sends: the person edits and sends.

## Hands over

None. The sent follow-up is logged on the deal by the person.
