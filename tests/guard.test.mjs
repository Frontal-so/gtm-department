// Every allow and deny case of the guard, run through the real hook process
// (node scripts/hooks/guard.mjs reading JSON on stdin), as Claude Code runs it.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, appendFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = join(dirname(fileURLToPath(import.meta.url)), '..');
const HOOK = join(REPO, 'scripts', 'hooks', 'guard.mjs');

function workspaceDir(files = {}) {
  const root = mkdtempSync(join(tmpdir(), 'gtm-guard-'));
  for (const [p, body] of Object.entries(files)) {
    const f = join(root, p);
    mkdirSync(dirname(f), { recursive: true });
    writeFileSync(f, typeof body === 'string' ? body : JSON.stringify(body, null, 2));
  }
  return root;
}

// "Today" is pinned so the 7-day bounce reading rule reads the fixtures' dates.
function run(payload, root, raw) {
  const res = spawnSync(process.execPath, [HOOK], {
    input: raw ?? JSON.stringify(payload),
    env: { ...process.env, CLAUDE_PROJECT_DIR: root, GTM_TODAY: '2026-03-02' },
    encoding: 'utf8',
  });
  assert.equal(res.status, 0, `hook exited ${res.status}: ${res.stderr}`);
  if (!res.stdout.trim()) return { decision: 'none', reason: '' };
  const out = JSON.parse(res.stdout).hookSpecificOutput;
  assert.equal(out.hookEventName, 'PreToolUse');
  return { decision: out.permissionDecision, reason: out.permissionDecisionReason };
}

const sha = (text) => createHash('sha256').update(text.replace(/\r\n/g, '\n')).digest('hex');
const LIST_A = 'email,verification_status,verified_on\na@practice.example,valid,2026-02-20\n';
const C2 = { list: 'list-a', listSha256: sha(LIST_A), export: { file: 'work/exports/list-a.csv', sha256: sha(LIST_A), rows: 1 }, state: 'paused', builtOn: '2026-02-27', name: 'Practice spring outreach', verdict: 'built', checkedOn: null };
const PASSING_GATES = { lists: { 'list-a': { verdict: 'pass', share: 1, file: 'data/lists/list-a.csv', sha256: sha(LIST_A) } }, campaigns: { c2: C2 } };
const empty = () => workspaceDir();
const cleared = (extra = {}) => workspaceDir({ 'data/lists/list-a.csv': LIST_A, 'work/exports/list-a.csv': LIST_A, 'work/state/gates.json': PASSING_GATES, ...extra });
const withGates = (gates, extra = {}) => workspaceDir({ 'data/lists/list-a.csv': LIST_A, 'work/exports/list-a.csv': LIST_A, 'work/state/gates.json': gates, ...extra });

// Campaign sends: loading, enrolling, launching, resuming or scheduling
test('campaign send: refused when no campaign has been built here', () => {
  const r = run({ tool_name: 'mcp__seq__add_leads_to_campaign', tool_input: { campaign: 'c1', list: 'list-a' } }, empty());
  assert.equal(r.decision, 'deny');
  assert.match(r.reason, /no campaign has been recorded/);
});

test('campaign send: refused when the call names no recorded campaign, or an unrecorded one', () => {
  const root = cleared();
  for (const input of [{ list: 'list-a' }, { campaign_id: 'c9', list: 'list-a' }]) {
    const r = run({ tool_name: 'mcp__seq__add_leads_to_campaign', tool_input: input }, root);
    assert.equal(r.decision, 'deny', JSON.stringify(input));
    assert.match(r.reason, /names no campaign recorded here/);
  }
});

test('campaign send: refused when the campaign\'s list is under 90%', () => {
  const gates = { lists: { 'list-b': { verdict: 'fail', share: 0.89, file: 'data/lists/list-a.csv', sha256: sha(LIST_A) } }, campaigns: { c1: { ...C2, list: 'list-b' } } };
  const r = run({ tool_name: 'mcp__seq__add_leads_to_campaign', tool_input: { campaign: 'c1' } }, withGates(gates));
  assert.equal(r.decision, 'deny');
  assert.match(r.reason, /under 90%/);
});

test('campaign send: refused for a campaign stopped for bounces', () => {
  const gates = { ...PASSING_GATES, campaigns: { c1: { ...C2, verdict: 'stop', stoppedSince: '2026-03-02', checkedOn: '2026-03-02', sent: 1000, bounced: 61 } } };
  const r = run({ tool_name: 'mcp__seq__resume_campaign', tool_input: { campaign_id: 'c1' } }, withGates(gates));
  assert.equal(r.decision, 'deny');
  assert.match(r.reason, /stopped for bounces/);
});

