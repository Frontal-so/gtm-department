// Missing facts: a draft states only what the person's files hold. An invented
// figure, an internal-only fact in outside copy, a customer named without written
// permission and an unapproved quote are each refused; marked gaps pass and are
// listed as questions; notes for the person and the open-markers block are skipped.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { numbersIn, factRows, openMarkers } from '../scripts/lib/facts.mjs';

const REPO = join(dirname(fileURLToPath(import.meta.url)), '..');
const CLI = join(REPO, 'scripts', 'gtm.mjs');

function put(root, p, body) {
  const f = join(root, p);
  mkdirSync(dirname(f), { recursive: true });
  writeFileSync(f, body);
}
function gtm(root, ...args) {
  const res = spawnSync(process.execPath, [CLI, ...args, '--root', root, '--today', '2026-03-02'], { encoding: 'utf8', env: { ...process.env, GTM_TODAY: '' } });
  return { code: res.status, out: res.stdout, err: res.stderr };
}
function workspace() {
  const root = mkdtempSync(join(tmpdir(), 'gtm-facts-'));
  put(root, 'gtm/facts.md', [
    '# Facts',
    '',
    '| fact_id | fact | value | source | read_on | approved_external | supplied_by |',
    '|---|---|---|---|---|---|---|',
    '| F1 | Set-up takes two weeks for up to 10 sites. | 2 weeks | said in the chat | 2026-01-06 | yes | Owner |',
    '| F2 | A logistics operator with 14 depots cut planning from 3 hours to 1 a day. | 3 to 1 | proof point P1 | 2026-01-06 | yes | Owner |',
    '| F3 | Our gross margin is 71%. | 71% | finance | 2026-01-06 | no | Owner |',
    '',
  ].join('\n'));
  put(root, 'data/proof-points.csv', [
    'claim_id,customer_label,customer_name,name_permission_written,metric,before,after,period,how_measured,quote_text,quote_speaker_role,quote_approved,source,date',
    'P1,a logistics operator with 14 depots,Acme Example One,no,hours a day planning,3,1,first 8 weeks,time log,The morning re-plan is done before the first van leaves.,Head of Operations,yes,review call,2025-08-28',
    'P2,Named Example Two,Named Example Two,yes,overtime hours a month,64,22,a quarter,payroll,We stopped paying weekend overtime for planners.,Head of Planning,no,review call,2026-01-14',
    '',
  ].join('\n'));
  put(root, 'data/customers.csv', 'company,domain\nAcme Example One,one.example\nNamed Example Two,two.example\nQuiet Example Three,three.example\n');
  put(root, 'data/offer.md', '# What we sell\n\nOne annual subscription per site group, 12,000 a year.\n');
  put(root, 'gtm/icp.md', '# ICP\n\n- Sites: 5 or more\n');
  return root;
}

test('figures are read in digits, with commas, decimals, percents and dates; counters and ids are not figures', () => {
  assert.deepEqual(numbersIn('cut 3 hours to 1 in the first 8 weeks, 12,000 a year, 4.5% and 2026-02-10'), ['3', '1', '8', '12000', '4.5', '2026-02-10']);
  assert.deepEqual(numbersIn('Slide 3 cites F4 and claim P1 on list L1b, step 2'), []);
});

test('the facts table is read by its header', () => {
  const rows = factRows('| fact_id | fact | value | approved_external |\n|---|---|---|---|\n| F1 | A thing. | 2 | yes |\n');
  assert.equal(rows.length, 1);
  assert.equal(rows[0].approved_external, 'yes');
});

test('a draft built only from the facts passes, and its open markers come back as questions', () => {
  const root = workspace();
  put(root, 'work/content-ads/proof-sheet/ok.md', [
    '# A logistics operator with 14 depots cut planning from 3 hours to 1 a day',
    '',
    '> Practice note for the person: made from F2 and P1. Not copy.',
    '',
    'Set-up took 2 weeks. "The morning re-plan is done before the first van leaves." Head of Operations',
    '',
    'Results over the first 8 weeks. Price: one annual subscription per site group, 12,000 a year.',
    '',
    'Payback: [DATA NEEDED: payback in months, with how it was measured]. Quote from the board: [ASK: approved quote from the operations director]',
    '',
  ].join('\n'));
  const r = gtm(root, 'facts-check', 'work/content-ads/proof-sheet/ok.md');
  assert.equal(r.code, 0, r.err + r.out);
  assert.match(r.out, /no figure, quote or customer name outside your facts/);
  assert.match(r.out, /Open markers \(1 ASK, 1 DATA NEEDED\)/);
  assert.equal(openMarkers('[ASK: a] and [RESEARCH NEEDED: b]').length, 2);
});

test('an invented figure is refused, and the same figure inside a marker is not', () => {
  const root = workspace();
  put(root, 'a.md', 'Customers cut costs by 40% in 90 days.\n');
  const r = gtm(root, 'facts-check', 'a.md');
  assert.equal(r.code, 2);
  assert.match(r.out, /figure "40"/);
  assert.match(r.out, /figure "90"/);
  put(root, 'b.md', 'Customers cut costs by [ASK: the saving, e.g. 40% in 90 days, and its source].\n');
  assert.equal(gtm(root, 'facts-check', 'b.md').code, 0);
});

