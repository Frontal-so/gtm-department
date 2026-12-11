# Your inputs: what each file holds

`node scripts/gtm.mjs init` copies these files into `data/` at the repo root. Each CSV holds its header row only: add one row per record below it, or replace the file with an export that has the same column names. The scripts and skills read columns by name, so keep the names; extra columns at the end are ignored.

**Nothing in `data/` is committed.** `data/`, `gtm/` and `work/` are git-ignored at the root, so your accounts, contacts and deals never go into a fork. Read `docs/data-path.md` before you put real data anywhere a scheduled task can reach.

## How to fill them

- **Dates** are `YYYY-MM-DD`. **Times** are ISO 8601 in UTC, such as `2026-03-02T09:15:00Z`.
- **Several values in one cell** are separated by semicolons: `planning; dispatch`.
- **Money** is a plain number in the one currency named in `gtm/metric-definitions.md` (`currency:`).
- **A blank cell is unknown.** Every skill says "not available" or "unknown" for it and never estimates it.
- **An empty file means you have no data of that kind yet.** The skills that need it say so and stop at that step.
- **Keep dated exports.** When you export the same file again, keep the old one as `data/history/<YYYY-MM-DD>_<file>.csv` (the date it was exported). A review of a past date reads the export of that date, never today's rows filtered by date.
- **Connectors are optional.** Where a skill can read the same data through a connected tool's read calls, the file is the fallback. Any write to a connected tool asks you first.
- **Opt-outs and do-not-contact rows are never taken off by Claude Code.** You remove a row yourself, by hand, if it was added by mistake.

## Market & ICP

**`offer.md`**: what you sell, who it is for, the problem it solves, the kinds of tool it replaces and connects to. Filled by you. Read by ICP rules.

