// List grade: the nine checks, the straight-line scores, the grade bands, the
// hard blocks, the rules read from gtm/icp.md, and the command line refusing
// to grade or export a list below C.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gradeList, lineScore, gradeOf, listRulesFrom, companyCounts } from '../scripts/lib/grade.mjs';
import { parseDate } from '../scripts/lib/dates.mjs';

const REPO = join(dirname(fileURLToPath(import.meta.url)), '..');
const CLI = join(REPO, 'scripts', 'gtm.mjs');
const TODAY = parseDate('2026-03-02');
const HEADER = ['email', 'first_name', 'last_name', 'title', 'company_domain', 'industry', 'verification_status', 'verified_on', 'gateway'];
const RULES = { titles: ['operations director', 'head of operations'], industries: ['logistics'], regulated: [] };

function rows(n, f = () => ({})) {
  return Array.from({ length: n }, (_, i) => ({ email: `p${i}@account-${Math.floor(i / 2)}.example`, first_name: 'Sam', last_name: `Row${i}`, title: 'Head of Operations', company_domain: `account-${Math.floor(i / 2)}.example`, industry: 'logistics and transport', verification_status: 'valid', verified_on: '2026-02-20', gateway: 'no', ...f(i) }));
}
const score = (g, no) => g.checks.find((c) => c.no === no).score;

test('straight-line scores and grade bands match the method', () => {
  assert.equal(lineScore(1, 1, 10), 100);
  assert.equal(lineScore(10, 1, 10), 0);
  assert.equal(lineScore(5.5, 1, 10), 50);
  assert.deepEqual([90, 89.9, 80, 70, 69.9, 60, 59.9].map(gradeOf), ['A', 'B', 'B', 'C', 'D', 'D', 'F']);
});

test('a clean list grades A on all nine checks and is not blocked', () => {
  const g = gradeList(HEADER, rows(120), { rules: RULES, today: TODAY });
  assert.equal(g.scored, 9);
  assert.equal(g.grade, 'A');
  assert.equal(g.blocked, false);
  assert.deepEqual(g.hardBlocks, []);
});

test('verification under 90% is a hard block whatever the grade; a verification older than 42 days does not count', () => {
  const low = gradeList(HEADER, rows(100, (i) => (i < 15 ? { verification_status: 'unknown' } : {})), { rules: RULES, today: TODAY });
  assert.equal(low.blocked, true);
  assert.match(low.hardBlocks[0], /85\.0% verified/);
  assert.equal(score(low, 1), 70);
  const stale = gradeList(HEADER, rows(100, (i) => (i < 11 ? { verified_on: '2026-01-01' } : {})), { rules: RULES, today: TODAY });
  assert.equal(stale.blocked, true);
  const none = gradeList(['email', 'title'], [{ email: 'a@b.example', title: 'Head of Operations' }], { rules: RULES, today: TODAY });
  assert.equal(none.blocked, true);
  assert.equal(score(none, 1), null);
});

test('below C blocks the list; the counts behind each check are in the scorecard', () => {
  // every row an intern at one company, titles off the accept list, outside the industries
  const g = gradeList(HEADER, rows(100, (i) => ({ title: 'Intern', company_domain: 'one.example', email: `p${i}@one.example`, industry: 'retail' })), { rules: RULES, today: TODAY });
  assert.equal(score(g, 3), 0);
  assert.equal(score(g, 4), 0);
  assert.equal(score(g, 5), 0);
  assert.equal(score(g, 7), 0);
  assert.ok('DF'.includes(g.grade));
  assert.equal(g.blocked, true);
  assert.deepEqual(g.hardBlocks, []);
});

test('company concentration counts contacts over the cap of 3, by company domain or the email domain', () => {
  const r = rows(10, (i) => ({ company_domain: i < 6 ? 'big.example' : '', email: i < 6 ? `p${i}@big.example` : `p${i}@small-${i}.example` }));
  const counts = companyCounts(r, (row, k) => ({ email: row.email, domain: row.company_domain }[k] || ''));
  assert.equal(counts.get('big.example'), 6);
  const g = gradeList(HEADER, r, { rules: RULES, today: TODAY });
  assert.match(g.checks.find((c) => c.no === 3).detail, /1 companies above the cap of 3 \(3 rows over\)/);
});

