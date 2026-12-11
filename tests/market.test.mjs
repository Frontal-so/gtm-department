// Market & ICP: the segment review (D01) and the quarter's three scenarios (D02). The segment call and
// its edges (499 and 500 sends; 2.00x, 0.50x, 0.499x; no baseline), the confidence labels, the window
// and the agreed baseline on a small workspace, the rate sets (one period leaves low and high blank),
// the account math chain, where the deal value comes from, what refuses, and the command line.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { workspace as wsOf } from '../scripts/lib/paths.mjs';
import { parseDate } from '../scripts/lib/dates.mjs';
import { segmentCall, confidenceOf, segments, renderSegments, rateSets, chain, scenarios, renderScenarios, quarterOf } from '../scripts/lib/market.mjs';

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

// ---------------------------------------------------------------- the segment call

test('segment call: under 500 sends it holds and reads again next month; 500 decides', () => {
  const small = segmentCall({ sends: 499, rate: 5, baseline: 1 });
  assert.equal(small.call, 'too small');
  assert.match(small.text, /^Hold: insufficient sample, read again next month/);
  assert.equal(segmentCall({ sends: 500, rate: 5, baseline: 1 }).call, 'expand');
});

test('segment call: 2.00x expands, just under holds; exactly 0.50x holds, 0.499x drops; no baseline recommends nothing', () => {
  assert.equal(segmentCall({ sends: 500, rate: 2.4, baseline: 1.2 }).call, 'expand');
  const under = segmentCall({ sends: 500, rate: 2.3988, baseline: 1.2 });
  assert.equal(under.call, 'hold');
  assert.match(under.text, /1\.999x/);
  assert.equal(segmentCall({ sends: 500, rate: 0.6, baseline: 1.2 }).call, 'hold');
  const drop = segmentCall({ sends: 500, rate: 0.5988, baseline: 1.2 });
  assert.equal(drop.call, 'drop');
  assert.match(drop.text, /0\.499x your baseline/);
  assert.equal(segmentCall({ sends: 900, rate: 3, baseline: null }).call, 'no baseline');
});

test('confidence: one campaign under 500 sends is observed; two campaigns or 500 sends is validated; never proven', () => {
  assert.equal(confidenceOf({ sends: 499, campaigns: 1 }), 'observed');
  assert.equal(confidenceOf({ sends: 499, campaigns: 2 }), 'validated');
  assert.equal(confidenceOf({ sends: 500, campaigns: 1 }), 'validated');
  assert.equal(confidenceOf({ sends: 100000, campaigns: 9 }), 'validated');
});

// ---------------------------------------------------------------- the segment review on a workspace

