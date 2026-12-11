// The hooks and permission rules Claude Code loads from .claude/settings.json,
// and the session-start hook run as Claude Code runs it (node, JSON on stdin).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = join(dirname(fileURLToPath(import.meta.url)), '..');
const SETTINGS = JSON.parse(readFileSync(join(REPO, '.claude', 'settings.json'), 'utf8'));
const START = join(REPO, 'scripts', 'hooks', 'session-start.mjs');

const handlers = (event) => (SETTINGS.hooks?.[event] || []).flatMap((g) => (g.hooks || []).map((h) => ({ ...h, matcher: g.matcher })));
const scriptOf = (h) => String((h.args || [])[0] || '').replace('${CLAUDE_PROJECT_DIR}/', '');

test('settings: the guard runs before every tool it judges, as node in exec form, and blocks when it cannot run', () => {
  const pre = handlers('PreToolUse').filter((h) => scriptOf(h) === 'scripts/hooks/guard.mjs');
  assert.equal(pre.length, 1);
  const h = pre[0];
  assert.equal(h.type, 'command');
  assert.equal(h.command, 'node');
  assert.equal(h.onFailure, 'block');
  assert.ok(existsSync(join(REPO, scriptOf(h))));
  const m = new RegExp(h.matcher);
  for (const t of ['mcp__crm__update_deal', 'mcp__claude_ai_mail__send_email', 'Bash', 'PowerShell', 'Write', 'Edit', 'MultiEdit', 'NotebookEdit', 'Agent', 'Task', 'Skill']) assert.ok(m.test(t), t);
  for (const t of ['Read', 'Glob', 'Grep', 'WebFetch', 'WebSearch', 'BashOutput', 'TaskList', 'TodoWrite']) assert.ok(!m.test(t), t);
});

test('settings: the session-start hook runs on start, resume, clear and compaction, and never blocks', () => {
  const s = handlers('SessionStart');
  assert.equal(s.length, 1);
  assert.equal(scriptOf(s[0]), 'scripts/hooks/session-start.mjs');
  assert.equal(s[0].command, 'node');
  assert.deepEqual(s[0].matcher.split('|').sort(), ['clear', 'compact', 'resume', 'startup']);
  assert.notEqual(s[0].onFailure, 'block');
  assert.ok(existsSync(join(REPO, scriptOf(s[0]))));
});

test('settings: deny rules keep gate records and send-ready exports to the script, even without the hook', () => {
  const deny = SETTINGS.permissions?.deny || [];
  for (const r of ['Edit(/work/state/**)', 'Edit(/work/exports/**)', 'Edit(**/work/state/**)', 'Edit(**/work/exports/**)', 'Edit(/examples/practice-company/work/state/**)', 'Edit(/examples/practice-company/work/exports/**)']) assert.ok(deny.includes(r), r);
  assert.ok(!deny.some((r) => /^Write\(/.test(r)), 'Write(path) rules do not match a path: file rules are Edit rules');
});

test('settings: ask rules hold the person\'s own commands, commits and files', () => {
  const ask = SETTINGS.permissions?.ask || [];
  for (const c of ['decide', 'agree', 'restart', 'standing-rule']) assert.ok(ask.includes(`Bash(node scripts/gtm.mjs ${c} *)`), c);
  for (const r of ['Bash(git commit *)', 'Bash(git push *)']) assert.ok(ask.includes(r), r);
  for (const f of ['icp', 'metric-definitions', 'forecast', 'decision-rights']) {
    assert.ok(ask.includes(`Edit(/gtm/${f}.md)`), f);
    assert.ok(ask.includes(`Edit(/examples/practice-company/gtm/${f}.md)`), f);
  }
});

test('settings: no allow rule, no mode and no rule naming a connector', () => {
  const p = SETTINGS.permissions || {};
  assert.equal(p.allow, undefined, 'nothing here needs an allow rule');
  assert.equal(p.defaultMode, undefined, 'the mode is the person\'s');
  assert.ok(![...(p.deny || []), ...(p.ask || [])].some((r) => /^mcp__/.test(r)), 'connector tool names are not known in advance: the guard judges them by their action words');
});

function start(root, raw = '{"hook_event_name":"SessionStart","source":"startup"}') {
  const res = spawnSync(process.execPath, [START], { input: raw, env: { ...process.env, CLAUDE_PROJECT_DIR: root }, encoding: 'utf8' });
  assert.equal(res.status, 0, res.stderr);
  const out = JSON.parse(res.stdout).hookSpecificOutput;
  assert.equal(out.hookEventName, 'SessionStart');
  assert.ok(out.additionalContext.length <= 10000);
  return out.additionalContext;
}

test('session start: a fresh copy with no data says so and names both safe data paths', () => {
  const text = start(mkdtempSync(join(tmpdir(), 'gtm-start-')));
  assert.match(text, /holds no workspace/);
  assert.match(text, /CRM connector at run time and keeps no file/);
  assert.match(text, /private copy/);
  assert.match(text, /Never commit real accounts, contacts or deals to a public fork/);
  assert.match(text, /"Your decision" field is always left blank/);
});

test('session start: on the practice company it prints the agreements, the stages and the receipts waiting', () => {
  const text = start(join(REPO, 'examples', 'practice-company'));
  assert.match(text, /practice company: fictional practice data/);
  assert.match(text, /Stages:/);
  assert.match(text, /1 Market & ICP: can start/);
  assert.match(text, /Receipts waiting for your decision|No receipt is waiting for your decision/);
});

test('session start: unreadable input or a broken record still exits 0 with a line', () => {
  const root = mkdtempSync(join(tmpdir(), 'gtm-start-'));
  for (const d of ['gtm', 'data', join('work', 'state')]) mkdirSync(join(root, d), { recursive: true });
  writeFileSync(join(root, 'work', 'state', 'gates.json'), '{not json');
  assert.ok(start(root, 'not json').length > 0);
});

test('session start: a workspace it cannot read still exits 0 and says so', () => {
  const root = mkdtempSync(join(tmpdir(), 'gtm-start-'));
  for (const d of ['gtm', 'data', 'work']) mkdirSync(join(root, d), { recursive: true });
  writeFileSync(join(root, 'work', 'receipts'), 'a file where the receipts folder should be');
  assert.match(start(root), /could not be built/);
});
