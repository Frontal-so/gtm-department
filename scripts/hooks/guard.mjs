#!/usr/bin/env node
// The guard: a PreToolUse hook that keeps every decision with the person.
// It reads the hook's JSON on stdin and prints a decision (ask, deny or, in
// one case, allow) or nothing. See docs/guard.md for every case it covers and
// what it cannot see.

import { readFileSync, existsSync } from 'node:fs';
import { join, resolve, relative, isAbsolute } from 'node:path';
import { pathToFileURL } from 'node:url';
import { classifyTool, sendKind, splitMcp, stringValues, campaignState, shellNetworkWrite, SEND, DELETE, SPEND, WRITE, CREATE_CAMPAIGN, PAUSE_CAMPAIGN, UNKNOWN } from './classify.mjs';
import { workspace, REPO, PRACTICE_ROOT } from '../lib/paths.mjs';
import { readGates, campaignClearance, messageClearance } from '../lib/gates.mjs';
import { canStart, stageBySlug } from '../lib/stage.mjs';
import { readJson, readText } from '../lib/files.mjs';
import { decisionTouched } from '../lib/receipts.mjs';
import { isSuppressionPath, removedAddresses } from '../lib/suppression.mjs';
import { today } from '../lib/dates.mjs';

const ask = (reason) => ({ decision: 'ask', reason });
const deny = (reason) => ({ decision: 'deny', reason });
const allow = (reason) => ({ decision: 'allow', reason });

const WHAT = {
  [SEND]: 'sends a message, or starts, resumes or feeds a campaign or sequence',
  [DELETE]: 'deletes, removes or archives data',
  [SPEND]: 'spends enrichment or verification credits',
  [WRITE]: 'creates or changes records in a connected tool',
  [UNKNOWN]: 'is a connector action the guard cannot place as a plain read',
};

function rel(root, p) {
  const abs = isAbsolute(p) ? p : resolve(root, p);
  return relative(root, abs).split('\\').join('/');
}

const PROTECTED = {
  'gtm/icp.md': 'the ICP, its segments and its accept and reject rules',
  'gtm/metric-definitions.md': 'the metric definitions',
  'gtm/forecast.md': 'the committed forecast',
  'gtm/decision-rights.md': 'the decision rights and the standing safety rule',
};

