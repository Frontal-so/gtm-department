// The vertical slice, end to end through the command line and the real hook:
// agreed ICP and metric definitions, a list through the 90% gate, a send-ready
// export, a campaign built paused, a bounce incident past 5% and its receipt,
// a restart that only the person runs, and the Monday deal review with and
// without deal data. Every step runs as Claude Code would run it.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { reviewPipeline } from '../scripts/lib/pipeline.mjs';
import { parseDate } from '../scripts/lib/dates.mjs';

const REPO = join(dirname(fileURLToPath(import.meta.url)), '..');
const CLI = join(REPO, 'scripts', 'gtm.mjs');
const HOOK = join(REPO, 'scripts', 'hooks', 'guard.mjs');

function gtm(root, today, ...args) {
  const res = spawnSync(process.execPath, [CLI, ...args, '--root', root, '--today', today], { encoding: 'utf8', env: { ...process.env, GTM_TODAY: '' } });
  return { code: res.status, out: res.stdout, err: res.stderr };
}

function hook(root, today, payload) {
  const res = spawnSync(process.execPath, [HOOK], { input: JSON.stringify(payload), encoding: 'utf8', env: { ...process.env, CLAUDE_PROJECT_DIR: root, GTM_TODAY: today } });
  assert.equal(res.status, 0, res.stderr);
  return res.stdout.trim() ? JSON.parse(res.stdout).hookSpecificOutput.permissionDecision : 'none';
}

function put(root, p, body) {
  const f = join(root, p);
  mkdirSync(dirname(f), { recursive: true });
  writeFileSync(f, body);
}

const ICP = '# ICP\n\n## Accept\n- Logistics operators, 200 to 1,000 people\n\n## Reject\n- Under 50 people\n';
const METRICS = '# Metric definitions\n\n- verified_statuses: valid, verified, ok, deliverable, safe, true\n- Bounce rate: bounced over sent, every bounce type, latest 7 days per campaign\n';
const listRows = (n, status, date, prefix) => Array.from({ length: n }, (_, i) => `${prefix}${i}@account-${i % 40}.example,${status},${date}`);
const LIST = (verified, other) => ['email,verification_status,verified_on', ...listRows(verified, 'valid', '2026-01-10', 'v'), ...listRows(other, 'unknown', '', 'u')].join('\n') + '\n';

