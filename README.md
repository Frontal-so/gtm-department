<p align="center">
  <a href="https://frontal.so/?utm_source=github&utm_medium=readme&utm_campaign=gtm-department">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="assets/frontal-logo-on-dark.svg">
      <img alt="Frontal" src="assets/frontal-logo-on-light.svg" height="40">
    </picture>
  </a>
</p>

<h1 align="center">GTM department for Claude Code</h1>

<p align="center">
  <b>8 agents and 64 skills, from your ICP to the board memo. Every decision stays yours.</b><br>
  You run GTM. Claude Code coordinates the 8 agents in the order the work runs, and each one gets its stage ready, then stops at the decision that is yours.
</p>

<p align="center">
  <a href="#start-here">Start here</a> ·
  <a href="#the-8-agents">The 8 agents</a> ·
  <a href="#the-14-decisions">The 14 decisions</a> ·
  <a href="#what-is-stopped-in-code">What is stopped in code</a> ·
  <a href="#your-data-stays-out-of-the-repository">Your data</a> ·
  <a href="docs/setup.md">Setup guide</a> ·
  <a href="#what-is-tested">What is tested</a>
</p>

> **New, and tested on a fictional practice company, not yet inside a live company.** Read [What is tested](#what-is-tested) before you connect your sending tool or your CRM.

---

## Why one system

You may already research accounts, enrich contacts and write outreach with AI. The pieces rarely add up to a plan you can defend: a list goes out half verified, bounces climb before anyone looks, and the forecast is argued from three meanings of "qualified".

This repository puts the pieces in order. All 8 agents read the same ICP, the same metric definitions and the same decision log, and the risky actions are stopped in code, not left to a prompt.

## Start here

1. **Get the repository.** Clone it, or fork it on GitHub and clone your fork. A fork of this repository is public, so your accounts, contacts and deals never go into it: they stay in three folders Git ignores ([where your data lives](docs/data-path.md)).
2. **Open it in the [Claude Code desktop app](https://code.claude.com/docs/en/desktop):** in the Code tab, choose **Local**, then **Open folder…**, and pick the folder. The guard and the scripts need Node 22 or later on your computer.
3. **Say hello.** Claude Code checks your computer (`node scripts/gtm.mjs doctor`) and offers to create your workspace from blank templates (`init`). It overwrites nothing.
4. **Start with Market & ICP.** Agree on who you sell to and what your data means before any agent touches a campaign.
   Market & ICP drafts both files with you: who fits and can buy, not a longer list, and what every number means. You agree the ICP and the metric definitions yourself (`node scripts/gtm.mjs agree icp`, then `agree metrics`). Until both hold, Lists & data, Outbound, Replies & meetings, Content & ads and Reporting & ops refuse to start.
5. **Run the first pass.** Claude Code runs the other agents in order, and each one ends on a receipt with your decision left blank.
6. **Then make the Monday deal review a cloud scheduled task** on your fork. It reads your deals through your CRM connector while it runs, so the deals that need you are flagged before the meeting, even with your laptop closed, and the fork still holds none of your data ([the prompt and its steps](schedules/monday-deal-review.md)).

**Try it first on the practice company.** [`examples/practice-company/`](examples/practice-company/README.md) is one fictional quarter, labelled as practice data on every file, with a receipt for each of the 14 decisions (D04 twice) waiting for a decision. In Claude Code, say:

```text
Work on the practice company in examples/practice-company: run the Monday deal review as of 2026-02-09.
```

Or, in a terminal, `node scripts/gtm.mjs status --practice`. Its numbers are made up: none of them is a result or a benchmark.

## The 8 agents

Claude Code, in your main session, is the coordinator: it runs the 8 agents in the order the work runs and hands each stage to the next ([`CLAUDE.md`](CLAUDE.md)). There is no ninth agent.

| # | Agent | It gets ready | Your call |
|---|---|---|---|
| 1 | **Market & ICP** | Scores every account and drafts your accept and reject rules before any contact list gets built | Which segments to expand, hold or drop; the quarter's plan |
| 2 | **Signals** | Checks every morning for job changes, hiring and funding, and runs 12 checks to tell a real signal from noise (a check with no data says unknown, never pass) | Act, hold or drop |
| 3 | **Lists & data** | Won't let a list go out with under 90% of its emails verified; grades it, caps each company at 3 contacts, keeps opt-outs off | Pause, limit or restart, when a data or bounce problem hits |
| 4 | **Outbound** | Builds every campaign as a paused draft (creating it in your tool asks you); a campaign stops when its bounces pass 5%. Every Monday it shows where pipeline falls short | The fix and who owns it |
| 5 | **Replies & meetings** | Labels every first reply (11 types) and preps a one-page brief before each meeting | Who owns a positive reply and what's next |
| 6 | **Deals** | Flags the deals going stale, slipping or at risk, reading your pipeline without changing it | Which deals get help, the number you commit, when to step in, what a win or a loss changes in your ICP or message |
| 7 | **Content & ads** | Writes from your facts only, and asks when one is missing | Which channels to scale, fix or stop |
| 8 | **Reporting & ops** | Reviews every campaign 21 days after launch and recommends: keep at twice your usual positive reply rate, stop under half, test one change on the rest (from 500 sends; under that, it reads again next week). Drafts the quarterly board memo | What to correct, hiring and quotas, what goes in the board memo |

### The 64 skills

Eight per agent, one per tile of the canvas, each in `.claude/skills/<name>/SKILL.md`: when to use it, what it reads, its steps, Frontal's rule with the source it comes from, its output, what it never does, and the decision it hands over.

| Agent | Its 8 skills |
|---|---|
| Market & ICP | ICP rules · Buying group map · Account scoring · Objection mining · Win patterns · Account math · Lookalikes · Why-now card |
| Signals | Job changes · Hiring, funding, news · Morning sweep · Signal check · Who first · Layoff hold · Signal stacking · Response time |
| Lists & data | Find contacts · Enrichment · Dedupe · Verify · List grade · Company cap · Data age · Never contact |
| Outbound | Exec and team messages · First lines · Sequences · Campaign builder · Deliverability · Inbox test · Spam scan · Cold calls |
| Replies & meetings | Reply sorter · Unsure replies · Referrals · Positive replies · Account brief · Closer hand-off · Opt-outs · Angry replies |
| Deals | Call review · ICP fit · Follow-up · Pipeline review · Next campaign · Single-threaded · Lost deals · Forecast |
| Content & ads | Missing facts · Sales content · Winning copy · Paid search · Paid social · Ad refresh · Dead ads · Retargeting lists |
| Reporting & ops | Weekly rhythm · Experiments · Small samples · Campaign retro · Quarterly review · Real reply rate · Test verdict · Reader test |

## The 14 decisions

Every agent ends on a decision receipt ([the template](templates/receipt.md)): what changed, the evidence and its date, what is known and what is assumed, the options, a recommendation, **your decision, left blank for you**, a proposed owner and a check date. Claude Code never fills that line: the guard refuses it. A decision counts once you type it in the receipt, or approve `node scripts/gtm.mjs decide`.

Each link opens the practice company's receipt for that decision.

| | When | Agent | What you get | Your call |
|---|---|---|---|---|
| [D01](examples/practice-company/work/receipts/2026-02-27_D01_segments.md) | Every month | Market & ICP | Wins and losses by segment | Expand, hold or drop |
| [D02](examples/practice-company/work/receipts/2026-01-08_D02_quarter-plan.md) | Every quarter | Market & ICP | Three scenarios | The quarter's plan |
| [D03](examples/practice-company/work/receipts/2026-01-12_D03_signal_practice-account-w031.md) | When it happens | Signals | A fresh signal and its evidence | Act, hold or drop |
| [D04](examples/practice-company/work/receipts/2026-02-02_D04_incident_c1.md) | When it happens | Lists & data | A data or bounce incident | Pause, limit or restart |
| [D05](examples/practice-company/work/receipts/2026-02-02_D05_pipeline-gap.md) | Every Monday | Outbound | A pipeline gap memo | The move and its owner |
| [D06](examples/practice-company/work/receipts/2026-01-27_D06_positive-reply_contact-l044-1.md) | When it happens | Replies & meetings | A positive reply | Who owns it, what's next |
| [D07](examples/practice-company/work/receipts/2026-02-02_D07_deal-help.md) | Every Monday | Deals | Deal exceptions | Which deals get help |
| [D08](examples/practice-company/work/receipts/2026-02-02_D08_commit.md) | Every Monday | Deals | The evidence per deal | The number you commit |
| [D09](examples/practice-company/work/receipts/2026-02-09_D09_deal-change_deal-l057.md) | When it happens | Deals | A deal changes | Step in or reforecast |
| [D10](examples/practice-company/work/receipts/2026-02-16_D10_win-loss_deal-f017.md) | When it happens | Deals | A win or a loss | One change to your ICP or message |
| [D11](examples/practice-company/work/receipts/2026-03-31_D11_channels.md) | Every month | Content & ads | Channel results | Scale, fix or stop |
| [D12](examples/practice-company/work/receipts/2026-03-31_D12_variance.md) | Every month | Reporting & ops | The variance, explained | What you correct |
| [D13](examples/practice-company/work/receipts/2026-04-06_D13_capacity.md) | Every quarter | Reporting & ops | Ramp and attainment ranges | Hiring and quotas |
| [D14](examples/practice-company/work/receipts/2026-04-06_D14_board-memo.md) | Every quarter | Reporting & ops | A one-page draft | The board memo |

The dated ones can run as scheduled tasks from [`schedules/`](schedules/README.md): the morning signal sweep, the daily bounce check, Monday's pipeline and deal reviews, Wednesday's replies, the day-21 retro, and the monthly and quarterly reviews. A scheduled run reads, prepares and stops at the decision. It never sends, never commits, and its prompt is never your yes.

## What is stopped in code

The guard is a hook Claude Code runs before each tool call it watches (`scripts/hooks/guard.mjs`), plus ask and deny rules in `.claude/settings.json`. The scripts refuse on their own too.

- **It asks you first** before any send, launch, spend or CRM write, and before any change to the ICP, the metric definitions, the forecast or the decision rights. Your yes covers that one call only.
- **It refuses, even with your yes in the chat:** a list under 90% verified going into a campaign (computed from the dated counts in the list: 90% passes, 89.99% is refused, no verification data is refused); a campaign created live instead of paused or as a draft; a send on a campaign whose bounces over the last 7 days passed 5% (5.00% keeps sending, 5.01% stops) until you restart it; anyone who opted out or is on your do-not-contact list; any change to the "Your decision" line of a receipt.
- **The 5% stop, with a sending tool connected:** if you approved the standing safety rule (once, with `node scripts/gtm.mjs standing-rule approve`, as `gtm/decision-rights.md` describes, and you can revoke it), the daily bounce check pauses the campaign through the tool, the one action Claude Code takes without asking, then hands you "pause, limit or restart". Without that rule, the pause asks you first.
- **The 5% stop, without a connected tool:** Claude Code cannot send or pause anything. The campaign is stopped in its records, its receipt is prepared, and you are asked to pause it in your sending tool.
- **Outside its reach:** sends you make by hand, your sending tool's own schedule, anything outside Claude Code. A campaign stopped here keeps sending there until it is paused there.
- **Every permission mode but Bypass permissions.** Never use Bypass permissions with this repository: the docs do not say what happens to a hook's answers there.
- **Without Node the hook cannot run,** and Claude Code then refuses every call the guard watches (`"onFailure": "block"`, which needs Claude Code 2.1.295 or later).

[The guard](docs/guard.md) has every case, with and without your tools. [SECURITY.md](SECURITY.md) says what the repository can touch and how to report a problem.

## Your data stays out of the repository

- Your workspace lives in `gtm/`, `data/` and `work/`, which Git ignores, as it ignores `.env` and `.mcp.json`.
- A fork of this public repository is public. Never commit real accounts, contacts or deals to it.
- The Monday deal review can run in the cloud on your fork because it reads your deals from your CRM connector while it runs. Your deals stay in your CRM, where your team already keeps them, and the fork holds none of them. The connector itself can write: every write asks, and an ask makes the run wait, so nothing is written while you are away.
- Every other cloud scheduled task needs your workspace: run it in the desktop app, or on a private copy of the repository (a new private repository, never a fork).

[Where your data lives](docs/data-path.md) walks the three paths step by step.

## The Monday deal review in the cloud

The last step: fork the repository and make the Monday deal review a cloud scheduled task.

1. **One repository, outside a Project.** The guard loads only in a task with exactly your fork, not run as threads in a Project.
2. **Only your CRM connector.** Remove every other connector from the task.
3. **The smoke test first.** A one-line test proves the guard is on before any real data is connected ([schedules/README.md](schedules/README.md)).
4. **Paste the prompt** from [schedules/monday-deal-review.md](schedules/monday-deal-review.md), with your stages, deal limits and quota.

Each Monday the run reads your open deals, reviews them in a scratch folder that is thrown away, never commits, and gives you the deals that need you, the moves for the week and the two drafts (which deals get help, the number you commit) as its final message. Cloud scheduled tasks are in research preview; [scheduled tasks](docs/scheduled-tasks.md) says what the docs say about them today.

## Where the rules come from

Every numbered rule in a skill's "Frontal's rule" section links to the Frontal source it comes from, at the commit the skill was built from, or says it is this repository's own choice. No outside benchmark is used: numbers come from your files or from a cited Frontal rule, and a missing figure is "not available", never an estimate.

## What is tested

- **`npm run check`**, 17 rules: exactly 8 agents and 64 skills against the canvas's tile list (`scripts/tiles.json`), each tile's line and chip number in its skill, every skill's sections and source citation, the 14 receipt templates and practice receipts with the decision blank, every relative link, no dashes, every practice file labelled, no dependency, the hooks in place, `.gitignore` keeping your workspace out, the first steps above, the safety lines in every scheduled prompt, and no third-party name. When the repository was built, each rule was broken on purpose in a copy and the check failed every time (a one-off run, not part of `npm test`).
- **`npm test`**: the gates at their edges, the receipts, the stage order, most commands run from the command line, and the real guard hook, run the way Claude Code runs it, on a fixture for each allow, ask and refuse case. When it was built, each guard rule was broken on purpose in a copy and a named test failed (a one-off run).
- **The practice quarter** was produced by following the skills with the repository's own commands, and its 14 receipts are checked against their templates.
- Both run on every push, on Windows and Linux, with Node 22 and 24.

Not tested yet:

- **A live session in the desktop app.** The hooks are tested by running them as Claude Code runs them, not yet in a live session with this repository open. Run the smoke test in [setup](docs/setup.md) when you first open it.
- **A live cloud scheduled task.** The Monday review's cloud path is tested on a scratch copy, not in a cloud run.
- **A connected tool.** No sending tool, CRM or inbox has been connected. The guard reads a connector tool's name for its action words, so a tool named like a read that does something else goes through as a read.

## Repo map

```text
CLAUDE.md                        how Claude Code coordinates the 8 agents: the order, the shared files, the decision rule
.claude/
  agents/                        the 8 agents, one file each
  skills/                        the 64 skills, one folder each
  settings.json                  the guard's hooks and its ask and deny rules
scripts/
  gtm.mjs                        the commands the skills call: gates, grades, receipts, reviews
  hooks/                         the guard and the session-start summary
  check.mjs                      npm run check
  tiles.json                     the canvas: 8 agents, 64 tiles, 14 decisions
templates/
  gtm/                           your shared ground, blank: ICP, metric definitions, decision log, decision rights and more
  data/                          the input files, headers only, and what each column holds
  receipt.md, receipts/          the decision receipt and its 14 forms
examples/practice-company/       one fictional quarter: every agent's output and the 14 receipts
schedules/                       the prompts for cloud and desktop scheduled tasks
docs/                            setup, where your data lives, scheduled tasks, the guard
tests/                           npm test
```

## Built by Frontal

<p>
  <a href="https://frontal.so/?utm_source=github&utm_medium=readme&utm_campaign=gtm-department">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="assets/frontal-logo-on-dark.svg">
      <img alt="Frontal" src="assets/frontal-logo-on-light.svg" height="28">
    </picture>
  </a>
</p>

[Frontal](https://frontal.so/?utm_source=github&utm_medium=readme&utm_campaign=gtm-department) builds and runs GTM systems for B2B companies. The skills in this repository reuse Frontal's own playbooks, published free.

Want a GTM system built and run for you? [Book a call at frontal.so](https://frontal.so/?utm_source=github&utm_medium=readme&utm_campaign=gtm-department).

---

<p align="center">MIT licensed. Use it, fork it, change it.</p>
