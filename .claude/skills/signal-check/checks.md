# Signal check: the twelve checks

Reference for the Signal check skill. These are the twelve checks for qualifying an intent signal before anyone writes to the account, in order. Each has its inputs and a pass, fail or unknown result; in the output, a check that cannot be answered shows the words in its Unknown column, and counts as unknown.

| # | Check | Inputs | Pass | Fail | Unknown |
|---|---|---|---|---|---|
| 1 | **Fit.** Score the company before you look at the signal. | Four ICP fields from `gtm/icp.md` (industry, size band, regions, one must-have), answered from the company's own pages with a quoted reason; hand-set overrides in `data/accounts.csv` beat estimates | All four pass | Any one fails: the account is suppressed, naming the field. Miss one, suppress. | Not yet profiled, or a field unknown with none failing: the account holds, never suppressed |
| 2 | **Person.** Name the one person who gets the email. | The account's pages; `work/market-icp/buying-group.csv`; the type's title (signal-types.md) | Named: the most senior title that owns the problem, five words at most, with a name the pages give (15 points) | None: this check never stops an account. A missing name scores the title-only 8 points instead | Title only: no name on the pages, so the type's default title from Title accept stands in (8 points) |
| 3 | **Signal.** One row per event with its date and a source link. | `work/signals/signals.csv` | A row with a quote, a date, a URL, the announced flag and a confidence, where the change shows the type's evidence | The change does not show the type's evidence: no row is written, and the account has no signal from it | A row missing its quote, date or URL: kept for the person to complete, never counted as fresh until it is |
| 4 | **Source.** Announced or watched. | The row's `announced` flag | Announced: the company published it, and it may be quoted | None: a watched signal still counts toward the status; it only never reaches the message | Watched (your analytics or CRM): it ranks the account, but only announced facts become the opener. No fresh signal at all: "none" |
| 5 | **Age.** Check it every morning. | The type's window (signal-types.md); the event date, else the found date | Inside the window, day 0 to the window's last day included; a job change from day 14 to day 60 in the new role | Past the window. A posting already older than 21 days when first seen is not reported. A job change under 14 days in the role is too early: watch it, and it counts from day 14 | No date on the page: age counts from the day it was found, and the row says so |
| 6 | **Match.** Who did your tool match a visit to? | `data/site-visits.csv`, if you supply one | Never "pass" in this repo: a matched visit stays a watched signal, because the match itself cannot be checked here | None: a visit with no match is simply not counted | Without a site-visit export: "no site-visit source yet". With one: watched, and the visitor unverified unless your tool names them |
| 7 | **Reach.** Verify an email or phone before you score. | Verify's results (Lists & data) | Verified | Verify marks it invalid: no reach. It holds the account only when you turn on "reach required" (gate 5) | Unknown until Verify has run. Does not block by default; if you turn on "reach required", unverified holds |
| 8 | **Score.** Pass or fail on fit, intent, recency and reach, then rank warmest first. | Checks 1 to 7 | Act, with a score and its parts (below) | A gate stops it first (suppress or hold, below): no score is written | None: the gates settle every account, so an unknown input ends as hold through gates 3 to 5 |
| 9 | **Who else has it.** Assume every rival saw it the day you did. | The found date and the check date | The act row is made the morning the signal was found | A found signal waited a run | No found date |
| 10 | **Timing.** Act while the shortlist is forming. | Checks 1, 4 and 5 | An announced signal inside its window on a fit account | "Not to act": fit fails, or no announced signal is inside its window | Fit unknown, or the only fresh signal is watched: not now, and the row holds |
| 11 | **Opener.** Lead with the announced fact. | The first announced acting signal | Its evidence quote. Draft three versions from it; the person edits one | None: a hold or suppress row has no opener, by design | No announced fact: the opener is left empty and the row says so |
| 12 | **Status.** Act, hold or suppress, with one owner. | Checks 1 to 11 | One status, a one-line reason, and one owner (the person who owns the segment) | None: every account ends on one of the three statuses | No owner for the segment in `gtm/decision-rights.md`: the row says "owner not set" and the person names one |

`work/signals/signal-check.csv` carries all twelve results per account (columns `1_fit` to `12_status`), plus the score's parts, the reason and the owner.

## The gates for check 8, in this order

1. Fit fails: **suppress**.
2. A layoff inside 90 days: **hold**, whatever else is firing (Layoff hold).
3. No fresh signal that is not a hold: **hold** ("no fresh signal", or "signals past their window").
4. Fit unknown: **hold**.
5. Reach required and not verified: **hold**.
6. Otherwise: **act**.

## The act score (100 points)

Score = fit 40 + person (15 named, 8 title only) + recency 18 x (1 minus the freshest signal's age over the lead signal's window, not below 0) + the lead type's prior (0 to 16) + 11 when two source families stack.

Keep the weights for 30 days of sends before changing any of them.