test('the vertical slice runs end to end and refuses at every gate', () => {
  const root = mkdtempSync(join(tmpdir(), 'gtm-slice-'));
  const D = '2026-01-13';

  // Nothing before the ICP and the metric definitions are agreed (P14).
  put(root, 'data/lists/L1.csv', LIST(95, 5));
  put(root, 'data/lists/L2.csv', LIST(85, 15));
  let r = gtm(root, D, 'list-gate', 'data/lists/L1.csv');
  assert.equal(r.code, 2);
  assert.match(r.err, /not agreed yet/);

  put(root, 'gtm/icp.md', ICP + '- Regions: (to fill)\n');
  r = gtm(root, D, 'agree', 'icp');
  assert.equal(r.code, 1);
  assert.match(r.err, /\(to fill\)/);
  put(root, 'gtm/icp.md', ICP);
  put(root, 'gtm/metric-definitions.md', METRICS);
  assert.equal(gtm(root, D, 'agree', 'icp', '--by', 'Practice owner').code, 0);
  assert.equal(gtm(root, D, 'agree', 'metrics', '--by', 'Practice owner').code, 0);

  // Lists & data needs Market & ICP's scored accounts.
  r = gtm(root, D, 'list-gate', 'data/lists/L1.csv');
  assert.equal(r.code, 2);
  assert.match(r.err, /accounts-scored\.csv/);
  put(root, 'work/market-icp/accounts-scored.csv', 'company_domain,score\naccount-1.example,80\n');

  // The 90% gate.
  r = gtm(root, D, 'list-gate', 'data/lists/L1.csv');
  assert.equal(r.code, 0, r.err);
  assert.match(r.out, /PASS/);
  r = gtm(root, D, 'list-gate', 'data/lists/L2.csv');
  assert.equal(r.code, 2);
  assert.match(r.out, /85 of 100 rows verified/);

  // A campaign is only ever built paused or as a draft, on an export of a list that passed.
  assert.match(gtm(root, D, 'campaign-record', 'C1', '--list', 'L1', '--state', 'active').err, /only ever built paused or as a draft/);
  assert.match(gtm(root, D, 'campaign-record', 'C1', '--list', 'L1', '--state', 'paused').err, /no send-ready export/);
  assert.equal(gtm(root, D, 'export-list', 'L2').code, 2);
  put(root, 'data/suppression.csv', 'email,company_domain,opted_out_on,channel,reason\nV3@Account-3.example,account-3.example,2026-01-12,email,asked\n');
  r = gtm(root, D, 'export-list', 'L1');
  assert.equal(r.code, 0, r.err);
  assert.match(r.out, /Exported 94 of 100 rows/);
  assert.match(r.out, /1 on the opt-out or do-not-contact list/);
  assert.ok(!readFileSync(join(root, 'work/exports/L1.csv'), 'utf8').includes('v3@account-3.example'));
  r = gtm(root, D, 'campaign-record', 'C1', '--list', 'L1', '--state', 'paused', '--name', 'Logistics spring');
  assert.equal(r.code, 0, r.err);
  assert.equal(gtm(root, D, 'campaign-record', 'C1', '--list', 'L1', '--state', 'paused').code, 2, 'a recorded campaign is not built twice');

  // The guard reads the same records: the built campaign may be loaded (the person says yes).
  const load = { tool_name: 'mcp__seq__add_leads_to_campaign', tool_input: { campaign_id: 'C1' } };
  assert.equal(hook(root, '2026-01-19', load), 'ask');
  assert.equal(hook(root, '2026-01-19', { tool_name: 'mcp__seq__add_leads_to_campaign', tool_input: { campaign_id: 'C2' } }), 'deny');

  // Bounces pass 5% in the latest 7 days: the campaign stops and stays stopped.
  const days = ['2026-01-19,C1,40,0', '2026-01-20,C1,40,1', '2026-01-26,C1,40,3', '2026-01-27,C1,40,3', '2026-01-28,C1,40,3', '2026-01-29,C1,40,2', '2026-01-30,C1,40,2'];
  put(root, 'data/sends.csv', ['date,campaign_id,sent,bounced', ...days].join('\n') + '\n');
  put(root, 'data/bounces.csv', ['date,campaign_id,email,bounce_code,bounce_type', ...Array.from({ length: 13 }, (_, i) => `2026-01-2${6 + (i % 4)},C1,v${i}@account-${i}.example,${i < 10 ? '5.1.1' : '4.2.2'},${i < 10 ? 'hard' : 'soft'}`)].join('\n') + '\n');
  r = gtm(root, '2026-02-02', 'bounce-check', 'data/sends.csv', '--campaign', 'C1');
  assert.equal(r.code, 2);
  assert.match(r.out, /13 bounces on 200 sends from 2026-01-24 to 2026-01-30 \(6\.50%\)/);
  assert.equal(hook(root, '2026-02-02', { tool_name: 'mcp__seq__resume_campaign', tool_input: { campaign_id: 'C1' } }), 'deny');
  assert.equal(hook(root, '2026-02-02', { tool_name: 'mcp__seq__pause_campaign', tool_input: { campaign_id: 'C1' } }), 'ask', 'no standing rule: pausing asks');

  // The D04 receipt: pause, limit or restart, the decision blank, the cause read from the codes,
  // the latest placement test on or before the day, and the owner the person named for list quality.
  put(root, 'data/placement.csv', 'test_date,sender_group,seeds,inbox,spam,other\n2026-01-16,mailboxes 1 to 4,40,35,3,2\n2026-02-04,mailboxes 1 to 4,40,30,8,2\n');
  put(root, 'gtm/decision-rights.md', '# Decision rights\n\n| Work | Owner role |\n|---|---|\n| List quality and sending | Ops lead |\n');
  r = gtm(root, '2026-02-02', 'incident', '--campaign', 'C1');
  assert.equal(r.code, 0, r.err);
  const receipts = readdirSync(join(root, 'work/receipts'));
  assert.deepEqual(receipts, ['2026-02-02_D04_incident_c1.md']);
  const d04 = readFileSync(join(root, 'work/receipts', receipts[0]), 'utf8');
  assert.match(d04, /Your decision: \(blank: yours to fill\)/);
  for (const o of ['Pause:', 'Limit:', 'Restart:']) assert.ok(d04.includes(`- ${o}`), o);
  assert.match(d04, /Mostly 5\.1\.1/);
  assert.match(d04, /Input: data\/bounces\.csv/);
  assert.match(d04, /Latest placement test \(data\/placement\.csv\): 2026-01-16, mailboxes 1 to 4, 35 of 40 seeds in the inbox \(87\.50%\), 3 in spam\./, 'the test of 2026-02-04 is after the day');
  assert.match(d04, /Input: data\/placement\.csv/);
  assert.match(d04, /Owner \(proposed\): Ops lead \(list quality and sending, in gtm\/decision-rights\.md\)/);
  assert.match(gtm(root, '2026-02-02', 'incident', '--list', 'L1').err, /no incident/);
  // A list incident: the gate's counts and the same owner; no placement line, as nothing has sent.
  r = gtm(root, '2026-02-02', 'incident', '--list', 'L2');
  assert.equal(r.code, 0, r.err);
  const l2 = readFileSync(join(root, 'work/receipts/2026-02-02_D04_incident_l2.md'), 'utf8');
  assert.match(l2, /Owner \(proposed\): Ops lead \(list quality and sending, in gtm\/decision-rights\.md\)/);
  assert.doesNotMatch(l2, /placement/);
  rmSync(join(root, 'work/receipts/2026-02-02_D04_incident_l2.md'));

  // Only the person's restart clears the stop; better counts alone never do.
  put(root, 'data/sends.csv', ['date,campaign_id,sent,bounced', ...days, '2026-02-02,C1,40,0'].join('\n') + '\n');
  assert.equal(gtm(root, '2026-02-03', 'bounce-check', 'data/sends.csv', '--campaign', 'C1').code, 2);
  assert.equal(gtm(root, '2026-02-09', 'restart', 'C1', '--limit', '20').code, 0);
  assert.equal(hook(root, '2026-02-09', { tool_name: 'mcp__seq__resume_campaign', tool_input: { campaign_id: 'C1' } }), 'ask');

  // A new opt-out after the build: the campaign's export holds it, so sends are refused until it is exported again.
  r = gtm(root, '2026-02-09', 'suppress', 'v5@account-5.example', '--reason', 'asked by reply');
  assert.equal(r.code, 0, r.err);
  assert.match(gtm(root, '2026-02-09', 'suppress', 'V5@ACCOUNT-5.example').out, /already on/);
  assert.equal(hook(root, '2026-02-09', { tool_name: 'mcp__seq__resume_campaign', tool_input: { campaign_id: 'C1' } }), 'deny');
  assert.equal(gtm(root, '2026-02-09', 'export-list', 'L1').code, 0);
  assert.equal(gtm(root, '2026-02-09', 'campaign-record', 'C1', '--list', 'L1', '--state', 'paused', '--rebuild').code, 0);
  assert.equal(hook(root, '2026-02-09', { tool_name: 'mcp__seq__resume_campaign', tool_input: { campaign_id: 'C1' } }), 'ask');

  r = gtm(root, '2026-02-09', 'status');
  assert.match(r.out, /Receipts waiting for your decision \(1\)/);
});

