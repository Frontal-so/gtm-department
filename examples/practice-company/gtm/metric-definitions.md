# Metric definitions: what our data means

> Practice company: fictional practice data. Not a result, not a benchmark.

Every agent reads these definitions, so a number means the same thing in every memo and every receipt. The practice owner agreed them with `node scripts/gtm.mjs agree metrics` on 2026-01-06; any later edit asks first and voids the agreement until it is agreed again. Lines written as `- name: value` are read by `scripts/gtm.mjs`: keep that form.

## Money

- currency: GBP

## Lists and verification

- verified_statuses: valid, verified, ok, deliverable, safe, true
- The words the practice company's verifier uses for a deliverable address. Verify and List grade both read the line above, so they never disagree.
- A catch-all address never counts as verified, whatever the verifier says.
- Verified means a verified status dated in the last 6 weeks (42 days). Older is stale and counts as unverified.
- A row with no email counts as unverified.
- Verified share of a list: verified rows over all rows. A list goes out only at 90% or more. This is the repo's gate and is not changed here.

## Sends, bounces and placement

- Sends: the sending tool's daily counts per campaign (`data/sends.csv`: date, campaign_id, sent, bounced, unsubscribed).
- Bounce rate: bounced over sent, every bounce type, over the latest 7 days of daily counts per campaign, never before a restart. Over 5% stops the campaign. This is the repo's gate and is not changed here.
- Inbox share: seed addresses that landed in the inbox over all seed addresses of a placement test (`data/placement.csv`). Under 80% recommends a pause.

## Replies

- Positive reply rate: first replies labelled interested, soft or referral, over all sends as the sending data gives them. Only the first reply of each contact is labelled. Out-of-office and bounce messages are not replies.
- Small sample: a keep, stop or scale call is made only at 500 sends or more. Under that, the figures are read and nothing is decided.
- baseline_positive_reply_rate: 1.2%
- baseline_set_on: 2026-01-06
- baseline_from: the three email campaigns of 2025-Q4, 2,400 sends in all
- Without a baseline, the day-21 retro shows each campaign's figures and recommends nothing until one is set.

## Meetings and pipeline

- What counts as a meeting: held, with someone from the buying group named in `gtm/icp.md`. A no-show or a cancelled meeting does not count.
- What counts as an opportunity: a deal created in the CRM after a held meeting, with an amount and a close date.
- Pipeline stages, their order, the practice owner's win probability and the usual days in each stage: `data/stages.csv`.
- quiet_days: 14
- close_soon_days: 7
- red_quiet_days: 21
- parked_multiple: 2
- The four lines above are Pipeline review's defaults, kept by the practice owner: a deal is quiet after 14 days without activity, its close date is at risk within 7 days, it is Red when quiet for 21 days, and it is parked past twice the usual days in its stage.
- light_amount_share: (blank: not set by the practice owner, so no deal is flagged as light)
- Quota: `data/quota.csv`, per quarter and segment, used for coverage only.

## Ads

- ad_lead: a lead form sent, or a demo request from an ad, with a work email; counted once per person. A form opened and not sent is not a lead.
- target_cost_per_lead: 720
- How the practice owner set the target: breakeven cost per lead is the average deal size times the lead to won rate. An average deal of 36,000 (the practice owner's figure) times a lead to won rate of 2% gives 720. The 2% is assumed: the practice company had never run ads, so it is the practice owner's estimate, to be replaced after a quarter of ad leads.

## Reviews

No Frontal source gives a number for the three lines below, so none is suggested. The practice owner has left them blank, which shows what the reviews do without them.

- material_variance: (blank: not set, so every gap between plan and actual is listed)
- tenure_bands: (blank: not set, so the quarterly capacity review shows every rep on their own)
- reader_agreement: (blank: not set, so the reader test shows its scores and the practice owner judges them)
