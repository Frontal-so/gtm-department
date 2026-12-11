# Metric definitions: what our data means

Every agent reads these definitions, so a number means the same thing in every memo and every receipt. You agree them with `node scripts/gtm.mjs agree metrics` before any campaign work starts; any later edit asks you first and voids the agreement until you agree it again. Lines written as `- name: value` are read by `scripts/gtm.mjs`: keep that form.

A field still marked "(to fill)" stops the agreement. A field marked "(blank: ...)" may stay blank: the skill that needs it asks when it gets there. See `examples/practice-company/gtm/metric-definitions.md` for a filled one (fictional practice data).

## Money

- currency: (to fill: the one currency every amount in `data/` is in, such as GBP)

## Lists and verification

- verified_statuses: valid, verified, ok, deliverable, safe, true
- The words your verifier uses for a deliverable address. Change the line above to match its words; Verify and List grade both read it, so they never disagree.
- A catch-all address never counts as verified, whatever the verifier says.
- Verified means a verified status dated in the last 6 weeks (42 days). Older is stale and counts as unverified.
- A row with no email counts as unverified.
- Verified share of a list: verified rows over all rows. A list goes out only at 90% or more. This is the repo's gate and is not changed here.

## Sends, bounces and placement

- Sends: your sending tool's daily counts per campaign (`data/sends.csv`: date, campaign_id, sent, bounced, unsubscribed).
- Bounce rate: bounced over sent, every bounce type, over the latest 7 days of daily counts per campaign, never before a restart. Over 5% stops the campaign. This is the repo's gate and is not changed here.
- Inbox share: seed addresses that landed in the inbox over all seed addresses of a placement test (`data/placement.csv`). Under 80% recommends a pause (Inbox test's rule, cited there).

## Replies

- Positive reply rate: first replies labelled interested, soft or referral, over all sends as your sending data gives them. Only the first reply of each contact is labelled. Out-of-office and bounce messages are not replies.
- Small sample: a keep, stop or scale call is made only at 500 sends or more (Small samples' rule, cited there). Under that, the figures are read and nothing is decided.
- baseline_positive_reply_rate: (to fill: your positive reply rate as a percentage, such as 1.2%, or "none yet")
- baseline_set_on: (to fill: the date you set it, or "none yet")
- baseline_from: (to fill: the campaigns and the number of sends it comes from, or "none yet")
- Without a baseline, the day-21 retro shows each campaign's figures and recommends nothing until you set one.

## Meetings and pipeline

- What counts as a meeting: (to fill: such as "held, with someone from the buying group")
- What counts as an opportunity: (to fill: such as "a deal created in the CRM after a held meeting")
- Pipeline stages, their order, your win probability and the usual days in each stage: `data/stages.csv`.
- quiet_days: 14
- close_soon_days: 7
- red_quiet_days: 21
- parked_multiple: 2
- The four lines above are Pipeline review's defaults: a deal is quiet after 14 days without activity, its close date is at risk within 7 days, it is Red when quiet for 21 days, and it is parked past twice the usual days in its stage. Change any number to yours.
- light_amount_share: (blank; the light-for-stage flag is not computed yet, so the review says "not available" even when this is set)
- Quota: `data/quota.csv`, per quarter and segment, used for coverage and as Account math's goal.

## Ads

Read by the five ads skills. Leave both lines blank until you run ads: the ads skills ask for them before they judge any spend.

- ad_lead: (blank: what counts as one lead from an ad, such as a lead form sent or a demo request with a work email, counted once per person)
- target_cost_per_lead: (blank: the most you will pay for one ad lead. Breakeven is your average deal size times your lead to won rate; set your target at or under it)

## Reviews

No Frontal source gives a number for the three lines below, so none is suggested: each stays blank until you set it.

- material_variance: (blank: the gap between plan and actual you want explained each month; until set, every gap is listed)
- tenure_bands: (blank: the months-in-seat bands for the quarterly capacity review; until set, every rep is shown on their own)
- reader_agreement: (blank: how closely a signal reader must match your own labels before you trust it on your list)