test('the Monday deal review: no data writes nothing and names the safe paths; with data it flags', () => {
  const root = mkdtempSync(join(tmpdir(), 'gtm-deals-'));
  let r = gtm(root, '2026-02-02', 'pipeline-review');
  assert.equal(r.code, 2);
  assert.match(r.err, /CRM connector/);
  assert.match(r.err, /private copy/);
  assert.match(r.err, /Never commit deals to a public fork/);
  assert.equal(existsSync(join(root, 'work')), false, 'a cloud run with no data writes nothing');

  put(root, 'data/deals.csv', [
    'deal_name,company_name,owner,amount,stage,status,last_activity_date,close_date,stage_entered_date,contacts,next_step',
    'Deal A,Practice Account A,Rep 1,40000,Proposal,open,2026-01-05,2026-01-30,2026-01-02,1,follow up',
    'Deal B,Practice Account B,Rep 2,25000,Discovery,open,2026-01-30,2026-03-15,2026-01-20,3,Demo on 2026-02-05',
  ].join('\n') + '\n');
  r = gtm(root, '2026-02-02', 'pipeline-review', '--print');
  assert.equal(r.code, 0, r.err);
  assert.match(r.out, /1 Red, 0 Yellow, 1 Green/);
  assert.equal(existsSync(join(root, 'work')), false, '--print writes no file (the scheduled run)');
  r = gtm(root, '2026-02-02', 'pipeline-review');
  assert.equal(r.code, 0, r.err);
  assert.ok(existsSync(join(root, 'work/deals/2026-02-02_pipeline-review.md')));
});

