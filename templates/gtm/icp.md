# ICP: who we sell to

Every agent reads this file. Market & ICP drafts it with you (ICP rules, Buying group map, Account scoring); you change it and you agree it with `node scripts/gtm.mjs agree icp`. Until it is agreed, no contact list, campaign or ad work starts. Any later edit asks you first and voids the agreement until you agree it again.

A field still marked "(to fill)" stops the agreement. See `examples/practice-company/gtm/icp.md` for a filled one (fictional practice data).

## Offer

(to fill: one paragraph from `data/offer.md`: what you sell, to whom, and how it is bought)

## Segments

One row per segment. The segment name is the one every file uses (`segment` in `data/accounts.csv`, `data/campaigns.csv` and `data/deals.csv`).

| Segment | Who | Size band (people) | Motion | The problem it solves |
|---|---|---|---|---|
| (to fill) | (to fill) | (to fill) | (to fill: outbound, inbound, events, partners) | (to fill) |

## Company accept

One rule per line, each with its reason.

- (to fill)

## Company reject

One rule per line, each with its reason. An excluded industry disqualifies outright; it is not a low score. Customers, open deals, competitors and partners belong in `data/do-not-contact.csv` as well.

- (to fill)

## Title accept

Exact titles or parts of titles (any case) per buying role, so a list can be checked against them.

| Buying role | Titles that match (substring, any case) |
|---|---|
| economic buyer | (to fill) |
| champion | (to fill) |
| technical evaluator | (to fill) |
| end user | (to fill) |

## Title reject

- intern, assistant, coordinator, student, trainee, part-time, retired, aspiring, freelance, volunteer
- False friends: (to fill: titles that look right and are not, at your buyers, or write "none")

## List checks

Read by List grade (`node scripts/gtm.mjs grade`) before any list goes out, with Title accept above.

- Industries a list may hold: (to fill: the industry values your lists use, comma-separated)
- Regulated industries (rows behind a mail security gateway are sent apart): (to fill, or write "none")

## Buying-group roles

Drafted by Buying group map from your won deals; the order you approach each role and how many contacts a cold list may take per company (never more than 3: Buying group map's rule, cited there).

(to fill)

## Scoring model

Drafted by Account scoring with you, then calibrated on a hand-scored sample before the full run. Four to six evidence groups, 80 to 100 points in all (Account scoring's rule, cited there). Unknown data scores a few points, never zero. An excluded industry scores minus 100 and is disqualified.

| Group | Ladder | Most |
|---|---|---|
| (to fill) | (to fill) | (to fill) |

Tiers: (to fill: the cut-offs, such as 65 and over Tier 1; 50 to 64 Tier 2; 35 to 49 Tier 3; under 35 disqualified, do not send)

## Fit fields

The four fields Signal check reads before any signal counts.

- Industry: (to fill)
- Size band: (to fill)
- Regions: (to fill)
- Must-have: (to fill)

## Fit score

What ICP fit scores one account against after a call: 0 to 100, 30 points from the account and 70 from what the call showed, plus or minus up to 10 for context (ICP fit's rule, cited there). Any hard gate blocks the account whatever the points. Until you fill these, ICP fit asks you for them.

- From the account, 30 points: (blank: your criteria and their points; the starting split is your industry 10, your size band 5 and your own measure of maturity 15, with its ladder)
- From the call, 70 points: (blank: what a good call shows, with points and a ladder for each; one starting criterion is readiness, 20: scaling something that already works 20, replacing manual work 15, replacing something that failed 10, only looking 0)
- Context, plus or minus 10: (blank: what adds and what takes away)
- Hard gates: (blank: the deal-killers that block an account whatever its score; your Company reject rules count already)
- Calls: 70 and over keep (put it first); 50 to 69 keep; 35 to 49 nurture; under 35 pass; any hard gate blocked.
