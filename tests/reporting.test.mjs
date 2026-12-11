// Reporting & ops: the day-21 call and its edges (499 and 500 sends; 2.00x, 0.50x, 0.499x), the
// re-read of a small sample, test sizes against Frontal's table, the test verdict and its edges,
// the experiment register's checks, the variance (DATA NEEDED and logged causes), capacity with and
// without tenure bands and coverage, the reader test's scores, and the command line.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { workspace as wsOf } from '../scripts/lib/paths.mjs';
import { parseDate } from '../scripts/lib/dates.mjs';
import {
  retroCall, retros, renderRetros, baselineOf, sampleSize, detectable, verdictOf, experimentsRead,
  renderExperiments, variance, renderVariance, planFrom, capacity, renderCapacity, bandsFrom, readerScore,
} from '../scripts/lib/reporting.mjs';

const REPO = join(dirname(fileURLToPath(import.meta.url)), '..');
const CLI = join(REPO, 'scripts', 'gtm.mjs');

function put(root, p, body) {
  const f = join(root, p);
  mkdirSync(dirname(f), { recursive: true });
  writeFileSync(f, body);
}
function gtm(root, today, ...args) {
  const res = spawnSync(process.execPath, [CLI, ...args, '--root', root, '--today', today], { encoding: 'utf8', env: { ...process.env, GTM_TODAY: '' } });
  return { code: res.status, out: res.stdout, err: res.stderr };
}
const day = (s) => parseDate(s);
const iso = (y, m, d) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

// ---------------------------------------------------------------- the day-21 call

test('day 21: under 500 sends nothing is decided; 500 decides', () => {
  const small = retroCall({ sent: 499, rate: 5, baseline: 1 });
  assert.equal(small.call, 'too small');
  assert.match(small.text, /read again next week/);
  const ended = retroCall({ sent: 499, rate: 5, baseline: 1, ended: true });
  assert.equal(ended.call, 'too small');
  assert.match(ended.text, /the figures stay a read/);
  assert.equal(retroCall({ sent: 500, rate: 5, baseline: 1 }).call, 'keep');
});

test('day 21: 2.00x keeps, just under is a change; exactly 0.50x is a change, 0.499x stops', () => {
  assert.equal(retroCall({ sent: 500, rate: 2.4, baseline: 1.2 }).call, 'keep');
  const under = retroCall({ sent: 500, rate: 2.3988, baseline: 1.2 });
  assert.equal(under.call, 'change');
  assert.match(under.text, /1\.999x/, 'a ratio that would print as 2.00 shows three decimals');
  assert.equal(retroCall({ sent: 500, rate: 0.6, baseline: 1.2 }).call, 'change');
  const stop = retroCall({ sent: 500, rate: 0.5988, baseline: 1.2 });
  assert.equal(stop.call, 'stop');
  assert.match(stop.text, /0\.499x/);
  assert.equal(retroCall({ sent: 800, rate: 3, baseline: null }).call, 'no baseline');
});

test('a baseline on under 500 sends, or with no count, is flagged as a read', () => {
  const b = baselineOf('- baseline_positive_reply_rate: 1.0%\n- baseline_from: one campaign, 300 sends\n');
  assert.equal(b.rate, 1);
  assert.equal(b.sends, 300);
  assert.equal(baselineOf('- baseline_positive_reply_rate: (blank: to fill)\n').rate, null);
  assert.equal(baselineOf('- baseline_positive_reply_rate: 1.5%\n').sends, null);
});