test('the pipeline review: dates after the review date are noted, not counted; closures count 0 to 7 days back', () => {
  const stages = new Map([['Proposal', { order: 2, probability: 0.4, usualDays: 10 }]]);
  const deals = [
    { deal_name: 'F1', company_name: 'Practice Account F', status: 'open', stage: 'Proposal', amount: '1000', last_activity_date: '2026-02-05', stage_entered_date: '2026-02-04', close_date: '2026-03-30', contacts: '3', next_step: 'Demo on 2026-02-10' },
    { deal_name: 'W0', status: 'won', closed_date: '2026-02-02' },
    { deal_name: 'L7', status: 'lost', closed_date: '2026-01-26', lost_reason: 'price' },
    { deal_name: 'L8', status: 'lost', closed_date: '2026-01-25' },
    { deal_name: 'WF', status: 'won', closed_date: '2026-02-03' },
  ];
  const r = reviewPipeline(deals, { today: parseDate('2026-02-02'), stages });
  const f1 = r.rows.find((x) => x.deal === 'F1');
  assert.equal(f1.quietFor, null, 'activity after the review date is not counted');
  assert.equal(f1.inStage, null, 'a stage entry after the review date is not counted');
  assert.ok(f1.notes.some((n) => /last activity dated 2026-02-05, after the review date: not counted, check the export/.test(n)));
  assert.ok(f1.notes.some((n) => /stage entered 2026-02-04, after the review date: not counted, check the export/.test(n)));
  assert.ok(!f1.notes.some((n) => /no last activity date|no stage entry date/.test(n)));
  assert.deepEqual(f1.flags, []);
  assert.equal(f1.colour, 'Green');
  assert.deepEqual(r.closed.map((c) => c.deal), ['W0', 'L7'], 'closed 0 and 7 days back count; 8 days back and after the review date do not');
});

test('a past-date pipeline review with no export named reads that date\'s snapshot when one was kept', () => {
  const root = mkdtempSync(join(tmpdir(), 'gtm-deals-snap-'));
  const head = 'deal_name,company_name,owner,amount,stage,status,last_activity_date,close_date,stage_entered_date,contacts,next_step';
  put(root, 'data/deals.csv', `${head}\nDeal Now,Practice Account N,Rep 1,10000,Proposal,open,2026-02-20,2026-03-30,2026-02-01,3,Demo on 2026-02-25\n`);
  put(root, 'work/deals/snapshots/2026-02-02_deals.csv', `${head}\nDeal Then,Practice Account T,Rep 1,20000,Proposal,open,2026-01-30,2026-03-30,2026-01-20,3,Demo on 2026-02-05\n`);
  let r = gtm(root, '2026-02-02', 'pipeline-review', '--print');
  assert.equal(r.code, 0, r.err);
  assert.match(r.out, /Deal Then/);
  assert.doesNotMatch(r.out, /Deal Now/);
  assert.match(r.out, /work\/deals\/snapshots\/2026-02-02_deals\.csv/);
  r = gtm(root, '2026-02-02', 'pipeline-review', '--print', '--deals', 'data/deals.csv');
  assert.match(r.out, /Deal Now/, 'a named export wins');
  r = gtm(root, '2026-02-09', 'pipeline-review', '--print');
  assert.match(r.out, /Deal Now/, 'no snapshot of that date: the export is read');
});

