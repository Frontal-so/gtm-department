# Scheduled tasks

A scheduled task runs one of this repository's prompts on a schedule: the Monday deal review, the morning signal sweep, the reviews at the end of the month and the quarter. Claude Code offers two kinds, in the cloud and in the desktop app. This page says how each works and what it means for this repository. The prompts themselves, and which one runs where, are in [schedules/](../schedules/README.md).

Everything below is from Claude Code's docs as they read on **2026-12-11**: the cloud page "Automate work with scheduled tasks", [Desktop scheduled tasks](https://code.claude.com/docs/en/desktop-scheduled-tasks) and the [hooks reference](https://code.claude.com/docs/en/hooks). Cloud scheduled tasks are in research preview: "Their behavior, limits, and API surface may change." If the docs say something else when you set one up, they win.

## Cloud or desktop

| | Cloud scheduled task | Desktop scheduled task |
|---|---|---|
| Where it runs | Anthropic's cloud, on a fresh clone of your repository on GitHub | Your computer, in this repository's folder |
| When it fires | On schedule, whether or not your computer is on | Only "while the app is open and your computer is awake" |
| Your data | None in a fork; your workspace only in a private copy; your CRM through its connector | Your workspace (`gtm/`, `data/`, `work/`) |
| What it keeps | Nothing: the copy goes when the run ends, and the result is the run's final message | Its pages and receipts under `work/`, as a session writes them |
| Permissions | Starts in auto mode; an ask makes the run wait for you | The permission mode you set on the task; unchanged, your Claude Code settings |
| This repository's guard | Loads only with one repository, outside a Project | Loads, from the folder's `.claude/settings.json` |
| How often | At most once an hour | At most once an hour |

## Cloud scheduled tasks

### What a run is

- "Each repository is cloned at the start of a run." "Claude starts from the repository's default branch unless your prompt specifies otherwise", and "Claude creates `claude/`-prefixed branches for its changes." This repository's prompts never commit or push.
- "Scheduled tasks run autonomously as full Claude Code cloud sessions. The session runs shell commands, uses skills, and calls any connectors you include. Those skills include the ones committed to the cloned repository." Each run gets a fresh virtual machine with Node 22 by default, so the guard and the scripts run there.
- What comes over from the repository, in a task with one repository: `CLAUDE.md`, `.claude/skills/` and `.claude/agents/`, and `.claude/settings.json` hooks with its `deny` and `ask` permission rules. Its `allow` rules do not ("These need workspace trust, which the session starts without"); this repository commits none. Skills and agents in your own `~/.claude/` folder do not come over.
- "Scheduled tasks belong to your individual claude.ai account. They are not shared with teammates." "Anything a scheduled task does through your connected GitHub identity or connectors appears as you."

### Create one

1. **Choose where to start it.** The docs name three places: the web, the desktop app and the command line. In the desktop app: "In the Desktop app's **Code** tab, click **Scheduled** in the sidebar or in the sidebar's **More** menu, then **New task** or **New**". In a session, `/schedule` creates one in conversation (not from inside a cloud session). Do not create it from inside a Project: "when you ask for scheduled work in a project, Claude creates a cloud scheduled task that runs as threads in that project", and threads in a Project do not load this repository's hooks or permission rules.
2. **Select exactly one repository:** your fork for the Monday deal review, your private copy for any other prompt ([where your data lives](data-path.md)). With several repositories, this repository's settings are not read.
3. **Remove every connector the prompt does not need.** "All of your connected MCP connectors are included by default. Remove any the task doesn't need: Claude can use an included connector during a run, including writes." They are under **Advanced settings**, the **Connectors** tab. Servers you added on your own computer do not appear in that list.
4. **Run the smoke test before you connect anything** ([schedules/README.md](../schedules/README.md), "Before you schedule a cloud task"). If the guard does not refuse the test command, it is not active in that task: connect nothing.
5. **Paste the prompt** from its file in `schedules/`, set its first line to `Run mode: cloud`, and fill what it asks you to fill.
6. **Set the schedule.** A five-field expression is read in UTC: "`0 9 * * 1-5` runs at 9:00 AM UTC on weekdays." "Expressions that run more often than once per hour are rejected." "If you schedule a run exactly on the hour, such as 9:00, it can start several minutes late", so each prompt suggests a few minutes past the hour. The frequency menu also has One-time and Custom.
7. **On a Team or Enterprise plan,** the organization's scheduled tasks toggle "at **Organization settings > Capabilities > Remote sessions** must be on".

