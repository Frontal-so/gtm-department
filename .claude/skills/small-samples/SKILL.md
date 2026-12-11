---
name: small-samples
description: Small samples for the Reporting & ops agent. One line for every rate the repo prints - under 500 sends a rate is read, never decided on. Every rate is shown with its send count; under 500 it cannot drive a keep, stop, scale or adopt call, retros say "insufficient sample, read again next week", and in a test under 500 per arm is an observation. Protective stops (bounces, the 1% circuit breaker after 200 sends, hostile and opt-out shares) still act at any volume. Use whenever a rate is about to drive a decision.
---

# Small samples: read, never decided on

Tile: **Small samples**, "read, never decided on". Chip: **under 500 sends**.
Agent: Reporting & ops (stage 8). Workspace: the repo root, or the practice company with `--practice` on every command.

Two positive replies on 300 sends is 0.67%; one more reply makes it 1%. Under 500 sends a rate moves that much on a single person's mood, so it is written down and nothing is decided on it.

## When to use

- Whenever a rate is about to drive a call: a day-21 retro, a test verdict, a channel review, a quarterly ranking, a lesson.
- Whenever two campaigns are compared and either one is small.

## Reads

- `data/sends.csv`, `work/replies-meetings/first-replies.csv`, `data/experiments.csv`.
- `gtm/metric-definitions.md`: the small-sample line (500) and the baseline with the sends it rests on.

## Steps

1. **Every rate with its count**: "0.60% on 336 sends", never a bare percentage.
2. **Under 500 sends: read only.** The line lives in one place, `SAMPLE_FLOOR` in `scripts/lib/replies.mjs`, and every script that prints a rate uses it: the Wednesday bands, the day-21 retros, the test verdicts and the variance. 499 sends is a read; 500 can be decided on.
3. **A retro under 500** records the figures and says "Insufficient sample (N sends, under 500), read again next week". The campaign is read again on day 28, 35 and on, each time it sent in the 7 days before; if it stopped sending under 500, the figures stay a read unless it sends again.
4. **A test under 500 per arm** is written up as an observation, never as a learning or a lesson; Test verdict returns "observation".
5. **A baseline under 500 sends**: the retro and the test read print a warning that the baseline itself is a small sample.
6. **Two small campaigns compared**: show both send counts. With a few dozen contacts each, one or two replies of difference is noise, not a finding.
7. **What does not wait for 500**: the safety lines act at any volume, because they protect the domains and the people, they are not statistics. Bounces over 5% stop a campaign and 2% to 5% asks for a pause (Weekly rhythm, Deliverability); total replies under 1% after 200 sends trips the circuit breaker; hostile replies over 0.3% or opt-outs over 2% of sends ask for a pause (Angry replies).
8. **The quarter**: campaigns under 500 sends are listed apart, never ranked, and never confirm a lesson.

## Frontal's rule

- "Below roughly 500 sends, your reply rate is noise. Decide nothing from it." [2] The same line holds for the positive reply rate [1].
- A test arm under 500 sends yields an observation only [3].
- The total reply check (1% after 200 sends) is a safety check and makes no statistical claim [4]; the Monday bounce bands sit beside it [5]; the protective shares are hostile over 0.3% or opt-outs over 2% of sends [6].
- "Comparing two campaigns: note the list sizes. With a few dozen contacts, a difference of one or two replies is noise." [7]
- This repo's choice: the source's "about 500" is a hard line, so 499 is read and 500 is eligible.

[1]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/positive-reply-scoring.md#L37
[2]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/README.md#L63
[3]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/experiment-design.md#L24-L26
[4]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/experiment-design.md#L32
[5]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/weekly-rhythm.md#L20
[6]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/positive-reply-scoring.md#L47
[7]: https://github.com/Frontal-so/go-to-market-orchestrator/blob/3bccea9be97cbdb3da549b3551d0a1ad393f77c1/plugins/gtm-outbound/skills/gtm-context/modules/campaign-history.md#L27

## Output

- No file of its own: the send count and the under-500 flag in every rate the repo prints.
- Worked examples (fictional practice data): the retro of [2026-02-15](../../../examples/practice-company/work/reporting-ops/retros/2026-02-15.md) reads C2 at day 21 on 272 sends, "too small"; its re-read of [2026-02-22](../../../examples/practice-company/work/reporting-ops/retros/2026-02-22.md) reads 0.60% on 336 sends, still too small, and C2 sent nothing after, so no further re-read comes and its figures stay a read. C1, paused at its day 21 on 413 sends ([2026-02-08](../../../examples/practice-company/work/reporting-ops/retros/2026-02-08.md)), restarted, and its re-read of 2026-02-15 decided on 563. The [quarterly review](../../../examples/practice-company/work/reporting-ops/quarterly/2026-Q1.md) leaves C2 out of the ranking and does not let it confirm the field services lesson.

## Never

- Never lets a rate under 500 sends drive a keep, stop, scale or adopt call.
- Never prints a rate without its send count.
- Never holds back a protective stop or flag because the sample is small.

## Hands over

None. The flag travels with every rate into D06, D11, D12 and the Quarterly review.
