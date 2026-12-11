<!-- Template for D04. The agent replaces each section's lines with the evidence and keeps the headings, the "Your decision" line blank and the "Made from" list. Receipts are written to work/receipts/<date>_D04_incident[_<subject>].md and are never overwritten. -->

# Decision receipt D04: A data or bounce incident → pause, limit or restart (<list or campaign>)

Agent: Lists & data · Rhythm: When it happens · Prepared on: <YYYY-MM-DD>

## What changed
- A list failed the 90% gate, or a campaign's bounces passed 5% over the last 7 days and it stopped, or placement fell under 80%, or an opted-out or do-not-contact address was found in a list already loaded.

## The evidence and its date
- A list incident: the gate's counts and the date it was gated (verified in the last 6 weeks, stale, no status or date, not verified, no email). Nothing from the list has sent, so there are no bounce or placement lines.
- A campaign incident: the campaign and its list; the 7-day window (from, to) with sent, bounced and the rate, and the date the counts were read.
- The bounce codes in the window (5.1.1, 5.7.x, soft, other hard, no code).
- Whether the standing pause fired (the time and the state read back) or you were asked.
- The list's verified share, its verification dates and stale rows; the latest placement test and its date.

## Known
- Counts and codes read from the files above.

## Assumed
- The cause, when no bounce codes were given.

## Options
- Pause: stay stopped; re-verify the list and keep only verified rows; hard bounces to data/do-not-contact.csv; policy bounces (5.7.x) out of the mixed send.
- Limit: half the volume per mailbox for two weeks; after a total failure, restart at 25% of the volume with copy that has already worked.
- Restart: only after the fix, with node scripts/gtm.mjs restart (it asks you); judge it after 7 days and 200 sends or more.

## Recommendation
The move the bounce codes point to, from Frontal's incident playbook.

## Your decision
Your decision: (blank: yours to fill)

## Owner and check date
- Owner (proposed): the owner of "List quality and sending" in gtm/decision-rights.md
- Check date (proposed): 7 days after the restart or the fix

## Made from
- Skill(s): verify, data-age, list-grade, never-contact, deliverability, inbox-test
- Method: Frontal's deliverability incident playbook gives every move and threshold (cited in `.claude/skills/deliverability/incident.md`); the standing pause and the hand-over to you are this repo's.
- Input: data/lists/<list>.csv
- Input: work/state/gates.json
- Input: data/sends.csv (a campaign incident)
- Input: data/bounces.csv (a campaign incident)
- Input: data/campaigns.csv (a campaign incident)
- Input: data/placement.csv (a campaign incident)