test('campaign send: asks when every gate is clear (sending stays the person\'s call)', () => {
  const r = run({ tool_name: 'mcp__seq__activate_campaign', tool_input: { campaign_id: 'c2' } }, cleared());
  assert.equal(r.decision, 'ask');
  assert.match(r.reason, /Gates clear/);
  assert.equal(run({ tool_name: 'mcp__seq__activate_campaign', tool_input: { name: 'Practice spring outreach' } }, cleared()).decision, 'ask', 'matched by its recorded name');
});

test('campaign send: refused for a campaign whose bounce counts could not be read', () => {
  const gates = { ...PASSING_GATES, campaigns: { c3: { ...C2, verdict: 'unknown', checkedOn: '2026-03-01' } } };
  const r = run({ tool_name: 'mcp__seq__resume_campaign', tool_input: { campaign_id: 'c3' } }, withGates(gates));
  assert.equal(r.decision, 'deny');
  assert.match(r.reason, /could not be read/);
});

test('campaign send: refused when the list changed after it passed the gate', () => {
  const root = cleared();
  assert.equal(run({ tool_name: 'mcp__seq__add_leads_to_campaign', tool_input: { campaign: 'c2' } }, root).decision, 'ask');
  appendFileSync(join(root, 'data/lists/list-a.csv'), 'b@practice.example,,\n');
  const r = run({ tool_name: 'mcp__seq__add_leads_to_campaign', tool_input: { campaign: 'c2' } }, root);
  assert.equal(r.decision, 'deny');
  assert.match(r.reason, /changed after it passed the gate/);
});

test('campaign send: refused when the list was gated again on other rows after the build', () => {
  const gates = { ...PASSING_GATES, campaigns: { c2: { ...C2, listSha256: sha('the rows it was built on') } } };
  const r = run({ tool_name: 'mcp__seq__add_leads_to_campaign', tool_input: { campaign: 'c2' } }, withGates(gates));
  assert.equal(r.decision, 'deny');
  assert.match(r.reason, /changed since the campaign was built/);
});

test('campaign send: a gate record with no file to compare fails closed', () => {
  const gates = { lists: { 'list-a': { verdict: 'pass', share: 0.95 } }, campaigns: { c2: C2 } };
  const r = run({ tool_name: 'mcp__seq__activate_campaign', tool_input: { campaign_id: 'c2' } }, withGates(gates));
  assert.equal(r.decision, 'deny');
  assert.match(r.reason, /run the 90% gate again/);
});

test('campaign send: refused when the bounce counts were last read more than 7 days ago', () => {
  const gates = { ...PASSING_GATES, campaigns: { c2: { ...C2, verdict: 'ok', checkedOn: '2026-02-20', sent: 300, bounced: 3 } } };
  const r = run({ tool_name: 'mcp__seq__resume_campaign', tool_input: { campaign_id: 'c2' } }, withGates(gates));
  assert.equal(r.decision, 'deny');
  assert.match(r.reason, /last read on 2026-02-20/);
});

test('campaign send: refused when its export holds an address that opted out since', () => {
  const root = cleared({ 'data/suppression.csv': 'email,company_domain,opted_out_on,channel,reason\nA@practice.example,practice.example,2026-03-01,email,asked\n' });
  const r = run({ tool_name: 'mcp__seq__add_leads_to_campaign', tool_input: { campaign: 'c2' } }, root);
  assert.equal(r.decision, 'deny');
  assert.match(r.reason, /opt-out or do-not-contact/);
});

test('campaign send: scheduling, enrolling and attaching to a sequence are campaign sends', () => {
  for (const t of ['schedule_campaign', 'enroll_contact', 'add_contacts_to_sequence']) {
    const r = run({ tool_name: `mcp__x__${t}`, tool_input: {} }, empty());
    assert.equal(r.decision, 'deny', t);
  }
});

// One-to-one messages: replies, forwards, one email, invite answers
test('message: a reply, a forward, one email and an invite answer ask', () => {
  for (const t of ['reply_to_thread', 'forward_message', 'send_email', 'accept_invitation']) {
    const r = run({ tool_name: `mcp__x__${t}`, tool_input: { to: 'buyer@practice.example' } }, empty());
    assert.equal(r.decision, 'ask', t);
    assert.match(r.reason, /sends a message to the people named in it/, `${t} is judged as a send, not as an unknown action`);
  }
});