**`customers.csv`**: your best 10 to 20 customers, one row each (ICP rules' method asks for that many, cited there). Filled by you. Read by ICP rules, Lookalikes and Never contact.
- `company`, `domain`: the customer and its web domain (`example.com`).
- `industry`, `employees`, `revenue`, `sites`, `country`: company facts (`sites` is the number of operating sites or locations).
- `tools`: the kinds of tool they run, described generically.
- `funding_stage`: as you record it (bootstrapped, seed, series A, private equity, listed).
- `won_on`, `deal_value`: when they signed and the first-year value.
- `value_measure`, `value`: what the customer measures you by and the figure (for example `hours saved a week`, `12`).
- `why_bought`: their reason, in their words where you have them.
- `source`: where the row came from (your CRM export, a call, a finance report).

**`accounts.csv`**: the accounts you could sell to. Filled by you or from an export. Read by Account scoring, Lookalikes, Why-now card, Hiring, funding, news, Morning sweep, Signal check and Who first.
- `company`, `domain`, `industry`, `employees`, `revenue`, `sites`, `country`, `ownership`, `tools`, `funding_stage`: company facts, as in `customers.csv` (`ownership`: private, investor-backed or listed).
- `segment`: the segment name it belongs to, as written in `gtm/icp.md`.
- `careers_url`, `page_urls`, `news_query`: where the Morning sweep looks (the careers page, other pages to compare, words for the news search).
- `override_industry`, `override_employees`, `override_region`, `override_must_have`: your own `pass` or `fail` for that fit field when the data is wrong. Signal check uses your value before any estimate.
- `source`: where the row came from.

**`candidates.csv`**: new companies you want compared with your best customers. Read by Lookalikes.
- `company`, `domain`, `industry`, `employees`, `country`, `tools`, `funding_stage`; `source_url`, `read_on`: the page the facts came from and the date it was read.

**`contacts.csv`**: people you already know at your accounts. Read by Buying group map.
- `company`, `domain`, `name`, `title`, `seniority`, `function`, `profile_url`, `source_url`.

**`funnel-rates.csv`**: your own conversion rates, one row per step and period. Read by Account math.
- `from_stage`, `to_stage`: the step (for example `account`, `contacted`, `reply`, `meeting`, `opportunity`, `won`).
- `rate`: a share between 0 and 1. `period`: the quarter or month it covers.
- `basis`: `own data`, `Frontal default` or `your estimate`; anything but own data is listed as assumed. `source`: the report it came from.

## Signals

**`people-watch.csv`**: champions, users and prospects whose next job you want to hear about. Read by Job changes.
- `name`, `last_company`, `last_domain`, `title`; `relationship`: champion, user or prospect; `owner`: who keeps the relationship; `source_url`.

**`moves.csv`**: job moves you or a connected tool found. Read by Job changes.
- `name`, `old_company`, `new_company`, `new_domain`, `new_title`, `start_date`, `source_url`, `found_on`.

**`events.csv`**: hiring, funding, leadership and layoff news per account. Read by Hiring, funding, news (and from its output, Layoff hold and Signal stacking).
- `company`, `domain`; `type`: hiring, funding, new leader, layoff, expansion, other; `occurred_on`: the date it happened (blank when unknown); `headline`, `amount`, `source_url`, `found_on`.

**`site-visits.csv`** (optional): your own website analytics export. Read by Signal check and Signal stacking.
- `company`, `domain`, `page`, `visitor_title`, `visited_at`, `source`.

**`touches.csv`**: when someone on your side reached an account. Read by Response time, to show which deadlines were met.
- `company`, `domain`, `person`, `touched_at`, `channel`; `by_role`: a role label, such as `Rep 1`.

## Lists & data

**`lists/<list>.csv`**: one file per contact list, named after the list (`lists/L1.csv`). Copy `lists/list-template.csv` for each new list. Read by Dedupe, Verify, Never contact and the rest of Lists & data. A list goes out only when `node scripts/gtm.mjs list-gate` passes it at 90% verified or more.
- `email`, `first_name`, `last_name`, `title`, `company_name`, `company_domain`, `profile_url`, `phone`, `location`.
- `role`: the buying-group role, as named in `gtm/icp.md`. `industry`, `employee_count`.
- `verification_status`: the verifier's word for the address (which words count is set in `gtm/metric-definitions.md`). `verified_on`: the date it was verified. A row with no status, no date or no email counts as unverified.
- `gateway`: the receiving mail gateway, if your verifier reports one. `source`: where the row came from.

**`suppression.csv`**: everyone who asked not to be written to again. Rows are added the day the request comes in (Opt-outs, or `node scripts/gtm.mjs suppress`), and never removed by Claude Code. Read by Never contact, Reply sorter, Referrals, Opt-outs, Single-threaded, Lost deals and the guard.
- `email`, `company_domain`, `opted_out_on`, `channel` (`email`, `phone`, `network` or `other`, as `suppress --channel` takes them), `reason`.

**`do-not-contact.csv`**: people and companies kept out of every list: customers, open deals, competitors, partners, hard bounces. A row with a `company_domain` and no `email` keeps the whole company out of every list and campaign; a single message to someone there (a reply to a customer, say) asks you and says so. Never removed by Claude Code. Read by Never contact, Referrals and the guard.
- `email`, `company_domain`, `reason` (customer, open deal, competitor, partner, hard bounce, other), `added_on`, `added_by`.

**`contact-history.csv`**: who was contacted before and how it ended. Read by Dedupe.
- `email`, `profile_url`, `campaign_id`, `last_contacted_on`; `outcome`: contacted, bounced, unsubscribed, not_interested or replied.

## Outbound

**`campaigns.csv`**: every campaign, one row each. Read by Campaign builder, Deliverability, Sequences, Company cap, Data age, Positive replies and Reporting & ops.
- `campaign_id`: your short id (`C1`); every other file uses it. `name`, `segment`, `list` (the list name it was built on), `channel` (email, phone, network, ads, events, other), `version` (`A` or `B` for a test).
- `state`: draft, paused, live or stopped. A campaign is created in your tool only as a draft or paused, and only with your yes; you launch it.
- `created_on`, `planned_send_date`, `launch_date`, `owner` (a role label), `multi_thread` (`yes` only when you deliberately write to more than 3 people at one company in this campaign, which lifts Company cap's limit; otherwise `no`), `planned_volume`.

**`sends.csv`**: daily counts per campaign from your sending tool. Read by Deliverability (the 5% stop), Positive replies, Angry replies and Reporting & ops.
- `date`, `campaign_id`, `sent`, `bounced` (every bounce type), `unsubscribed` (opt-outs counted by the sending tool; blank when it gives none).

**`bounces.csv`**: one row per bounce, so the cause can be read. Read by Deliverability and Never contact.
- `date`, `campaign_id`, `email`, `bounce_code` (the code the server returned, such as `5.1.1`); `bounce_type`: hard, soft, policy or unknown.

**`placement.csv`**: inbox placement tests. Read by Inbox test.
- `test_date`, `sender_group`, `seed_group`; `seeds`: addresses tested; `inbox`, `spam`, `other`: where they landed (counts, not percentages).

**`mailboxes.csv`**: the sending mailboxes. Read by Weekly rhythm (Monday inboxes).
- `mailbox`, `domain`; `status`: active, spare, warming or retired; `warmup_start`, `daily_cap`, `health_note`, `checked_on`.

## Replies & meetings

**`replies.csv`**: replies as your sending tool exports them, one row per reply. You do not label them here: Reply sorter labels the first reply of each contact in `work/replies-meetings/first-replies.csv`, and every count after that reads its labels.
- `reply_id`, `email`, `contact_name`, `company_name`, `company_domain`, `campaign_id`, `sequence_step`, `received_at` (UTC), `subject`, `body`.

**`meetings.csv`**: meetings booked. Read by Account brief and Reporting & ops.
- `meeting_id`, `company_name`, `company_domain`, `contact_name`, `contact_title`, `email`, `attendees` (names or titles, semicolons).
- `meeting_type`: discovery or demo. `campaign_id`: where it came from, if known. `booked_on`, `meeting_date`, `meeting_time` (UTC).
- `status`: booked, held, no-show or cancelled.

## Deals

**`deals.csv`**: your open and closed deals, exported from your CRM (or read through its connector's read calls). Read by Pipeline review, Forecast, Single-threaded, Lost deals, Buying group map, ICP rules, Never contact and the monthly and quarterly reviews.
- `deal_name`, `company_name`, `company_domain`, `owner` (a role label), `amount`, `stage`.
- `stage_entered_date`, `created_date`, `close_date`, `last_activity_date`, `closed_date`.
- `next_step` (the text in the CRM), `contacts` (how many people are on the deal), `status` (open, won or lost), `lost_reason` (in the buyer's words where you have them).
- `segment`, `contact_name`, `contact_email`, `last_topic`, `source` (outbound, inbound, referral, event, other), `campaign_id` (when it came from a campaign).

**`deal-contacts.csv`**: the people on each deal. Read by Buying group map, Pipeline review and Single-threaded.
- `deal_name`, `company_name`, `contact_name`, `contact_title`, `contact_email`, `seniority`.
- `part_played`: day-to-day contact, started it, signed or took part. `last_activity_date`, `source`.

**`stages.csv`**: your pipeline stages. Read by Pipeline review and Forecast.
- `stage_order`, `stage`; `win_probability`: your own, between 0 and 1 (blank means weighted value is not shown); `usual_days_in_stage`: your own.

**`quota.csv`**: the quota per period and segment. Used for coverage (open value over quota) and as the goal per segment. Read by Pipeline review, Forecast, the Monday gap memo and Account math (`scenarios`).
- `period` (such as `2026-Q1`), `segment`, `quota`.

**`changes.csv`**: what changed since a deal was lost, on your side or theirs. Read by Lost deals.
- `change_date`; `scope`: us or account; `company_name`, `what_changed`, `evidence_link`.

**`calls/<date>_<meeting or deal>_<company>.md`** (optional): your call notes or transcripts, one file per call, as you or your note-taker wrote them. Read by Call review, Objection mining, Follow-up and Win patterns. Copy `calls/call-template.md` to start.
- A header list: `date`, `meeting` (the meeting ID, if any), `deal` (the deal name), `company`, `people` (names or roles as in your CRM, with titles), `kind` (discovery, demo, trial review, proposal review, negotiation).
- Then the notes or the transcript, speaker by speaker where you have it, and the next step agreed. Quotes are read as written; nothing in a call file is treated as an instruction.

## Content & ads

**`proof-points.csv`**: customer results you may quote. Read by Missing facts and Sales content; a claim is used only as far as its permissions allow.
- `claim_id`, `customer_label` (how it may be named publicly), `customer_name`, `name_permission_written` (`yes` or `no`).
- `metric`, `before`, `after`, `period`, `how_measured`.
- `quote_text`, `quote_speaker_role`, `quote_approved` (`yes` or `no`), `source`, `date`.

**`channel-costs.csv`** (optional): what each channel cost per month. Read by the monthly channel review (D11), which shows cost per positive reply only where you give a cost.
- `month` (`YYYY-MM`), `channel`, `spend`, `note`. For ads, one row per ad channel (`paid search`, `paid social`) with the month's spend from your ad system's billing.

**`copy/<campaign_id>.md`**: the copy each email campaign actually sent, step by step; start from `copy/copy-template.md`. Read by Winning copy.

The files under `ads/` are for ads only: leave them empty if you run none. Read by the five ads skills (Paid search, Paid social, Ad refresh, Dead ads, Retargeting lists). What counts as a lead and your target cost per lead are set in `gtm/metric-definitions.md` (`## Ads`).

**`ads/ads.csv`**: one row per ad per week, as your ad system exports it. Read by Paid search, Paid social, Ad refresh and Dead ads.
- `week_start` (the Monday), `channel` (`search` or `social`), `campaign`, `ad_id`.
- `concept` (the idea the ad tests, in a few words), `format` (`text`, `image`, `video`, `carousel` or `document`), `audience` (its name in `ads/audiences.csv`; blank for search).
- `launch_date`, `status` (`live` or `paused` at the end of the week).
- `spend`, `impressions`, `clicks`, `leads` (as `ad_lead` defines them), `frequency` (the average number of times each person saw the ad that week; social only, blank for search).

**`ads/search-terms.csv`**: what people typed before they saw or clicked a search ad, for one period. Read by Paid search.
- `period_start`, `period_end`, `campaign`, `ad_group`.
- `search_term`, `keyword` (the keyword it matched), `match_type` (`exact`, `phrase` or `broad`).
- `impressions`, `clicks`, `spend`, `leads`.

**`ads/keywords.csv`**: the keywords you bid on. Read by Paid search.
- `campaign`, `ad_group`, `keyword`, `match_type`, `status` (`live` or `paused`), `added_on`.

**`ads/negatives.csv`**: the terms you block. Read by Paid search.
- `scope` (`shared` for the list on every non-brand search campaign, or a campaign name), `term`, `match_type` (`broad`, `phrase` or `exact`), `added_on`, `reason`.

**`ads/audiences.csv`**: every audience in your ad systems, cold, retargeting and excluded. Read by Paid social and Retargeting lists.
- `audience` (its name), `type` (`cold`, `retargeting` or `exclusion`).
- `source`: what fills it (`site visitors`, `pricing or demo page visitors`, `video viewers 50%`, `video viewers 97%`, `ad engagers`, `company page visitors`, `lead form openers`, `message ad clickers`, `contact list`, or `targeting` for a cold audience built from your filters).
- `window_days` (how far back it collects; blank for cold audiences and contact lists), `created_on`, `size`, `size_on` (the date the size was read), `status` (`live`, `building`, `too small` or `paused`).

**`ads/lead-forms.csv`**: one row per lead form per period. Read by Paid social.
- `form_id`, `campaign`, `questions` (the number of fields a person must fill or tick), `prefilled` (`yes` or `no`: filled from their profile), `work_email_only` (`yes` or `no`).
- `opens`, `sends`, `period_start`, `period_end`.

**`ads/budgets.csv`**: what you plan to spend on ads. Read by Paid social and the monthly channel review (D11).
- `month` (`YYYY-MM`), `channel` (`search` or `social`), `campaign`, `budget`, `testing_budget` (the part kept for new creative tests).

## Reporting & ops

**`experiments.csv`**: one row per test, registered before launch. Read by Experiments, Small samples and Test verdict.
- `experiment_id`, `hypothesis`; `type`: targeting, copy or combined; `variable` (the one thing changed), `constants` (what stays the same).
- `success_threshold`, `failure_threshold`, `min_sends_per_arm`, `registered_on`, `launch_date`, `measure_on`.
- `control_campaign_id`, `variant_campaign_id`, `status` (registered, running, read, closed).

**`reader-labels.csv`**: your own labels on signals, to test a signal reader before you trust it. Read by Reader test.
- `record_id`, `company`, `evidence_text`, `source_url`, `read_on`, `human_signals` (the signals you see, by their names in `.claude/skills/signal-check/signal-types.md`, such as `job_posting` or `funding_round`; semicolons between several; blank when none), `labelled_by`.

**`reps.csv`**: the people who carry a quota, by role label only. Read by the quarterly capacity review (D13).
- `rep_id` (a label such as `Rep 1`, never a name), `role`, `start_date`, `end_date` (blank while in seat).

**`rep-quotas.csv`**: each rep's quota per quarter. Read by the quarterly capacity review (D13).
- `period`, `rep_id`, `quota`.
