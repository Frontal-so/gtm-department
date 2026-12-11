---
name: test-verdict
description: Test verdict for the Reporting & ops agent. On a registered test's day-21 measurement date, reads both arms with node scripts/gtm.mjs experiments and gives adopt, repeat or drop by lift on the positive reply rate - 20% lift or more at high confidence adopts, 10 to 20% repeats on fresh contacts, under 10% is inconclusive (the variant is dropped, the control kept), a variant below the control is dropped with a written reason. It voids a test whose arms bounce at twice each other's rate, and gives no verdict to a test registered after launch. The decision line stays blank for the person. Use on each test's measurement date.
---

# Test verdict: adopt, repeat or drop by lift

Tile: **Test verdict**, "adopt, repeat or drop by lift". Chip: **20% lift**.
Agent: Reporting & ops (stage 8). Workspace: the repo root, or the practice company with `--practice` on every command.

A variant that "did better" on a few hundred sends has usually done nothing. The verdict is decided by rules written before the test began, and a big lift on too few sends is sent back to be repeated, not adopted.

## When to use

- On or after a test's `measure_on` date (day 21), once per test. Experiments registered it; this skill is the only place the verdict rule lives.

## Reads

- `data/experiments.csv` (the registered test), `data/sends.csv`, `work/replies-meetings/first-replies.csv`, `data/campaigns.csv`.

## Steps

1. **Run `node scripts/gtm.mjs experiments`** on or after the measurement date. It measures both arms at `measure_on`, with Real reply rate (first replies, over all sends), and prints the verdict with its reason.
2. **Before any lift is read**, `verdictOf` (in `scripts/lib/reporting.mjs`) runs these checks:
   - Registered before its launch. If not: no verdict, because the criteria were written after the data came in.
   - Arms alike: when one arm's bounce rate is double the other's or more, the two lists were not the same population, and the test is void. One arm at zero bounces and the other above zero: no Frontal rule covers it, so both rates are shown and the person decides first.
   - A working setup: an arm at 200 sends or more whose total replies are under 1% of sends points at broken sending, which sinks both arms: no verdict.
   - A single variable: a combined test gives a hypothesis, never a verdict; its winner is split into single-variable tests.
   - Enough sends: under 500 in an arm, an observation, never a learning.
3. **The lift**: (variant rate minus control rate) over the control rate, on the positive reply rate. Frontal's playbook uses lift without defining it, so this is the repo's definition, stated on every read.
4. **The verdict**:
   - Variant below the control: **drop** the variant, and write down why it lost (a documented loss is worth keeping).
   - Under 10% lift: **inconclusive**. The variant is dropped, the control kept, and the next test aims at a bigger effect. Recorded apart from a loss.
   - 10% to under 20%: **repeat** on fresh contacts before adopting.
   - 20% or more: **adopt**, only at high confidence: each arm at or above the sends a two-proportion test needs at 80% power and two-sided 0.05 for the rates observed (computed by the script). Short of that size, **repeat** on fresh contacts.
   - Edges: exactly 20.00% can adopt; exactly 10.00% repeats; 9.99% is inconclusive.
5. **The person decides**: "Your decision (adopt, repeat or drop)" is left blank. Adopting means changing the copy, the list or the defaults, which is theirs; a repeat goes back to Experiments as a new registered test.

## Frontal's rule

- The lift lines: 20% or more at high confidence, 10% to 20%, under 10%; a losing variant keeps a written reason [1].
- Only a single-variable test can reach high confidence; a combined one gives hypotheses [2].
- The sizes at 80% power, two-sided 0.05, and the 500-per-arm floor for anything more than an observation [3].
- A bounce rate in one arm twice the other's voids the test [4]; the 1% total reply check after 200 sends comes first [5].
- This repo's choices: the checks are the ones `verdictOf` in `scripts/lib/reporting.mjs` runs; lift is relative, on the positive reply rate; high confidence means single-variable, registered before launch, measured at day 21, not void, 500 or more per arm, and the computed size reached; "drop" means the variant is dropped and the control kept.

[1]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/experiment-design.md#L36
[2]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/experiment-design.md#L5-L9
[3]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/experiment-design.md#L11-L26
[4]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/experiment-design.md#L35
[5]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/experiment-design.md#L32

## Output

- The verdict in the test's section of `work/reporting-ops/experiments/<date>.md`: both arms (sent, bounced, first replies, positive, rate), the lift, the verdict and its reason, the size needed, and the person's decision blank.
- Worked example (fictional practice data): [2026-02-16](../../../examples/practice-company/work/reporting-ops/experiments/2026-02-16.md). X1 measured on 2026-02-16, read that day: the control C3 at 2.75% and the variant C3B at 3.49%, on 545 sends an arm with equal bounces, a lift of 26.7%. Over 20%, but each arm needs about 8,803 sends for high confidence at these rates, so the verdict is **repeat** on fresh contacts. Winning copy cites this verdict rather than calling the opening a winner.

## Never

- Never gives a verdict to a test registered after launch, a void test, or a combined test.
- Never adopts on a lift short of the size its rates need, whatever the lift.
- Never moves a threshold after seeing the result, and never fills in the person's decision.

## Hands over

None. Verdicts feed the monthly channel review (D11), Winning copy and the Quarterly review; a repeat goes back to Experiments.