test('message: refused to an opted-out or named do-not-contact person, in any case; a do-not-contact company asks', () => {
  const root = workspaceDir({
    'data/suppression.csv': 'email,company_domain,opted_out_on,channel,reason\nopt.out@practice.example,practice.example,2026-03-01,email,asked\n',
    'data/do-not-contact.csv': 'email,company_domain,reason,added_on,added_by\n,rival.example,competitor,2026-01-05,owner\nhard.bounce@practice.example,practice.example,hard bounce,2026-02-01,owner\n',
  });
  const r = run({ tool_name: 'mcp__mail__send_email', tool_input: { to: 'Opt.Out@Practice.EXAMPLE', subject: 'x' } }, root);
  assert.equal(r.decision, 'deny');
  assert.match(r.reason, /opt-out list or named on the do-not-contact list/);
  assert.equal(run({ tool_name: 'mcp__mail__forward_message', tool_input: { to: 'Hard.Bounce@practice.example' } }, root).decision, 'deny');
  const company = run({ tool_name: 'mcp__mail__reply_to_thread', tool_input: { to: ['ceo@rival.example'] } }, root);
  assert.equal(company.decision, 'ask');
  assert.match(company.reason, /company on the do-not-contact list/);
});

test('message: a blind copy to two or more people is refused (a list by another door)', () => {
  const r = run({ tool_name: 'mcp__mail__send_email', tool_input: { to: 'a@practice.example', bcc: ['b@practice.example', 'c@practice.example'] } }, empty());
  assert.equal(r.decision, 'deny');
  assert.match(r.reason, /blind-copies 2/);
  assert.equal(run({ tool_name: 'mcp__mail__send_email', tool_input: { to: 'a@practice.example', message: { Bcc: 'b@practice.example' } } }, empty()).decision, 'ask');
});

// Campaign creation: paused or draft only
test('create: a live campaign is refused', () => {
  for (const input of [{ status: 'active' }, { state: 'LIVE' }, { activate: true }, { settings: { launch: true } }, { is_draft: false }]) {
    const r = run({ tool_name: 'mcp__seq__create_campaign', tool_input: { name: 'x', ...input } }, cleared());
    assert.equal(r.decision, 'deny', JSON.stringify(input));
  }
});

test('create: a paused or draft campaign asks', () => {
  for (const input of [{ status: 'paused' }, { status: 'draft' }, { is_draft: true }]) {
    const r = run({ tool_name: 'mcp__seq__create_sequence', tool_input: { name: 'x', ...input } }, cleared());
    assert.equal(r.decision, 'ask', JSON.stringify(input));
    assert.match(r.reason, /paused or draft/);
  }
});

test('create: an unstated state asks and says why', () => {
  const r = run({ tool_name: 'mcp__seq__create_campaign', tool_input: { name: 'x' } }, cleared());
  assert.equal(r.decision, 'ask');
  assert.match(r.reason, /does not say it is paused/);
});

// The standing pause past 5% bounces
test('pause: allowed alone only under the standing rule and a recorded stop', () => {
  const root = workspaceDir({
    'work/state/gates.json': { lists: {}, campaigns: { c1: { verdict: 'stop', sent: 1000, bounced: 61, stoppedSince: '2026-03-02' } } },
    'work/state/standing-rules.json': { pauseOverFivePercent: { approved: true, by: 'Practice owner', date: '2026-01-05' } },
  });
  const r = run({ tool_name: 'mcp__seq__pause_campaign', tool_input: { campaign_id: 'c1' } }, root);
  assert.equal(r.decision, 'allow');
  assert.match(r.reason, /Standing safety rule/);
});

test('pause: asks without the standing rule', () => {
  const root = workspaceDir({ 'work/state/gates.json': { lists: {}, campaigns: { c1: { verdict: 'stop', sent: 1000, bounced: 61 } } } });
  assert.equal(run({ tool_name: 'mcp__seq__pause_campaign', tool_input: { campaign_id: 'c1' } }, root).decision, 'ask');
});

