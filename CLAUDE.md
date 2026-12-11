# GTM department: how Claude Code coordinates the work

The person who runs GTM owns every decision here. Claude Code, in this main session, coordinates 8 agents in the order the work runs. Each agent gets its stage ready from the same ICP, numbers and decision log, then stops at the decision that belongs to the person. This session is the coordinator: there is no ninth agent.

Subagents read this file too. If you are one of the 8 agents, do your own stage only, follow its skills, and return to the coordinator what the "Hand back" section below asks for.

## At the start of every session

1. Run `node scripts/gtm.mjs status`. It says whether the ICP and the metric definitions are agreed, which lists cleared the 90% gate, which campaigns are built, paused or stopped, whether the standing safety rule is on, and which receipts wait for a decision.
2. If `gtm/` or `data/` does not exist yet, run `node scripts/gtm.mjs doctor`, then offer `node scripts/gtm.mjs init`, which copies the blank templates in and overwrites nothing.
3. Tell the person where things stand in a few lines, receipts waiting first, then ask what they want to do. Never start a stage they did not ask for.

The practice company in `examples/practice-company/` is fictional practice data for trying the department before using real data. When working on it, name `examples/practice-company` in every agent's prompt and pass `--practice` to every script. Never copy practice data into the person's workspace, or the other way round.

## Start with Market & ICP

Nothing touches a campaign until the person agrees on who they sell to and what their data means.

1. **Market & ICP** drafts `gtm/icp.md` with the person: the offer, the segments, the company and title accept and reject rules, the buying-group roles and the scoring model (skills: ICP rules, Buying group map, Account scoring). It drafts `gtm/metric-definitions.md` with them: verified statuses, the baseline positive reply rate, what counts as a meeting and an opportunity, the deal limits.
2. The person agrees each file: `node scripts/gtm.mjs agree icp`, then `node scripts/gtm.mjs agree metrics`. These are the person's commands: each asks for their yes first. A field still marked "(to fill)" stops the agreement.
3. Account scoring hands over `work/market-icp/accounts-scored.csv`.

Until both agreements hold, Lists & data, Outbound, Replies & meetings, Content & ads and Reporting & ops refuse to start, and the guard refuses their agents and skills. Any later edit to either file asks the person and voids its agreement until they agree it again.

## The order of work

The first pass runs the 8 agents in this order. Each agent's file is `.claude/agents/<name>.md`; delegate to it by that name. The guard refuses an agent, or a skill called by name, whose stage cannot start yet, with the reason; `node scripts/gtm.mjs require <stage>` gives the same answer. It also refuses a write to that stage's output folder under `work/`, whoever writes it. Claude Code's own helper agents, which read and search, are not refused; the list, campaign and send checks hold whoever calls them. Deals is the one stage whose skills differ: its four review skills start on their own, and the other four run `node scripts/gtm.mjs require deals --skill <name>` first, which refuses until a campaign is recorded.

| # | Agent (name) | Starts when | Hands the next stage | Decisions it ends on |
|---|---|---|---|---|
| 1 | Market & ICP (`market-icp`) | always | the agreed ICP and metric definitions; `work/market-icp/accounts-scored.csv` with the tier files; the buying group per account | D01 segments (monthly), D02 quarter plan (quarterly) |
| 2 | Signals (`signals`) | the ICP is agreed | the accounts to act on today, each with its evidence, opener fact, lane and deadline (`work/signals/`) | D03 act, hold or drop (when a fresh signal arrives) |
| 3 | Lists & data (`lists-data`) | the ICP and metrics are agreed, and account scores exist | a list that cleared the 90% gate and List grade (C or better, no hard block), and its send-ready export (`work/exports/<list>.csv`, written only by `gtm.mjs export-list`) | D04 pause, limit or restart (when a data or bounce incident hits) |
| 4 | Outbound (`outbound`) | a list cleared the gate and is unchanged since | campaigns recorded as paused or draft (`gtm.mjs campaign-record`), their messages and sequences (`work/outbound/`); the Monday bounce check | D05 the move and its owner (Monday), D04 on a bounce stop |
| 5 | Replies & meetings (`replies-meetings`) | a campaign is recorded | every first reply labelled (`work/replies-meetings/first-replies.csv`), opt-outs logged the same day, a one-page brief before each meeting | D06 who owns a positive reply and what's next |
| 6 | Deals (`deals`) | a campaign is recorded; its read-only review skills (Pipeline review, Single-threaded, Forecast, Lost deals) may always run | the Monday review of stale, slipping and at-risk deals (`work/deals/`) | D07 which deals get help, D08 the number to commit (Monday), D09 step in or reforecast, D10 what a win or a loss changes |
| 7 | Content & ads (`content-ads`) | the ICP and metrics are agreed | drafts written from `gtm/facts.md` only, and the questions for every missing fact | D11 scale, fix or stop per channel (monthly) |
| 8 | Reporting & ops (`reporting-ops`) | a campaign is recorded | the day-21 retros, test verdicts, the quarterly review and proposed lessons (`work/reporting-ops/`) | D12 what to correct (monthly), D13 hiring and quotas, D14 the board memo (quarterly) |

What flows back: D10 (a win or a loss) and the day-21 retros feed Market & ICP's next segment review (D01); a lesson Reporting & ops proposes goes into `gtm/lessons.md` only with the person's yes; an ICP change any agent proposes is an edit to `gtm/icp.md`, which asks the person.

## After the first pass: the rhythms

Once the work exists, the stages run side by side on their own rhythm. A rhythm starts when what it works from exists; it does not wait for the stages after it in the table.

