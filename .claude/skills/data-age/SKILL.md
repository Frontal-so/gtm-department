---
name: data-age
description: Data age for the Lists & data agent. Reads when each row of a list was last verified and, at the planned send date, flags anything older than 6 weeks (42 days) or with no date for re-verification within 48 hours of the send, then has Verify and List grade run again. Use before every send from a list, and on any list that sat unused.
---

# Data age: old lists re-checked before sending

Tile: **Data age**, "old lists re-checked before sending". Chip: **6 weeks**.
Agent: Lists & data (stage 3). Workspace: the repo root, or the practice company with `--practice` on every command.

Contact data goes stale: people move, mailboxes close. A list verified two months ago is not a verified list. Data age dates every row against the planned send.

## When to use

- Before every send from a list: a new campaign, a restart, a second wave.
- On any list that sat unused for weeks.
- When a campaign's bounces are mostly hard bounces (Deliverability): list age is one of the first things checked.

## Reads

- The list (`data/lists/<list>.csv`): `verified_on` on every row.
- `data/campaigns.csv`: `planned_send_date` for the campaign the list feeds. With no planned send date, ask.

## Steps

1. **Every row carries the date it was last verified.** A row with no date counts as old.
2. **At the planned send date**, anything verified more than 6 weeks (42 days) earlier is stale.
3. **Re-verify the stale rows within 48 hours of the send**: the window opens two days before the planned send date and closes on it. The person runs their outside verifier, or a connected one after their yes.
4. **Keep only the rows that come back verified**, then run Verify and List grade again.
5. **The verdict per list**: fresh (and until which date), or stale with its rows and the re-verify window.
6. Write `data-age.md` and `to-reverify.csv`. The 90% gate already counts a verification older than 42 days as unverified (`scripts/lib/gates.mjs`), so a stale list cannot pass Verify; Data age says which rows and by when.

## Frontal's rule

- A row verified more than about 6 weeks before the send is verified again in the 48 hours before it, and only rows that come back verified stay [1].
- A campaign over 2% bounces sends its list back to List grade [2].

[1]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/deliverability-incident-response.md#L22
[2]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/list-quality-scorecard.md#L34

## Output

- `work/lists/<list>/data-age.md`: rows, the oldest verification, the stale count, and the verdict with its window.
- `work/lists/<list>/to-reverify.csv`: each stale row with its age at the send and the window.
- Worked example (fictional practice data): [list L1 for campaign C1](../../../examples/practice-company/work/lists/L1/data-age.md): at the planned send of 2026-01-19, 4 of 240 rows were verified more than 6 weeks earlier, to re-verify between 2026-01-17 and 2026-01-19; [list L4 for C4](../../../examples/practice-company/work/lists/L4/data-age.md) is fresh until 2026-03-24.

## Never

- Never treats a row with no date as fresh.
- Never re-verifies through a paid tool without the person's yes.
- Never sends on a stale list: the re-verify comes first.

## Hands over

None as a receipt. Stale rows go to the person's verifier; then Verify and List grade run again. A data incident that stops a list is D04 (Verify and Deliverability prepare it).
