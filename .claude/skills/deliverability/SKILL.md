---
name: deliverability
description: Deliverability for the Outbound agent. Reads each campaign's dated daily send and bounce counts over the latest 7 days, stops a campaign whose bounces pass 5%, sorts the bounces by code to find the cause, and prepares the incident receipt (pause, limit or restart) for the person. Use every Monday, daily when a sending tool is connected, and after any restart.
---

# Deliverability: bounces past 5% stop the send

Tile: **Deliverability**, "bounces past 5% stop the send". Chip: **5% stop**.
Agent: Outbound (stage 4). Workspace: the repo root, or the practice company with `--practice` on every command.

## When to use

- Every Monday, for every campaign that sent in the last 7 days.
- Every day when a sending tool is connected (the daily bounce check, `schedules/`).
- After a restart, to judge the fix.

## Reads

- `data/sends.csv`: daily counts per campaign (date, campaign_id, sent, bounced), as exported that day or read through a connected sending tool's read calls.
- `data/bounces.csv`: one row per bounce (date, campaign_id, email, bounce_code, bounce_type).
- `data/campaigns.csv`: owner and state per campaign. `gtm/metric-definitions.md`: the bounce rate definition.
- `.claude/skills/deliverability/incident.md`: how to read an incident file by file (what changed, the bounce codes, the list, placement, the mailboxes) and the three options behind a D04 receipt.

## Steps

1. For each campaign, run `node scripts/gtm.mjs bounce-check data/sends.csv --campaign <id>`. The rate is bounced over sent, every bounce type, over the latest 7 days of daily counts, never before a restart. Old clean volume cannot hide a new spike.
2. Read the band: under 2% healthy; 2 to 5% a warning, where the list is verified again before more sends; **over 5% stop** (exactly 5.00% does not stop); over 10% the list is poisoned.
3. On a stop, the record holds until the person restarts the campaign: no load, send or resume for it goes through (the guard refuses them).
   - With a connected sending tool and the standing safety rule on (`node scripts/gtm.mjs status` shows it): pause the campaign in the tool now (the guard allows that one call), read its state back, and say so.
   - Without either: flag it at the top of the report and ask the person to pause it in their tool now; the pause is theirs.
4. For anything flagged, count the window's bounces by code and follow `incident.md`: 5.1.1 (no such mailbox) points at the list, 5.7.x (refused by policy) at a mail gateway, where verifying again will not help, and soft bounces at sender reputation.
5. Prepare the receipt: `node scripts/gtm.mjs incident --campaign <id>`. It carries the counts and window, the list's gate counts, the code histogram, the standing rule's state, the options pause, limit and restart, a recommendation from the codes, an owner and a check date; the decision stays blank.
6. A campaign over 2% sends its list back to List grade. A fix is read again only once it has run 7 days and 200 or more sends.
7. Restarting is the person's: `node scripts/gtm.mjs restart <id> --limit <sends a day>` asks first and starts a new 7-day reading from that date.
8. Write `work/outbound/deliverability-<date>.md`: per campaign the verdict, counts and window, the codes, the action taken or asked for, and the owner.

## Frontal's rule

- The bounce read is a Monday job, over each campaign's latest 7 days [1] [2].
- Bounces under 2% are healthy, 2 to 5% a warning, over 5% call for action [3]; Frontal stops the send over 5% and calls a list over 10% poisoned [4].
- The codes name the cause: 5.1.1 the list, 5.7.x a gateway's policy, soft bounces reputation [4]; a hard bounce is never tried again [5].
- A list behind a campaign over 2% bounces is graded again [6].
- A fix is judged after 7 days and 200 or more sends [7].

[1]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/weekly-rhythm.md#L11
[2]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/weekly-rhythm.md#L18-L20
[3]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/master-skills/cold-email/resources/frameworks/email-infra/email-infra-troubleshooting.md#L209-L211
[4]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/deliverability-incident-response.md#L20-L24
[5]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/master-skills/cold-email/resources/frameworks/deliverability-guide.md#L295-L300
[6]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/list-quality-scorecard.md#L34
[7]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/deliverability-incident-response.md#L44

The stop is code: `scripts/lib/gates.mjs` (`bounceGate`), called by `node scripts/gtm.mjs bounce-check`, and the guard refuses every send, load or resume for a stopped campaign. What it covers: sends Claude Code would make, and a pause under the standing rule when a sending tool is connected. Sends made by hand, or by a tool outside Claude Code, are outside its control.

## Output

- `work/outbound/deliverability-<date>.md`; the bounce record in `work/state/gates.json` (script only); the D04 receipt in `work/receipts/`.
- Worked example (fictional practice data): on 2026-02-02 campaign C1 shows 16 bounces on 274 sends over its latest 7 days (5.84%), while its campaign-to-date rate is 4.60%; it stops, and [its D04 receipt](../../../examples/practice-company/work/receipts/2026-02-02_D04_incident_c1.md) reads mostly 5.1.1.

## Never

- Never restarts or resumes a stopped campaign, and never clears a stop because later counts look better.
- Never pauses without the standing rule except by asking; never takes any other action in a sending tool alone.
- Never reads a typed rate: only dated counts.

## Hands over

D04, a bounce incident: pause, limit or restart. The decision is left blank for the person.
