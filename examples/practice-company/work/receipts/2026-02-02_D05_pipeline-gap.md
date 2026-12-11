# Decision receipt D05: A pipeline gap memo → the move and its owner

> Practice company: fictional practice data. Not a result, not a benchmark.

> Repo evidence scaffold: the evidence pieces cite Frontal sources; this receipt's shape is this repo's, not a Frontal playbook method.

Agent: Outbound · Rhythm: Every Monday · Prepared on: 2026-02-02

## What changed
- Monday 2026-02-02, the quarter's first gap memo: every segment's open pipeline is short of its target in the agreed plan, and outbound has added one deal so far (Deal L044, 27,000, from C1). The logistics campaign C1 is stopped this morning for bounces over 5%.

## The evidence and its date
- Targets (gtm/forecast.md, the plan chosen from the D02 receipt of 2026-01-08): pipeline target logistics 360,000, field services 180,000, wholesale 270,000. Quota 270,000 for 2026-Q1 (data/quota.csv: logistics 120,000, field services 60,000, wholesale 90,000).
- Open pipeline (data/history/2026-02-02_deals.csv, exported 2026-02-02; 298,000 in 9 deals): logistics 153,000 in 4 (inbound 126,000 in 3; outbound 27,000 in 1, Deal L044 from C1); field services 55,000 in 3, all inbound; wholesale 90,000 in 2, all inbound.
- Gap to the pipeline target: logistics 207,000 short; field services 125,000 short; wholesale 180,000 short (Deal W014, 35,000, was won on 2026-01-28 and counts toward the wholesale quota, not the open pipeline).
- Coverage of the quota, with no multiple assumed: all 1.10 (work/deals/2026-02-02_pipeline-review.md); logistics 1.28, field services 0.92, wholesale 1.00.
- Movement since last Monday: not available. This is the first memo, and no earlier export is kept.
- Logistics outbound: C1 (Logistics Q1 opener, list L1) stopped on 2026-02-02, 16 bounces on 274 sends from 2026-01-24 to 2026-01-30 (5.84%; data/history/2026-02-02_sends.csv); its D04 receipt of today holds pause, limit or restart. 413 sends to date, 3 positive first replies (work/replies-meetings/first-replies.csv).
- Field services outbound: C2 (list L2b) sending, 1 bounce on 124 sends (0.81%); no positive first reply yet. Under 500 sends: read, not judged.
- Wholesale outbound: C3 and C3B (test X1, lists L3A and L3B) sending, 1 bounce on 175 sends each (0.58%); 4 positive first replies each. Test X1 is measured on 2026-02-16 (data/experiments.csv). The trade fair stand E1 is planned for 2026-02-10 (data/campaigns.csv).
- Latest inbox test (data/placement.csv, 2026-01-16): 35 of 40 seeds in the inbox (87.5%), 3 in spam, 2 elsewhere.
- Lists at a gate (work/state/gates.json): none waiting. L2 failed the 90% gate on 2026-01-13; its re-verified list L2b passed on 2026-01-20.

## Known
- Open pipeline by segment and source, from the deal export of 2026-02-02.
- Sends, bounces and first replies per campaign to 2026-02-01, from the send export of 2026-02-02 and the Reply sorter's file.
- The targets and the quota, from gtm/forecast.md and data/quota.csv.

## Assumed
- Every deal's segment and source as the export records them; the CRM export was not checked deal by deal.
- Movement since last Monday: not available (no earlier export).

## Options
- Logistics, a stopped campaign through D04 (Verify, Deliverability): re-verify list L1, keep only verified rows, grade it again, then a limited restart of C1. Evidence: logistics has the largest gap (207,000) and its only campaign is stopped. Suggested owner: Practice owner (C1's owner in data/campaigns.csv).
- Field services, a campaign for an under-covered segment through Campaign builder: a second campaign on accounts not yet loaded, its list through Find contacts and the 90% gate first. Evidence: the only segment under 1.0 coverage of its quota (0.92), with no outbound deal and no positive reply yet. Suggested owner: Rep 2 (C2's owner).
- Wholesale, call blocks for top accounts through Cold calls: the Tier 1 wholesale accounts with a fresh signal, alongside C3 and C3B. Evidence: 180,000 short; the test keeps both email arms unchanged until 2026-02-16. Suggested owner: Founder (C3's owner).

## Recommendation
The logistics move: it is the largest gap, and no outbound reaches the segment until C1's list is fixed and you restart it. Which move, and who owns it, is yours.

## Your decision
Your decision: (blank: yours to fill)

## Owner and check date
- Owner (proposed): Each move's owner as proposed above (from data/campaigns.csv), for the practice owner to confirm
- Check date (proposed): 2026-02-09

## Made from
- Skill(s): Outbound agent, the Monday memo, from campaign-builder, deliverability, inbox-test, verify, pipeline-review and account-math (node scripts/gtm.mjs bounce-check and pipeline-review)
- Method: Built on Frontal's read-only pipeline review (weekly, coverage only with a quota, three moves); the Monday gap memo and an owner per move are this repo's.
- Input: gtm/forecast.md
- Input: data/quota.csv
- Input: data/history/2026-02-02_deals.csv
- Input: data/campaigns.csv
- Input: data/history/2026-02-02_sends.csv
- Input: work/state/gates.json
- Input: work/deals/2026-02-02_pipeline-review.md
- Input: work/replies-meetings/first-replies.csv
- Input: data/placement.csv
- Input: data/experiments.csv
- Input: work/receipts/2026-02-02_D04_incident_c1.md
