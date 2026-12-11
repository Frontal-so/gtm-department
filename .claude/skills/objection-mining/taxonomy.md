# Objection mining: the six categories and the playbook template

Reference for the [Objection mining](SKILL.md) skill, whose sources it uses. Every B2B objection falls into one of six categories. Each table gives common forms, what they usually mean, and how to handle it before it comes up. Every claim used in a reply or a message comes from `gtm/facts.md`; where a row needs a fact you do not have, Missing facts asks for it.

**Whose move it is.** The Pre-handle column is advice for the person, in their own calls and messages, and for the drafts this skill writes. Claude Code drafts the words and flags dates as due; it never sends, offers, books, asks or follows up itself. Every offer, ask or follow-up below is the person's, made by them after they read the draft.

## 1. Timing: "not now"

They see the value, but the timing is wrong.

| Common forms | What they really mean | Pre-handle |
|---|---|---|
| "We're focused on other priorities right now" | Not urgent enough to displace current projects | Tie it to a date or event of theirs (a season, a contract end, a new system going live), never to a general urgency claim |
| "Check back in Q3" | Interested, but no budget set aside yet | Flag the date they gave as due; draft something useful for the person to send in between; the person comes back at that date |
| "We just signed a 12-month contract with another tool" | Locked in, but the contract will end | Flag a due date 90 days before the renewal, for the person |
| "We're in the middle of a reorg" | Too much internal change to evaluate | Flag the account to revisit in 60 to 90 days; the person approaches the new structure when they choose |

Timing objections are the best objections: they are deferrals, not rejections. Track them and flag the time they named, so the person comes back then.

## 2. Budget: "too expensive"

They see the value but question the cost.

| Common forms | What they really mean | Pre-handle |
|---|---|---|
| "We don't have the budget" | Not prioritised yet, or truly constrained | Quantify the cost of the problem: "How much is [problem] costing you per month?" |
| "It's more than we expected" | The price was anchored to a lower number | Compare with the cost of not solving it, not with a rival's price |
| "Can you do it for less?" | Wants it, and is negotiating | Hold the value; flexible terms (a pilot, a phased rollout) are the person's call |
| "We'd rather build it ourselves" | Believes doing it in-house is cheaper | Show the hidden costs: build time, upkeep, and what that time would otherwise do |

## 3. Authority: "I need to check with someone"

They cannot or will not decide alone.

| Common forms | What they really mean | Pre-handle |
|---|---|---|
| "I need to run this by my boss" | Not the decision maker: they are the champion | Draft for the person: "What questions will they have? Let me prepare answers for you" |
| "Our head of X would need to approve" | Several people decide | The person asks to include them in the next conversation; draft material the champion can share |
| "This would need to go through procurement" | A formal buying process | The person asks about its steps and timeline up front; the review lists the questions |
| "Let me discuss with my team" | Needs buy-in inside | The person offers a team demo; draft a one-page summary they can forward |

## 4. Trust: "how do I know this works?"

Interested, but sceptical.

| Common forms | What they really mean | Pre-handle |
|---|---|---|
| "Do you have case studies in our industry?" | Needs proof of fit | Lead with a result from their industry, if `gtm/facts.md` holds one |
| "How long have you been doing this?" | Worried about maturity | Experience, customer count or volume, from `gtm/facts.md` only |
| "What happens if it doesn't work?" | Risk-averse; needs a safety net | A pilot or a phased start, if the person chooses to offer one; any guarantee is the person's call |
| "I've been burned by similar tools before" | A bad past experience | The person acknowledges it and asks what went wrong; the draft says what is different, from `gtm/facts.md` |

## 5. Fit: "I don't think this applies to us"

They do not see the relevance.

| Common forms | What they really mean | Pre-handle |
|---|---|---|
| "We're too small for this" | They assume it is for larger companies | Show a customer of a similar size |
| "We're different from your typical customer" | They do not see themselves in the message | Adjust the message to their situation |
| "We already have a process for this" | Status quo | Quantify the gap in the way they work today |
| "Our industry is unique" | They believe a general answer does not apply | Use their words and their industry's own pains |

## 6. Competition: "we're looking at another option"

They are comparing alternatives.

| Common forms | What they really mean | Pre-handle |
|---|---|---|
| "We're already talking to another vendor" | An active evaluation: you are being compared | Say what is different, from `gtm/facts.md`; never run the other vendor down |
| "Another tool does this cheaper" | A price comparison | Move to the total cost of ownership, not the price |
| "Another tool has a feature you don't" | A feature gap | Acknowledge it; say when it matters and what you do instead |
| "We're happy with our current solution" | No reason to switch | Find the gap they still live with |

## Pre-handling in cold outreach

The highest-leverage use of objection mining is to answer common objections before the prospect raises them. Be subtle: never write "I know you're going to say X, but..."; weave the proof that answers it into the copy.

| Objection | Pre-handle in the email |
|---|---|
| "We already have a solution" | Acknowledge the status quo: "You probably have a process for this already; most teams do. But [the gap they likely have]..." |
| "We're too small" | Name a customer of a similar size, from `gtm/facts.md` |
| "Sounds too good to be true" | Lead with a specific result, not a claim: a measured before and after from `gtm/facts.md` |
| "I don't know you" | Build credibility: a customer they know in their space, if its permission allows, or a shared connection |

In a sequence, steps 2 and 3 are the place to pre-handle what step 1 usually draws:

```
Step 1: the opening email (earn the reply)
Step 2: pre-handle "does this actually work?": a customer result
Step 3: pre-handle "we already have a solution": show the gap
Step 4: pre-handle "not now": a low-commitment next step
```

## The playbook template

```
# Objection playbook: <company or product>
# Updated: <date>
# Based on: <N> calls, <N> email replies, <N> lost deals

## Top 5 objections (ranked by frequency)

### 1. "<objection, in the buyer's words>": <frequency>% of interactions
Category: <one of the six>
When it appears: <stage>

Response: the best answer heard on a call, and the fact it rests on (<fact ID in gtm/facts.md>), or "no fact yet: asked in Missing facts".

Pre-handle in outreach:
- Email line: "___"
- Proof point: "___" (<fact ID>)

### 2. [repeat for each]
```
