---
name: experiments
description: Experiments for the Reporting & ops agent. Runs one test at a time with 1 variable changed. Before launch it fills the register row in data/experiments.csv - a one-sentence hypothesis against your baseline, the type, the variable and every constant, success and failure thresholds, the minimum sends per arm and the day-21 measurement date - sizes the test from your own rate (node scripts/gtm.mjs sample-size) and reads the register's checks (node scripts/gtm.mjs experiments). It refuses a test with no baseline or registered after launch, and has both arms built paused. Use before any change to a campaign's list, offer or copy is tried.
---

# Experiments: one change at a time

Tile: **Experiments**, "one change at a time". Chip: **1 variable**.
Agent: Reporting & ops (stage 8). Workspace: the repo root, or the practice company with `--practice` on every command.

Frontal's ops kit puts it as "single-variable testing with honest sample-size math" [1]. In this repo a test is one row in `data/experiments.csv`, filled and approved before the first send, and two commands that size it and read it.

## When to use

- When a day-21 retro lands between 50% and 2x your baseline and recommends one change (Campaign retro).
- When Winning copy or the quarterly review proposes a hypothesis.
- Before anyone edits a live campaign's list, offer, subject line, opening, call to action, timing or length "to see what happens".

## Reads

- `gtm/metric-definitions.md`: your baseline positive reply rate, its date, and the campaigns and sends it rests on.
- `data/experiments.csv` (the register), `data/campaigns.csv`, `data/sends.csv`, `work/replies-meetings/first-replies.csv`.

## Steps

**Before the row.**

1. **A baseline exists.** `node scripts/gtm.mjs experiments` prints "No baseline: no test" until `baseline_positive_reply_rate` is set in `gtm/metric-definitions.md`, which only the person sets (a guarded edit). Where there is none yet, the way to get one is a single campaign read at its day 21 [6].
2. **Pick what to change** by the order Frontal tests in: the list and segment, the offer, the subject line, the opening, the call to action, the timing, the length; nothing further down the order while something above it is broken [6]. On a list that is not working, no copy result means anything.

**The register row, column by column** (`data/experiments.csv`; the person approves the row before launch).

3. `hypothesis`: one sentence naming the change, the direction it should move the positive reply rate against the baseline, and the reason. If it needs two sentences, the test is not ready [5].
4. `type`: `targeting` (the read also takes `list`), `copy` or `combined`. A targeting test can speak to targeting only; a copy test to copy only. `combined` is for a motion that is new in every respect, and what it shows is a hypothesis: a combined winner is re-run as single-variable tests before anything is adopted [3].
5. `variable` and `constants`: the one thing that changes, then everything that must not (list source, segment, titles, sending days, the other steps, mailboxes). If a constant moves while the test runs, the row's type becomes `combined` [5].
6. `success_threshold` and `failure_threshold`: written as lifts on the positive reply rate before any data arrives. The `experiments` read takes the first percentage in `success_threshold` as the lift to size for.
7. `min_sends_per_arm`: from `node scripts/gtm.mjs sample-size --base <your rate, %> --lift <%>` (or `--target <%>`), adding `--per-arm <sends you can give each arm>` to see the smallest rise that number could show. Sizes are for a two-proportion test at 80% power and two-sided 0.05, from your own baseline. A minimum under 500 is printed as "an observation, never a learning".
8. `registered_on` and `launch_date`: the row is registered on or before the launch; a later registration gets no verdict.
9. `measure_on`: day 21, which is the launch date plus 20 days, the way the retro counts. Any other date is flagged by the read.
10. `control_campaign_id` and `variant_campaign_id`: two separate campaigns, not a split inside one campaign, built paused by Campaign builder on the same day, on the same schedule, with the mailboxes shared evenly between them [5]. The launch is the person's yes.
11. `status`: registered, running, read or closed.

**Reading the register.**

12. `node scripts/gtm.mjs experiments` prints, per test: the checks (a baseline, a known type, a minimum per arm, a day-21 date, registered before launch, and the control's total replies at registration, flagged when they are under 1% after 200 sends, because then both arms would lose [5]) and three sizes: for the registered lift, for a doubling, and what the minimum per arm can detect.
13. On `measure_on` the same command measures both arms with Real reply rate (first replies only, over all sends) and passes them to Test verdict, the one place the verdict rule lives.
14. **One test at a time** when volume is short: a second test never takes volume the first one still needs [4].

## Frontal's rule

- One variable per test and the criteria written before launch: "single-variable testing with honest sample-size math" [1] [2].
- The three types and what each can show, and the split of a combined winner before adoption [3].
- Sizes per arm at 80% power, two-sided 0.05: a 1% baseline needs about 2,300 to show 2% and about 7,700 to show 1.5%; a 2% baseline about 1,150 for 4% and about 3,800 for 3% [4] [7]. Under about 1,000 per arm only a doubling on a 2%+ baseline shows; under 500 per arm a result is an observation; there is volume for one honest test at a time [4].
- The numbers in the method: total replies of at least 1% after 200 sends before testing, both arms launched together, measured at day 21 [5].
- The order of what to test, and a baseline (one campaign, three weeks) before any experiment [6].
- The day-21 retro's middle outcome is one single-variable change [8].
- This repo's choices: the steps follow the register's columns and the two commands; the sizes are computed from your own baseline with the same settings (`sample-size` gives the four sizes above for those rates); the verdict rule has one home, Test verdict.

[1]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/README.md#L47
[2]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/experiment-design.md#L3
[3]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/experiment-design.md#L5-L9
[4]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/experiment-design.md#L11-L26
[5]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/experiment-design.md#L28-L35
[6]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/experiment-design.md#L38-L48
[7]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/README.md#L61
[8]: https://github.com/Frontal-so/gtm-ops-kit/blob/e7bb0d3621e8880b3c7b47678850dafb50891975/playbooks/weekly-rhythm.md#L33

## Output

- The register row in `data/experiments.csv` (the person's file), and `work/reporting-ops/experiments/<date>.md`: each test's hypothesis, type, constants, dates, thresholds, checks and sizes, and the arms once measured. `--print` writes nothing.
- Worked example (fictional practice data): [2026-02-16](../../../examples/practice-company/work/reporting-ops/experiments/2026-02-16.md). X1, copy only (the first line of email 1), registered on 2026-01-21 before its 2026-01-27 launch, control C3 and variant C3B on the wholesale list split in two, measured on 2026-02-16: handed to Test verdict. X2, the subject line on C1, registered on 2026-02-16 (the day after C1's re-read recommended one change) and not launched: a 20% lift on the 1.2% baseline needs about 35,496 sends per arm, and at its 500 per arm only a rise to about 4.01% could show.

## Never

- Never registers or judges a test without a baseline, or one registered after its launch.
- Never changes a second thing and calls the test single-variable; never moves a threshold after seeing the data.
- Never launches an arm: both are built paused, and the launch is the person's yes.
- Never runs a second test on volume the first one still needs.

## Hands over

None. Measured tests go to Test verdict; the register feeds the Quarterly review and the monthly channel review (D11).