test('pause: asks when the rule is revoked or the campaign is not stopped', () => {
  const root = workspaceDir({
    'work/state/gates.json': { lists: {}, campaigns: { c2: { verdict: 'ok', sent: 1000, bounced: 20 } } },
    'work/state/standing-rules.json': { pauseOverFivePercent: { approved: true, by: 'x', date: '2026-01-05' } },
  });
  assert.equal(run({ tool_name: 'mcp__seq__pause_campaign', tool_input: { campaign_id: 'c2' } }, root).decision, 'ask');
  const revoked = workspaceDir({
    'work/state/gates.json': { lists: {}, campaigns: { c1: { verdict: 'stop', sent: 1000, bounced: 61 } } },
    'work/state/standing-rules.json': { pauseOverFivePercent: { approved: true, by: 'x', date: '2026-01-05', revoked: '2026-02-01' } },
  });
  assert.equal(run({ tool_name: 'mcp__seq__pause_campaign', tool_input: { campaign_id: 'c1' } }, revoked).decision, 'ask');
  const other = workspaceDir({
    'work/state/gates.json': { lists: {}, campaigns: { c1: { verdict: 'stop', sent: 1000, bounced: 61 }, c2: { verdict: 'ok', sent: 1000, bounced: 20 } } },
    'work/state/standing-rules.json': { pauseOverFivePercent: { approved: true, by: 'x', date: '2026-01-05' } },
  });
  assert.equal(run({ tool_name: 'mcp__seq__pause_campaign', tool_input: { campaign_id: 'c2' } }, other).decision, 'ask', 'a stop on another campaign covers nothing');
});

// Spend, CRM writes, deletes, reads
test('spend, write and delete ask; reads pass', () => {
  const root = empty();
  assert.equal(run({ tool_name: 'mcp__data__enrich_person', tool_input: {} }, root).decision, 'ask');
  assert.equal(run({ tool_name: 'mcp__data__verify_email', tool_input: {} }, root).decision, 'ask');
  assert.equal(run({ tool_name: 'mcp__crm__update_deal', tool_input: {} }, root).decision, 'ask');
  assert.equal(run({ tool_name: 'mcp__crm__create_contact', tool_input: {} }, root).decision, 'ask');
  assert.equal(run({ tool_name: 'mcp__crm__delete_contact', tool_input: {} }, root).decision, 'ask');
  assert.equal(run({ tool_name: 'mcp__ads__update_budget', tool_input: {} }, root).decision, 'ask');
  assert.equal(run({ tool_name: 'mcp__crm__get_or_create_contact', tool_input: {} }, root).decision, 'ask');
  assert.equal(run({ tool_name: 'mcp__crm__get_and_update_status', tool_input: {} }, root).decision, 'ask', 'a read verb joined to a write is no plain read');
  // The reason names what the call does, so the person knows what they are saying yes to.
  for (const [t, what] of [['mcp__data__enrich_person', /spends enrichment or verification credits/], ['mcp__data__reveal_phone', /spends enrichment or verification credits/], ['mcp__data__verify_email', /spends enrichment or verification credits/], ['mcp__crm__delete_contact', /deletes, removes or archives data/], ['mcp__crm__archive_deal', /deletes, removes or archives data/], ['mcp__crm__update_deal', /creates or changes records/]]) {
    assert.match(run({ tool_name: t, tool_input: {} }, root).reason, what, t);
  }
  for (const t of ['get_deals', 'list_campaigns', 'search_contacts', 'get_send_status', 'list_archive_records', 'get_reply_status', 'fetch_pipeline', 'export_report']) {
    assert.equal(run({ tool_name: `mcp__crm__${t}`, tool_input: {} }, root).decision, 'none', t);
  }
});

test('connector actions it cannot place as a plain read ask', () => {
  const root = empty();
  for (const t of ['sync_records', 'execute_action', 'run_query', 'get_and_run_workflow', 'list_or_call_api', 'graphql', 'do_it']) {
    const r = run({ tool_name: `mcp__tool__${t}`, tool_input: {} }, root);
    assert.equal(r.decision, 'ask', t);
  }
  assert.match(run({ tool_name: 'mcp__tool__sync_records', tool_input: {} }, root).reason, /Connector tools that only read/);
});

test('connector tools the person listed as read-only pass', () => {
  const rights = '# Decision rights\n\n## Connector tools that only read\n\n- `mcp__crm__sync_records`\n- `pipeline_snapshot`\n\n## Standing safety rule\n\n- `mcp__tool__execute_action`\n';
  const root = workspaceDir({ 'gtm/decision-rights.md': rights });
  assert.equal(run({ tool_name: 'mcp__crm__sync_records', tool_input: {} }, root).decision, 'none');
  assert.equal(run({ tool_name: 'mcp__other__pipeline_snapshot', tool_input: {} }, root).decision, 'none');
  assert.equal(run({ tool_name: 'mcp__tool__execute_action', tool_input: {} }, root).decision, 'ask', 'listed under another heading');
  assert.equal(run({ tool_name: 'mcp__crm__update_deal', tool_input: {} }, root).decision, 'ask', 'a listed name never covers a write verb');
});

