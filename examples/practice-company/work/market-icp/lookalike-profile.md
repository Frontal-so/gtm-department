# Lookalikes: the shape of the best customers

> Practice company: fictional practice data. Not a result, not a benchmark.

Made by the Lookalikes skill on 2026-01-07 from `data/customers.csv`, `data/candidates.csv` and `gtm/icp.md`. Value measure: deal value (the practice owner's choice). The practice company has 12 customers, so all 12 are the top group (the method asks for 10 to 20).

## What the top 12 share

| Attribute | The top customers | Shared by all? | Drives matching? |
|---|---|---|---|
| Industry | logistics and transport 5, wholesale distribution 4, field services 3 | all in the three segments | yes: one of the three |
| Size | 260 to 1,400 employees | a range | yes: inside the range |
| Country | United Kingdom 12 | yes | yes |
| Tools | planning spreadsheets 12, a CRM 12, an accounting system 11 | yes (planning spreadsheets, a CRM) | yes: planning spreadsheets |
| Funding stage | private 12 | yes | yes |

Sites are not in the candidates export, so the strongest pattern in won deals (five or more sites) cannot be matched here: ask for it before any candidate is added.

## The candidates, ranked

15 candidates from `data/candidates.csv` (the practice owner's export, each with the page it was read from and the date). None is a customer, an account already listed, an open deal or a reject. Each is scored as a count of matched attributes; a blank cell is unknown, not a miss, and is asked about. Only planning spreadsheets is matched among the tools, because the candidates' export names one tool each.

| Rank | Company | Score | Missed | Unknown |
|---|---|---|---|---|
| 1 | Practice Candidate K05 | 5 of 5 | (none) | (none) |
| 2 | Practice Candidate K09 | 5 of 5 | (none) | (none) |
| 3 | Practice Candidate K03 | 4 of 5 | (none) | tools |
| 4 | Practice Candidate K04 | 4 of 5 | (none) | tools |
| 5 | Practice Candidate K15 | 4 of 5 | (none) | tools |
| 6 | Practice Candidate K01 | 4 of 5 | funding stage (investor-backed) | (none) |
| 7 | Practice Candidate K13 | 4 of 5 | size (150 employees) | (none) |
| 8 | Practice Candidate K07 | 3 of 5 | size (75 employees) | tools |
| 9 | Practice Candidate K08 | 3 of 5 | industry (facilities management) | tools |
| 10 | Practice Candidate K12 | 3 of 5 | country (Ireland) | tools |
| 11 | Practice Candidate K02 | 3 of 5 | size (180 employees); tools (a job management system) | (none) |
| 12 | Practice Candidate K06 | 3 of 5 | tools (a job management system); funding stage (investor-backed) | (none) |
| 13 | Practice Candidate K10 | 3 of 5 | size (3,100 employees); tools (a job management system) | (none) |
| 14 | Practice Candidate K14 | 3 of 5 | country (France); tools (a job management system) | (none) |
| 15 | Practice Candidate K11 | 2 of 5 | size (230 employees); funding stage (investor-backed) | tools |

Adding a candidate to `data/accounts.csv` is the practice owner's call; Account scoring then scores it with the agreed model.
