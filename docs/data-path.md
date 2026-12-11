# Where your data lives

This repository holds methods: the agents, the skills, the scripts, the guard, the templates and a fictional practice company. Your accounts, contacts, deals, replies and decisions never go into it. They live in three folders that Git ignores: `gtm/` (your ICP, metric definitions, decision log and the rest of the shared ground), `data/` (your exports) and `work/` (everything the agents write, the receipts included).

**Never commit real accounts, contacts, deals or replies to a public fork.** GitHub's docs: "A fork's visibility depends on the upstream repository", "Public repository forks are public, and private repository forks are private", and "You cannot change the visibility of a fork by itself." This repository is public, so every fork of it is public.

There are three safe ways to work, and the Monday deal review in the cloud is the second.

## 1. On your computer (the default)

Open the repository's folder in the Claude Code desktop app ([setup](setup.md)), then run `node scripts/gtm.mjs init`. It copies the blank templates into `gtm/` and `data/` and overwrites nothing. You fill them, the agents write under `work/`, and none of the three folders is ever committed. `.mcp.json` and `.env` are ignored too, because a committed server file can carry keys.

Desktop scheduled tasks run here, on your computer, with your workspace ([scheduled tasks](scheduled-tasks.md)).

## 2. The Monday deal review as a cloud scheduled task on your fork

This is how the deals that need you are flagged before the meeting with your laptop closed, while the fork holds no data:

- A cloud run starts from a fresh clone of your fork, which holds none of your data.
- The settings the review needs (your stages, your deal limits, your quota) go into the task's prompt, which stays in the task on your Claude account, not in the repository.
- The deals come from **your CRM connector**, attached to that one task, read while the run works. The run uses the connector's read and search calls only.
- **The connector itself can write.** No read-only mode for a connector is documented. The guard asks before any CRM write and before any connector call it cannot place as a plain read, and an ask makes a cloud run wait until you open it: nothing is written while you are away.
- The run reviews the deals in a scratch folder inside its own copy (`work/scheduled/`, ignored by Git), never commits, and gives the review and the two Monday drafts as its final message. The copy is thrown away when the run ends, so nothing is kept.

The prompt and the steps before you schedule it: [schedules/monday-deal-review.md](../schedules/monday-deal-review.md).

## 3. A private copy, for every other scheduled task in the cloud

Without a CRM connector, or to run the other prompts in the cloud, make a private copy of the repository and keep your workspace there. A fork cannot be made private, so the copy is a new repository:

1. On GitHub, create a new repository and choose **Private** as its visibility. GitHub's docs: "When you create a repository, you can choose to make the repository public or private."
2. Copy this repository into it, as GitHub's "Duplicating a repository" page shows: a bare clone of this repository, then, inside it, a mirror push to your new repository's address.
3. Or, where this repository offers **Use this template**: click it, choose **Create a new repository**, pick yourself as the owner, and choose **Private** as the visibility if you are offered it. GitHub's page asks you to "Choose a repository visibility" and does not say which choices a public template allows, so check the next step whichever way you came.
4. **Check that the new repository says Private** on its page before you add any data.
5. Only then, in that private copy, open `.gitignore`, find the block marked "Private copy block", and delete its three lines (`/gtm/`, `/data/`, `/work/`), keeping the two marker lines around them, so `gtm/`, `data/` and `work/` can be committed there. The repository's check (`npm run check`, rule 13) passes an empty block, as a private copy, and fails a block only partly changed. It cannot tell a private copy from a public fork, so step 4 is the check that protects you.

A scheduled task on the private copy still never commits: a cloud run keeps nothing, and its result is its final message. Your workspace in the private copy is what each run reads: commit and push it there yourself before a run.

## What a fresh copy does with no data

A cloud run on a fork, without a connector, finds no deal file: `node scripts/gtm.mjs pipeline-review` writes nothing and names the two paths above. The session-start hook says the same when a session opens on a copy with no `gtm/` or `data/` folder. Every other scheduled prompt stops at its first step and says it needs your workspace.

## The practice company

`examples/practice-company/` is fictional practice data, labelled on every file, so you can try the department before you add anything of yours. Add `--practice` to any `node scripts/gtm.mjs` command to work on it. Never copy practice data into your workspace, or yours into it.