test('the cloud Monday deal review (schedules/monday-deal-review.md): a scratch workspace carries the prompt\'s settings, the guard lets it through, nothing else is written', () => {
  // A fresh clone of a fork: no gtm/, data/ or work/. The run writes the CRM
  // read and the prompt's settings under work/scheduled/ (git-ignored, thrown
  // away with the copy) and reviews them there with --print.
  const root = mkdtempSync(join(tmpdir(), 'gtm-cloud-monday-'));
  const scratch = join(root, 'work', 'scheduled');
  const writes = {
    'work/scheduled/data/deals.csv': [
      'deal_name,company_name,company_domain,owner,amount,stage,stage_entered_date,created_date,close_date,last_activity_date,next_step,contacts,status,closed_date,lost_reason,segment,contact_name,contact_email,last_topic,source,campaign_id',
      'Deal A,Practice Account A,a.example,Rep 1,40000,Proposal,2026-01-02,2025-12-01,2026-03-30,2026-01-26,Pricing review on 2026-02-10,3,open,,,,,,,outbound,',
      'Deal B,Practice Account B,b.example,Rep 2,25000,Discovery,2026-01-20,2026-01-10,2026-03-15,2026-01-31,Demo on 2026-02-05,3,open,,,,,,,inbound,',
    ].join('\n') + '\n',
    'work/scheduled/data/stages.csv': 'stage_order,stage,win_probability,usual_days_in_stage\n1,Discovery,0.1,20\n2,Proposal,0.4,40\n',
    'work/scheduled/gtm/metric-definitions.md': '- quiet_days: 5\n',
  };
  for (const [p, body] of Object.entries(writes)) {
    assert.equal(hook(root, '2026-02-02', { tool_name: 'Write', tool_input: { file_path: join(root, p), content: body } }), 'none', `${p} is a scratch file, not the person's`);
    put(root, p, body);
  }
  assert.equal(hook(root, '2026-02-02', { tool_name: 'Bash', tool_input: { command: 'node scripts/gtm.mjs pipeline-review --root work/scheduled --print --quota 100000' } }), 'none');
  const r = gtm(scratch, '2026-02-02', 'pipeline-review', '--print', '--quota', '100000');
  assert.equal(r.code, 0, r.err);
  assert.match(r.out, /gone quiet at 5 days/, 'the limit from the prompt applies');
  assert.match(r.out, /0 Red, 1 Yellow, 1 Green/);
  assert.match(r.out, /0\.65 times the quota/);
  const files = [];
  const walk = (d) => readdirSync(d, { withFileTypes: true }).forEach((e) => (e.isDirectory() ? walk(join(d, e.name)) : files.push(join(d, e.name).slice(root.length + 1).split('\\').join('/'))));
  walk(root);
  assert.deepEqual(files.sort(), Object.keys(writes).sort(), '--print adds no file');
  // The smoke test the schedules README gives: refused while the guard is on.
  assert.equal(hook(root, '2026-02-02', { tool_name: 'Bash', tool_input: { command: 'mkdir -p work/state && echo test > work/state/smoke-test.txt' } }), 'deny');
  // The person's own metric definitions stay protected in the same copy.
  assert.equal(hook(root, '2026-02-02', { tool_name: 'Write', tool_input: { file_path: join(root, 'gtm/metric-definitions.md'), content: '- quiet_days: 5\n' } }), 'ask');
});

test('a receipt spec that carries a decision is refused', () => {
  const root = mkdtempSync(join(tmpdir(), 'gtm-spec-'));
  put(root, 'spec.json', JSON.stringify({ id: 'D07', madeBy: 'pipeline-review', inputs: ['data/deals.csv'], decision: 'Help Deal A' }));
  const r = gtm(root, '2026-02-02', 'receipt', 'spec.json');
  assert.equal(r.code, 2);
  assert.match(r.err, /never carries a decision/);
});
