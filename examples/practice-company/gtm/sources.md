# Sources: where the figures come from

> Practice company: fictional practice data. Not a result, not a benchmark.

The practice company's own list of the reports, exports and pages the agents may read. A figure in a memo or a receipt names its source and the date it was read. This example ships no outside research figure and no benchmark: every number in it is made up for practice.

| Source | What it holds | Used for | Where (path or link) | Read on | Who may see it |
|---|---|---|---|---|---|
| Practice CRM export | deals, deal contacts, customers, known contacts, the funnel report | Market & ICP, Deals, Reporting & ops | `data/deals.csv`, `data/deal-contacts.csv`, `data/customers.csv`, `data/contacts.csv`, `data/funnel-rates.csv` | 2026-04-06 (deals); 2026-01-05 (the rest) | internal |
| Practice sending tool export | daily sends, bounces, replies, mailboxes, placement tests | Outbound, Replies & meetings, Reporting & ops | `data/sends.csv`, `data/bounces.csv`, `data/replies.csv`, `data/mailboxes.csv`, `data/placement.csv` | 2026-04-06 | internal |
| Practice verifier results | verification status per contact | Lists & data | `data/lists/` | 2026-02-11 (latest) | internal |
| Practice website analytics export | visits by company | Signals | `data/site-visits.csv` | 2026-03-17 | internal |
| Account pages (careers, news, locations) | hiring, funding, leaders, layoffs, sites | Signals | the links in `data/accounts.csv` and `data/events.csv` | the `found_on` date of each event | public pages; approved for external use |
| Customer review calls | measured results and quotes | Content & ads | `data/proof-points.csv` | 2026-01-20 (latest) | internal; external only as each claim's permissions allow |
