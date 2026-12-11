# List grade: the nine checks

Reference for the List grade skill. `node scripts/gtm.mjs grade <list>` runs everything below (`scripts/lib/grade.mjs`, ported from Frontal's list scorecard script) and writes `work/lists/<list>/scorecard.md`. This page says, for each check, which column the command reads, how it turns a share into points, the line the scorecard prints when the check is off, and what an unknown needs from you.

## How a share becomes points

Most checks measure a "bad" share of rows and score it on a straight line: 100 points while the bad share is at or under the first figure, 0 at or over the second, and a straight line between. "2% to 20%" below means 100 at 2% or less, 0 at 20% or more.

## The checks, as the command runs them

| # | Check | Column it reads | Points | The scorecard line when it is off | With no data |
|---|---|---|---|---|---|
| 1 | Verification coverage, weight 2 | `verification_status` and `verified_on` (Verify's output) | 100 minus twice the shortfall from 100%, counting only statuses `gtm/metric-definitions.md` calls verified and checked in the last 42 days (95% scores 90) | "Only N% verified in the last 42 days: re-verify before any send (90% or stop)." | Unknown, and the list is stopped: "the list cannot go out until it is verified" |
| 2 | Duplicate emails | `email`, lower-cased and trimmed | 1% to 10% | "N duplicate emails: run Dedupe before upload." | Scored on the emails that are there |
| 3 | Company concentration | `company_domain`, else the email's domain | rows above 3 a company, over all rows: 2% to 20% | "Over the cap of 3 a company: the three worst as `domain xN`. Run Company cap." | Rows with no domain are left out of the count |
| 4 | Title match, against Title accept in `gtm/icp.md` | `title` | 100 when 80% or more of titles match, 50 from 40%, else 0 | "Title drift: only N% match Title accept in gtm/icp.md. Tighten the search." | Unknown until Title accept is filled, or with no title column |
| 5 | Junk titles | `title` | 2% to 10% | "N junk titles (intern, assistant and the like): filter by seniority." | Unknown with no title column |
| 6 | Risky addresses | `email` (the part before the @) and `verification_status` | role mailboxes plus catch-all or risky results: 5% to 30% | "N role mailboxes (info@, sales@ and the like): drop them from cold sends." Over 15% catch-all: "resolve or send apart." | Without a verifier column, the catch-all share is not counted and the line says so |
| 7 | Industry fit, weight 2 | `industry`, against "Industries a list may hold" in `gtm/icp.md` | full marks when 80% of rows are in a listed industry, scaled down below that | "N% of rows outside the listed industries." | Unknown until the industries are filled, or with no industry column |
| 8 | Name quality | `first_name` and `last_name` | 100 when 95% or more are clean (both present, not a placeholder such as "admin" or "test", not an address, not all capitals), else the share itself | "N rows with a missing or suspect name: fix them before writing first lines." | Unknown with no name columns |
| 9 | Gateway share | `gateway`, yes or no, filled from your own verifier or a mail-record lookup | 10% to 50% | "N rows behind a mail security gateway: send them apart or last, never mixed in." | Unknown, and the scorecard asks you to mark each row yes or no before sending |

The scorecard lines are advice for the person and the skills that fix lists: a send, a split or a load they mention is the person's step, never the command's.

The junk-title words the command matches: intern, assistant, coordinator, student, trainee, part-time, retired, aspiring, freelance, volunteer. The role mailboxes: info, contact, hello, admin, office, sales, support, team, hr, jobs, careers, enquiries, inquiries, mail, hq.

## From the average to what the repo does

The average is weighted (checks 1 and 7 count twice) and taken over the checks that could be scored. The letter follows the average: A at 90 or more, B at 80, C at 70, D at 60, F below 60.

- **A or B**: the list may go to `node scripts/gtm.mjs export-list`. B or better is the target.
- **C**: the list may be exported (the tile's line: below C blocks), but the scorecard's top issues come first; fix them and grade again, aiming for B.
- **D or F**: blocked. The command exits refused (exit 2) and `export-list` refuses the same list.

## Two stops that ignore the average

- Fewer than 90% of rows verified in the last 42 days, or no verification data at all: the same rule as Verify's gate.
- Rows behind a gateway mixed into a list for an industry under "Regulated industries" in `gtm/icp.md`: the person splits them into a list of their own first.

## Unknown, and small lists

An unscored check never counts as a pass: the scorecard names what it needs and prints "N of 9 checks scored". With fewer than about 100 rows, the command warns that the shares are weak evidence; read that list by eye as well.