### While a run works

- **It starts in auto mode.** "You don't choose a permission mode when you create the task", and "that session begins in auto mode unless auto mode is unavailable."
- **An ask makes it wait.** "A run still stops and waits for an answer in cases such as these: **Actions that prompt even in auto mode**: for example, an action that matches an ask rule". This repository's guard asks before every send, launch, spend, CRM write or connector call it cannot place as a plain read, so none of them happens while you are away. "To answer a waiting prompt, open the run from the task's detail page."
- **The prompt is not your yes.** "The fired prompt is therefore not live user input and can't act as approval or consent for actions during the run." Every prompt in `schedules/` says the same, and the guard holds it.
- **Read the result.** The run's final message holds the review and the drafts; open the run from the task's page to read it. The docs: run outcomes "say how the session ended, not whether Claude completed the work your prompt describes."
- **Network.** "A **Default** environment is provided with **Limited** network access." Which sites a run can reach depends on the environment, and "if nobody answers when Claude asks to open a web page, it now searches for the page instead."

### Limits

- Scheduled runs, one-off runs included: 100 an hour for your account. **Run now**: 30 an hour for each task.
- "Scheduled tasks draw down subscription usage the same way interactive sessions do."
- On the GitHub connection: "After 72 hours without a connection, the task turns off."

## Desktop scheduled tasks

- "Local scheduled tasks require Claude Desktop 1.1.5368 or later."
- A local task "runs on your machine with direct access to your files and tools, but only fires while the app is open and your computer is awake". It works on the folder as it is, "including uncommitted changes", which is where your workspace lives.

### Create one

1. Open **Scheduled**, then **New task**, and give it a name.
2. Paste the prompt from its file in `schedules/` as its instructions, with its first line `Run mode: desktop`.
3. Turn on **Only on this computer**.
4. "In the **Local folder** row, select a folder": this repository's folder, the one holding your `gtm/` and `data/`.
5. Pick the trigger (the day and time), then the permission mode and the model. Leave the permission mode unchanged: "if you leave it unchanged, runs use your Claude Code settings", which keeps this repository's guard and its ask and deny rules in force.

### Missed runs

"If your computer sleeps through a scheduled time, the run is skipped." "Desktop starts exactly one catch-up run for the most recently missed time", so "A task scheduled for 9am might run at 11pm if your computer was asleep all day." A morning sweep can arrive late in the day.

### Where the prompt is kept

The app keeps each task's prompt in `~/.claude/scheduled-tasks/<task-name>/SKILL.md`, on your computer, outside this repository. "Schedule, folder, and enabled state are not in this file."

## The guard in a scheduled task

- **Cloud:** the guard loads only in a task with exactly one repository that does not run as threads in a Project. Otherwise it is inactive, and these prompts must not run there. The smoke test tells you which case you are in.
- **Desktop:** the guard loads from the folder, as in any session.
- The one action taken without asking is the pause past 5% bounces, in the daily bounce check, which runs on your computer only, and only after you approved the standing safety rule (`node scripts/gtm.mjs standing-rule approve`; the rule is in `gtm/decision-rights.md`).

What the guard asks, refuses and cannot see: [the guard](guard.md).

## What the docs do not settle

- **A question from a cloud run.** The docs say a run waits on a permission prompt. They do not say a run can ask you any other question and wait. So every prompt here stops at the step that needs you and says so in its final message.
- **Connector tools with their own setting.** "MCP tools marked `requiresUserInteraction` prompt on every call", so a desktop run that calls one stalls each time. On a connector your organization limits, tools without a setting of their own ask before every use, and an ask makes a cloud run wait.
