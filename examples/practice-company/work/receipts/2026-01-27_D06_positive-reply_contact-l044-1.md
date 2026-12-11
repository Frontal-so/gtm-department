# Decision receipt D06: A positive reply → who owns it, what's next (Contact L044-1)

> Practice company: fictional practice data. Not a result, not a benchmark.

Agent: Replies & meetings · Rhythm: When it happens · Prepared on: 2026-01-27

## What changed
- A first reply labelled interested: Contact L044-1, Head of Operations at Practice Account L044 (logistics), answered step 1 of campaign C1 on 2026-01-27 at 08:35 UTC, asking to talk next week and offering times. It is the quarter's first positive reply.

## The evidence and its date
- The reply (data/replies.csv R0005, received 2026-01-27 08:35 UTC, subject "Re: Planning the day when a driver calls in sick"), copied as written: "This is timely. Our planners rebuild the routes by hand most mornings. Could we talk next week? Tuesday or Wednesday afternoon works for me."
- Label (Reply sorter, Claude Code's reading, work/replies-meetings/first-replies.csv): positive_interested, confidence 0.95, reason "asks to talk and offers times". Campaign C1 (Logistics Q1 opener), step 1. First reply only: any later message from this contact is not labelled again.
- Due: the same day, by 2026-01-27 23:59 UTC; about 15 hours from its arrival.
- Opt-out and do-not-contact check, done before the draft: no row for the address or for practice-account-l044.example in data/suppression.csv or data/do-not-contact.csv as they stood on 2026-01-27. Clear.
- Positive replies this week (Monday 2026-01-26 to the reply): 1, against 50 for Closer hand-off. No closer joins.
- Campaign C1 to date: 1 positive first reply on 179 sends up to 2026-01-26 (data/sends.csv). Under 500 sends, so the rate is read, not judged.
- Drafted next step (two times, as asked; 47 words; sent by a person, never from here): "Thanks, glad it is timely. Rebuilding routes by hand most mornings is exactly what we would like to look at with you. Would Tuesday 3 February at 14:00 or Wednesday 4 February at 15:00 suit you? I will send an invite for whichever you pick."

## Known
- The reply, its words and its time, from data/replies.csv.
- The contact's title and company (data/lists/L1.csv, the list C1 sends to), and that neither is on the opt-out or do-not-contact lists on 2026-01-27.

## Assumed
- The label positive_interested is Claude Code's reading until the owner confirms it.
- The two times in the draft are free in the owner's calendar: this repo cannot see it.

## Options
- Owner: Rep 1 (the logistics rep, as gtm/decision-rights.md names for positive replies), the practice owner, or another teammate. Closer hand-off does not apply: 1 positive reply this week, under 50.
- Next: offer the two times in the draft (or two others), today. Once a time is agreed, Account brief prepares the brief before the call.
- Next, if the owner prefers: a call today instead of the email, then the same brief.

## Recommendation
The timing only: answer today, by 23:59 UTC. Who owns it and what comes next are yours; the draft is sent by a person, from their own mailbox.

## Your decision
Your decision: (blank: yours to fill)

## Owner and check date
- Owner (proposed): Rep 1 (positive replies, logistics, in gtm/decision-rights.md)
- Check date (proposed): 2026-01-27

## Made from
- Skill(s): reply-sorter, opt-outs, positive-replies, closer-hand-off, account-brief (node scripts/gtm.mjs reply-rates for the campaign's count)
- Method: Frontal's reply rules (cited in the Replies & meetings skills that apply them): a person answers the same day, a referral within 24 hours, a closer joins at 50 or more a week; who owns a reply below that is yours to say.
- Input: data/replies.csv
- Input: work/replies-meetings/first-replies.csv
- Input: data/suppression.csv
- Input: data/do-not-contact.csv
- Input: data/sends.csv
- Input: data/campaigns.csv
- Input: data/lists/L1.csv
- Input: gtm/decision-rights.md
