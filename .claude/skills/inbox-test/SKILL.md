---
name: inbox-test
description: Inbox test for the Outbound agent. Plans and reads a placement test every week on the highest-volume sender group (inbox over seed mailboxes), gives a verdict (90% or more green, 80 to 90% fix the loudest trigger this week, below 80% pause), drafts the pause for the person, and raises D04 when placement fails. Use every week while campaigns are sending, and after any deliverability fix.
---

# Inbox test: placement checked every week

Tile: **Inbox test**, "placement checked every week". Chip: **80% or pause**.
Agent: Outbound (stage 4). Workspace: the repo root, or the practice company with `--practice` on every command.

A bounce shows; a message in the spam folder does not. A placement test sends to a set of seed mailboxes and counts where the mail lands, so a quiet drop in replies can be told apart from a weak message.

## When to use

- Every week while any campaign is sending: weekly, and monthly at the very least.
- After a deliverability fix: test again at day 14 before ramping back.
- When replies fall sharply: placement is one of the first things Deliverability's `incident.md` reads.

## Reads

- `data/placement.csv`: per test, the date, the sender group, the seed group, seeds, inbox, spam, other. The person runs the test with a seed-mailbox testing service or their own test mailboxes.
- `data/mailboxes.csv`: the sender groups and their volume.

## Steps

1. **Plan the test**: the highest-volume active sender group, and which seed mailboxes. Write the plan for the person; this repo names no testing service.
2. **Inbox share** = inbox over seeds, from the counts.
3. **The verdict**, from the inbox share:

   | Inbox share | Verdict in the report | What follows, and whose it is |
   |---|---|---|
   | 90% or more | green | Nothing; the next test as planned. |
   | 80% to under 90% | fix this week | Spam scan reads the live versions for the loudest trigger; the person changes the copy. |
   | **below 80%** (80.0% exactly does not) | **pause** | The report drafts the pause; the person pauses the sender group in their tool before more mail goes out, and the case goes through Deliverability's `incident.md`. |

4. **Read the share against the replies**: under 70% the sending setup is the problem; over 85% with weak replies, look at the copy and the targeting instead.
5. **Below 80%**: raise D04 with `node scripts/gtm.mjs receipt <spec.json>` (id D04, from `templates/receipts/D04-incident.md`; `incident` covers bounce and list incidents only). The standing pause covers bounces over 5% only, so a pause for placement is always the person's call.
6. **After a fix**: the person tests again at day 14; the report recommends ramping back only above 85%, and the ramp is theirs.
7. Write `work/outbound/inbox-test-<date>.md`: the counts, the share, the verdict, the action and the owner, and how many days since the last test.

## Frontal's rule

- Placement is tested every week, and never less than once a month [1].
- Three bands on the inbox share: 90% and over is green, 80 to 90% means one fix this week, under 80% means a pause before more mail goes out [2].
- Under 70% points at the sending setup and over 85% at the copy or the targeting [3]; after a fix, test again on day 14 and ramp back only above 85% [4].

[1]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/weekly-rhythm.md#L15
[2]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/weekly-rhythm.md#L39-L41
[3]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/deliverability-incident-response.md#L17
[4]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/deliverability-incident-response.md#L18

## Output

- `work/outbound/inbox-test-<date>.md`: per test, the verdict, the action, the owner, and a pause draft below 80%.
- A D04 receipt when placement falls below 80%.
- Worked example (fictional practice data): the practice company's four tests: [2026-01-16](../../../examples/practice-company/work/outbound/inbox-test-2026-01-16.md) at 87.5% (fix this week); [2026-02-04](../../../examples/practice-company/work/outbound/inbox-test-2026-02-04.md) at 75.0% (pause, drafted for the person); [2026-02-18](../../../examples/practice-company/work/outbound/inbox-test-2026-02-18.md) at 90.0% (green, ramping back allowed); [2026-03-04](../../../examples/practice-company/work/outbound/inbox-test-2026-03-04.md) at 85.0% (fix this week). The tests ran every two weeks or so, not weekly: the reports say so.

## Never

- Never pauses a sender group or a campaign on its own for placement: it drafts the pause and asks.
- Never names or picks a testing service for the person.
- Never recommends ramping volume back up below 85%, and never changes volume itself.

## Hands over

D04 (a placement failure: pause, limit or restart), with Deliverability's evidence, when a test falls below 80%.