function segWorkspace({ baseline = '- baseline_positive_reply_rate: 1.0%\n- baseline_from: one campaign, 1,000 sends\n' } = {}) {
  const root = mkdtempSync(join(tmpdir(), 'gtm-seg-'));
  put(root, 'gtm/metric-definitions.md', `# Metric definitions\n\n${baseline}`);
  put(root, 'data/accounts.csv', 'company,domain,segment\nA1,a1.example,alpha\nA2,a2.example,alpha\nB1,b1.example,beta\n');
  put(root, 'work/market-icp/accounts-scored.csv', 'company,domain,segment,score,tier\nA1,a1.example,alpha,90,Tier 1\nA2,a2.example,alpha,50,Tier 2\nA3,a3.example,alpha,10,disqualified\nB1,b1.example,beta,90,Tier 1\n');
  put(root, 'data/campaigns.csv', 'campaign_id,segment,list,channel,launch_date\nCA,alpha,LA,email,2026-01-05\nCB,beta,LB,email,2026-01-05\nEV,beta,,events,2026-01-20\n');
  // CA: 600 sends in January, 100 in February (after the window of a January review).
  const sends = ['date,campaign_id,sent,bounced,unsubscribed'];
  for (let d = 5; d <= 10; d++) sends.push(`2026-01-${String(d).padStart(2, '0')},CA,100,0,0`);
  sends.push('2026-02-02,CA,100,0,0');
  for (let d = 5; d <= 8; d++) sends.push(`2026-01-${String(d).padStart(2, '0')},CB,100,0,0`);
  put(root, 'data/sends.csv', `${sends.join('\n')}\n`);
  const fr = ['reply_id,received_at,email,company_name,campaign_id,label,confidence'];
  for (let i = 0; i < 12; i++) fr.push(`RA${i},2026-01-12T09:00:00Z,a${i}@a1.example,A1,CA,positive_interested,0.9`);
  fr.push('RA-late,2026-02-03T09:00:00Z,late@a1.example,A1,CA,positive_interested,0.9');
  fr.push('RB1,2026-01-12T09:00:00Z,b1@b1.example,B1,CB,positive_soft,0.9');
  fr.push('RB2,2026-01-12T09:00:00Z,b2@b1.example,B1,CB,negative_notfit,0.9');
  fr.push('RB3,2026-01-13T09:00:00Z,b3@b1.example,B1,CB,positive_interested,0.5');
  put(root, 'work/replies-meetings/first-replies.csv', `${fr.join('\n')}\n`);
  put(root, 'data/meetings.csv', 'meeting_id,company_domain,campaign_id,meeting_date,status\nM1,a1.example,CA,2026-01-20,held\nM2,a2.example,,2026-01-21,no-show\nM3,b1.example,,2026-01-22,held\nM4,a1.example,CA,2026-02-05,held\n');
  put(root, 'data/deals.csv', 'deal_name,company_domain,amount,status,created_date,closed_date,lost_reason,segment\nD1,a1.example,30000,won,2026-01-02,2026-01-30,,alpha\nD2,a2.example,10000,lost,2026-01-03,2026-01-25,no budget,alpha\nD3,b1.example,20000,won,2026-01-10,2026-02-10,,beta\nD4,b1.example,5000,open,2026-01-15,,,beta\n');
  put(root, 'work/exports/LA.csv', 'email,company_domain\nx@a1.example,a1.example\ny@a1.example,a1.example\nz@a2.example,a2.example\n');
  return root;
}