// Files that are the person's
test('state records: any Write or Edit is refused', () => {
  const root = empty();
  for (const tool of ['Write', 'Edit', 'MultiEdit']) {
    const r = run({ tool_name: tool, tool_input: { file_path: join(root, 'work', 'state', 'gates.json'), content: '{}', old_string: 'a', new_string: 'b', edits: [] } }, root);
    assert.equal(r.decision, 'deny', tool);
  }
  const practice = run({ tool_name: 'Write', tool_input: { file_path: 'examples/practice-company/work/state/stage.json', content: '{}' } }, root);
  assert.equal(practice.decision, 'deny');
});

test('exports: only the script writes a send-ready export', () => {
  const root = empty();
  assert.equal(run({ tool_name: 'Write', tool_input: { file_path: 'work/exports/list-a.csv', content: 'email\n' } }, root).decision, 'deny');
});

const RECEIPT = '# Decision receipt D05\n\n## Your decision\nYour decision: (blank: yours to fill)\n';

test('receipts: writing one with the decision blank is allowed', () => {
  const root = empty();
  assert.equal(run({ tool_name: 'Write', tool_input: { file_path: join(root, 'work/receipts/r.md'), content: RECEIPT } }, root).decision, 'none');
});

test('receipts: filling the decision is refused (Write, Edit, MultiEdit)', () => {
  const root = workspaceDir({ 'work/receipts/r.md': RECEIPT });
  const f = join(root, 'work/receipts/r.md');
  assert.equal(run({ tool_name: 'Write', tool_input: { file_path: f, content: RECEIPT.replace('(blank: yours to fill)', 'Move budget') } }, root).decision, 'deny');
  assert.equal(run({ tool_name: 'Edit', tool_input: { file_path: f, old_string: 'Your decision: (blank: yours to fill)', new_string: 'Your decision: Hold' } }, root).decision, 'deny');
  assert.equal(run({ tool_name: 'MultiEdit', tool_input: { file_path: f, edits: [{ old_string: '(blank: yours to fill)', new_string: 'Drop' }] } }, root).decision, 'deny');
});

test('receipts: changing or deleting a recorded decision is refused; other edits pass', () => {
  const decided = RECEIPT.replace('(blank: yours to fill)', 'Hold the segment');
  const root = workspaceDir({ 'work/receipts/r.md': decided, 'gtm/decision-log.md': '# Decision log\n- Your decision: Hold the segment\n' });
  const f = join(root, 'work/receipts/r.md');
  assert.equal(run({ tool_name: 'Edit', tool_input: { file_path: f, old_string: 'Hold the segment', new_string: 'Drop the segment' } }, root).decision, 'deny');
  assert.equal(run({ tool_name: 'Write', tool_input: { file_path: f, content: '# Decision receipt D05\n' } }, root).decision, 'deny');
  for (const blank of ['', '(blank: yours to fill)']) {
    assert.equal(run({ tool_name: 'Edit', tool_input: { file_path: f, old_string: 'Hold the segment', new_string: blank } }, root).decision, 'deny', `blanking a recorded decision (${blank || 'empty'})`);
  }
  assert.equal(run({ tool_name: 'Edit', tool_input: { file_path: f, old_string: '# Decision receipt D05', new_string: '# Decision receipt D05 (typo fixed)' } }, root).decision, 'none');
  assert.equal(run({ tool_name: 'Edit', tool_input: { file_path: join(root, 'gtm/decision-log.md'), old_string: 'Hold the segment', new_string: 'Expand' } }, root).decision, 'deny');
});

test('ICP, metric definitions, forecast and decision rights: edits ask', () => {
  const root = empty();
  for (const p of ['gtm/icp.md', 'gtm/metric-definitions.md', 'gtm/forecast.md', 'gtm/decision-rights.md', 'examples/practice-company/gtm/icp.md']) {
    assert.equal(run({ tool_name: 'Edit', tool_input: { file_path: p, old_string: 'a', new_string: 'b' } }, root).decision, 'ask', p);
  }
  assert.equal(run({ tool_name: 'Write', tool_input: { file_path: 'work/market-icp/notes.md', content: 'x' } }, root).decision, 'none');
});

