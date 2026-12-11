# List grade: L2b

> Practice company: fictional practice data. Not a result, not a benchmark.

File: `data/lists/L2b.csv` (90 rows). Graded on 2026-01-20 with `node scripts/gtm.mjs grade`.

**Grade: A (97 of 100)**, 8 of 9 checks scored.

Under 100 rows: the shares are weak evidence; read the list by eye as well.

| Check | Score | Detail |
|---|---|---|
| 1. Verification coverage (counts double) | 87 | 93.3% verified in the last 42 days (84 of 90) |
| 2. Duplicate emails | 100 | 0 duplicates (0.0%) |
| 3. Company concentration | 100 | 0 companies above the cap of 3 (0 rows over) |
| 4. Title match | 100 | 100.0% of titles match Title accept |
| 5. Junk titles | 100 | 0 rows (0.0%) |
| 6. Risky addresses | 100 | 0 role mailboxes (0.0%), 2 catch-all or risky (2.2%) |
| 7. Industry fit (counts double) | 100 | 100.0% in the industries gtm/icp.md lists |
| 8. Name quality | 100 | 100.0% have a clean first and last name |
| 9. Gateway share | unknown | unknown: fill the gateway column (yes or no) from your verifier or a mail-record lookup |

## Hard blocks

None.

## Top issues

1. Gateway status unknown: mark each row yes or no before sending.

## The rule

Below C, the list does not go out: fix the top issues and grade again, aiming for B or better. A hard block stops the list whatever the grade.
