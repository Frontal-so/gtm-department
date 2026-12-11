# Inbox test, 2026-02-04

> Practice company: fictional practice data. Not a result, not a benchmark.

Made by the Inbox test skill from `data/placement.csv`: sender group "mailboxes 1 to 4", 40 seed mailboxes ("practice seed set").

- Inbox 30, spam 8, other 2: **75.0% in the inbox**.
- Verdict: **PAUSE**. Below 80%: the report drafts the pause; the person pauses the sender group in their tool before more mail goes out, and the case goes through Deliverability (`incident.md`). A pause for placement is the person's call: the standing pause covers bounces over 5% only. The pause is drafted below; the result goes into a D04 receipt (`node scripts/gtm.mjs incident`) for the person to decide.
- Diagnosis band: between 70% and 85%: check the sending setup and the copy.
- Since the last test (2026-01-16, 87.5%): 19 days. The rule is weekly, monthly at the least; these tests ran every 19 days.

## Draft for the person: pause

Pause sending from "mailboxes 1 to 4" in your sending tool, keep replies flowing, and test again after the fix. Ramp back only above 85% (test again at day 14).
