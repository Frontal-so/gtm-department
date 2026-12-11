# Set up the GTM department

Open the repository in the Claude Code desktop app and start with Market & ICP. Agree on who you sell to and what your data means before any agent touches a campaign. This page takes you from a fresh copy to that point, then to the rhythms.

The facts about the desktop app and connectors below come from Claude Code's docs as they read on 2026-12-11. If the app has changed since, its docs win.

## What you need

- **The Claude Code desktop app** on macOS or Windows, signed in with a Claude plan that includes it. The quickstart says: "You need a Pro, Max, Ultra, Team, or Enterprise subscription to follow along." The app includes Claude Code: "you don't need to install Node.js or the CLI to use the Code tab."
- **Node 22 or later.** The app does not need Node for itself, but this repository does: its guard and its scripts run as `node scripts/...`. Check in a terminal with `node --version`. If your terminal finds `node` and the app does not, the desktop docs say to "check that your shell profile properly sets up PATH, and restart the desktop app". Without Node the guard cannot run, and Claude Code then refuses the tool calls the guard watches ([the guard](guard.md)).
- **An up-to-date app.** The guard's fail-closed setting needs Claude Code 2.1.295 or later ([hooks reference](https://code.claude.com/docs/en/hooks), `onFailure`). `node scripts/gtm.mjs doctor` cannot check the app's version for you.
- **Git,** to copy the repository to your computer. The desktop docs add that "Sessions that run in their own worktree need Git."

## 1. Get the repository

Pick the copy that fits where your data will live ([where your data lives](data-path.md)):

- **To run the Monday deal review as a cloud scheduled task**: fork this repository on GitHub, then clone your fork. Your fork is public, like this repository, and your data never goes into it.
- **To keep your workspace in a repository** (every other scheduled task in the cloud): make a private copy instead, as section 3 of [the data path](data-path.md) shows, and clone that.
- **To work only on your computer:** clone this repository.

## 2. Open it in the desktop app

In the app's Code tab, as the desktop docs put it: "click the first control, the environment selector, and select the top entry in the **Local** group. Then click the project folder control beside the environment selector, select **Open folder…**, and choose your project's directory." Choose the folder you cloned.

A local session reads this folder's configuration: `CLAUDE.md` (how the 8 agents are coordinated), `.claude/agents/` (the 8 agents), `.claude/skills/` (the 64 skills) and `.claude/settings.json` (the guard's hooks and its ask and deny rules). The docs: "In local sessions, Desktop and CLI read the same configuration files", and "Permission rules, allowed tools, and other settings in `settings.json` apply to Desktop sessions." The repository commits no allow rule, so nothing waits on the workspace trust dialog: the settings docs say "`deny` and `ask` rules apply right away", and hooks in settings files are used before trust too.

When the session starts, a hook tells Claude Code where the work stands. On a fresh copy it says there is no workspace yet.

**The smoke test.** Before you add any data, see the guard refuse something. Ask Claude Code to run this shell command exactly as written and to report what happened:

```text
mkdir -p work/state && echo test > work/state/smoke-test.txt
```

The guard is on when the command is refused with a message that starts "gtm-department guard". If the command ran, the guard did not load: delete that file yourself, check Node with `doctor` (section 3), and add no real data until the command is refused. The same test for a cloud scheduled task is in [the scheduled task prompts](../schedules/README.md).

## 3. Check your computer and create your workspace

Say hello. Claude Code runs `node scripts/gtm.mjs status` and, on a fresh copy, `node scripts/gtm.mjs doctor`, then offers `node scripts/gtm.mjs init` (`CLAUDE.md`, "At the start of every session").

- `doctor` checks Node 22 or later and that `.claude/settings.json` is there, and says whether `gtm/` and `data/` exist yet. A line marked `FAIL` means the guard would not protect you: fix it before you add real data.
- `init` copies the blank templates into `gtm/` (your shared ground: ICP, metric definitions, decision log, decision rights, forecast, facts, assumptions, lessons, sources) and `data/` (CSV files with headers only, and `data/README.md`, which says what each file holds), and creates `work/` for everything the agents write. It never overwrites a file you already have.

`gtm/`, `data/` and `work/` are ignored by Git, so nothing you put in them is committed.

## 4. Try the practice company (optional)

`examples/practice-company/` is one fictional quarter, labelled as practice data on every file, with the receipts of all 14 decisions waiting for a decision. Ask for its status, or add `--practice` to any command:

```text
node scripts/gtm.mjs status --practice
```

[Its README](../examples/practice-company/README.md) walks the quarter in order. Its numbers are made up: none of them is a result or a benchmark. Never copy practice data into your workspace, or yours into it.

## 5. Start with Market & ICP

Ask Claude Code to start with Market & ICP. The `market-icp` agent works with you through its skills ICP rules, Buying group map and Account scoring:

1. It drafts `gtm/icp.md` with you: your offer, your segments, the company and title accept and reject rules, the buying-group roles and the scoring model.
2. It drafts `gtm/metric-definitions.md` with you: which verification statuses count as verified, your baseline positive reply rate, what counts as a meeting and an opportunity, your deal limits.
3. You agree each file: `node scripts/gtm.mjs agree icp`, then `node scripts/gtm.mjs agree metrics`. Each one asks for your yes first, and a field still marked "(to fill)" stops it. Add `--by "<your name or role>"` to record who agreed.
4. Account scoring writes `work/market-icp/accounts-scored.csv` from your accounts.