const OPTOUTS = 'email,company_domain,opted_out_on,channel,reason\nfirst@practice.example,practice.example,2026-02-01,email,asked\nsecond@practice.example,practice.example,2026-02-02,email,asked\n';

test('opt-outs and do not contact: adding rows passes, taking anyone off is refused', () => {
  const root = workspaceDir({ 'data/suppression.csv': OPTOUTS, 'examples/practice-company/data/do-not-contact.csv': 'email,company_domain,reason,added_on,added_by\nx@practice.example,,bounced,2026-02-01,owner\n' });
  const f = join(root, 'data/suppression.csv');
  assert.equal(run({ tool_name: 'Write', tool_input: { file_path: f, content: OPTOUTS + 'third@practice.example,practice.example,2026-03-01,email,asked\n' } }, root).decision, 'none');
  assert.equal(run({ tool_name: 'Edit', tool_input: { file_path: f, old_string: 'second@practice.example', new_string: 'third@practice.example' } }, root).decision, 'deny');
  assert.equal(run({ tool_name: 'Write', tool_input: { file_path: f, content: OPTOUTS.replace('First@', 'FIRST@').toUpperCase() } }, root).decision, 'none', 'a change of case removes nobody');
  assert.equal(run({ tool_name: 'Write', tool_input: { file_path: f, content: 'email\n' } }, root).decision, 'deny');
  const dnc = join(root, 'examples/practice-company/data/do-not-contact.csv');
  assert.equal(run({ tool_name: 'Edit', tool_input: { file_path: dnc, old_string: 'x@practice.example', new_string: '' } }, root).decision, 'deny');
  assert.equal(run({ tool_name: 'Bash', tool_input: { command: "sed -i '' '/first/d' data/suppression.csv" } }, root).decision, 'ask');
});

// The shell
test('shell: records change only through the script', () => {
  const root = empty();
  assert.equal(run({ tool_name: 'Bash', tool_input: { command: 'echo {} > work/state/gates.json' } }, root).decision, 'deny');
  assert.equal(run({ tool_name: 'PowerShell', tool_input: { command: 'Set-Content work\\state\\stage.json "{}"' } }, root).decision, 'deny');
  assert.equal(run({ tool_name: 'Bash', tool_input: { command: 'node scripts/gtm.mjs list-gate data/lists/a.csv' } }, root).decision, 'none');
});

test('shell: the script exemption holds for one plain invocation only', () => {
  const root = empty();
  for (const c of [
    'node scripts/gtm.mjs status; echo {} > work/state/gates.json',
    'node scripts/gtm.mjs status && cp x.json work/state/stage.json',
    'node scripts/gtm.mjs status | tee work/state/gates.json',
    'node scripts/gtm.mjs status > work/state/gates.json',
    'node scripts/gtm.mjs $(cat work/state/gates.json)',
    'node scripts/gtm.mjs status\nrm work/state/gates.json',
  ]) assert.equal(run({ tool_name: 'Bash', tool_input: { command: c } }, root).decision, 'deny', c);
  assert.equal(run({ tool_name: 'Bash', tool_input: { command: 'node scripts/gtm.mjs export-list L1 && cp a.csv work/exports/L1.csv' } }, root).decision, 'deny');
});

test('shell: only the script writes send-ready exports', () => {
  const root = empty();
  assert.equal(run({ tool_name: 'Bash', tool_input: { command: 'cp data/lists/b.csv work/exports/b.csv' } }, root).decision, 'deny');
  assert.equal(run({ tool_name: 'Bash', tool_input: { command: 'node scripts/gtm.mjs export-list list-a' } }, root).decision, 'none');
  assert.equal(run({ tool_name: 'Bash', tool_input: { command: 'cat work/exports/list-a.csv' } }, root).decision, 'none');
});

test('shell: the person\'s own commands ask', () => {
  const root = empty();
  for (const c of ['node scripts/gtm.mjs decide work/receipts/r.md --decision "Hold"', 'node scripts/gtm.mjs agree icp', 'node scripts/gtm.mjs restart c1 --limit 50', 'node scripts/gtm.mjs standing-rule approve --by "Owner"', 'cd repo && node scripts/gtm.mjs agree metrics', 'node ./scripts/gtm.mjs restart c1']) {
    assert.equal(run({ tool_name: 'Bash', tool_input: { command: c } }, root).decision, 'ask', c);
  }
});