test('segment review: counts per segment in the window, rates against the agreed baseline, losses with their reason', () => {
  const root = segWorkspace();
  const s = segments(wsOf(root), { month: '2026-01', asOf: day('2026-02-27') });
  assert.equal(s.from, '2026-01-01');
  assert.equal(s.to, '2026-01-31');
  assert.equal(s.baseline.rate, 1);
  const a = s.rows.find((r) => r.segment === 'alpha');
  const b = s.rows.find((r) => r.segment === 'beta');
  assert.equal(a.sends, 600, 'a February send is outside a January review');
  assert.equal(a.positive, 12, 'a February reply is outside a January review');
  assert.equal(a.rate, 2);
  assert.equal(a.call, 'expand');
  assert.equal(a.confidence, 'validated');
  assert.deepEqual(a.tiers, { 'Tier 1': 1, 'Tier 2': 1, 'Tier 3': 0, disqualified: 1, total: 2 });
  assert.equal(a.loaded, 2, 'distinct company domains on the send-ready export');
  assert.equal(a.meetings, 1, 'a no-show does not count and a February meeting is outside');
  assert.equal(a.opportunities, 2);
  assert.equal(a.won.length, 1);
  assert.equal(a.lost.length, 1);
  assert.equal(a.lost[0].reason, 'no budget');
  assert.equal(a.winRate, 50);
  assert.equal(a.avgWon, 30000);
  assert.equal(a.daysToClose, 28);
  assert.equal(b.sends, 400);
  assert.equal(b.positive, 1, 'a positive label under 0.7 confidence counts as other');
  assert.equal(b.call, 'too small');
  assert.equal(b.confidence, 'observed');
  assert.equal(b.loaded, null, 'no export for the list: unknown, never a guess');
  assert.equal(b.won.length, 0, 'a deal closed after the window is still open in it');
  assert.deepEqual(b.noSends, ['EV (events)']);
  assert.equal(s.totalSends, 1000);
  assert.equal(s.allRate, 1.3);
  const text = renderSegments(s, { practice: true });
  assert.match(text, /^# Segment review, 2026-01/);
  assert.match(text, /fictional practice data/);
  assert.match(text, /Baseline: your agreed positive reply rate, 1% \(one campaign, 1,000 sends\)/);
  assert.match(text, /D2 \(alpha, 10,000\): no budget/);
  assert.match(text, /\| beta \| 1 \/ 0 \/ 0 \| CB \| unknown \| 400 \|/);
});

test('segment review: without an agreed baseline the figures show and nothing is recommended', () => {
  const root = segWorkspace({ baseline: '- baseline_positive_reply_rate: (blank: not set)\n' });
  const s = segments(wsOf(root), { month: '2026-01', asOf: day('2026-01-31') });
  assert.equal(s.baseline.rate, null);
  assert.equal(s.rows.find((r) => r.segment === 'alpha').call, 'no baseline');
  assert.match(renderSegments(s), /No baseline is set/);
});

test('segment review: --from narrows the window, a mid-month read stops at that day, and an empty window refuses', () => {
  const root = segWorkspace();
  const mid = segments(wsOf(root), { month: '2026-01', asOf: day('2026-01-07') });
  assert.equal(mid.to, '2026-01-07');
  assert.equal(mid.rows.find((r) => r.segment === 'alpha').sends, 300);
  const narrow = segments(wsOf(root), { month: '2026-01', from: '2026-01-09', asOf: day('2026-01-31') });
  assert.equal(narrow.rows.find((r) => r.segment === 'alpha').sends, 200);
  assert.throws(() => segments(wsOf(root), { month: '2026-01', from: '2026-02-01', asOf: day('2026-03-01') }), /window is empty/);
  assert.throws(() => segments(wsOf(root), { month: '2026-13', asOf: day('2026-03-01') }), /Not a month/);
});

test('segment review: another deals file (a dated export) is read in place of data/deals.csv', () => {
  const root = segWorkspace();
  put(root, 'data/history/2026-01-26_deals.csv', 'deal_name,company_domain,amount,status,created_date,closed_date,lost_reason,segment\nD1,a1.example,30000,open,2026-01-02,,,alpha\n');
  const s = segments(wsOf(root), { month: '2026-01', asOf: day('2026-01-31'), dealsFile: join(root, 'data/history/2026-01-26_deals.csv') });
  const a = s.rows.find((r) => r.segment === 'alpha');
  assert.equal(a.won.length, 0);
  assert.equal(a.opportunities, 1);
});

// ---------------------------------------------------------------- the three scenarios

const RATES = `from_stage,to_stage,rate,period,basis,source
account,contacted,0.85,2025-Q2,own data,x
contacted,positive reply,0.1,2025-Q2,own data,x
positive reply,meeting,0.6,2025-Q2,own data,x
meeting,opportunity,0.62,2025-Q2,own data,x
opportunity,won,0.28,2025-Q2,own data,x
account,contacted,0.9,2025-Q4,own data,x
contacted,positive reply,0.11,2025-Q4,own data,x
positive reply,meeting,0.58,2025-Q4,own data,x
meeting,opportunity,0.6,2025-Q4,own data,x
opportunity,won,0.33,2025-Q4,own data,x
`;

test('rate sets: base is the latest period; low and high the lowest and highest per step; one period leaves them blank', () => {
  const rows = (text) => text.trim().split('\n').slice(1).map((l) => { const [from_stage, to_stage, rate, period] = l.split(','); return { from_stage, to_stage, rate, period }; });
  const r = rateSets(rows(RATES));
  assert.deepEqual(r.periods, ['2025-Q2', '2025-Q4']);
  assert.deepEqual(r.base.map((x) => x.rate), [0.9, 0.11, 0.58, 0.6, 0.33]);
  assert.deepEqual(r.low.map((x) => x.rate), [0.85, 0.1, 0.58, 0.6, 0.28]);
  assert.deepEqual(r.high.map((x) => x.rate), [0.9, 0.11, 0.6, 0.62, 0.33]);
  assert.equal(r.low[3].period, '2025-Q4');
  const one = rateSets(rows(RATES).filter((x) => x.period === '2025-Q4'));
  assert.ok(one.base);
  assert.equal(one.low, null);
  assert.equal(one.high, null);
  const gap = rateSets(rows(RATES).map((x) => (x.period === '2025-Q4' && x.to_stage === 'won' ? { ...x, rate: '' } : x)));
  assert.equal(gap.base, null, 'a blank rate in the latest period leaves base unset: never filled in');
});

test('account math chain: goal over deal value, then each rate back to whole accounts', () => {
  const base = [{ from: 'account', rate: 0.9 }, { from: 'contacted', rate: 0.11 }, { from: 'positive reply', rate: 0.58 }, { from: 'meeting', rate: 0.6 }, { from: 'opportunity', rate: 0.33 }];
  const c = chain(120000, 30000, base);
  assert.equal(c.deals, 4);
  assert.equal(c.accounts, 352);
  assert.equal(c.walk[1].stage, 'opportunity');
  assert.ok(Math.abs(c.walk[1].n - 12.12) < 0.01);
  assert.equal(chain(100000, 30000, base).deals, 4, 'a part deal needs a whole deal');
  assert.equal(chain(90000, 30000, base).deals, 3, 'an exact division is not rounded up');
});

function planWorkspace({ forecast = '- Average deal value used: 30,000\n', quota = 'period,segment,quota\n2026-Q1,alpha,120000\n2026-Q1,beta,60000\n', rates = RATES } = {}) {
  const root = mkdtempSync(join(tmpdir(), 'gtm-plan-'));
  put(root, 'gtm/forecast.md', `# Forecast\n\n${forecast}`);
  if (quota !== null) put(root, 'data/quota.csv', quota);
  if (rates !== null) put(root, 'data/funnel-rates.csv', rates);
  put(root, 'data/deals.csv', 'deal_name,amount,status\nD1,40000,won\nD2,20000,won\nD3,99000,lost\n');
  put(root, 'work/market-icp/accounts-scored.csv', 'company,domain,segment,tier\nA1,a1.example,alpha,Tier 1\nA2,a2.example,alpha,Tier 3\nA3,a3.example,alpha,disqualified\nB1,b1.example,beta,Tier 2\n');
  return root;
}

test('scenarios: three rate sets per segment against the accounts on hand; the deal value says where it came from', () => {
  const s = scenarios(wsOf(planWorkspace()), { period: '2026-Q1', asOf: day('2026-01-05') });
  assert.equal(s.total, 180000);
  assert.equal(s.dealValue.value, 30000);
  assert.match(s.dealValue.source, /gtm\/forecast\.md/);
  const a = s.scenarios.base.rows.find((r) => r.segment === 'alpha');
  assert.equal(a.accounts, 352);
  assert.equal(a.onHand.total, 2, 'a disqualified account is not on hand');
  assert.equal(a.gap, 350);
  assert.ok(s.scenarios.low.accounts > s.scenarios.base.accounts);
  assert.ok(s.scenarios.high.accounts <= s.scenarios.base.accounts);
  assert.equal(s.d01, null);
  const text = renderScenarios(s, { practice: true });
  assert.match(text, /## Base: 6 deals, about 528 accounts/);
  assert.match(text, /\| alpha \| 120,000 \| 4 \| 12\.1 \|/);
  assert.match(text, /fictional practice data/);
  const given = scenarios(wsOf(planWorkspace()), { period: '2026-Q1', asOf: day('2026-01-05'), dealValue: 60000 });
  assert.equal(given.dealValue.value, 60000);
  const avg = scenarios(wsOf(planWorkspace({ forecast: '' })), { period: '2026-Q1', asOf: day('2026-01-05') });
  assert.equal(avg.dealValue.value, 30000);
  assert.match(avg.dealValue.source, /average of 2 won deal/);
});

test('scenarios: no goal for the period, no rates, or no complete latest period refuses; nothing is filled in', () => {
  assert.throws(() => scenarios(wsOf(planWorkspace()), { period: '2026-Q2', asOf: day('2026-04-06') }), /No goal for 2026-Q2/);
  assert.throws(() => scenarios(wsOf(planWorkspace({ rates: null })), { period: '2026-Q1', asOf: day('2026-01-05') }), /funnel-rates\.csv is missing/);
  assert.throws(() => scenarios(wsOf(planWorkspace({ rates: RATES.replace('opportunity,won,0.33,2025-Q4', 'opportunity,won,,2025-Q4') })), { period: '2026-Q1', asOf: day('2026-01-05') }), /no complete set of rates/);
});

test('scenarios: the latest segment review on file is named, with whether its decision is recorded', () => {
  const root = planWorkspace();
  put(root, 'work/receipts/2026-03-31_D01_segments.md', '# Decision receipt D01\n\n## Your decision\nYour decision: (blank: yours to fill)\n');
  put(root, 'work/receipts/2026-04-30_D01_segments.md', '# Decision receipt D01\n\n## Your decision\nYour decision: expand alpha\n');
  const s = scenarios(wsOf(root), { period: '2026-Q1', asOf: day('2026-04-06') });
  assert.deepEqual(s.d01, { file: 'work/receipts/2026-03-31_D01_segments.md', decided: false, decision: '(blank: yours to fill)' });
  assert.equal(quarterOf(day('2026-04-06')), '2026-Q2');
});

// ---------------------------------------------------------------- the command line

test('command line: segments and scenarios write their tables and decide nothing', () => {
  const root = segWorkspace();
  const r = gtm(root, '2026-01-31', 'segments');
  assert.equal(r.code, 0, r.err);
  assert.ok(existsSync(join(root, 'work/market-icp/segments/2026-01.md')));
  assert.match(r.out, /alpha: 600 sends, 2\.00%; Expand: 2\.00x your baseline/);
  assert.match(r.out, /the person's call \(D01\)/);
  const p = planWorkspace();
  const s = gtm(p, '2026-01-05', 'scenarios');
  assert.equal(s.code, 0, s.err);
  assert.ok(existsSync(join(p, 'work/market-icp/scenarios/2026-Q1.md')));
  assert.match(s.out, /Base: 6 deals, about 528 accounts against 3 on hand/);
  assert.equal(gtm(p, '2026-01-05', 'scenarios', '--deal-value', '-5').code, 1);
  assert.equal(gtm(p, '2026-04-06', 'scenarios').code, 1, 'no goal for 2026-Q2');
  assert.equal(gtm(root, '2026-01-31', 'segments', '--deals', 'data/none.csv').code, 1);
  assert.ok(!existsSync(join(root, 'work/receipts')), 'neither command writes a receipt');
});

test('command line: the practice quarter plan matches Account math on its base rates', () => {
  const res = spawnSync(process.execPath, [CLI, 'scenarios', '--practice', '--today', '2026-01-08', '--print'], { encoding: 'utf8', env: { ...process.env, GTM_TODAY: '' } });
  assert.equal(res.status, 0, res.stderr);
  assert.match(res.stdout, /## Base: 9 deals, about 792 accounts/);
  assert.match(res.stdout, /\| logistics \| 120,000 \| 4 \|.*\| 352 \| 95 \(65 \/ 20 \/ 10\) \| 257 short \|/);
  const math = readFileSync(join(REPO, 'examples/practice-company/work/market-icp/account-math.md'), 'utf8');
  assert.match(math, /\| logistics \| 120,000 \| 4 \| 352 \| 95 \(65 \/ 20 \/ 10\) \| 257 short \|/);
});
