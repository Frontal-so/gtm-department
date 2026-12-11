# The 11 reply labels

One copy, read by Reply sorter, Unsure replies, Referrals, Positive replies, Closer hand-off, Opt-outs, Angry replies and Real reply rate. Claude labels the first reply of each contact from this file. A sending tool's own reply categories are never used: a label means the same thing in every campaign, and this file is the one place to change how replies are read.

## Deciding the label

Two mistakes matter most: writing again to someone who asked you to stop, and filing a maybe as a no. Work through these questions in order and stop at the first yes.

1. **Did they ask, in any words, to stop hearing from you?** ("take me off", "please stop", "unsubscribe", "don't email me again", even inside an otherwise friendly note or a complaint) → `unsubscribe`. This overrides everything below.
2. **Is Claude's stated confidence in its reading under 0.7?** → `other`. The best guess goes in its own column and counts nowhere. Exactly 0.70 keeps its label.
3. **Is it a machine reply?** An out-of-office or an auto-acknowledgement → `ooo`. A delivery-failure notice → `bounce`.
4. **Is it hostile?** Anger, a complaint, an accusation of spam, insults or a legal threat → `negative_hostile`.
5. **Do they point you to someone else?** (a name, an address, "talk to our ops lead", "try [a person or a role]") → `positive_referral`.
6. **Do they want to talk or know more now?** (a question about the offer, a request for material, a time proposed or accepted, "what times work?") → `positive_interested`.
7. **Do they say not now?** It names or implies a later moment (next quarter, after a renewal, when budget opens) and reads warm → `positive_soft`. It reads as a brush-off, or you cannot tell which → `negative_notnow`.
8. **Is it a question with no yes or no in it?** → `neutral_question`.
9. **Is it a clear no?** ("not a fit", "we are covered", or the wrong person who names nobody) → `negative_notfit`.

A short, polite or vague reply ("thanks", "ok", "we're fine for now", "let me think") is not a no. If no question above fits it with confidence, it is `other`, and a person reads it.

## What each label counts as, and where it goes

`node scripts/gtm.mjs reply-rates` reads these labels from `work/replies-meetings/first-replies.csv`. Its positive reply rate is the three positive labels over all sends. A machine reply is not a reply and sits in no count.

| Label (in the order above) | Counts as | Goes to | What is due, and whose it is |
|---|---|---|---|
| `unsubscribe` | a reply; the opt-out share | Opt-outs | Logged in `data/suppression.csv` today. At most a one-line confirmation, drafted for the person; never a sales reply. |
| `other` | a reply | Unsure replies | Filed apart; a person reads it and gives the label. At most one easy question, drafted for the person. |
| `ooo` | not a reply | nowhere | Held to the return date; nothing drafted. |
| `bounce` | not a reply | Deliverability | Nothing: the bounce is counted there. |
| `negative_hostile` | a reply; the hostile share | Angry replies | Flagged for a person to read; nothing drafted; a legal threat is flagged for escalation. |
| `positive_referral` | positive | Referrals, then D06 | Due 24 h from the reply. Two drafts for the person to send: thanks to the referrer, and a first message to the named person that says who pointed you there. |
| `positive_interested` | positive | D06; Closer hand-off counts it | Due by the end of the day it came in, never held for a batch. A draft of 60 words or fewer, in their register: what they asked for, or two concrete times. The person sends it. |
| `positive_soft` | positive | D06 | The person's call. Our mapping, not the source's: flagged as due on the moment they named. |
| `negative_notnow` | a reply | nowhere | The person's call. |
| `neutral_question` | a reply | nowhere | The person's call. Our mapping: a draft that answers the point only with proof from `gtm/facts.md`. |
| `negative_notfit` | a reply | nowhere | The person's call. Our mapping: when they name nobody, a one-line draft asking who owns it now. |

Every answer above is a draft. Sending it, setting a reminder in another tool and changing a CRM record are the person's, or a connected tool's after their yes.

The 0.7 is Claude's own stated confidence in its reading, not a measured probability.
