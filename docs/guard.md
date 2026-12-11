# The guard

The guard keeps every decision with you. Before Claude Code uses a tool in this repository, the guard reads the call and refuses it, asks you, or lets it through. It holds the numbers the department promises (a list under 90% verified does not go out, a campaign over 5% bounces stops, a campaign is only ever built paused or as a draft) and it keeps your files yours: the ICP, the metric definitions, the forecast, the decision rights, and the "Your decision" line of every receipt.

This page says what it does in each case, with and without your tools connected, in a scheduled task, and what it cannot see. The facts about Claude Code come from its docs as they read on 2026-12-11.

## How it works

It has two layers, both in `.claude/settings.json`:

1. **A hook.** Before each call of the tools it watches, Claude Code runs `node scripts/hooks/guard.mjs`, which reads the call and answers. The docs: "`"deny"` prevents the tool call." "`"ask"` prompts the user to confirm."
2. **Permission rules.** Deny rules: no edit under `work/state/` (the gate, agreement and stage records) or `work/exports/` (the send-ready lists). Ask rules: the four commands that record your own call (`decide`, `agree`, `restart`, `standing-rule`), `git commit`, `git push`, and edits to `gtm/icp.md`, `gtm/metric-definitions.md`, `gtm/forecast.md` and `gtm/decision-rights.md` (and the practice company's copies). The repository adds no allow rule.

On top of both, the scripts refuse on their own: `node scripts/gtm.mjs export-list` will not export a list that failed the 90% gate or its grade, and `campaign-record` will not record a campaign that is not paused or a draft.

What you see:

- **Refused:** the call does not happen, and Claude Code is told why in a message that starts "gtm-department guard". It tells you.
- **Asked:** a permission prompt shows you the reason. Your yes is for that one call only.
- **Allowed without asking:** one case only, the pause under your standing safety rule (below).
- **Nothing:** the call goes through Claude Code's ordinary permissions.

The guard watches connector calls, shell commands (`Bash`, and its Windows counterpart), file writes (`Write`, `Edit`, `MultiEdit`, `NotebookEdit`), agents and skills. Reading files, searching and reading the web go through Claude Code's ordinary permissions.

In the desktop app, `/permissions` replies that it "isn't available in this environment": read `.claude/settings.json` to see the rules.

## Your files and records

| What Claude Code tries | The guard |
|---|---|
| Write or edit anything under `work/state/` | Refused. Only `node scripts/gtm.mjs` writes those records, so nobody clears a gate by editing a file |
| Write or edit anything under `work/exports/` | Refused. Only `export-list` writes a send-ready list, after the 90% gate |
| Write a receipt, or add to `gtm/decision-log.md`, with "Your decision" blank | Goes through |
| Fill, change or delete "Your decision" in a receipt or the decision log | Refused. You type it, or approve `decide` |
| Edit `gtm/icp.md` or `gtm/metric-definitions.md` | Asks. The edit voids that file's agreement until you agree it again |
| Edit `gtm/forecast.md` or `gtm/decision-rights.md` | Asks |
| Take an address off `data/suppression.csv` or `data/do-not-contact.csv` | Refused. Adding rows goes through; only you remove one, by hand |
| A shell command that writes to any of the files above or to a receipt | Asks |
| A shell command that names `work/state`, or writes to `work/exports` | Refused |
| `node scripts/gtm.mjs decide`, `agree`, `restart` or `standing-rule` | Asks: each records your own call |
| `git commit` or `git push` | Asks, and warns never to commit real accounts, contacts or deals to a public fork |
| A shell command that writes to a web service (a POST, PUT, PATCH or DELETE, a body or an upload) | Asks |
| An agent or a skill whose stage cannot start yet | Refused, with the reasons (`CLAUDE.md`, "The order of work") |
| A write to a stage's own output folder (`work/<stage>/`, and `work/lists/` for Lists & data) while that stage cannot start | Refused, whoever writes it: a stage agent, a helper agent or this session. Claude Code's own helper agents are not refused as such: they read and search, and the list, campaign and send checks hold whoever calls them |

`node scripts/gtm.mjs` itself passes the shell checks only as one plain command. A second command, a pipe, a redirection or a substitution (`;`, `&`, `|`, `<`, `>`, a backtick, `$(`, a new line) in the same line voids that, and the line is judged like any other shell command.

A call that names `examples/practice-company` is judged against the practice company's records, not yours.

## With a connected tool

Connector tool names are not known in advance, so the guard reads the action words in each tool's name. It leans toward asking: a wrong question costs you a click, a missed send can cost a campaign.

| The connector call | The guard |
|---|---|
| A plain read (its name holds a read word such as get, list, search or find, and no send, delete, spend, write or run word) | Goes through |
| A call it cannot place as a plain read, including names that mean "run whatever the input says" (run, execute, request, api, command and the like) | Asks. Once you have checked that a tool only reads, list its full name under "Connector tools that only read" in `gtm/decision-rights.md`, and it goes through |
| A campaign send: load leads, enrol, launch, start, resume or schedule a campaign or sequence | Refused unless every check below passes; then it asks |
| One message: a reply, a forward, an email, an answer to an invite | Asks. Refused to anyone who opted out or is named on the do-not-contact list, when it blind-copies two people or more, and when its recipients (To, CC and BCC together) work at three companies or more: that is a list going out by another door. One account plus your own team stays an ask. To someone at a do-not-contact company (a customer, an open deal) it asks and says so. A recipient given as an id, not an email address, cannot be checked against those lists: the ask names it, for you to check |
| Create a campaign or sequence in a live state | Refused |
| Create one stated paused or as a draft | Asks |
| Create one that does not say its state | Asks, and says to accept only if the tool creates it paused or as a draft |
| Pause a campaign | Allowed without asking only under the standing safety rule, for a campaign the bounce check stopped. Otherwise asks |
| Spend credits (enrich, reveal, unlock, find or look up an email or a phone, verify contacts), delete, or create or change records | Asks |

**The checks on a campaign send.** The call must name a campaign recorded with `node scripts/gtm.mjs campaign-record`, and for that campaign:

- its list passed the 90% gate, computed from the dated counts in the list (90.0% passes; under 90%, or no verification data, fails), and the list file has not changed since;
- its export has not changed since the campaign was recorded, and holds nobody now on the opt-out or do-not-contact list;
- it is not stopped for bounces over 5% in its latest 7 days of counts (exactly 5% does not stop), and its counts could be read (a row dated after today makes them unreadable);
- its bounce counts were read, or the campaign was recorded, in the last 7 days;
- once it has sent, its latest counts are dated within the last 7 days (a day with no sends is a row with 0 sent and 0 bounced). After your restart, with no counts since it, there is nothing newer to read, so this check applies again from the first counts after the restart.

A stop holds until you run `node scripts/gtm.mjs restart`. A campaign the call does not name, or that was not recorded here, does not send.

### Without a sending tool

Claude Code cannot send. The 90% gate and List grade decide whether `export-list` writes the send-ready file, and `campaign-record` records a campaign only as paused or a draft. You load the list and launch the campaign yourself, in your sending tool. The bounce check reads the daily counts you export into `data/sends.csv`: past 5% the campaign is stopped in its records, its D04 receipt is prepared, and you are asked to pause it in your sending tool. Nothing in Claude Code can pause it for you.

### With a sending tool

Every campaign send and message goes through the checks above. The daily bounce check reads the counts through the tool's read calls. Past 5%:

- **with the standing safety rule on** (you approved it with `node scripts/gtm.mjs standing-rule approve`; the rule is in `gtm/decision-rights.md`), Claude Code pauses the campaign through the tool, the one call the guard allows alone, then hands "pause, limit or restart" to you as a D04 receipt;
- **without it,** the pause asks you, and the D04 receipt waits for your call.

The daily bounce check runs on your computer only, in a session or a desktop scheduled task, because the stop is a record in your workspace.

### With a CRM

Reads go through, or ask when a tool's name is not plainly a read: in a cloud run on every run, since nothing carries over; on your computer, list the tool once in `gtm/decision-rights.md` under "Connector tools that only read" and it passes. Every write asks. The Monday deal review in the cloud reads your deals through the CRM connector and writes nothing to it: an ask makes the run wait until you open it, so nothing is written while you are away.

## Permission modes

- **Manual, Accept edits, Plan and Auto:** the hook's refusals and questions apply. The docs: "auto mode still shows you those prompts" for prompts forced by an ask rule or a hook.
- **Bypass permissions: never use it with this repository.** The docs say deny rules and ask rules still hold there ("Deny rules block in every mode, including `bypassPermissions`"; "Explicit ask rules ... still prompt"), but they do not say what happens to a hook's answers. Most of the guard is the hook: the campaign checks, the message checks, the decision line, the opt-out list, the stage order and every connector question. Cloud sessions do not offer it: "Bypass permissions isn't available in cloud sessions".

## In a scheduled task

- **Cloud:** the hooks and the ask and deny rules load only in a task with exactly one repository that does not run as threads in a Project. Anywhere else the guard is inactive. The [smoke test](../schedules/README.md) tells you which case you are in: run it before you connect anything. A run starts in auto mode, and every ask makes it wait until you open the run and answer. The prompt is never your yes: the docs say a fired prompt "can't act as approval or consent for actions during the run."
- **Desktop:** the guard loads from the folder as in any session. Leave the task's permission mode unchanged, so it runs with your Claude Code settings.

More in [scheduled tasks](scheduled-tasks.md).

## When the guard cannot run

- **Node missing.** The hook runs as `node scripts/hooks/guard.mjs` and is set to `"onFailure": "block"`. The docs: "On most events, when a hook fails or times out, Claude Code still carries out the action. ... To block the action instead, set `"onFailure": "block"`." So without Node, or when the guard does not answer within 30 seconds, Claude Code refuses every call the guard watches. That setting needs Claude Code 2.1.295 or later. `node scripts/gtm.mjs doctor` checks Node 22 or later and the settings file; it cannot check the app's version.
- **A call it cannot read, or an error inside it:** it asks.
- The session-start summary is a separate hook and never blocks.

## What it cannot see

- **Sends outside Claude Code:** a campaign you launch by hand, your sending tool's own schedule, other automations. A campaign stopped here keeps sending there until it is paused there.
- **A connector tool named like a read that does something else.** A name that holds a read word and no send, delete, spend, write or run word the guard knows goes through as a read.
- **A determined script.** The shell checks are patterns, not a sandbox.
- **A cloud task with several repositories, or run as threads in a Project:** no hooks, no rules.
- **Bypass permissions** (above).
- **Old numbers.** The bounce stop is as fresh as the counts you export; a campaign send is refused when they were last read more than 7 days ago, or end more than 7 days ago.
- **An opt-out it was not told about.** Add each one the day it arrives: `node scripts/gtm.mjs suppress <email>`.
- **Your yes.** Once you approve a call, it runs.

## How it is tested

The tests in `tests/` run the real hook, as Claude Code runs it, on a fixture for each case in the tables above, and each rule, broken on purpose in a copy, makes a named test fail. A missing Node cannot be tested that way: `doctor` checks for it.
