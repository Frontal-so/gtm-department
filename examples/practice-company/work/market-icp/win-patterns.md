# Win patterns: what the best deals share

> Practice company: fictional practice data. Not a result, not a benchmark.

Made by the Win patterns skill on 2026-04-06 from `data/deals.csv`, `data/deal-contacts.csv`, `data/accounts.csv` and `data/customers.csv`: every deal closed up to 2026-04-05, 16 won and 12 lost. That is fewer than the 20 to 50 of each the analysis asks for, so every pattern below is a hypothesis to check against the next quarter's deals, and a pattern that shows up together with another is not proof that one causes the other.

## The core question

What do the best deals have in common that the worst deals do not?

## Deal profile

| People on the deal | Won | Lost | Win rate | Avg won deal | Avg cycle of wins (days) |
|---|---|---|---|---|---|
| 1 person | 0 | 5 | 0% | (none) | (none) |
| 2 people | 1 | 7 | 13% | 18,000 | 102 |
| 3 people | 14 | 0 | 100% | 35,857 | 112 |
| 4 people | 1 | 0 | 100% | 60,000 | 142 |

| Source channel | Won | Lost | Win rate | Avg won deal | Avg cycle of wins (days) |
|---|---|---|---|---|---|
| inbound | 12 | 11 | 52% | 37,750 | 113 |
| outbound | 3 | 1 | 75% | 27,333 | 110 |
| event | 1 | 0 | 100% | 45,000 | 114 |
| referral | 0 | 0 | n/a | (none) | (none) |

- Deal size: won deals average 36,250, lost deals 24,417.
- Sales cycle: won deals took 113 days on average from creation to close (shortest 102, longest 142); lost deals 100 days. No deal closed in under 30 days.
- Number of touches: not in the export. Ask for it before the next review, or read `data/touches.csv` once it covers deals.

## Account profile

| Segment | Won | Lost | Win rate | Avg won deal | Avg cycle of wins (days) |
|---|---|---|---|---|---|
| logistics | 6 | 4 | 60% | 40,333 | 111 |
| field-services | 4 | 6 | 40% | 18,250 | 108 |
| wholesale | 6 | 2 | 75% | 44,167 | 118 |

| Sites | Won | Lost | Win rate | Avg won deal | Avg cycle of wins (days) |
|---|---|---|---|---|---|
| 1 or 2 sites | 0 | 2 | 0% | (none) | (none) |
| 3 or 4 sites | 0 | 2 | 0% | (none) | (none) |
| 5 to 9 sites | 9 | 4 | 69% | 31,000 | 112 |
| 10 or more sites | 7 | 4 | 64% | 43,000 | 113 |
| unknown | 0 | 0 | n/a | (none) | (none) |

| Company size | Won | Lost | Win rate | Avg won deal | Avg cycle of wins (days) |
|---|---|---|---|---|---|
| under 200 | 0 | 2 | 0% | (none) | (none) |
| 200 to 499 | 5 | 3 | 63% | 20,600 | 108 |
| 500 to 999 | 7 | 4 | 64% | 40,286 | 111 |
| 1,000 or more | 4 | 3 | 57% | 48,750 | 121 |
| unknown | 0 | 0 | n/a | (none) | (none) |

- Trigger event: not recorded on closed deals. The events file starts in 2026; Signals can tag the trigger on new deals from now on.

## Stakeholders

- Champion (started it or ran it day to day) on won deals: Head of Operations (6), Head of Service (4), Head of Logistics (6).
- Economic buyer (signed) on won deals: Operations Director (16).

## Loss patterns

| Loss reason | Deals | Avg deal size | Could it have been prevented? How |
|---|---|---|---|
| Bad fit found late | 3 (F017, F008, F022) | 13,667 | Qualify size (sites, and people per site) before the demo |
| Budget not approved | 2 (F002, W012) | 30,000 | Reach the economic buyer earlier; a cost case on their numbers |
| Champion left the company | 1 (L031) | 36,000 | Several people on the deal from the first weeks |
| Timing: pushed out | 1 (F026) | 20,000 | Come back at the date they named |
| Went with an alternative | 1 (L015) | 28,000 | Address the alternative earlier, from facts |
| No decision or status quo | 1 (L033) | 35,000 | Qualify the pain up front; show planners keeping control |
| Built it in-house | 1 (W025) | 33,000 | Show the hidden cost of building and running it |
| Product gap | 1 (L048) | 30,000 | Fixed since: the scanner link is live from 2026-02-10 (F7) |
| Requirements changed | 1 (F030) | 10,000 | Hard to prevent; watch for restructuring news |

## Deal size

- Top quarter of wins (4 deals): segments wholesale 3, logistics 1; average 1,145 employees and 11 sites; 3 people on the deal; average 52,500.
- Bottom quarter of wins (4 deals): segments field-services 4; average 325 employees and 9 sites; 3 people on the deal; average 18,250.

## The ideal deal, as this data draws it

- Company: five or more sites, in any of the three segments (no win had fewer); logistics and wholesale win more often and larger than field services.
- People: 15 of 16 wins had three or more people on the deal, against 0 of 12 losses. The champion is a head of operations, logistics or service; an operations director signs.
- Deal: around 36,250, about 113 days from creation to close.
- Red flags: one or two people on the deal after the demo; fewer than five sites; the person running the trial is the only contact.
- Green flags: three or more people involved by the proposal; an operations director in a call before the proposal.

## Back into outbound and the ICP (for the practice owner to decide)

| Pattern | Possible action |
|---|---|
| 15 of 16 wins had three or more people on the deal; no loss did | Multi-thread from the first meeting (Buying group map; Single-threaded in Deals) |
| 4 of 12 losses were firms with fewer than five sites (F017, F026, F008, L048); no win was | Consider raising the ICP's site must-have from two sites to five (ICP rules; an edit to `gtm/icp.md` asks first) |
| Inbound produces most wins and most losses | Read the outbound result again once this quarter's outbound deals close |
| One loss came from a product gap that is now fixed | Lost deals may go back to Deal L048 (D10 is the person's call) |

Next: a monthly look at new wins and losses; the full analysis each quarter, on the last 50 or more closed deals once there are that many.
