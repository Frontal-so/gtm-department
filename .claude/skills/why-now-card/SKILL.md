---
name: why-now-card
description: Why-now card for the Market & ICP agent. Builds a short card on one named account: why it deserves attention this month (dated, sourced triggers from the last 3 months), a working theory of its problem labelled as a theory, the people, what it runs today, the way in, the opening move and the questions for the first call. Use before account planning, before a sequence goes to a top account, or to prepare a rep for a first call.
---

# Why-now card: why this account, this month

Tile: **Why-now card**, "why this account, this month". Chip: **3 months**.
Agent: Market & ICP (stage 1). Workspace: the repo root, or the practice company with `--practice` on every command.

A card on one named company: why it deserves attention this month, what we think its problem is, and how to open the conversation. Under 400 words. Account brief (Replies & meetings) is the longer page before a booked meeting; this card comes earlier.

## When to use

- Before account planning for a Tier 1 account.
- When Signals finds a fresh event at a target account (the morning sweep, Hiring, funding, news, Job changes).
- Before a sequence goes to a top account, or to prepare a rep for a first call.

## Reads

- The account's row in `data/accounts.csv` and in `work/market-icp/accounts-scored.csv`.
- Its events: `data/events.csv` and, once Signals has run, `work/signals/signals.csv`.
- Its roles: `work/market-icp/buying-group.csv`.
- `gtm/facts.md`: proof cleared for external use only.

## Steps

1. Work only from the material above, and from facts looked up when the person asks, each with its URL and the date read. Research happens only when the person asks for it. Anything unknown becomes `[RESEARCH NEEDED: what to find out]`. Keep what is known clearly apart from what is assumed.
2. Gather, per account: name and website; sector, size (headcount or revenue, with its source) and stage; the recent events that make now the moment, each with date and source (a raise, a leadership hire, a hiring burst, an expansion, a product launch); who we would talk to (name, title and profile link if known, or "to be identified"); what we can see about how they work (tools, initiatives, complaints in reviews or job posts, each with where it came from); our guess at their problem and why; what they likely use instead of us, or "unknown"; why we would win here; what a good first conversation leads to (intro call, demo, pilot, referral); the proof we may share.
3. **The 3-month line.** An event about three months old or newer goes under "why this month"; an older one goes under background. No dated event inside three months means no why-now: say so and stop.
4. Lay out the card in eight parts:
   1. At a glance: name, sector, size, stage, website.
   2. Why this month: the dated triggers, each with its source.
   3. Working theory: two or three sentences, cause then effect, labelled as a theory.
   4. People: known contacts with titles, or the profile of the person to find.
   5. What they have today: the likely current way of working and its gaps.
   6. Our way in: one message, one proof point, one reason we are different.
   7. Opening move: channel, format and the kind of first message.
   8. Questions for the first call: three to five.
5. Specific to this one account throughout: if a sentence would be true of any company, cut it.
6. Never guess an email address, phone number or reporting line; contact details come from the person's own data. Proof must be cleared for external use; when unsure, write `[ASK: are we allowed to cite this customer?]`.
7. **Check before handing back:** does every trigger carry a date and a source? Is the working theory labelled as a theory? Is the opening move concrete enough that a rep could do it today? Under 400 words?
8. Hand back the file path, the working theory in one line, and the open research items. Nothing is sent from this skill.

## Frontal's rule

- One page on one named company: why it deserves attention this month, our guess at its problem, how to open; under 400 words [1].
- Unknowns become `[RESEARCH NEEDED: ...]`; known and assumed kept apart; the eight parts; cut any sentence true of any company [1].
- Research only when the user asks, each fact with its URL and date read; an event older than about three months goes under background, not "why this month" [1]. A signal is strongest when it is less than three months old and concrete enough to mention in a first message [2].
- Never guess an email, phone or reporting line; proof only when cleared for external use; nothing is sent [1].

[1]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-content/skills/gtm-content/prompts/icp-cards/account-priority.md#L1-L48
[2]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/agents/signal-scraper.md#L62

## Output

- `work/market-icp/why-now/<account>.md`: the eight parts, the open research items, and the hand-back line.
- Worked example (fictional practice data): [the card on Practice Account W031](../../../examples/practice-company/work/market-icp/why-now/practice-account-w031.md) on 2026-01-12: a new head of logistics in post four weeks and four planner roles posted three days before; the wholesale proof point is not cleared, so the card asks.

## Never

- Never sends, drafts into a sending tool, or writes to a CRM: the card is for the person and the rep.
- Never puts an event older than about 3 months under "why this month".
- Never states the working theory as a fact, or a guess as a known.
- Never uses proof that is not cleared for external use.

## Hands over

None as a receipt. Outbound (Exec and team messages, First lines) can take the card as input for a message; the guard asks before any send. Who first (Signals) may use it to rank the account.