test('shell: writes to the person\'s files ask; reads pass', () => {
  const root = empty();
  assert.equal(run({ tool_name: 'Bash', tool_input: { command: "sed -i '' 's/a/b/' gtm/icp.md" } }, root).decision, 'ask');
  assert.equal(run({ tool_name: 'Bash', tool_input: { command: 'cat gtm/icp.md' } }, root).decision, 'none');
});

test('shell: web writes and commits ask', () => {
  const root = empty();
  const web = ['cu' + 'rl -X POST https://api.example.com/v1/send', 'cu' + 'rl -d \'{"a":1}\' https://api.example.com', 'Invoke-RestMethod -Method Post -Uri https://api.example.com', 'wg' + 'et --method=PUT https://api.example.com/x'];
  for (const c of web) assert.equal(run({ tool_name: 'Bash', tool_input: { command: c } }, root).decision, 'ask', c);
  assert.equal(run({ tool_name: 'Bash', tool_input: { command: 'cu' + 'rl https://example.com/page' } }, root).decision, 'none');
  assert.equal(run({ tool_name: 'Bash', tool_input: { command: 'git commit -m "x"' } }, root).decision, 'ask');
  assert.equal(run({ tool_name: 'Bash', tool_input: { command: 'git push origin main' } }, root).decision, 'ask');
  assert.equal(run({ tool_name: 'Bash', tool_input: { command: 'git status' } }, root).decision, 'none');
});

// Stage order
test('stage order: Market & ICP and Deals may always start', () => {
  const root = empty();
  assert.equal(run({ tool_name: 'Agent', tool_input: { subagent_type: 'market-icp', prompt: 'start' } }, root).decision, 'none');
  assert.equal(run({ tool_name: 'Agent', tool_input: { subagent_type: 'deals', prompt: 'Monday review' } }, root).decision, 'none');
});

test('stage order: campaign stages refuse before the ICP and metrics are agreed', () => {
  const root = empty();
  for (const s of ['signals', 'lists-data', 'outbound', 'replies-meetings', 'content-ads', 'reporting-ops']) {
    assert.equal(run({ tool_name: 'Agent', tool_input: { subagent_type: s, prompt: 'go' } }, root).decision, 'deny', s);
  }
  assert.equal(run({ tool_name: 'Skill', tool_input: { skill: 'campaign-builder' } }, root).decision, 'deny');
  assert.equal(run({ tool_name: 'Skill', tool_input: { skill: 'icp-rules' } }, root).decision, 'none');
});

test('stage order: an edit to the agreed ICP voids the agreement', () => {
  const icp = '# ICP\nCompany accept: software, 50 to 500 people\n';
  const metrics = '# Metric definitions\nPositive reply: a reply that asks for a meeting or more detail\n';
  const stage = { agreements: { icp: { sha256: sha(icp), date: '2026-03-02' }, metrics: { sha256: sha(metrics), date: '2026-03-02' } }, handoffs: {} };
  const root = workspaceDir({ 'gtm/icp.md': icp, 'gtm/metric-definitions.md': metrics, 'work/state/stage.json': stage, 'work/market-icp/accounts-scored.csv': 'account,score\n' });
  assert.equal(run({ tool_name: 'Agent', tool_input: { subagent_type: 'lists-data', prompt: 'go' } }, root).decision, 'none');
  appendFileSync(join(root, 'gtm/icp.md'), 'Company accept: also agencies\n');
  const r = run({ tool_name: 'Agent', tool_input: { subagent_type: 'lists-data', prompt: 'go' } }, root);
  assert.equal(r.decision, 'deny');
  assert.match(r.reason, /changed after it was agreed/);
});

test('stage order: Deals runs its read-only review skills alone, its other skills wait', () => {
  const root = empty();
  for (const s of ['pipeline-review', 'single-threaded', 'forecast', 'lost-deals']) {
    assert.equal(run({ tool_name: 'Skill', tool_input: { skill: s } }, root).decision, 'none', s);
  }
  const r = run({ tool_name: 'Skill', tool_input: { skill: 'next-campaign' } }, root);
  assert.equal(r.decision, 'deny');
  assert.match(r.reason, /no campaign recorded yet/);
});

