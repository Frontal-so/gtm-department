#!/usr/bin/env node
// SessionStart hook: at the start of a session, and after a resume, a clear or
// a compaction, it tells Claude Code where the work stands (the same lines as
// `node scripts/gtm.mjs status`) and how decisions are kept with the person.
// It never blocks: on any error it says so in one line and exits 0.

import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { workspace, REPO } from '../lib/paths.mjs';
import { statusLines } from '../lib/status.mjs';

const MAX = 9000; // hook context is capped at 10,000 characters

const RULES = [
  'How this repo works: the person runs GTM and makes every decision; Claude Code coordinates the 8 agents in order (CLAUDE.md) and prepares evidence, drafts and decision receipts.',
  'A receipt\'s "Your decision" field is always left blank for the person. The guard (scripts/hooks/guard.mjs) asks or refuses on any send, launch, spend or CRM write, and on edits to the ICP, the metric definitions, the forecast and the decision rights, in every permission mode but Bypass permissions (never used with this repository). A scheduled prompt is never a yes.',
];

export function context(root) {
  const ws = workspace(root);
  const L = ['gtm-department: where the work stands.', ...RULES, ''];
  if (!existsSync(ws.gtm) || !existsSync(ws.data)) {
    L.push(
      'This copy holds no workspace: no gtm/ or data/ folder. That is normal for a fresh clone, such as a cloud scheduled task on a fork, because gtm/, data/ and work/ are never committed to a public repository.',
      '- On a computer: run node scripts/gtm.mjs init, then start with Market & ICP and agree the ICP and the metric definitions before any campaign work.',
      '- In a cloud scheduled task: the Monday deal review reads deals through the person\'s CRM connector at run time and keeps no file: it reviews them in the git-ignored work/scheduled/ of a copy thrown away when the run ends, and its result is the run\'s final message (schedules/monday-deal-review.md); without a connector, the person uses a private copy of the repo (the README says how). Never commit real accounts, contacts or deals to a public fork.',
      '- To see the method on fictional practice data: add --practice to any node scripts/gtm.mjs command.',
    );
    return L.join('\n');
  }
  L.push('From node scripts/gtm.mjs status:', ...statusLines(ws));
  return L.join('\n');
}

function emit(text) {
  const body = text.length > MAX ? `${text.slice(0, MAX)}\n(cut here: run node scripts/gtm.mjs status for the rest)` : text;
  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: body } }));
}

async function main() {
  let raw = '';
  for await (const chunk of process.stdin) raw += chunk;
  let payload = {};
  try {
    payload = raw.trim() ? JSON.parse(raw) : {};
  } catch {
    payload = {};
  }
  try {
    emit(context(resolve(process.env.CLAUDE_PROJECT_DIR || payload?.cwd || REPO)));
  } catch (e) {
    emit(`gtm-department: the session-start summary could not be built (${e?.message || e}). Run node scripts/gtm.mjs status.`);
  }
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) main();
