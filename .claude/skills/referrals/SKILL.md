---
name: referrals
description: Referrals for the Replies & meetings agent. For every first reply that names someone else ("try our transport lead"), pulls out who was named, checks them against the opt-out and do-not-contact lists, drafts a thank-you to the referrer and a first message to the named person that names the referrer, and stamps the 24-hour deadline. The person sends both. Use the day a referral is labelled.
---

# Referrals: contacted the same day, referrer named

Tile: **Referrals**, "contacted the same day, referrer named". Chip: **24 h**.
Agent: Replies & meetings (stage 5). Workspace: the repo root, or the practice company with `--practice` on every command.

A referral is the warmest reply after a yes: someone inside the company has said who owns the problem. It cools fast, and the named person answers more often when they hear who sent you.

## When to use

- The day Reply sorter labels a reply `positive_referral`.
- At every run after that, until the person says both messages went.

## Reads

- `work/replies-meetings/first-replies.csv`: the `positive_referral` rows.
- `data/suppression.csv` and `data/do-not-contact.csv`.
- `gtm/facts.md`: the only proof a first message may use.

## Steps

1. **Every `positive_referral` first reply** (the anchor "try [person]").
2. **Who was named**: a name, an address or a role, and the context. A role with no address is marked "to find"; an address is never guessed. Finding it is the person's, or a lookup that spends credits and asks first.
3. **Check both lists before drafting**: the named person, once known, against `data/suppression.csv`; the company against company-level rows of `data/do-not-contact.csv` (a customer, an open deal, a competitor, a partner). The lists always win.
4. **Two drafts**: a thank-you telling the referrer you will mention them, and a first message to the named person that names the referrer. Do not first ask the referrer for leave: it stalls the clock, and the rule is to name them.
5. **Due 24 h from the referral reply.** Shown to the person the day it is labelled, with a same-day target; listed by due time, overdue first.
6. **`sent_at`** is filled when the person says the message went, so the next run checks the 24 h.
7. Write `work/replies-meetings/<date>_referrals.csv`.

## Frontal's rule

- "Try [person]" is a referral [1]; the named person hears from you within 24 h, with the referrer named [2] [3]. Here that means two drafts with a due time; the person sends them.
- A referral is a same-day job [4], at high urgency [5]; the next step is a message to the person named that says who pointed you there [6], drafted here for the person to send.
- The opt-out and do-not-contact lists always win, and are checked before any copy is written [7] [8].

[1]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/positive-reply-scoring.md#L40
[2]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/positive-reply-scoring.md#L52
[3]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/weekly-rhythm.md#L27
[4]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/skills/reply-classifier/SKILL.md#L28
[5]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/agents/reply-classifier.md#L39
[6]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/agents/reply-classifier.md#L48
[7]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/skills/gtm-context/modules/exclusion-rules.md#L18
[8]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/skills/gtm-context/modules/exclusion-rules.md#L30-L35

## Output

- `work/replies-meetings/<date>_referrals.csv`: per referral, the referrer, who was named, the address or "to find", the list check, the due time, both drafts and `sent_at`.
- Worked example (fictional practice data): six referrals, for example [2026-03-03](../../../examples/practice-company/work/replies-meetings/2026-03-03_referrals.csv): a field services contact named their service planning manager and copied them in, so the address comes from the thread; due 2026-03-04 at 12:40, sent 2026-03-05, a day late, which that Wednesday's scores show.

## Never

- Never guesses an address.
- Never drafts to anyone on the opt-out or do-not-contact list.
- Never sends: "contacted" is the person's, or their yes to a connected send.

## Hands over

D06 (a positive reply: who owns it, what's next), with the named person, both drafts and the time left.
