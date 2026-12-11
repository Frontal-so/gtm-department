# ICP: who we sell to

> Practice company: fictional practice data. Not a result, not a benchmark.

Every agent reads this file. Market & ICP drafted it with the practice owner (ICP rules, Buying group map, Account scoring), and the practice owner agreed it with `node scripts/gtm.mjs agree icp` on 2026-01-06. Any later edit asks first and voids the agreement until it is agreed again; until then no contact list, campaign or ad work starts.

## Offer

The practice company sells scheduling and dispatch software to firms with people and vehicles working away from the office. One annual subscription per site group.

## Segments

| Segment | Who | Size band (people) | Motion | The problem it solves |
|---|---|---|---|---|
| logistics | Logistics and transport operators | 200 to 1,000 | outbound | Planners rebuild the day's routes by hand when a driver or a slot changes |
| field-services | Field service firms (installers, maintenance, inspection) | 100 to 500 | outbound | Engineers arrive without the part or the job history |
| wholesale | Wholesale distributors with their own delivery fleet | 200 to 2,000 | outbound and events | Delivery windows are promised before the fleet is planned |

## Company accept

- Industry is logistics and transport, field services, or wholesale distribution with an own fleet (one of the three segments).
- Headcount inside the segment's size band.
- Two or more operating sites or depots.
- Based in the United Kingdom or Ireland.

## Company reject

- Outside every segment's size band (too small to need planning software, or too large for one subscription).
- Staffing agencies and public bodies (excluded industries: they disqualify outright, they are not a low score).
- Current customers and accounts with an open deal (Never contact holds them).
- Competitors and partners (listed in `data/do-not-contact.csv`).

## Title accept

| Buying role | Titles that match (substring, any case) |
|---|---|
| economic buyer | chief operating officer, coo, operations director, managing director |
| champion | head of operations, operations manager, head of transport, head of service |
| technical evaluator | head of it, systems manager, it manager |
| end user | transport manager, fleet manager, service manager, planner, dispatcher |

## Title reject

- intern, assistant, coordinator, student, trainee, part-time, retired, aspiring, freelance, volunteer
- False friends named by the person: "project manager" (a construction role at most of these firms), "account manager" (sales, not operations)

## List checks

Read by List grade (`node scripts/gtm.mjs grade`) before any list goes out, with Title accept above.

- Industries a list may hold: logistics and transport, field services, wholesale distribution
- Regulated industries (rows behind a mail security gateway are sent apart): none

## Buying-group roles

Champion first; the economic buyer once the champion is warm; the evaluator at the trial; end users through product material; a blocker early, by answering their concerns. A cold list takes at most 3 contacts per company.

## Scoring model

Five evidence groups, 100 points in all. Unknown data scores 4 points, never zero. An excluded industry scores minus 100 and is disqualified.

| Group | Ladder | Most |
|---|---|---|
| Size (headcount) | inside the segment band 25; within 100 people of the band, or up to 5,000, 15 (not below 50); 50 to 99 people 5; under 50 people 0 | 25 |
| Industry | core (the three segments) 15; adjacent (manufacturing, facilities management) 10; any other 5; unknown 5 | 15 |
| Sites | 10 or more 30; 5 to 9 20; 2 to 4 10; one 0 | 30 |
| Revenue (GBP) | 20M to 200M 20; 10M to 20M or 200M to 500M 10; any other 5 | 20 |
| Ownership | private or investor-backed 10; listed 5 | 10 |

Tiers: 65 and over Tier 1; 50 to 64 Tier 2; 35 to 49 Tier 3; under 35 disqualified (do not send).

## Fit fields

- Industry: the three segments above.
- Size band: per segment, above.
- Regions: United Kingdom, Ireland.
- Must-have: two or more operating sites.

## Fit score

- From the account, 30 points: industry, one of the three segments 10, anything else 0; employees in the segment's band 5, within a fifth of it 2, further 0; operating sites, 3 or more 15, 2 sites 5, 1 site 0.
- From the call, 70 points: the problem in their own words, with a cost or a count 25, without one 12, only implied 5, not said 0; readiness, scaling something that already works 20, replacing manual work 15, replacing something that failed 10, only looking 0; who decides, named and in the conversation 15, named 8, unknown 0; a date or a trigger, dated 10, a season or a quarter 5, none 0.
- Context, plus or minus 10: plus 5 for a fresh signal (Signals), plus 5 for a past champion now at the account; minus 5 for a system change they want to finish first, minus 5 for one site closing.
- Hard gates: a Company reject rule; a single operating site; on the do-not-contact list.
- Calls: 70 and over keep (put it first); 50 to 69 keep; 35 to 49 nurture; under 35 pass; any hard gate blocked.