test('an internal-only fact is refused in outside copy and allowed with --internal', () => {
  const root = workspace();
  put(root, 'm.md', 'Our margin is 71%.\n');
  const r = gtm(root, 'facts-check', 'm.md');
  assert.equal(r.code, 2);
  assert.match(r.out, /only in F3, which is for internal use/);
  assert.equal(gtm(root, 'facts-check', 'm.md', '--internal').code, 0);
});

test('a blockquote in the copy is copy, and a customer name counts in any case', () => {
  const root = workspace();
  put(root, 'q.md', ['# A draft', '', '> Made on 2026-03-02.', '', 'Set-up takes 2 weeks.', '', '> Our margin went up 73%.', ''].join('\n'));
  const r = gtm(root, 'facts-check', 'q.md');
  assert.equal(r.code, 2);
  assert.match(r.out, /figure "73%?"/);
  assert.match(`${r.out}${r.err}`, /states 1 figure\(s\), quote\(s\) or customer name\(s\) your facts do not hold/);
  put(root, 'n4.md', 'We worked with acme example one last year.\n');
  assert.match(gtm(root, 'facts-check', 'n4.md').out, /customer name "Acme Example One"/);
  put(root, 'n5.md', 'Acme Example Oneness is a word, not the customer.\n');
  assert.equal(gtm(root, 'facts-check', 'n5.md').code, 0);
});

test('a customer is named only with written permission', () => {
  const root = workspace();
  put(root, 'n1.md', 'Acme Example One cut planning time.\n');
  const r = gtm(root, 'facts-check', 'n1.md');
  assert.equal(r.code, 2);
  assert.match(r.out, /customer name "Acme Example One": named without written permission \(P1\)/);
  put(root, 'n2.md', 'Quiet Example Three is a customer.\n');
  assert.match(gtm(root, 'facts-check', 'n2.md').out, /no proof point with written permission/);
  put(root, 'n3.md', 'Named Example Two cut overtime from 64 to 22 hours a month.\n');
  assert.equal(gtm(root, 'facts-check', 'n3.md').code, 0);
});

test('a quote is used only when the customer approved it; a made-up quote is refused', () => {
  const root = workspace();
  put(root, 'q1.md', '"We stopped paying weekend overtime for planners."\n');
  const r = gtm(root, 'facts-check', 'q1.md');
  assert.equal(r.code, 2);
  assert.match(r.out, /P2's quote is not approved/);
  put(root, 'q2.md', '"This changed how our whole team plans the week."\n');
  assert.match(gtm(root, 'facts-check', 'q2.md').out, /not an approved quote/);
  put(root, 'q3.md', 'They told us: "The morning re-plan is done before the first van leaves."\n');
  assert.equal(gtm(root, 'facts-check', 'q3.md').code, 0);
});

test('a quote or claim led with ">" under the title, or after a subtitle, is copy; a marked note is not', () => {
  const root = workspace();
  put(root, 'h1.md', '# T\n\n> Claim 73%.\n');
  assert.equal(gtm(root, 'facts-check', 'h1.md').code, 2);
  assert.match(gtm(root, 'facts-check', 'h1.md').out, /figure "73%?"/);
  put(root, 'h2.md', '# T\n\n## Sub\n\n> Claim 73%.\n');
  assert.equal(gtm(root, 'facts-check', 'h2.md').code, 2);
  put(root, 'h3.md', '# T\n\n> "This changed how our whole team plans the week."\n');
  assert.match(gtm(root, 'facts-check', 'h3.md').out, /not an approved quote/);
  put(root, 'h4.md', '# T\n\n> Made on 2026-03-02 from 3 inputs.\n> Practice company: 4 sites.\n> Note: 9 to check.\n\nSet-up takes 2 weeks.\n');
  assert.equal(gtm(root, 'facts-check', 'h4.md').code, 0);
});

test('notes for the person and the open-markers block are not copy', () => {
  const root = workspace();
  put(root, 'g.md', [
    '# A draft',
    '',
    '> Made on 2026-03-02 from 3 inputs.',
    '',
    'Set-up takes 2 weeks.',
    '',
    '## Open markers',
    '',
    '- [ ] Line 7: the saving in 2025, 40%?',
    '',
  ].join('\n'));
  assert.equal(gtm(root, 'facts-check', 'g.md').code, 0);
});

test('a CSV the person names is read cell by cell: a figure after a comma counts', () => {
  const root = workspace();
  put(root, 'data/sites.csv', 'company,sites,region\nAcme Example One,310,north\n"Named Example Two","1,200",south\n');
  put(root, 'h.md', 'Their team runs 310 sites, and the largest group 1,200.\n');
  assert.equal(gtm(root, 'facts-check', 'h.md').code, 2);
  const r = gtm(root, 'facts-check', 'h.md', '--also', 'data/sites.csv');
  assert.equal(r.code, 0, r.out);
});