test('gateway rows mixed into a regulated-industry list are a hard block; a list of only gateway rows is not', () => {
  const rules = { ...RULES, industries: ['banking'], regulated: ['banking'] };
  const mixed = gradeList(HEADER, rows(100, (i) => ({ industry: 'banking', gateway: i < 30 ? 'yes' : 'no' })), { rules, today: TODAY });
  assert.equal(mixed.blocked, true);
  assert.match(mixed.hardBlocks.join(' '), /gateway rows mixed/);
  const apart = gradeList(HEADER, rows(100, () => ({ industry: 'banking', gateway: 'yes' })), { rules, today: TODAY });
  assert.deepEqual(apart.hardBlocks, []);
  const blank = gradeList(HEADER, rows(100, () => ({ gateway: '' })), { rules: RULES, today: TODAY });
  assert.equal(score(blank, 9), null);
});

test('the rules come from gtm/icp.md; anything still to fill is left empty', () => {
  const icp = '# ICP\n\n## Title accept\n\n| Buying role | Titles that match (substring, any case) |\n|---|---|\n| economic buyer | Operations Director, COO |\n| champion | (to fill) |\n\n## List checks\n\n- Industries a list may hold: logistics and transport, field services\n- Regulated industries (rows behind a mail security gateway are sent apart): none\n';
  assert.deepEqual(listRulesFrom(icp), { titles: ['operations director', 'coo'], industries: ['logistics and transport', 'field services'], regulated: [] });
  const blank = listRulesFrom('## List checks\n\n- Industries a list may hold: (to fill: the industry values)\n- Regulated industries (x): banking, insurance\n');
  assert.deepEqual(blank, { titles: [], industries: [], regulated: ['banking', 'insurance'] });
});

function gtm(root, today, ...args) {
  const res = spawnSync(process.execPath, [CLI, ...args, '--root', root, '--today', today], { encoding: 'utf8', env: { ...process.env, GTM_TODAY: '' } });
  return { code: res.status, out: res.stdout, err: res.stderr };
}
function put(root, p, body) {
  const f = join(root, p);
  mkdirSync(dirname(f), { recursive: true });
  writeFileSync(f, body);
}

test('the command line writes the scorecard, refuses below C, and export-list refuses a list that passed the 90% gate but grades below C', () => {
  const root = mkdtempSync(join(tmpdir(), 'gtm-grade-'));
  const D = '2026-03-02';
  put(root, 'gtm/icp.md', '# ICP\n\n## Accept\n- Logistics operators\n');
  put(root, 'gtm/metric-definitions.md', '# Metric definitions\n\n- verified_statuses: valid\n');
  assert.equal(gtm(root, D, 'agree', 'icp', '--by', 'Tester').code, 0);
  assert.equal(gtm(root, D, 'agree', 'metrics', '--by', 'Tester').code, 0);
  put(root, 'work/market-icp/accounts-scored.csv', 'company_domain,score\none.example,80\n');
  const bad = ['email,title,company_domain,verification_status,verified_on', ...Array.from({ length: 100 }, (_, i) => `p${i}@one.example,Intern,one.example,valid,2026-02-20`)].join('\n') + '\n';
  put(root, 'data/lists/LX.csv', bad);
  assert.equal(gtm(root, D, 'list-gate', 'data/lists/LX.csv').code, 0);
  let r = gtm(root, D, 'grade', 'LX');
  assert.equal(r.code, 2);
  assert.match(r.err, /below C/);
  const card = join(root, 'work', 'lists', 'LX', 'scorecard.md');
  assert.ok(existsSync(card));
  assert.match(readFileSync(card, 'utf8'), /Company concentration \| 0 \|/);
  r = gtm(root, D, 'export-list', 'LX');
  assert.equal(r.code, 2);
  assert.match(r.err, /List grade is [DF], below C/);
  assert.ok(!existsSync(join(root, 'work', 'exports', 'LX.csv')));
});