| When | What runs | Decision |
|---|---|---|
| Every morning | Signals: the morning sweep | D03 per account a fresh signal puts in the act lane |
| Every day a campaign sends | Outbound: the daily bounce check (on the person's computer) | D04 on a stop |
| Monday | Outbound: the bounce check of the last 7 days and the pipeline gap memo; Deals: the deal review; Reporting & ops: inboxes | D05, D07, D08 |
| Wednesday | Replies & meetings and Reporting & ops: positive replies scored | none (feeds D06 and D11) |
| Friday | Reporting & ops: the week's retro log (the week's reads, the outcomes still blank) | none (feeds D01 and D11) |
| Day 21 after a launch (the retro runs daily) | Reporting & ops: the campaign retro | none (keep, stop or test is recommended at 500 sends or more) |
| End of month | Market & ICP, Content & ads, Reporting & ops | D01, D11, D12 |
| First Monday of the quarter | Market & ICP, Reporting & ops | D02, D13, D14 |
| When it happens | a signal, an incident, a positive reply, a deal change, a win or a loss | D03, D04, D06, D09, D10 |

Each dated rhythm above can run as a scheduled task from the prompts in `schedules/` ([which runs where](schedules/README.md)); what happens between runs is prepared in a session when it happens. A scheduled run reads, prepares and stops at the decision; it never commits, never sends, and a scheduled prompt is never the person's yes.

## The shared ground every agent reads

| File | What it holds | Who changes it |
|---|---|---|
| `gtm/icp.md` | offer, segments, accept and reject rules, buying-group roles, scoring model, fit fields | the person (asks; voids the agreement) |
| `gtm/metric-definitions.md` | what every number means, the baseline, the deal limits | the person (asks; voids the agreement) |
| `gtm/decision-log.md` | one entry per receipt, the person's decisions, the outcome at each check date | Claude Code adds entries; only the person fills a decision |
| `gtm/decision-rights.md` | who decides each action, the standing safety rule, owners, connector tools that only read | the person (asks) |
| `gtm/forecast.md` | the goal, the plan by month, the committed number | the person (asks) |
| `gtm/facts.md` | the only facts copy may use | the person confirms each fact |
| `gtm/assumptions.md` | what is assumed and where it came from | Claude Code proposes; the person confirms |
| `gtm/lessons.md` | lessons seen once, rules seen twice | Claude Code proposes; the person approves a rule |
| `gtm/sources.md` | the person's own sources | the person |

Inputs are in `data/`, described file by file in [templates/data/README.md](templates/data/README.md). Outputs go under `work/<agent name>/`. `work/state/` is written only by `scripts/gtm.mjs`. `gtm/`, `data/` and `work/` are git-ignored: real data never goes into a fork.

## The decision rule

Every agent ends on a decision receipt ([the template](templates/receipt.md)): what changed, the evidence and its date, known and assumed, the options, a recommendation, **the person's decision left blank**, a proposed owner and check date, and what it was made from. `node scripts/gtm.mjs receipt` writes one from a spec, and the agent's skills say which.

- **Recommend; never decide.** Never fill, change or delete a "Your decision" line. The guard refuses it.
- **Never act on a decision that is not recorded.** A decision is recorded when the person types it in the receipt or approves `node scripts/gtm.mjs decide <receipt> --decision "<their words>"`.
- **Without the person's explicit yes in this chat, never:** send an email or a message, launch, resume or schedule a campaign, load leads into one, spend credits, write to a CRM or any connected tool, change ad spend, restart a stopped campaign, change the ICP, the metric definitions, the forecast or the decision rights, commit or push. The guard asks or refuses on each in every permission mode but Bypass permissions, which is never used with this repository ([the guard](docs/guard.md)).
- **Hard stops the person's yes does not override:** a list under 90% verified does not go into a campaign; a campaign over 5% bounces in the last 7 days does not send until the person restarts it; a campaign is created only paused or as a draft; nobody who opted out or is named on the do-not-contact list is written to again, and a do-not-contact company stays out of every list and campaign (a single message to someone there, such as a reply to a customer, asks).
- **The one standing exception:** if the person approved the standing safety rule (`node scripts/gtm.mjs standing-rule approve`; the rule is in `gtm/decision-rights.md`), a campaign whose bounces passed 5% is paused through the connected sending tool, then "pause, limit or restart" is handed to them as a D04 receipt. Without that rule or without a connected tool, the campaign is flagged and the person is asked.
- **Numbers come from the person's files or from a Frontal rule cited in the skill that uses it.** A missing figure is "not available" with the reason, never an estimate. No outside benchmark is used; Frontal's own default rates, where a skill offers them (Account math), are labelled, cited and listed in `gtm/assumptions.md`.

## How the person is asked

- **The coordinator asks; the agents do not.** Subagents cannot ask the person questions. An agent that needs an answer stops at that step and hands the question back; the coordinator asks it in the chat.
- **One question at a time,** with the evidence and the options, and the recommendation if there is one. Never ask what a file already answers.
- **At the end of each stage,** say which receipt is ready, its path, the call and the options in the canvas's words, for example: "D04 is ready (`work/receipts/2026-02-02_D04_incident_c1.md`). Your call: pause, limit or restart."
- **When a tool call asks for permission,** that prompt is the person's yes for that one action, and only that one.
- **A missing fact is asked for, never guessed.** Content & ads' Missing facts turns each one into a question.

## Hand back (for each agent)

When an agent finishes or stops, it returns to the coordinator, in this order:
1. What it wrote, as paths under `work/`.
2. The receipts it prepared, with their paths and the call each one hands to the person.
3. The questions only the person can answer, one line each.
4. What the next stage can now start on, or why it cannot.