// A workspace with five campaigns around the retro of Friday 2026-01-23 (day 21 = launch + 20).
function retroWorkspace({ baselineSends = '2,000' } = {}) {
  const root = mkdtempSync(join(tmpdir(), 'gtm-reporting-'));
  put(root, 'gtm/metric-definitions.md', `# Metric definitions\n\n- verified_statuses: valid\n- baseline_positive_reply_rate: 1.0%\n- baseline_set_on: 2025-12-31\n- baseline_from: two campaigns of 2025-Q4, ${baselineSends} sends\n`);
  put(root, 'data/campaigns.csv', [
    'campaign_id,name,segment,channel,launch_date,owner',
    'K,Keep me,logistics,email,2026-01-01,Rep 1',
    'S,Stop me,logistics,email,2026-01-02,Rep 1',
    'T,Too small then re-read,logistics,email,2026-01-03,Rep 1',
    'E,Ended small,logistics,email,2026-01-03,Rep 1',
    'N,No sends,logistics,email,2026-01-02,Rep 1',
    'O,Old,logistics,email,2025-12-01,Rep 1',
  ].join('\n') + '\n');
  const sends = ['date,campaign_id,sent,bounced,unsubscribed'];
  for (let d = 1; d <= 10; d++) sends.push(`${iso(2026, 1, d)},K,50,0,0`);
  for (let d = 2; d <= 11; d++) sends.push(`${iso(2026, 1, d)},S,50,0,0`);
  for (let d = 3; d <= 27; d++) sends.push(`${iso(2026, 1, d)},T,20,0,0`);
  for (let d = 3; d <= 8; d++) sends.push(`${iso(2026, 1, d)},E,50,0,0`);
  for (let d = 1; d <= 10; d++) sends.push(`${iso(2025, 12, d)},O,50,0,0`);
  put(root, 'data/sends.csv', `${sends.join('\n')}\n`);
  const replies = ['reply_id,received_at,email,company_name,campaign_id,label,confidence'];
  let n = 0;
  const add = (c, label, date) => { n++; replies.push(`R${n},${date}T09:00:00Z,p${n}@x.example,Practice Account ${n},${c},${label},0.95`); };
  for (let i = 0; i < 10; i++) add('K', 'positive_interested', iso(2026, 1, 5 + i));
  for (let i = 0; i < 2; i++) add('S', 'positive_soft', iso(2026, 1, 6 + i));
  for (let i = 0; i < 4; i++) add('S', 'negative_notfit', iso(2026, 1, 8 + i));
  for (let i = 0; i < 10; i++) add('T', 'positive_referral', iso(2026, 1, 10 + 2 * i));
  for (let i = 0; i < 3; i++) add('E', 'positive_interested', iso(2026, 1, 6 + i));
  add('K', 'ooo', '2026-01-06');
  put(root, 'work/replies-meetings/first-replies.csv', `${replies.join('\n')}\n`);
  return root;
}

