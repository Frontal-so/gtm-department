# Paid search, 2026-03-09

> Practice company: fictional practice data. Not a result, not a benchmark.

Made by the Paid search skill on 2026-03-09 from `data/ads/search-terms.csv` (S1, 2026-02-02 to 2026-03-08), `data/ads/keywords.csv`, `data/ads/negatives.csv`, `data/ads/ads.csv` (S1's weeks to 2026-03-02) and `gtm/metric-definitions.md` (target cost per lead 720 GBP). The search terms add up to S1's ad rows for the same weeks: 1,297 GBP, 182 clicks, 8 leads, 162 GBP a lead.

## Waste: spend, no leads, 3 clicks or more

| Search term | Keyword it matched | Clicks | Spend (GBP) | Drafted negative (match type, scope) | Why |
|---|---|---|---|---|---|
| route planning software free | route planning software (phrase) | 9 | 58 | free (broad, shared) | universal junk |
| route planning software course | route planning software (phrase) | 3 | 20 | course (broad, shared) | universal junk |
| transport planner jobs | transport planning (broad) | 7 | 45 | jobs (broad, shared) | universal junk |
| route planner salary | transport planning (broad) | 4 | 26 | salary (broad, shared) | universal junk |
| what is route optimisation | transport planning (broad) | 6 | 39 | what is (phrase, shared) | research, not buying |
| fleet tracking device | fleet planning tool (broad) | 15 | 110 | tracking (broad, S1) | wrong product: tracking devices, another product |
| gps fleet tracker price | fleet planning tool (broad) | 8 | 61 | tracker (broad, S1) | wrong product: tracking devices, another product |

359 GBP of 1,297 (28%) went to these 7 terms in the period. The shared list already blocks "cheap" and "training".

### The drafted negatives, in the columns of `negatives.csv`

| scope | term | match_type | added_on | reason | Your call |
|---|---|---|---|---|---|
| shared | free | broad | | universal junk | |
| shared | course | broad | | universal junk | |
| shared | jobs | broad | | universal junk | |
| shared | salary | broad | | universal junk | |
| shared | what is | phrase | | research, not buying | |
| S1 | tracking | broad | | wrong product: tracking devices, another product | |
| S1 | tracker | broad | | wrong product: tracking devices, another product | |

"what is" goes on as a phrase negative, so it blocks those words in that order and nothing else. The practice company does not run ads for people still learning about the problem; if it ever does, that negative comes off.

## Winners: converting terms that are not yet keywords

| Search term | Ad group | Leads | Spend (GBP) | Cost per lead | Drafted as | Your call |
|---|---|---|---|---|---|---|
| transport planning software | transport | 1 | 150 | 150 | phrase | |
| delivery slot booking software for wholesalers | transport | 2 | 82 | 41 | exact | |
| fleet planning tool for field engineers | fleet | 1 | 96 | 96 | exact | |

Each is drafted in the ad group it came through, at phrase for a short term and exact for a long one, so it keeps its traffic when the broad keywords are tightened below.

## Intent drift

| Keyword | Terms matched | Spend (GBP) | Leads | Off-meaning terms | Other waste | Recommendation | Your call |
|---|---|---|---|---|---|---|---|
| route planning software (phrase) | 3 | 388 | 2 | none | 2 junk or research terms, in the negatives above | keep | |
| delivery scheduling software (phrase) | 1 | 300 | 2 | none | none | keep | |
| fleet planning tool (broad) | 3 | 267 | 1 | "fleet tracking device", "gps fleet tracker price": 171, no lead | none | tighten to phrase, and the campaign negatives above | |
| transport planning (broad) | 5 | 342 | 3 | none | 3 junk or research terms, in the negatives above | see the keyword list check | |

"fleet planning tool" is broad, and 171 of its 267 GBP went to people looking for a tracking device. Tighten it to phrase and add "tracking" and "tracker" as S1 negatives; the one converting term it brought ("fleet planning tool for field engineers") is drafted as a keyword above.

## The keyword list

- Same keyword at the same match type in two places: none.
- Broad keywords in a campaign with fewer than 30 leads a month: S1 had 6 leads in the weeks starting in February. "fleet planning tool" and "transport planning" are broad: recommend phrase, with the winners above as phrase or exact keywords, until S1 brings 30 or more leads a month.

## Watch

No term with spend and fewer than 3 clicks this period.

## How to read this

The 3-click line and the match-type advice are repeatable rules, not statistical tests: 8 leads in five weeks is too few for anything else. Every change above is drafted for you to make in your search ads; nothing has been changed. Once made, add the rows to `keywords.csv` and `negatives.csv` so the next export shows them.