test('stage order: Outbound waits for a list that cleared the gate; Reporting waits for a campaign', () => {
  const icp = '# ICP\nCompany accept: software\n';
  const metrics = '# Metric definitions\nBounce rate: bounced over sent, 7 days\n';
  const stage = { agreements: { icp: { sha256: sha(icp), date: '2026-03-02' }, metrics: { sha256: sha(metrics), date: '2026-03-02' } } };
  const base = { 'gtm/icp.md': icp, 'gtm/metric-definitions.md': metrics, 'work/state/stage.json': stage };
  const none = workspaceDir(base);
  assert.equal(run({ tool_name: 'Skill', tool_input: { skill: 'campaign-builder' } }, none).decision, 'deny');
  assert.equal(run({ tool_name: 'Agent', tool_input: { subagent_type: 'reporting-ops' } }, none).decision, 'deny');
  assert.equal(run({ tool_name: 'Agent', tool_input: { subagent_type: 'content-ads' } }, none).decision, 'none');
  const ready = workspaceDir({ ...base, 'data/lists/list-a.csv': LIST_A, 'work/exports/list-a.csv': LIST_A, 'work/state/gates.json': PASSING_GATES });
  assert.equal(run({ tool_name: 'Skill', tool_input: { skill: 'campaign-builder' } }, ready).decision, 'none');
  assert.equal(run({ tool_name: 'Agent', tool_input: { subagent_type: 'reporting-ops' } }, ready).decision, 'none');
  const live = workspaceDir({ ...base, 'data/lists/list-a.csv': LIST_A, 'work/exports/list-a.csv': LIST_A, 'work/state/gates.json': { lists: PASSING_GATES.lists, campaigns: { c2: { ...C2, state: 'active' } } } });
  assert.equal(run({ tool_name: 'Agent', tool_input: { subagent_type: 'reporting-ops' } }, live).decision, 'deny', 'a campaign recorded live is not a campaign built paused or as a draft');
});

test('stage order: a write to a stage\'s folder waits for that stage, whoever writes it', () => {
  const root = empty();
  for (const p of ['work/outbound/campaigns/C1.md', 'work/lists/L1/grade.md', 'work/signals/act/x.md', 'work/reporting-ops/retros/2026-03-02.md']) {
    const r = run({ tool_name: 'Write', tool_input: { file_path: join(root, p), content: 'x' } }, root);
    assert.equal(r.decision, 'deny', p);
    assert.match(r.reason, /cannot start yet/);
  }
  for (const p of ['work/market-icp/accounts-scored.csv', 'work/deals/snapshots/2026-03-02_deals.csv', 'work/scheduled/deals.csv', 'notes.md']) {
    assert.equal(run({ tool_name: 'Write', tool_input: { file_path: join(root, p), content: 'x' } }, root).decision, 'none', p);
  }
  assert.equal(run({ tool_name: 'Write', tool_input: { file_path: join(root, 'examples', 'practice-company', 'work', 'outbound', 'campaigns', 'x.md'), content: 'x' } }, root).decision, 'none', 'the practice company has its stages open');
});

test('stage order: a call naming the practice company is judged on the practice workspace', () => {
  // The person's own workspace has nothing agreed; the practice company has its ICP and
  // metrics agreed, a list through the gate and a campaign built paused (examples/practice-company).
  const root = empty();
  assert.equal(run({ tool_name: 'Agent', tool_input: { subagent_type: 'outbound', prompt: 'Build the next campaign' } }, root).decision, 'deny');
  assert.equal(run({ tool_name: 'Agent', tool_input: { subagent_type: 'outbound', prompt: 'Work on the practice company in examples/practice-company' } }, root).decision, 'none');
  assert.equal(run({ tool_name: 'Skill', tool_input: { skill: 'campaign-builder', args: '--root examples/practice-company' } }, root).decision, 'none');
  assert.equal(run({ tool_name: 'Skill', tool_input: { skill: 'campaign-builder', args: '--root examples\\practice-company' } }, root).decision, 'none');
});

// Robustness
test('a broken gate record makes the guard ask, never pass', () => {
  const root = workspaceDir({ 'work/state/gates.json': { lists: {}, campaigns: { c2: null } } });
  const r = run({ tool_name: 'mcp__seq__add_leads_to_campaign', tool_input: { campaign_id: 'c9' } }, root);
  assert.equal(r.decision, 'ask');
  assert.match(r.reason, /internal error/);
});

test('a call it cannot read asks; tools outside its scope pass', () => {
  const root = empty();
  assert.equal(run(null, root, 'not json').decision, 'ask');
  assert.equal(run({ tool_name: 'Read', tool_input: { file_path: 'gtm/icp.md' } }, root).decision, 'none');
  assert.equal(run({ tool_name: 'WebSearch', tool_input: { query: 'x' } }, root).decision, 'none');
});
