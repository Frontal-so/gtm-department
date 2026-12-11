# Next campaign: the play menu

Reference for the [Next campaign](SKILL.md) skill, whose sources it uses. Frontal's play catalogue, kept where a play works from data you hold or can read by hand; plays that need scraping, a named platform or a launch step are left out. Each play names what it needs before it can run.

## Signal plays

| # | Play | What it does | Needs |
|---|---|---|---|
| 1 | Customer alumni | People who used the product at one of your customers and have moved to a new company: they already know it works. | Customers (`data/customers.csv`) and their people's moves (`data/moves.csv`). |
| 2 | Website visits | Accounts that looked at your pricing or product pages, from your own analytics export; the most interested go to outreach first. | Meaningful site traffic you can tie to accounts (`data/site-visits.csv`). |
| 3 | New hires | New hires in the roles you sell to, while they are settling in and choosing how to work (Job changes holds them until day 14). | The roles in `gtm/icp.md`; a source of moves. |
| 4 | Hiring signals | Job posts that show the need, such as hiring the role your product supports (Hiring, funding, news). | Accounts' careers pages (`data/accounts.csv`). |
| 5 | Funding | Outreach within weeks of a funding round, when budget opens. | You sell to funded companies. |
| 6 | Tools in use | Accounts adopting a tool that works with yours, or one yours replaces. | A `tools` column you trust (`data/accounts.csv`). |
| 7 | Champion moves | People who championed your product, now at a new company. | Champions you can name (`data/people-watch.csv`). |
| 8 | Watched accounts' new hires | Every new hire at your target accounts, read as a sign of growth. | A target account list. |

## Content plays

| # | Play | What it does | Needs |
|---|---|---|---|
| 9 | Topic writers | People writing publicly about the problem you solve, read by hand. | Time to read; no scraping. |
| 10 | Brand mentions | People who mention your company of their own accord. | A brand that is mentioned often. |
| 11 | Founder's network | The founder's own connections, exported by the founder, qualified against the ICP. | A founder with a real network not yet worked through. |

## Operational plays

| # | Play | What it does | Needs |
|---|---|---|---|
| 12 | Event attendees | People met at an event or a webinar, followed up while it is fresh. | You run or attend events. |
| 13 | Inbound follow-up | Every form fill qualified and answered the same day, so inbound does not leak. | Real inbound volume. |

Reply handling for outbound is already Replies & meetings' work, so it is not a play here.

## Choosing

- Pick the **3 to 5 best**; quality over quantity.
- **Spread them across the three groups**; not five versions of one idea.
- **Respect what each play needs**: never pick one whose need clearly is not met.
- **Match your own stage**: a small company (under 50 people) does best with the founder's network and website visits; a growing one (50 to 500) with hiring signals, tools in use and topic writers; a large or well-known one (500 and over) with brand mentions and event attendees. If your size is not on file, skip this and say so.
