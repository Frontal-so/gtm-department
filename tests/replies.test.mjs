// Reply rates: the bands and their edges, the pause rule (strictly over, no
// sample floor), first reply only, confidence under 0.7 counted as other, the
// opt-out count, and the command line writing the Wednesday scores.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { band, pauseFlag, firstReplies, countedLabel, replyRates } from '../scripts/lib/replies.mjs';
import { parseDate } from '../scripts/lib/dates.mjs';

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

test('the bands: under 500 sends nothing is decided; 2% and 5% keep; only above 5% scales; 1% to 2% has no rule', () => {
  assert.match(band(9, 499), /report only/);
  assert.match(band(0.99, 500), /under 1%/);
  assert.match(band(1, 500), /no rule/);
  assert.match(band(1.99, 500), /no rule/);
  assert.match(band(2, 500), /keep/);
  assert.match(band(5, 500), /keep/);
  assert.match(band(5.01, 500), /scale/);
});

test('the pause rule is strictly over 0.3% hostile or 2% opt-outs, and fires at any volume', () => {
  assert.equal(pauseFlag({ sent: 1000, hostile: 3, unsubscribed: 0 }).flag, false);
  assert.equal(pauseFlag({ sent: 1000, hostile: 4, unsubscribed: 0 }).flag, true);
  assert.equal(pauseFlag({ sent: 1000, hostile: 0, unsubscribed: 20 }).flag, false);
  assert.equal(pauseFlag({ sent: 1000, hostile: 0, unsubscribed: 21 }).flag, true);
  const small = pauseFlag({ sent: 300, hostile: 1, unsubscribed: 0 });
  assert.equal(small.flag, true);
  assert.equal(small.small, true);
});

test('only the first reply of each contact is kept, also against replies labelled before', () => {
  const msgs = [
    { email: 'a@x.example', received_at: '2026-02-02T09:00:00Z' },
    { email: 'A@x.example', received_at: '2026-02-03T09:00:00Z' },
    { email: 'b@x.example', received_at: '2026-02-01T09:00:00Z' },
    { email: 'c@x.example', received_at: '2026-02-04T09:00:00Z' },
  ];
  const { first, later } = firstReplies(msgs, [{ email: 'c@x.example' }]);
  assert.deepEqual(first.map((m) => m.email), ['b@x.example', 'a@x.example']);
  assert.equal(later, 2);
});

test('a stated confidence under 0.7 counts as other; exactly 0.70 keeps its label', () => {
  assert.equal(countedLabel({ label: 'positive_interested', confidence: '0.69' }), 'other');
  assert.equal(countedLabel({ label: 'positive_interested', confidence: '0.70' }), 'positive_interested');
});

function workspace() {
  const root = mkdtempSync(join(tmpdir(), 'gtm-replies-'));
  const sends = ['date,campaign_id,sent,bounced,unsubscribed'];
  for (let d = 2; d <= 13; d++) sends.push(`2026-02-${String(d).padStart(2, '0')},CX,50,0,${d === 3 ? 1 : 0}`);
  put(root, 'data/sends.csv', `${sends.join('\n')}\n`);
  put(root, 'data/campaigns.csv', 'campaign_id,segment,launch_date,owner\nCX,logistics,2026-01-24,Rep 1\n');
  put(root, 'work/replies-meetings/first-replies.csv', [
    'reply_id,received_at,email,company_name,campaign_id,label,confidence,due_by,handled_at,handling',
    'R1,2026-02-05T09:00:00Z,a@x.example,X,CX,positive_interested,0.95,2026-02-05T23:59:00Z,2026-02-05T11:00:00Z,answer today',
    'R2,2026-02-09T09:00:00Z,b@y.example,Y,CX,positive_referral,0.9,2026-02-10T09:00:00Z,,write within 24 h',
    'R3,2026-02-10T09:00:00Z,c@z.example,Z,CX,positive_soft,0.65,,,',
    'R4,2026-02-10T10:00:00Z,d@w.example,W,CX,unsubscribe,0.98,,,',
    'R5,2026-02-10T11:00:00Z,e@v.example,V,CX,unsubscribe,0.98,,,',
    'R6,2026-02-11T08:00:00Z,f@u.example,U,CX,ooo,0.99,,,',
    'R7,2026-02-11T09:00:00Z,g@t.example,T,CX,negative_hostile,0.9,,2026-02-11T10:00:00Z,read by a person',
  ].join('\n') + '\n');
  return root;
}

test('rates to date per campaign: positive over all sends, opt-outs never under the labelled count, the open queue and day 21', () => {
  const root = workspace();
  const ws = { root, data: join(root, 'data'), work: join(root, 'work') };
  const r = replyRates(ws, parseDate('2026-02-11'));
  const c = r.campaigns[0];
  assert.equal(c.sent, 500);
  assert.equal(c.positive, 2, 'the soft reply under 0.7 counts as other');
  assert.equal(c.byLabel.other, 1);
  assert.equal(c.unsubscribed, 2, 'two labelled opt-outs beat the sending tool\'s one');
  assert.equal(c.flag, false, '1 hostile of 500 is 0.2%');
  assert.equal(c.day21, '2026-02-13');
  assert.equal(c.day21ThisWeek, true);
  assert.deepEqual(r.queue.map((q) => [q.reply_id, Boolean(q.overdue)]), [['R2', true], ['R3', false]]);
  assert.equal(r.positiveWeek, 2);
  assert.equal(r.closer, false);
});

test('reply-rates waits for a campaign, then writes the Wednesday scores', () => {
  const root = workspace();
  const D = '2026-02-11';
  put(root, 'gtm/icp.md', '# ICP\n\n## Accept\n- Logistics operators\n');
  put(root, 'gtm/metric-definitions.md', '# Metric definitions\n\n- verified_statuses: valid\n');
  assert.equal(gtm(root, D, 'agree', 'icp', '--by', 'Tester').code, 0);
  assert.equal(gtm(root, D, 'agree', 'metrics', '--by', 'Tester').code, 0);
  let r = gtm(root, D, 'reply-rates');
  assert.equal(r.code, 2);
  assert.match(r.err, /no campaign recorded yet/);
  put(root, 'work/state/gates.json', JSON.stringify({ lists: {}, campaigns: { CX: { state: 'paused', builtOn: '2026-01-23' } } }));
  r = gtm(root, D, 'reply-rates');
  assert.equal(r.code, 0, r.err);
  const md = readFileSync(join(root, 'work', 'replies-meetings', '2026-02-11_wednesday-scores.md'), 'utf8');
  assert.match(md, /\| CX \| 500 \| 350 \| 2 \| 0\.40% \| under 1%/);
  assert.match(md, /R2, Y, positive_referral, due 2026-02-10T09:00:00Z \*\*\(overdue\)\*\*/);
  assert.match(md, /2026-02-13 \(this week: the retro is due\)/);
  assert.match(md, /R3, Z, other: a person reads it and gives the label \(stated confidence 0\.65, under 0\.7\)/);
});
