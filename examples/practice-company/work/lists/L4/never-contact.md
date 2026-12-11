# Never contact: list L4

> Practice company: fictional practice data. Not a result, not a benchmark.

Made by the Never contact skill on 2026-02-09, before any enrichment, on `raw-export.csv` (226 rows). Accounts matched on domain, people on email.

- Kept: 218. Excluded: 8, each in `excluded.csv` with its reason:
  - company on do-not-contact: customer: 2
  - company on do-not-contact: open deal: 1
  - company on do-not-contact: competitor: 1
  - opted out: 1
  - hard bounce on an earlier send: 1
  - role mailbox, not a person: 1
  - title reject in gtm/icp.md: "Project Manager" is a false friend: 1

## The six lists, as of 2026-02-09

| List | File | Rows in force | Refresh rhythm | Last row added |
|---|---|---|---|---|
| Opt-outs | `data/suppression.csv` | 6 | the same day | 2026-02-05 |
| Do not contact (people) | `data/do-not-contact.csv` | 15 | on change | 2026-02-05 |
| Customers, by domain | `data/do-not-contact.csv` (customer rows), `data/customers.csv` | 13 | weekly | 2026-01-28 |
| Accounts in an open deal | `data/do-not-contact.csv` (open deal rows), `data/deals.csv` | 13 | before each campaign | 2026-02-09 |
| Competitors and partners | `data/do-not-contact.csv` | 2 | quarterly | 2026-01-05 |
| Hard bounces | `data/bounces.csv` (hard rows) | 22 | after each send | 2026-02-06 |

None of the six files is missing. Whether each was refreshed on its rhythm is its owner's to confirm: a file only shows when a row was last added. Opt-outs and do-not-contact always win: nothing puts those people back. Runs again just before the copy is written.