test('the daily retro reads each campaign on its day 21, on its first 21 days, and skips older ones', () => {
  const ws = wsOf(retroWorkspace());
  const r = retros(ws, day('2026-01-21'));
  assert.deepEqual(r.entries.map((e) => [e.id, e.call]), [['K', 'keep']], 'only K reaches day 21 on 2026-01-21');
  const k = r.entries[0];
  assert.equal(k.sent, 500);
  assert.equal(k.positive, 10);
  assert.equal(k.replied, 10, 'an out-of-office reply is not a reply');
  assert.equal(k.day21, '2026-01-21');
  assert.equal(k.through, '2026-01-21');
  assert.equal(k.day, 21);
  const md = renderRetros(r, { practice: true });
  assert.match(md, /Practice company: fictional practice data/);
  assert.match(md, /\| K \| logistics \| 2026-01-21 \| day 21 \| 500 \| 10 \| 2\.00% \| [^|]+ \| 2\.00x \| keep \|/);
  assert.match(md, /Figures to 2026-01-21, its first 21 days/);
  assert.match(md, /Your outcome, and why: \(blank: yours to fill/);
  const t = retros(ws, day('2026-01-23'));
  assert.deepEqual(t.entries.map((e) => [e.id, e.call]), [['T', 'too small'], ['E', 'too small']], 'without a missed run, only day 21 today');
  assert.equal(t.entries[0].sent, 420);
  assert.match(t.entries[0].text, /read again next week/);
  assert.match(t.entries[1].text, /nothing was sent in the last 7 days/);
});

test('a missed run is read by the next run within 7 days, still on the first 21 days', () => {
  const ws = wsOf(retroWorkspace());
  const r = retros(ws, day('2026-01-24'), { lastRun: '2026-01-21' });
  assert.deepEqual(r.entries.map((e) => [e.id, e.call, e.through]), [['S', 'stop', '2026-01-22'], ['T', 'too small', '2026-01-23'], ['E', 'too small', '2026-01-23']]);
  assert.equal(r.entries.find((e) => e.id === 'T').sent, 420, 'T is read on its first 21 days, not to the run date');
  assert.deepEqual(r.noSends.map((x) => x.id), ['N']);
  const md = renderRetros(r);
  assert.match(md, /between 2026-01-22 and 2026-01-24 \(the days since the last retro page, so a missed run is caught up\)/);
  assert.match(md, /N \(No sends, channel email\) reaches day 21 on 2026-01-22 but has no rows/);
  assert.equal(retros(ws, day('2026-02-05'), { lastRun: '2026-01-21' }).entries.length, 0, 'a missed run older than 7 days is not caught up');
});

test('a day 21 missed exactly 7 days back is a first read on its first 21 days, not a re-read', () => {
  const ws = wsOf(retroWorkspace());
  const r = retros(ws, day('2026-01-29'), { lastRun: '2026-01-20' });
  assert.deepEqual(r.entries.map((e) => [e.id, e.reread, e.through, e.call]), [['S', false, '2026-01-22', 'stop'], ['T', false, '2026-01-23', 'too small'], ['E', false, '2026-01-23', 'too small']]);
  assert.equal(r.from, '2026-01-22');
  assert.deepEqual(r.noSends.map((x) => x.id), ['N']);
  assert.deepEqual(retros(ws, day('2026-01-29'), { lastRun: '2026-01-22' }).entries.map((e) => e.id), ['T', 'E'], 'a page on that day 21 already read it');
});

test('a small sample is read again 7 days after its day 21 while it still sends, and then decided', () => {
  const ws = wsOf(retroWorkspace());
  assert.equal(retros(ws, day('2026-01-29')).entries.length, 0, 'day 27 is not a re-read day');
  const r = retros(ws, day('2026-01-30'));
  assert.deepEqual(r.entries.map((e) => [e.id, e.reread, e.sent, e.call]), [['T', true, 500, 'keep']], 'E stopped sending, so it is not read again');
  assert.equal(retros(ws, day('2026-02-06')).entries.length, 0);
  assert.match(renderRetros(retros(ws, day('2026-02-06'))), /No campaign reaches day 21 today/);
});

test('a weekday page for a campaign with no sends is not called the Friday log; a Friday page is', () => {
  const root = retroWorkspace();
  put(root, 'data/campaigns.csv', 'campaign_id,name,segment,channel,launch_date,owner\nN,No sends,logistics,email,2026-01-02,Rep 1\n');
  const ws = wsOf(root);
  const thursday = renderRetros(retros(ws, day('2026-01-22')));
  assert.match(thursday, /No campaign with sends reaches day 21 today/);
  assert.doesNotMatch(thursday, /Friday log/);
  assert.match(renderRetros(retros(ws, day('2026-01-23'))), /No campaign reaches day 21 today, and none is waiting on a re-read\. This entry is kept so the week has its Friday log\./);
});

test('a campaign paused before its day 21 and restarted after it is read again on day 28; one that stays stopped is not', () => {
  const root = retroWorkspace();
  put(root, 'data/campaigns.csv', 'campaign_id,name,segment,channel,launch_date,owner\nP,Paused then restarted,logistics,email,2026-01-03,Rep 1\nQ,Paused for good,logistics,email,2026-01-03,Rep 1\n');
  const sends = ['date,campaign_id,sent,bounced,unsubscribed'];
  for (let d = 3; d <= 8; d++) sends.push(`${iso(2026, 1, d)},P,50,0,0`, `${iso(2026, 1, d)},Q,50,0,0`);
  for (let d = 25; d <= 30; d++) sends.push(`${iso(2026, 1, d)},P,50,0,0`);
  put(root, 'data/sends.csv', `${sends.join('\n')}\n`);
  const ws = wsOf(root);
  const first = retros(ws, day('2026-01-23'));
  assert.deepEqual(first.entries.map((e) => [e.id, e.sent, e.call]), [['P', 300, 'too small'], ['Q', 300, 'too small']]);
  assert.match(first.entries[0].text, /nothing was sent in the last 7 days: the figures stay a read\. No keep or stop call can be made on them\. If it sends again, it is read again/);
  const again = retros(ws, day('2026-01-30'));
  assert.deepEqual(again.entries.map((e) => [e.id, e.reread, e.sent, e.through]), [['P', true, 600, '2026-01-30']], 'P sent since its day 21, Q did not');
  assert.equal(retros(ws, day('2026-02-06')).entries.length, 0, 'P was read on 500 or more: no further re-read');
});

test('a retro on a baseline of under 500 sends says the baseline is itself a read', () => {
  const ws = wsOf(retroWorkspace({ baselineSends: '300' }));
  assert.match(renderRetros(retros(ws, day('2026-01-23'))), /rests on 300 sends, under 500: it is itself a read/);
});

// ---------------------------------------------------------------- sizes and verdicts

test('test sizes reproduce Frontal\'s table (80% power, two-sided 0.05)', () => {
  assert.equal(sampleSize(0.01, 0.02), 2316);
  assert.equal(sampleSize(0.01, 0.015), 7747);
  assert.equal(sampleSize(0.02, 0.04), 1139);
  assert.equal(sampleSize(0.02, 0.03), 3823);
  for (const [got, table] of [[2316, 2300], [7747, 7700], [1139, 1150], [3823, 3800]]) assert.ok(Math.abs(got - table) / table < 0.02);
  assert.equal(sampleSize(0.02, 0.02), Infinity);
  const p = detectable(0.012, 500);
  assert.ok(p > 0.04 && p < 0.041);
  assert.ok(sampleSize(0.012, p) <= 500);
});

const arm = (sent, positive, { bounced = Math.round(sent * 0.01), replied = positive * 2 } = {}) => ({ sent, positive, bounced, replied });

test('verdict edges: 20% adopts only at the size it needs; 10.00% repeats; 9.99% is inconclusive; a loss drops', () => {
  const adopt = verdictOf({ type: 'copy', c: arm(25000, 500), v: arm(25000, 600) });
  assert.equal(adopt.verdict, 'adopt');
  assert.equal(adopt.need, 21106);
  const short = verdictOf({ type: 'copy', c: arm(10000, 200), v: arm(10000, 240) });
  assert.equal(short.verdict, 'repeat');
  assert.match(short.reasons[0], /21,106 sends/);
  assert.equal(verdictOf({ type: 'copy', c: arm(10000, 200), v: arm(10000, 220) }).verdict, 'repeat');
  const nine = verdictOf({ type: 'copy', c: arm(50000, 1001), v: arm(50000, 1101) });
  assert.ok(nine.lift > 9.98 && nine.lift < 10);
  assert.equal(nine.verdict, 'inconclusive');
  assert.match(nine.reasons[0], /variant is dropped and the control kept/);
  assert.equal(verdictOf({ type: 'copy', c: arm(10000, 200), v: arm(10000, 190) }).verdict, 'drop');
});

test('verdict guards: registered after launch, void at twice the bounces, a zero-bounce arm, the circuit breaker, combined, under 500', () => {
  assert.equal(verdictOf({ type: 'copy', registeredOn: '2026-01-05', launchDate: '2026-01-01', c: arm(5000, 100), v: arm(5000, 150) }).verdict, 'no verdict');
  assert.equal(verdictOf({ type: 'copy', c: arm(5000, 100, { bounced: 50 }), v: arm(5000, 150, { bounced: 100 }) }).verdict, 'void');
  assert.equal(verdictOf({ type: 'copy', c: arm(5000, 100, { bounced: 50 }), v: arm(5000, 150, { bounced: 99 }) }).verdict, 'adopt');
  const zero = verdictOf({ type: 'copy', c: arm(5000, 100, { bounced: 0 }), v: arm(5000, 150, { bounced: 10 }) });
  assert.equal(zero.verdict, 'your call first');
  assert.match(zero.reasons[0], /your call/);
  const broken = verdictOf({ type: 'copy', c: arm(200, 1, { replied: 1 }), v: arm(200, 4) });
  assert.equal(broken.verdict, 'no verdict');
  assert.match(broken.reasons[0], /under 1%: the setup is broken/);
  assert.equal(verdictOf({ type: 'combined', c: arm(5000, 100), v: arm(5000, 150) }).verdict, 'hypothesis only');
  assert.equal(verdictOf({ type: 'copy', c: arm(499, 10), v: arm(499, 20) }).verdict, 'observation');
});

test('the register\'s checks: after launch, not day 21, under 500 per arm, combined; a measured test gets its verdict', () => {
  const root = retroWorkspace();
  put(root, 'data/experiments.csv', [
    'experiment_id,hypothesis,type,variable,constants,success_threshold,failure_threshold,min_sends_per_arm,registered_on,launch_date,measure_on,control_campaign_id,variant_campaign_id,status',
    'XA,H,copy,first line,the rest,20% lift or more at high confidence,variant below control,300,2026-01-05,2026-01-01,2026-01-22,K,S,read',
    'XB,H,combined,list and copy,none,20% lift or more at high confidence,variant below control,500,2025-12-20,2026-01-01,2026-01-21,K,S,read',
    'XC,H,copy,subject line,the rest,20% lift or more at high confidence,variant below control,500,2026-01-20,,,K,,registered',
  ].join('\n') + '\n');
  const r = experimentsRead(wsOf(root), day('2026-01-23'));
  const [a, b, c] = r.tests;
  assert.ok(a.checks.some((x) => /after its launch/.test(x)));
  assert.ok(a.checks.some((x) => /day 22: the rule is day 21 \(2026-01-21\)/.test(x)));
  assert.ok(a.checks.some((x) => /300 sends per arm, under 500/.test(x)));
  assert.equal(a.result.verdict, 'no verdict');
  assert.ok(b.checks.some((x) => /Combined/.test(x)));
  assert.ok(!b.checks.some((x) => /the rule is day 21/.test(x)));
  assert.equal(b.result.verdict, 'hypothesis only');
  assert.equal(c.state, 'registered, not launched');
  assert.equal(c.result, null);
  assert.equal(c.sizing.twice, sampleSize(0.01, 0.02));
});

test('a measured test with no baseline set gets no verdict, whatever its arms show', () => {
  const root = retroWorkspace();
  put(root, 'gtm/metric-definitions.md', '# Metric definitions\n\n- verified_statuses: valid\n');
  put(root, 'data/experiments.csv', [
    'experiment_id,hypothesis,type,variable,constants,success_threshold,failure_threshold,min_sends_per_arm,registered_on,launch_date,measure_on,control_campaign_id,variant_campaign_id,status',
    'XN,H,copy,first line,the rest,20% lift or more at high confidence,variant below control,500,2025-12-30,2026-01-01,2026-01-21,K,S,read',
  ].join('\n') + '\n');
  const [t] = experimentsRead(wsOf(root), day('2026-01-23')).tests;
  assert.ok(t.checks.some((x) => /No baseline: no test/.test(x)));
  assert.equal(t.result.verdict, 'no verdict');
  assert.equal(t.result.lift, null);
  assert.match(t.result.reasons[0], /no baseline/);
  const page = renderExperiments(experimentsRead(wsOf(root), day('2026-01-23')));
  assert.match(page, /\*\*Verdict: no verdict\.\*\* no baseline/);
  assert.doesNotMatch(page, /Lift: \d/);
});

// ---------------------------------------------------------------- variance

test('variance: plan against actual, DATA NEEDED where the plan has no number, and only logged causes', () => {
  const root = retroWorkspace();
  put(root, 'gtm/forecast.md', '# Forecast\n\n## Plan by month\n\n| Month | Segment | Sends | Positive replies | Meetings | Opportunities | Won value |\n|---|---|---|---|---|---|---|\n| 2026-01 | logistics | 1500 | 20 | 4 | 2 | |\n');
  put(root, 'data/deals.csv', 'deal_id,company_domain,segment,owner,status,amount,created_date,close_date,closed_date\nD1,practice-a.example,logistics,Rep 1,won,"12,000",2026-01-20,2026-01-28,2026-01-28\nD2,practice-b.example,logistics,Rep 1,open,5000,2026-02-02,2026-03-01,\n');
  put(root, 'gtm/decision-log.md', '# Decision log\n\n### 2026-01-15 · D04 · A data or bounce incident → pause, limit or restart (L1)\n\n### 2026-02-03 · D05 · Pipeline gap\n');
  put(root, 'work/state/gates.json', JSON.stringify({ lists: {}, campaigns: { S: { state: 'paused', stoppedSince: '2026-01-12', segment: 'logistics' } } }));
  assert.equal(planFrom(readFileSync(join(root, 'gtm/forecast.md'), 'utf8')).length, 1);
  const v = variance(wsOf(root), '2026-01', day('2026-01-31'));
  const row = (line) => v.rows.find((r) => r.segment === 'logistics' && r.line === line);
  assert.deepEqual([row('sends').plan, row('sends').actual, row('sends').gap], [1500, 1800, 300]);
  assert.equal(Math.round(row('sends').gapPct), 20);
  assert.deepEqual([row('positive').actual, row('positive').gap], [25, 5]);
  assert.equal(row('meetings').actual, 0);
  assert.deepEqual(v.missing, ['data/meetings.csv']);
  assert.deepEqual([row('opportunities').actual, row('opportunities').gap], [1, -1]);
  assert.equal(row('won').plan, null);
  assert.equal(row('won').actual, 12000);
  assert.deepEqual(v.logged.map((e) => e.date), ['2026-01-12', '2026-01-15'], 'February\'s entry is outside the period');
  assert.deepEqual(v.unlogged, []);
  const md = renderVariance(v);
  assert.match(md, /\| logistics \| Won value \| \*\*DATA NEEDED\*\* \| 12,000 \|/);
  assert.match(md, /Missing input: data\/meetings\.csv/);
  assert.match(md, /no material variance is set|No material variance is set/);
  assert.match(md, /2026-01-12: campaign S stopped for bounces over 5%/);
  const ws = wsOf(root);
  const blank = renderRetros(retros(ws, day('2026-01-21')));
  put(root, 'work/reporting-ops/retros/2026-01-21.md', blank);
  put(root, 'work/reporting-ops/retros/2026-01-22.md', renderRetros(retros(ws, day('2026-01-22'))).replace(/- Your outcome, and why: \(blank[^\n]*/, '- Your outcome, and why: Stop it, the segment is wrong (Tester, 2026-01-22)'));
  const withRetros = variance(ws, '2026-01', day('2026-01-31'));
  assert.deepEqual(withRetros.unlogged.map((e) => e.what), ['retro of K (logistics): no outcome logged (read: keep, 2.00% on 500 sends, 2.00x the baseline)'], 'a blank outcome is not a logged cause');
  assert.ok(withRetros.logged.some((e) => e.what === 'retro of S (logistics): outcome logged: Stop it, the segment is wrong (Tester, 2026-01-22) (read: stop, 0.40% on 500 sends, 0.40x the baseline)'), 'a logged outcome is');
  assert.ok(!withRetros.logged.some((e) => /retro of K/.test(e.what)));
  assert.match(renderVariance(withRetros), /Retro reads with no outcome logged, not counted as causes[^\n]*\n\n- 2026-01-21: retro of K/);
  const feb = variance(wsOf(root), '2026-02', day('2026-02-28'));
  assert.equal(feb.planFound, false);
  assert.match(renderVariance(feb), /DATA NEEDED: no plan line for 2026-02/);
});

// ---------------------------------------------------------------- capacity

function capacityWorkspace() {
  const root = mkdtempSync(join(tmpdir(), 'gtm-capacity-'));
  put(root, 'gtm/metric-definitions.md', '# Metric definitions\n\n- tenure_bands: (blank: not set)\n');
  put(root, 'data/reps.csv', 'rep_id,role,start_date,end_date\nFounder,founder,2023-04-01,\nRep 1,account executive,2025-10-01,\n');
  put(root, 'data/rep-quotas.csv', 'period,rep_id,quota\n2025-Q4,Founder,60000\n2025-Q4,Rep 1,30000\n2026-Q1,Founder,60000\n2026-Q1,Rep 1,45000\n');
  put(root, 'data/deals.csv', [
    'deal_id,company_domain,segment,owner,status,amount,created_date,close_date,closed_date',
    'D1,a.example,logistics,Founder,won,30000,2025-10-01,2025-11-10,2025-11-10',
    'D2,b.example,logistics,Founder,won,60000,2025-12-01,2026-02-10,2026-02-10',
    'D3,c.example,logistics,Rep 1,won,15000,2026-01-05,2026-03-01,2026-03-01',
    'D4,d.example,logistics,Rep 1,open,90000,2026-03-10,2026-05-01,',
  ].join('\n') + '\n');
  return root;
}

test('capacity per rep: attainment per quarter, ranges with their counts, no coverage without a quota', () => {
  const root = capacityWorkspace();
  const c = capacity(wsOf(root), '2026-Q1', day('2026-04-06'));
  assert.deepEqual(c.cells.map((x) => [x.rep, x.period, x.tenure, Math.round(x.attainment)]), [
    ['Founder', '2025-Q4', 32, 50], ['Founder', '2026-Q1', 35, 100], ['Rep 1', '2025-Q4', 2, 0], ['Rep 1', '2026-Q1', 5, 33],
  ]);
  const founder = c.ranges.find((r) => r.label === 'Founder');
  assert.deepEqual([founder.n, founder.low, founder.mid, founder.high], [2, 50, 75, 100]);
  assert.ok(c.coverage.every((x) => x.quota === null && x.coverage === null));
  const md = renderCapacity(c, { practice: true });
  assert.match(md, /\*\*DATA NEEDED\*\*: no 2026-Q2 quota/);
  assert.match(md, /no headcount or quota is proposed/);
});

test('capacity by tenure band, and coverage once next quarter\'s quota is given', () => {
  const root = capacityWorkspace();
  put(root, 'gtm/metric-definitions.md', '# Metric definitions\n\n- tenure_bands: 0-3, 4-12, 13+\n');
  put(root, 'data/rep-quotas.csv', 'period,rep_id,quota\n2025-Q4,Founder,60000\n2025-Q4,Rep 1,30000\n2026-Q1,Founder,60000\n2026-Q1,Rep 1,45000\n2026-Q2,Rep 1,45000\n');
  assert.deepEqual(bandsFrom('- tenure_bands: 0-3, 4-12, 13+').map((b) => [b.lo, b.hi]), [[0, 3], [4, 12], [13, Infinity]]);
  const c = capacity(wsOf(root), '2026-Q1', day('2026-04-06'));
  assert.deepEqual(c.ranges.map((r) => [r.label, r.n]), [['0 to 3 months', 1], ['4 to 12 months', 1], ['13 months or more', 2]]);
  const rep1 = c.coverage.find((x) => x.rep === 'Rep 1');
  assert.equal(rep1.coverage, 2);
  assert.equal(c.coverage.find((x) => x.rep === 'Founder').coverage, null);
});

// ---------------------------------------------------------------- the reader test

test('reader scores: exact match (an empty set included), precision, recall, records not in the run', () => {
  const labels = [
    { record_id: 'R1', human_signals: 'hiring' },
    { record_id: 'R2', human_signals: '' },
    { record_id: 'R3', human_signals: 'funding;hiring' },
    { record_id: 'R4', human_signals: 'job change' },
    { record_id: 'R5', human_signals: '' },
  ];
  const preds = [
    { record_id: 'R1', predicted_signals: 'Hiring' },
    { record_id: 'R2', predicted_signals: 'funding' },
    { record_id: 'R3', predicted_signals: 'funding' },
    { record_id: 'R5', predicted_signals: '' },
  ];
  const s = readerScore(labels, preds);
  assert.equal(s.scored, 4);
  assert.deepEqual(s.unmatched, ['R4']);
  assert.equal(s.exact, 50);
  assert.deepEqual([s.tp, s.fp, s.fn], [2, 1, 1]);
  assert.equal(Math.round(s.precision * 10) / 10, 66.7);
  assert.equal(Math.round(s.recall * 10) / 10, 66.7);
});

// ---------------------------------------------------------------- the command line

test('the retro command waits for a recorded campaign, then writes a file when a read is due and on Friday; --print writes nothing', () => {
  const root = retroWorkspace();
  const D = '2026-01-21';
  put(root, 'gtm/icp.md', '# ICP\n\n## Accept\n- Logistics operators\n');
  assert.equal(gtm(root, D, 'agree', 'icp', '--by', 'Tester').code, 0);
  assert.equal(gtm(root, D, 'agree', 'metrics', '--by', 'Tester').code, 0);
  let r = gtm(root, D, 'retro');
  assert.equal(r.code, 2);
  put(root, 'work/state/gates.json', JSON.stringify({ lists: {}, campaigns: { K: { state: 'paused', builtOn: '2025-12-30' } } }));
  r = gtm(root, D, 'retro', '--print');
  assert.equal(r.code, 0, r.err);
  assert.match(r.out, /# Campaign retros, 2026-01-21/);
  assert.equal(existsSync(join(root, 'work', 'reporting-ops', 'retros', `${D}.md`)), false);
  r = gtm(root, D, 'retro');
  assert.equal(r.code, 0, r.err);
  assert.match(r.out, /- K: 500 sent, 10 positive, 2\.00%, 2\.00x the baseline: keep/);
  assert.match(readFileSync(join(root, 'work', 'reporting-ops', 'retros', `${D}.md`), 'utf8'), /## K: Keep me/);
  r = gtm(root, '2026-01-23', 'retro', '--print');
  assert.equal(r.code, 0, r.err);
  assert.match(r.out, /## T: Too small then re-read/);
  assert.doesNotMatch(r.out, /## S: Stop me/, '--print reads no earlier page, so it does not catch up S');
  assert.equal(existsSync(join(root, 'work', 'reporting-ops', 'retros', '2026-01-23.md')), false);
  const page = join(root, 'work', 'reporting-ops', 'retros', `${D}.md`);
  const logged = readFileSync(page, 'utf8').replace(/- Your outcome, and why: \(blank[^\n]*/, '- Your outcome, and why: Keep, logged by Tester.');
  writeFileSync(page, logged);
  r = gtm(root, D, 'retro');
  assert.equal(r.code, 0, r.err);
  assert.match(r.out, /Kept: work\/reporting-ops\/retros\/2026-01-21\.md exists already and is not rewritten/);
  assert.equal(readFileSync(page, 'utf8'), logged, 'a second run keeps the page and the outcome logged on it');
  r = gtm(root, '2026-01-24', 'retro');
  assert.equal(r.code, 0, r.err);
  assert.match(readFileSync(join(root, 'work', 'reporting-ops', 'retros', '2026-01-24.md'), 'utf8'), /## S: Stop me[\s\S]*between 2026-01-22 and 2026-01-24|between 2026-01-22 and 2026-01-24[\s\S]*## S: Stop me/);
  r = gtm(root, '2026-01-25', 'retro');
  assert.equal(r.code, 0, r.err);
  assert.match(r.out, /no file written/);
  assert.equal(existsSync(join(root, 'work', 'reporting-ops', 'retros', '2026-01-25.md')), false, 'a Sunday with nothing due writes no file');
  r = gtm(root, '2026-01-30', 'retro');
  assert.equal(r.code, 0, r.err);
  assert.match(r.out, /- T: 500 sent, 10 positive, 2\.00%, 2\.00x the baseline: keep \(re-read\)/);
  r = gtm(root, D, 'sample-size', '--base', '1', '--target', '2');
  assert.equal(r.code, 0, r.err);
  assert.match(r.out, /From 1% to 2\.00%: about 2,316 sends per arm/);
});

test('reader-score refuses labels without labelled_by, and says when there are under 100', () => {
  const root = mkdtempSync(join(tmpdir(), 'gtm-reader-'));
  put(root, 'gtm/metric-definitions.md', '# Metric definitions\n');
  put(root, 'data/reader-labels.csv', 'record_id,human_signals,labelled_by\nR1,hiring,Tester\nR2,,\n');
  put(root, 'runs/a.csv', 'record_id,predicted_signals\nR1,hiring\nR2,\n');
  let r = gtm(root, '2026-01-23', 'reader-score', '--predictions', 'runs/a.csv');
  assert.equal(r.code, 2);
  assert.match(r.err, /1 row\(s\) .* have no labelled_by/);
  put(root, 'data/reader-labels.csv', 'record_id,human_signals,labelled_by\nR1,hiring,Tester\nR2,,Tester\n');
  r = gtm(root, '2026-01-23', 'reader-score', '--predictions', 'runs/a.csv');
  assert.equal(r.code, 0, r.err);
  assert.match(r.out, /exact 100\.0%/);
  assert.match(r.out, /Under 100 labels: the reader stays unverified/);
  assert.match(readFileSync(join(root, 'work', 'reporting-ops', 'reader-test', '2026-01-23.md'), 'utf8'), /2 labels, under 100/);
});
