---
name: verify
description: Verify for the Lists & data agent. Runs the 90% verification gate on a contact list from the dated counts in the file, refuses any list under 90% verified, lists the rows to re-verify, and writes the send-ready export only for a list that passed. Use after the person's verifier has run on a list, before any campaign is built from it, and again after any re-verification.
---

# Verify: unverified lists do not send

Tile: **Verify**, "unverified lists do not send". Chip: **90% or stop**.
Agent: Lists & data (stage 3). Workspace: the repo root, or the practice company with `--practice` on every command.

## When to use

- A list in `data/lists/` has been through the person's email verifier and is about to go into a campaign.
- A list was re-verified (after a failed gate, a stale list or a bounce incident).
- Before Campaign builder packages anything: it needs a list that passed here.

## Reads

- The list: `data/lists/<list>.csv` with `email`, `verification_status` and `verified_on` (the date of the verification).
- `gtm/metric-definitions.md`: which statuses count as verified (`verified_statuses:`).
- `data/suppression.csv` and `data/do-not-contact.csv`: who is never written to.

## Steps

1. Run `node scripts/gtm.mjs require lists-data`. If it refuses, say why and stop: the ICP and the metric definitions must be agreed and the accounts scored first.
2. Find the verifier's status column and its date column. If they are named differently, write a copy of the list with them named `verification_status` and `verified_on`, and say which columns you used. A column called only `status` is never taken as the verification status without asking.
3. Run the gate on the counts in the file: `node scripts/gtm.mjs list-gate data/lists/<list>.csv`. Never take a percentage someone types or a verifier's summary: the share is counted row by row.
4. Read the verdict out:
   - **PASS** at 90.0% or more verified. Short of 100%, it still lists the rows to re-verify before sending.
   - **REFUSED** under 90%, whatever else the list has going for it. Also refused when there is no status or no date to read: no verification data, no send.
   - Rows with no email count as unverified; a verification older than 6 weeks (42 days) counts as unverified (Data age re-checks them).
   - Catch-all addresses never count as verified. Over 15% catch-all, flag it; whether to hold, isolate or drop them is the person's call.
5. Write `work/lists/<list>/verify.md` (verified of total, the share, PASS or REFUSED, the gate's reasons, the date) and `work/lists/<list>/verify-to-reverify.csv` (row_number, email, verification_status, verified_on, why: unverified, catch_all, stale or missing).
6. Refused: prepare the incident for the person with `node scripts/gtm.mjs incident --list <list>` (the D04 receipt, decision blank) and stop. Re-verifying spends credits with an outside verifier, so it is the person's yes.
7. Passed: Data age at the planned send date, then grade the list (`node scripts/gtm.mjs grade <list>`, List grade), then write the send-ready file with `node scripts/gtm.mjs export-list <list>`. Export refuses a list graded below C or under a hard block. It keeps only rows verified in the last 6 weeks and drops everyone on the opt-out or do-not-contact list. Campaign builder works from this export only.
8. Say plainly what a pass does not prove: a "valid" status means the mailbox exists, not that a mail gateway will accept cold mail. Deliverability reads the bounce codes after the send.

## Frontal's rule

- Verification coverage under 90% is a hard stop whatever the list's grade [1] [2] [3].
- Every email is verified before any campaign, with no exceptions [4].
- Coverage counts every row, so a row with no email or no verified status is unverified [5]; no verification column at all blocks the list [6].
- The verified statuses are the source's six values; catch-all spellings never count [7]; catch-all over 15% is flagged [8], and the person decides to hold, isolate or drop them [9].
- Anything verified more than about 6 weeks before the send is re-verified [10].
- A verifier's "valid" does not mean a gateway will accept the mail [11].

[1]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/list-quality-scorecard.md#L29
[2]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/skills/score-list/SKILL.md#L16
[3]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/scripts/score-list.py#L117
[4]: https://github.com/Frontal-so/outbound-skills/blob/fad1a9113873aafecb7f91d703cb8c77d93a98cd/master-skills/cold-email/resources/frameworks/deliverability-guide.md#L324
[5]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/scripts/score-list.py#L109-L113
[6]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/scripts/score-list.py#L121-L124
[7]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/scripts/score-list.py#L33-L35
[8]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/scripts/score-list.py#L201-L202
[9]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/list-quality-scorecard.md#L12
[10]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/deliverability-incident-response.md#L22
[11]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/README.md#L62

The gate itself is code, not prose: `scripts/lib/gates.mjs` (`listGate`), called by `node scripts/gtm.mjs list-gate`. The guard reads the same record and refuses any campaign load or send through a connector for a list that failed, changed since it passed, or holds an opted-out address.

## Output

- `work/lists/<list>/verify.md` and `work/lists/<list>/verify-to-reverify.csv`.
- The gate record in `work/state/gates.json` (written by `node scripts/gtm.mjs` only; the guard refuses any other write there).
- On a pass: `work/exports/<list>.csv`, the only file a campaign is built from.
- On a refusal: the D04 receipt in `work/receipts/`.
- Worked example (fictional practice data): list L1 passes at 93.33% and list L2 is refused at 84.44% on 2026-01-13; [the D04 receipt for L2](../../../examples/practice-company/work/receipts/2026-01-13_D04_incident_l2.md).

## Never

- Never lets a list under 90% go into a campaign, in part or whole: there is no "send the verified part" of a failing list.
- Never computes the share from anything but the rows in the file, and never counts a catch-all, a stale verification or a blank email as verified.
- Never edits the gate record or an export by hand.
- Never runs a paid verifier without the person's yes.
- Cannot stop a file the person uploads to a sending tool by hand, outside Claude Code: say so when it matters.

## Hands over

D04, a data incident (pause, limit or restart), when a list is refused or changes after it passed. The decision is left blank for the person.
