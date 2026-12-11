# Signal types: one vocabulary, with the evidence each one needs

Reference for Signal check, Morning sweep, Hiring, funding, news, Job changes and Signal stacking. One vocabulary for signals, with the evidence each one needs before it counts.

- **Announced**: the company made it public. It can go in the email.
- **Watched**: you saw it in your own tools (analytics, CRM). It ranks the account; the email never mentions it.
- **Hold**: it holds the account instead of opening it.
- **Window**: days before the type goes cold; age counts from the event date, or from the day it was found when the page gives no date. Retire a type once its replies fall to your baseline.
- **Prior**: relevance points, 0 to 16: what a signal of this type is worth to your offer. These are Frontal's starting values for its own offer; change them only after 30 days of sends.
- **Family**: signals from one family count once toward a stack (two signals, not one signal twice).

| Type | Family | Evidence it needs before it counts | Announced or watched | Window (days) | Prior |
|---|---|---|---|---|---|
| funding_round | funding_round | What the announcement says the money is for. Cash is not a need. | announced | 45 | 16 |
| new_leader | new_leader | What this person is now responsible for, which is rarely the job title. | announced | 60 | 16 |
| job_repost | jobs | Two separately dated postings of the same role. Syndication across boards is not a repost. | announced | 30 | 14 |
| hiring_campaign | jobs | Several roles in one function inside a short window (3 or more relevant roles within 30 days). | announced | 30 | 14 |
| market_expansion | market_expansion | The new market confirmed, plus the gap a buyer there hits. | announced | 30 | 12 |
| job_posting | jobs | Which capability is being added (posted within the last 21 days). | announced | 21 | 10 |
| product_launch | product_launch | The initiative, dated, from the company itself. | announced | 21 | 10 |
| acquisition | acquisition | Which side you sell to, and what consolidates. | announced | 30 | 10 |
| tech_migration | tech_migration | Evidence of the switch. A current tool fingerprint is not evidence. | announced | 30 | 8 |
| contract_win | contract_win | The scope of work it creates downstream. | announced | 30 | 8 |
| partnership | partnership | What distribution or delivery work it implies. | announced | 30 | 6 |
| pricing_change | site | The previous state and the current state. A pricing page is not a change. | announced | 14 | 6 |
| customer_complaint | customer_complaint | A specific named problem, public. | announced | 30 | 6 |
| website_change | site | Before and after, dated. | announced | 14 | 4 |
| job_change | people | The person moved, and the new employer fits the ICP. Counts from day 14 to day 60 in the new role: days 0 to 13 are too early, watch only (Frontal's job-change timing, cited in Signal check and Job changes); day 60 is this repo's pick, the new-leader window. | announced | 60 | not set (0 until you set it) |
| tender | tender | The published notice, and the buying body that issued it. | announced | 30 | not set |
| agency_request | agency_request | The actual post asking. | announced | 30 | not set |
| competitor_change | competitor_change | A retirement or price move, plus proof this account uses it. | announced | 30 | not set |
| compliance_milestone | compliance_milestone | A deadline that creates work. | announced | 30 | not set |
| layoffs | layoffs | A hold signal. A smaller team means a cancelled budget. | announced, **hold** | 90 (a hold window, not a send window) | 0 |
| pricing_page_visit | site visits | From your analytics. Ranks the account; the message never mentions it. | watched | 30 | not set |
| repeat_visits | site visits | From your analytics: the same account back more than once. | watched | 30 | not set |
| website_visit | site visits | Someone from the company visited your website. | watched | 30 | not set |
| closed_lost | closed_lost | From your CRM: an earlier deal that did not close. | watched | 30 | not set |
| existing_relationship | existing_relationship | From your CRM: someone there already knows you. | watched | 30 | not set |
| icp_match | (static) | The company matches the ICP. Nothing happened. | neither: never a signal on its own | | |

**Which source can show which type** (so the reader never reaches for a signal it cannot see): job boards show job_posting, job_repost and hiring_campaign; the company's own pages show pricing_change, website_change, product_launch, market_expansion, new_leader and partnership; news shows funding_round, acquisition, new_leader, product_launch, market_expansion, partnership, contract_win, layoffs, customer_complaint and tech_migration.

**Words that name a type** in a headline or a page (checked in this order): layoff, lay-off, redundancy, downsizing: layoffs; repost, republish, still open, hard to fill: job_repost; hiring campaign, several roles, multiple roles, hiring spree: hiring_campaign; new leader, new head, new director, appointed, joins as: new_leader; hiring, job post, open role, vacancy, posting: job_posting; acquisition, merger: acquisition; funding, raise, raised, a named round: funding_round; launch: product_launch; expansion, new market, new office, new country: market_expansion; partner: partnership; pricing change, price change, new pricing: pricing_change; website change, redesign, relaunch, rebrand: website_change.

**The person to contact per type** is the most senior title that owns the problem the signal creates, from your Title accept list in `gtm/icp.md`; for a new leader, it is the new leader.