function practiceAware(path) {
  // examples/practice-company/gtm/icp.md is protected the same way.
  return path.replace(/^examples\/practice-company\//, '');
}

function fileTarget(input) {
  return input?.file_path || input?.notebook_path || input?.path || '';
}

function newContent(tool, input, before) {
  if (tool === 'Write') return input.content ?? '';
  if (tool === 'Edit') {
    const old = input.old_string ?? '';
    const neu = input.new_string ?? '';
    if (!old) return before + neu;
    return input.replace_all ? before.split(old).join(neu) : before.replace(old, neu);
  }
  if (tool === 'MultiEdit') {
    let text = before;
    for (const e of input.edits || []) {
      const old = e.old_string ?? '';
      text = e.replace_all ? text.split(old).join(e.new_string ?? '') : text.replace(old, e.new_string ?? '');
    }
    return text;
  }
  return null;
}

function judgeFileWrite(root, tool, input) {
  const target = fileTarget(input);
  if (!target) return null;
  const r = rel(root, target);
  const p = practiceAware(r);
  if (/(^|\/)work\/state\//.test(r)) return deny(`${r} is a gate, agreement or stage record. Only node scripts/gtm.mjs writes it, so nobody can clear a gate by editing a file.`);
  if (/(^|\/)work\/exports\//.test(r)) return deny(`${r} is a send-ready export. Only node scripts/gtm.mjs export-list writes exports, after the list passes the 90% gate.`);
  if (isSuppressionPath(r)) {
    const abs = isAbsolute(target) ? target : resolve(root, target);
    const before = existsSync(abs) ? readFileSync(abs, 'utf8') : '';
    const after = newContent(tool, input, before);
    if (after === null) return ask(`${r} is the opt-out or do-not-contact list; this edit cannot be read, so it asks.`);
    const gone = removedAddresses(before, after);
    if (gone.length) return deny(`This edit takes ${gone.slice(0, 3).join(', ')}${gone.length > 3 ? ` and ${gone.length - 3} more` : ''} off ${r}. Nobody on the opt-out or do-not-contact list is put back by Claude Code: only the person edits that file by hand. Adding rows is fine.`);
    return null;
  }
  const isReceipt = /(^|\/)work\/receipts\/.+\.md$/.test(r) || p === 'gtm/decision-log.md';
  if (isReceipt) {
    const abs = isAbsolute(target) ? target : resolve(root, target);
    const before = existsSync(abs) ? readFileSync(abs, 'utf8') : '';
    const after = newContent(tool, input, before);
    if (after === null) return ask(`${r} holds decisions; this edit cannot be read, so it asks.`);
    if (decisionTouched(before, after)) return deny(`This edit fills or changes "Your decision" in ${r}. That field is the person's. Leave it blank; the person types it, or runs node scripts/gtm.mjs decide (which asks them first).`);
    return null;
  }
  // A stage's own output folder follows the order, whoever writes it (a stage
  // agent, a helper agent or the main session).
  const stageDir = /^work\/([^/]+)\//.exec(p);
  if (stageDir) {
    const slug = stageDir[1] === 'lists' ? 'lists-data' : stageDir[1];
    if (stageBySlug(slug)) {
      const refused = judgeStage(root, slug, input, `${r} is ${stageBySlug(slug).name}'s output, written only once that stage can start. Work runs in order: see CLAUDE.md.`);
      if (refused) return refused;
    }
  }
  if (PROTECTED[p]) return ask(`This changes ${PROTECTED[p]} (${r}). Only the person changes it: say yes only if you asked for this exact change. A change to the ICP or the metric definitions also voids their agreement until you agree them again.`);
  return null;
}

// The script exemption holds for one plain invocation only: any shell operator
// (a second command, a pipe, a redirection, a substitution) voids it.
const SCRIPT = /^\s*node\s+(?:\.\/)?scripts[\\/]gtm\.mjs\b/;
const SHELL_OPERATOR = /[;&|<>`\n\r]|\$\(/;
const scriptOnly = (c) => SCRIPT.test(c) && !SHELL_OPERATOR.test(c);
const PERSON_COMMANDS = /gtm\.mjs['"]?\s+(decide|agree|restart|standing-rule)\b/;
const PROTECTED_SHELL = /(gtm[\\/](icp|metric-definitions|forecast|decision-rights|decision-log)\.md|work[\\/]receipts|data[\\/](suppression|do-not-contact)\.csv)/;
const SHELL_WRITE = /(>|\btee\b|\bsed\s+-i|\bperl\s+-[a-z]*i|\bcp\b|\bmv\b|\brm\b|\bdel\b|Set-Content|Add-Content|Out-File|Remove-Item|Move-Item|Copy-Item|writeFile|appendFile|unlink|rename)/;

function judgeShell(command) {
  const c = String(command || '');
  if (/work[\\/]state/.test(c) && !scriptOnly(c)) return deny('Gate, agreement and stage records (work/state) change only through node scripts/gtm.mjs.');
  if (/work[\\/]exports/.test(c) && SHELL_WRITE.test(c) && !scriptOnly(c)) return deny('Send-ready exports are written only by node scripts/gtm.mjs export-list, after the 90% gate.');
  if (PERSON_COMMANDS.test(c)) return ask('This records the person\'s own call (a decision, an agreement, a restart or the standing safety rule). Say yes only if these are your words.');
  if (PROTECTED_SHELL.test(c) && SHELL_WRITE.test(c) && !scriptOnly(c)) return ask('This shell command may change the ICP, the metric definitions, the forecast, the decision rights, the decision log, a receipt, or the opt-out or do-not-contact list. Those are the person\'s.');
  if (/\bgit\s+(?:-C\s+\S+\s+)?(commit|push)\b/.test(c)) return ask('A commit or a push publishes files. If this repo is a public fork, never commit real accounts, contacts or deals.');
  if (shellNetworkWrite(c)) return ask('This command writes to a web service (a POST, PUT, PATCH or DELETE, a body or an upload). It may send, spend or change data outside this folder.');
  return null;
}

function judgeMcp(root, toolName, input) {
  const { server, tool } = splitMcp(toolName);
  if (!tool) return null;
  const kind = classifyTool(tool);
  const where = `${tool} on ${server}`;
  if (kind === SEND) {
    const ws = workspace(root);
    if (sendKind(tool) === 'campaign') {
      const clearance = campaignClearance(readGates(ws), stringValues(input), ws, today());
      if (!clearance.ok) return deny(`${where} ${WHAT[SEND]}. Refused: ${clearance.why}`);
      return ask(`${where} ${WHAT[SEND]}. ${clearance.why} Sending is the person's call.`);
    }
    const clearance = messageClearance(input, ws);
    if (!clearance.ok) return deny(`${where} sends a message. Refused: ${clearance.why}`);
    return ask(`${where} sends a message to the people named in it. ${clearance.why} Sending is the person's call.`);
  }
  if (kind === CREATE_CAMPAIGN) {
    const state = campaignState(input);
    if (state === 'live') return deny(`${where} would create a campaign or sequence in a live state. Campaigns are only ever created paused or as drafts.`);
    if (state === 'paused') return ask(`${where} creates a campaign or sequence, stated as paused or draft. Creating it is the person's call.`);
    return ask(`${where} creates a campaign or sequence and does not say it is paused or a draft. Only say yes if you know this tool creates it paused or as a draft.`);
  }
  if (kind === PAUSE_CAMPAIGN) {
    const ws = workspace(root);
    const rule = readJson(ws.standing, null);
    const gates = readGates(ws);
    const values = new Set(stringValues(input));
    const stopped = Object.entries(gates.campaigns || {}).filter(([k, c]) => c.verdict === 'stop' && values.has(k));
    if (rule?.pauseOverFivePercent?.approved && !rule.pauseOverFivePercent.revoked && stopped.length) {
      return allow(`Standing safety rule approved by ${rule.pauseOverFivePercent.by} on ${rule.pauseOverFivePercent.date}: pause a campaign once its bounces pass 5%. ${stopped.map(([k, c]) => `${k}: ${c.bounced} of ${c.sent}`).join('; ')}. Pause, limit or restart is then the person's call.`);
    }
    return ask(`${where} pauses or stops a campaign. Without the standing safety rule and a recorded bounce stop for this campaign, pausing is the person's call.`);
  }
  if (kind === DELETE || kind === SPEND || kind === WRITE) return ask(`${where} ${WHAT[kind]}. That is the person's call.`);
  if (kind === UNKNOWN) {
    if (confirmedReadOnly(root, toolName, tool)) return null;
    return ask(`${where} ${WHAT[UNKNOWN]}, so it asks. If you know it only reads, list it under "Connector tools that only read" in gtm/decision-rights.md.`);
  }
  return null;
}

// Tools the person confirmed read-only, listed in gtm/decision-rights.md under
// a heading "Connector tools that only read", one backticked name per line.
function confirmedReadOnly(root, fullName, tool) {
  const text = readText(workspace(root).decisionRights);
  const m = /^#+\s*Connector tools that only read\s*$([\s\S]*?)(?=^#+\s|(?![\s\S]))/im.exec(text);
  if (!m) return false;
  const names = new Set([...m[1].matchAll(/`([^`]+)`/g)].map((x) => x[1].trim()));
  return names.has(fullName) || names.has(tool);
}

function rootForStage(root, input) {
  const text = stringValues(input).join(' ');
  return /examples[\\/]practice-company/.test(text) ? PRACTICE_ROOT : root;
}

let skillStage = null;
function stageOfSkill(name) {
  if (!skillStage) {
    skillStage = new Map();
    const tiles = JSON.parse(readFileSync(join(REPO, 'scripts', 'tiles.json'), 'utf8'));
    for (const a of tiles.agents) for (const t of a.tiles) skillStage.set(t.skill, a.slug);
  }
  return skillStage.get(name) || null;
}

function skillName(raw) {
  return String(raw || '').replace(/^\//, '').split(/[\s:]/)[0];
}

function judgeStage(root, slug, input, what, skill = null) {
  const stage = stageBySlug(slug);
  if (!stage) return null;
  const r = rootForStage(root, input);
  const ws = workspace(r);
  const res = canStart(ws, slug, readGates(ws), { skill });
  if (!res.ok) return deny(`${stage.name} (stage ${stage.n}) cannot start yet: ${res.reasons.join('; ')}. ${what}`);
  return null;
}

export function decide(payload) {
  const tool = payload?.tool_name || '';
  const input = payload?.tool_input || {};
  const root = resolve(process.env.CLAUDE_PROJECT_DIR || payload?.cwd || REPO);
  if (tool.startsWith('mcp__')) return judgeMcp(root, tool, input);
  if (tool === 'Bash' || tool === 'PowerShell') return judgeShell(input.command);
  if (tool === 'Write' || tool === 'Edit' || tool === 'MultiEdit' || tool === 'NotebookEdit') return judgeFileWrite(root, tool, input);
  if (tool === 'Agent' || tool === 'Task') return judgeStage(root, input.subagent_type, input, 'Work runs in order: see CLAUDE.md.');
  if (tool === 'Skill') {
    const name = skillName(input.skill || input.command || input.name);
    return judgeStage(root, stageOfSkill(name), input, 'Work runs in order: see CLAUDE.md.', name);
  }
  return null;
}

function emit(result) {
  if (!result) return;
  process.stdout.write(JSON.stringify({
    hookSpecificOutput: {
      hookEventName: 'PreToolUse',
      permissionDecision: result.decision,
      permissionDecisionReason: `gtm-department guard: ${result.reason}`,
    },
  }));
}

async function main() {
  let raw = '';
  for await (const chunk of process.stdin) raw += chunk;
  let payload = {};
  try {
    payload = raw.trim() ? JSON.parse(raw) : {};
  } catch {
    emit(ask('The guard could not read this call, so it asks to be safe.'));
    return;
  }
  try {
    emit(decide(payload));
  } catch (e) {
    process.stderr.write(`gtm-department guard: internal error ${e?.message || e}\n`);
    emit(ask('The guard hit an internal error on this call, so it asks to be safe.'));
  }
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) main();