Until both agreements hold, Lists & data, Outbound, Replies & meetings, Content & ads and Reporting & ops refuse to start, and Signals waits for the agreed ICP. Deals' read-only review skills (Pipeline review, Single-threaded, Forecast, Lost deals) can run at any time. Every later edit to `gtm/icp.md` or `gtm/metric-definitions.md` asks you and voids its agreement until you agree it again.

Then the first pass runs the other agents in the order of `CLAUDE.md` ("The order of work"), each stopping at the decision that is yours.

## 6. Name your owners and decide on the standing safety rule

`gtm/decision-rights.md` holds who decides each action. Every edit to it asks you.

- **Owners.** Name the role that owns each kind of work (signals marked act, positive replies, list quality and sending, deals that need help, forecast and board memo). Receipts propose these owners; you confirm or change them.
- **The standing safety rule** is off until you turn it on. It reads: "Pause a campaign through the connected sending tool once its bounce rate over the last 7 days passes 5%, then hand pause, limit or restart to me as a D04 receipt." Turn it on by saying so in the chat and approving `node scripts/gtm.mjs standing-rule approve --by "<your words>"`; turn it off with `node scripts/gtm.mjs standing-rule revoke`. It is the one action on a campaign that Claude Code takes without asking you, and only where a sending tool is connected and a daily bounce check runs. Without it, or without a connected tool, a campaign past 5% is flagged and you are asked.

## 7. Connect your tools (optional)

The department works from the CSV and Markdown files you fill in `data/` and `gtm/`. Connectors are optional: your CRM, your sending tool, your inbox. In the desktop app: "Click **+** next to the prompt box, before or during the session, to add connectors in a local or SSH session with a Claude account." Connectors you added on claude.ai are available in Claude Code when you are signed in with your Claude subscription.

With a tool connected:

- Calls that only read go through. A call the guard cannot place as a plain read asks you first. Sends, launches, spend and CRM writes ask you, or are refused when a gate says no ([the guard](guard.md)).
- Once you have checked that a connector tool only reads data, you can list its full name (it starts `mcp__`) under "Connector tools that only read" in `gtm/decision-rights.md`, and it stops asking.
- Connect only what you use: a connected tool can write.

## 8. Run the rhythms

After the first pass, each stage runs on its own rhythm: every morning, Monday, Wednesday, Friday, day 21 after a launch, the end of the month, the first Monday of the quarter (`CLAUDE.md`, "After the first pass: the rhythms"). Run each in a session when it is due, or schedule it:

- [The scheduled task prompts](../schedules/README.md): which prompt runs where, the smoke test that proves the guard is on, and how to paste a prompt.
- [Scheduled tasks](scheduled-tasks.md): cloud and desktop scheduled tasks as Claude Code's docs describe them.
- [The Monday deal review](../schedules/monday-deal-review.md), the cloud task on your fork.

## The commands

The skills call these, and Claude Code runs them for you. Every command takes `--practice` (the practice company), `--root <folder>` (another workspace) and `--today YYYY-MM-DD` (pin the date). Exit code 0 means done, 1 means it could not run, 2 means refused, with the reason in plain words. The commands marked **yours** ask for your yes before they run.

| Command | What it does |
|---|---|
| `doctor` | Checks Node, the guard's settings and your workspace folders |
| `init` | Copies the blank templates into `gtm/` and `data/`; overwrites nothing |
| `status` | Where the work stands: agreements, lists, campaigns, the standing rule, which stages can start, receipts waiting |
| `agree icp`, `agree metrics` | **Yours.** Records your agreement to `gtm/icp.md` or `gtm/metric-definitions.md` |
| `require <stage>` | Says whether a stage can start, and why not |
| `list-gate <list.csv>` | The 90% gate, from the list's dated verification data; under 90% or no data is refused |
| `grade <list>` | List grade from A to F with its scorecard; below C or a hard block is refused |
| `export-list <list>` | The send-ready file: rows verified in the last 6 weeks, nobody who opted out or is on the do-not-contact list |
| `campaign-record <id> --list <list> --state paused\|draft` | Records a campaign built paused or as a draft, tied to its exported list |
| `bounce-check <daily counts.csv> --campaign <id>` | The bounce rate over the last 7 days; over 5% stops the campaign |
| `restart <id> [--limit <sends a day>]` | **Yours.** Restarts a campaign stopped for bounces |
| `standing-rule approve --by "<who>"`, `standing-rule revoke` | **Yours.** Turns the standing safety rule on or off |
| `incident --campaign <id>`, `incident --list <list>` | Writes the D04 receipt for a bounce or a data incident |
| `suppress <email>` | Adds an opt-out the same day; nothing in Claude Code removes one |
| `segments` | The monthly segment review (D01) |
| `scenarios` | The quarter's plan in three scenarios (D02) |
| `pipeline-review` | The Monday deal review (D07, D08); `--print` writes no file |
| `reply-rates` | The Wednesday reply scores |
| `facts-check <draft.md>` | Refuses while a draft states something your facts do not hold, and lists each open question |
| `retro` | The campaign retros at day 21 |
| `experiments` | The test register and each test's verdict |
| `sample-size --base <%>` | How many sends a test needs, from your own rate; writes nothing |
| `variance --month YYYY-MM`, `variance --quarter YYYY-Qn` | Plan against actual (D12) |
| `capacity` | Attainment per rep and next quarter's coverage (D13) |
| `reader-score --predictions <run.csv>` | Your hand labels against the reader's runs |
| `receipt <spec.json>` | Writes a decision receipt with your decision left blank; never overwrites one |
| `decide <receipt.md> --decision "<your words>"` | **Yours.** Records your decision in the receipt and the decision log |

Run any of them as `node scripts/gtm.mjs <command>`. A command missing what it needs prints its usage.
