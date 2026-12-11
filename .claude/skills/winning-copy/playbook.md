# Winning copy: the parts, the patterns, the decay table and the playbook

Reference for the [Winning copy](SKILL.md) skill, from [Frontal's earlier source](https://github.com/kenny589/gtm-flywheel/tree/ba67446) as the skill cites it. Every percentage it shows is the person's own, from their sends and replies; none is a benchmark.

## The parts of one email

| Part | What to capture |
|---|---|
| Subject line | Exact text, word count, form (lower case, a question, a name) |
| Opening line | The exact first sentence |
| What the opening drew on | One of First lines' four ways in: a dated signal, what that change does to teams like theirs, a pattern from your real results, a precise question about the problem; or nothing specific |
| Pain | How the problem is framed |
| Value | How the product is placed against it |
| Proof | Which fact or customer result it used (its F number in `gtm/facts.md`), or none |
| Call to action | Its kind (table below) and its exact words |
| Tone | The overall voice |
| Length | Words in step 1 |
| Step that drew the replies | Positive first replies at step 1, against steps 2 and later |

## Patterns to look for

**Subject lines.** Record each winner's subject form (the company and a topic, a question for the role, a real reply to a trigger, a topic and the word idea, something genuinely shared) and the positive reply rate of the campaigns that used it. Different roles answer different forms: cut by role.

**Openings.**

| Pattern | When it works |
|---|---|
| A signal you saw | When you have a specific, timely signal |
| A problem statement | When the pain is common and well known |
| A compliment, then a turn | When they published something relevant |
| Shared context | When you share a real experience with them |
| Direct value | When your proof point is strong enough to lead |

**Calls to action.**

| Pattern | Example | When it works |
|---|---|---|
| Low-friction question | "Worth a look?" | The default |
| Resource offer | "Want me to send the summary?" | When you have something useful to send |
| Relevance check | "Is this something you are thinking about?" | When the timing is unclear |
| Proof question | "Want to see how a similar team handled this?" | When you have a strong customer result |
| Direct ask | "Open to a short call?" | When the signals are very strong |

**Length.** Count the words of step 1 for every winner and place each in a band: under 60, 60 to 90, 90 to 120, 120 to 150, over 150. Report the share of winners in each band; the bands are for sorting, not targets.

## Decay

| Sign | What it means | Action |
|---|---|---|
| Positive reply rate down 30% or more from the campaign's peak | Copy fatigue or a market shift | Test new variants |
| The same copy doing well for 3 months or more | Unusual: check the data | Keep it while it holds |
| Step 1 replies falling, steps 2 and 3 steady | The subject is tiring | Rotate subjects, keep the body |
| Every step falling at once | A bigger issue: list quality, deliverability or the market | Lists & data and Deliverability first |
| A new rival in the space | The market changed | Update the positioning and the proof |

Refresh cadence (Frontal's rule of thumb): subject lines every 4 to 6 weeks, body copy every 8 to 12 weeks, the full sequence every quarter.

## Copy you receive

Optional: keep the cold emails you receive in a file you name, with a note on what worked and why (subject form, opening, value claimed, call to action, sequence length, tone, an angle you do not use). It is a source of ideas to test, never of claims.

## The playbook

```
# Winning copy playbook, <date>
Based on: <n> ranked campaigns, <n> sends; read only: <campaigns under 500 sends>
Hypotheses, not rules, until 30 campaigns are ranked (if so)

## Ranking
campaign | segment | sends | positive first replies | rate | times the baseline | step 1 share | winner?

## Test verdicts
test | the one variable | verdict | what it settles

## Subject lines
the winners' forms, with the rates of the campaigns that used them; forms to avoid

## Openings
what the winners drew on, by segment and role

## Calls to action
the winners' kinds and exact words

## Proof
the facts the winners used (F numbers)

## Tone
do / don't

## Length
the winners' bands; the longest winner

## Tests to run next
one variable each, for Experiments

## Decay check
each campaign still sending, against its peak

## The buyers' own words
exact phrases from positive first replies, with reply ids

## Refresh dates
subjects by <date>, body by <date>, full sequence by <date>
```

## Worksheet, one per ranked campaign

```
Campaign: <id>, <segment>, <list>, launched <date>
Positive reply rate: <x>% on <n> sends (<k> positive first replies); step 1 share <y>%
Subject: <exact>  (<words> words, <form>)
Opening line: "<exact>"  What it drew on: <way in>
Pain: <...>  Value: <...>  Proof: <F number or none>
Call to action: "<exact>"  Kind: <kind>
Tone: <...>  Words in step 1: <n>
What made it work (a hypothesis): <...>
What could be better: <...>
Reusable elsewhere? <yes or no, and where>
```
