# Campaign builder: the intake and the permission questions

Reference for the Campaign builder skill.

## Intake, in one message

Ask for anything missing, all at once:

- **Segment**: the ICP tier, the signal and the filters (for example "Tier 1 field service firms, 100 to 500 people, with a fresh hiring push").
- **Goal**: what a reply should lead to (a booked call, a seat at an event, a download).
- **Volume**: how many prospects.
- **Channel**: email, a professional network, or both.
- **Sequence**: which version from Sequences, and its length (for example 3 emails over about 17 days).
- **Angle**: signal-led, problem-led or proof-led.
- **Sending tool**: the one the person uses (named by them; this repo names none).

## The sending check, in general terms

Mailbox providers set sender rules: authentication (SPF, DKIM, and a DMARC policy aligned with them), valid forward and reverse DNS for sending servers, encrypted transport, well-formed messages, a low complaint rate, and a one-click unsubscribe for bulk senders. Each provider publishes its own thresholds and changes them; read the provider's own page on the day. List any gap in the summary, and ask the person for what you cannot see: the domain records and the daily volume per sending domain.

## The six permission questions

Rules on contacting people differ by country, and this skill cannot tell which apply. Settle these with the person before any list is used, and write their answers in the summary:

1. Which countries are the recipients in?
2. What legal basis does the person rely on to contact them, and has their own legal or privacy contact agreed?
3. Where did each contact's data come from (an export, an enrichment tool, an event list, a form), and may it be used for outreach?
4. How long will the data be kept, and where?
5. How is an opt-out honoured across every tool that holds the contact (the sending tool, the CRM, `data/suppression.csv`)?
6. Does the person's own company policy add rules for outbound?

Passing authentication says nothing about whether you may contact someone.

## The package (stop and show)

- `prospects.csv`: one row per contact, `email, first_name, last_name, company_name`, plus one column per personalised field (`first_line`, `signal_note`).
- `sequence.csv`: the steps with their timing.
- `network-messages.csv`, if a professional network is used.
- `summary.md`: segment, volume and tier counts, the sequence outline and timing, the angle, the planned send dates, the sending gaps, the answers to the six questions, three sample emails (the strongest, the middle and the weakest personalisation), and "Ready for approval: yes or no".
- `exclusions.log`: what Never contact removed on its second pass.
