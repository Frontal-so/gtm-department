// Behaviour fixtures for the two gates the post states (90% verified or the
// list does not go out; over 5% bounces stops the campaign), and for what a
// campaign send and a one-to-one message must clear.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, appendFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { listGate, bounceGate, campaignClearance, messageClearance, verifiedStatusesFrom, recordCampaign, recordBounceGate, readGates } from '../scripts/lib/gates.mjs';
import { workspace } from '../scripts/lib/paths.mjs';
import { parseDate } from '../scripts/lib/dates.mjs';

const TODAY = parseDate('2026-03-02');
const dir = mkdtempSync(join(tmpdir(), 'gtm-gates-'));

function list(name, rows, header = 'email,verification_status,verified_on') {
  const f = join(dir, name);
  writeFileSync(f, [header, ...rows].join('\n') + '\n');
  return f;
}

function rows(n, status, date = '2026-02-20') {
  return Array.from({ length: n }, (_, i) => `p${status}${i}@practice.example,${status},${date}`);
}

// ---------------------------------------------------------------- 90% gate

test('exactly 90.00% verified passes', () => {
  const r = listGate(list('ninety.csv', [...rows(90, 'valid'), ...rows(10, 'invalid')]), TODAY);
  assert.equal(r.verdict, 'pass');
  assert.equal(r.verified, 90);
  assert.equal(r.total, 100);
});

test('89.99% verified is refused (no rounding up)', () => {
  const r = listGate(list('under.csv', [...rows(8999, 'valid'), ...rows(1001, 'invalid')]), TODAY);
  assert.equal(r.total, 10000);
  assert.equal(r.verdict, 'fail');
});

test('a list without verification columns fails closed', () => {
  const r = listGate(list('nocol.csv', ['a@practice.example', 'b@practice.example'], 'email'), TODAY);
  assert.equal(r.verdict, 'fail');
  assert.match(r.reasons[0], /missing column/);
});

test('blank statuses count as unverified', () => {
  const r = listGate(list('blank.csv', [...rows(9, 'valid'), 'x@practice.example,,']), TODAY);
  assert.equal(r.verdict, 'pass');
  const r2 = listGate(list('blank2.csv', [...rows(8, 'valid'), 'x@practice.example,,', 'y@practice.example,,']), TODAY);
  assert.equal(r2.verdict, 'fail');
  assert.equal(r2.missing, 2);
});

test('a row with no email counts as unverified (it stays in the denominator)', () => {
  const r = listGate(list('noemail.csv', [...rows(9, 'valid'), ',valid,2026-02-20']), TODAY);
  assert.equal(r.total, 10);
  assert.equal(r.noEmail, 1);
  assert.equal(r.verdict, 'pass');
  const r2 = listGate(list('noemail2.csv', [...rows(8, 'valid'), ',valid,2026-02-20', ',unknown,', ',,']), TODAY);
  assert.equal(r2.total, 10, 'a fully blank line is not a row');
  assert.equal(r2.noEmail, 2);
  assert.equal(r2.verdict, 'fail');
});

test('the six verified statuses count by default; catch-all never does', () => {
  const six = ['verified', 'valid', 'ok', 'deliverable', 'safe', 'true'].map((s, i) => `s${i}@practice.example,${s},2026-02-20`);
  assert.equal(listGate(list('six.csv', six), TODAY).verified, 6);
  const r = listGate(list('catch.csv', [...rows(8, 'valid'), ...rows(2, 'catch-all')]), TODAY);
  assert.equal(r.verdict, 'fail');
  assert.equal(r.unverified, 2);
});

test('the person\'s metric definitions can narrow the verified statuses, never add catch-all', () => {
  const set = verifiedStatusesFrom('# Metric definitions\n- verified_statuses: valid, deliverable, catch-all\n');
  assert.deepEqual([...set].sort(), ['deliverable', 'valid']);
  const r = listGate(list('narrow.csv', [...rows(9, 'ok'), ...rows(1, 'valid')]), TODAY, { verifiedStatuses: set });
  assert.equal(r.verified, 1);
  assert.equal(r.verdict, 'fail');
});

test('a verification older than six weeks counts as unverified', () => {
  const r = listGate(list('old.csv', rows(100, 'valid', '2026-01-01')), TODAY);
  assert.equal(r.stale, 100);
  assert.equal(r.verdict, 'fail');
});

test('a verification dated in the future is not evidence', () => {
  const r = listGate(list('future.csv', rows(100, 'valid', '2026-04-01')), TODAY);
  assert.equal(r.verdict, 'fail');
});

test('an empty list fails', () => {
  const r = listGate(list('empty.csv', []), TODAY);
  assert.equal(r.verdict, 'fail');
});

// ---------------------------------------------------------------- 5% stop

function stats(name, lines) {
  const f = join(dir, name);
  writeFileSync(f, ['date,campaign_id,sent,bounced', ...lines].join('\n') + '\n');
  return f;
}

test('exactly 5.00% bounces does not stop', () => {
  const r = bounceGate(stats('five.csv', ['2026-03-01,c1,100,5', '2026-03-02,c1,100,5']), 'c1');
  assert.equal(r.verdict, 'ok');
  assert.equal(r.sent, 200);
});

test('5.01% bounces stops', () => {
  const r = bounceGate(stats('over.csv', ['2026-03-01,c1,5000,250', '2026-03-02,c1,5000,251']), 'c1');
  assert.equal(r.verdict, 'stop');
});

test('counts that cannot be read leave the campaign uncleared', () => {
  const r = bounceGate(stats('bad.csv', ['2026-03-01,c1,100,', '2026-03-02,c1,100,2']), 'c1');
  assert.equal(r.verdict, 'unknown');
  const d = bounceGate(stats('bad-date.csv', ['2026-03-01,c1,100,1', 'yesterday,c1,100,40']), 'c1');
  assert.equal(d.verdict, 'unknown', 'a row with no valid date is not skipped');
});

test('only the named campaign counts', () => {
  const r = bounceGate(stats('two.csv', ['2026-03-01,c1,100,1', '2026-03-01,c2,100,50']), 'c1');
  assert.equal(r.verdict, 'ok');
});

test('the latest 7 days are read: old clean volume hides no current spike', () => {
  const old = Array.from({ length: 20 }, (_, i) => `2026-02-${String(i + 1).padStart(2, '0')},c1,1000,0`);
  const recent = ['2026-02-23,c1,100,8', '2026-02-24,c1,100,8', '2026-03-01,c1,100,8'];
  const r = bounceGate(stats('window.csv', [...old, ...recent]), 'c1');
  assert.equal(r.from, '2026-02-23');
  assert.equal(r.to, '2026-03-01');
  assert.equal(r.sent, 300);
  assert.equal(r.verdict, 'stop');
});

test('after a restart only counts from the restart date are read', () => {
  const f = stats('restart.csv', ['2026-02-25,c1,100,20', '2026-02-26,c1,100,20', '2026-02-27,c1,100,1', '2026-02-28,c1,100,1']);
  assert.equal(bounceGate(f, 'c1').verdict, 'stop');
  const r = bounceGate(f, 'c1', { since: '2026-02-27' });
  assert.equal(r.sent, 200);
  assert.equal(r.verdict, 'ok');
});

// ---------------------------------------------------------------- clearance

const sha = (text) => createHash('sha256').update(text.replace(/\r\n/g, '\n')).digest('hex');

function ws(files = {}) {
  const root = mkdtempSync(join(tmpdir(), 'gtm-ws-'));
  for (const [p, body] of Object.entries(files)) {
    const f = join(root, p);
    mkdirSync(dirname(f), { recursive: true });
    writeFileSync(f, typeof body === 'string' ? body : JSON.stringify(body, null, 2));
  }
  return workspace(root);
}

const LIST = 'email,verification_status,verified_on\na@practice.example,valid,2026-02-20\nb@practice.example,valid,2026-02-20\n';
const EXPORT = LIST;
function clearWs(campaign = {}, extra = {}) {
  const gates = {
    lists: { L1: { verdict: 'pass', share: 1, file: 'data/lists/L1.csv', sha256: sha(LIST) } },
    campaigns: { C1: { list: 'L1', listSha256: sha(LIST), export: { file: 'work/exports/L1.csv', sha256: sha(EXPORT) }, state: 'paused', builtOn: '2026-02-27', verdict: 'built', checkedOn: null, ...campaign } },
  };
  return ws({ 'data/lists/L1.csv': LIST, 'work/exports/L1.csv': EXPORT, 'work/state/gates.json': gates, ...extra });
}

test('campaign send: cleared when the named campaign, its list, export and bounce reading are clear', () => {
  const w = clearWs();
  const r = campaignClearance(readGates(w), ['C1'], w, TODAY);
  assert.equal(r.ok, true, r.why);
});

test('campaign send: no campaign recorded, or the call names none, is refused', () => {
  const empty = ws();
  assert.match(campaignClearance(readGates(empty), ['L1'], empty, TODAY).why, /no campaign has been recorded/);
  const w = clearWs();
  assert.match(campaignClearance(readGates(w), ['C9', 'L1'], w, TODAY).why, /names no campaign recorded here/);
});

test('campaign send: a stopped or unreadable campaign is refused', () => {
  const stopped = clearWs({ verdict: 'stop', stoppedSince: '2026-03-01', checkedOn: '2026-03-01' });
  assert.match(campaignClearance(readGates(stopped), ['C1'], stopped, TODAY).why, /stopped for bounces/);
  const unknown = clearWs({ verdict: 'unknown', checkedOn: '2026-03-01' });
  assert.match(campaignClearance(readGates(unknown), ['C1'], unknown, TODAY).why, /could not be read/);
});

test('campaign send: a list that changed, or was gated again on other rows, is refused', () => {
  const w = clearWs();
  appendFileSync(join(w.root, 'data/lists/L1.csv'), 'c@practice.example,,\n');
  assert.match(campaignClearance(readGates(w), ['C1'], w, TODAY).why, /changed after it passed the gate/);
  const regated = clearWs({ listSha256: sha('another list') });
  assert.match(campaignClearance(readGates(regated), ['C1'], regated, TODAY).why, /changed since the campaign was built/);
});

test('campaign send: a missing or edited export is refused', () => {
  const w = clearWs();
  appendFileSync(join(w.root, 'work/exports/L1.csv'), 'z@practice.example,valid,2026-02-20\n');
  assert.match(campaignClearance(readGates(w), ['C1'], w, TODAY).why, /missing or changed/);
});

test('campaign send: an export holding an opted-out address is refused', () => {
  const w = clearWs({}, { 'data/suppression.csv': 'email,company_domain,opted_out_on,channel,reason\nB@Practice.example,practice.example,2026-03-01,email,asked\n' });
  assert.match(campaignClearance(readGates(w), ['C1'], w, TODAY).why, /opt-out or do-not-contact/);
});

test('campaign send: bounce counts not read for more than 7 days are refused', () => {
  const w = clearWs({ verdict: 'ok', checkedOn: '2026-02-20', sent: 400, bounced: 2 });
  assert.match(campaignClearance(readGates(w), ['C1'], w, TODAY).why, /last read on 2026-02-20/);
  const fresh = clearWs({ verdict: 'ok', checkedOn: '2026-02-24', sent: 400, bounced: 2 });
  assert.equal(campaignClearance(readGates(fresh), ['C1'], fresh, TODAY).ok, true);
});

test('message: asks normally; refused for an opted-out or named do-not-contact person (any case) or a bcc of two; a do-not-contact company asks with a note', () => {
  const w = ws({
    'data/suppression.csv': 'email,company_domain,opted_out_on,channel,reason\nopt.out@practice.example,practice.example,2026-03-01,email,asked\n',
    'data/do-not-contact.csv': 'email,company_domain,reason,added_on,added_by\n,rival.example,competitor,2026-01-05,owner\nHard.Bounce@practice.example,practice.example,hard bounce,2026-02-01,owner\n',
  });
  assert.equal(messageClearance({ to: 'buyer@practice.example' }, w).ok, true);
  assert.equal(messageClearance({ to: 'Opt.Out@Practice.EXAMPLE' }, w).ok, false);
  assert.equal(messageClearance({ to: 'hard.bounce@PRACTICE.example' }, w).ok, false);
  const company = messageClearance({ to: 'anyone@rival.example' }, w);
  assert.equal(company.ok, true);
  assert.match(company.why, /company on the do-not-contact list/);
  assert.match(messageClearance({ to: 'a@practice.example', bcc: ['b@practice.example', 'c@practice.example'] }, w).why, /blind-copies 2/);
  assert.equal(messageClearance({ to: 'a@practice.example', bcc: 'b@practice.example' }, w).ok, true);
});

test('message: people at three companies or more is a list going out; one account and your team asks; a recipient given by id is named as unchecked', () => {
  const w = ws();
  const three = messageClearance({ to: ['a@one.example', 'b@two.example'], cc: 'c@three.example' }, w);
  assert.equal(three.ok, false);
  assert.match(three.why, /people at 3 companies/);
  assert.equal(messageClearance({ To: 'a@one.example, b@one.example', Cc: ['me@own.example'] }, w).ok, true);
  assert.equal(messageClearance({ message: { recipients: [{ email: 'a@one.example' }, { email: 'b@two.example' }, { email: 'c@three.example' }] } }, w).ok, false);
  assert.equal(messageClearance({ to: 'a@one.example', reply_to: 'x@two.example', body: 'see c@three.example and d@four.example' }, w).ok, true, 'a reply-to and addresses in the body are not recipients');
  const id = messageClearance({ to: 'contact-123' }, w);
  assert.equal(id.ok, true);
  assert.match(id.why, /without an email address \(contact-123\)/);
});

test('a bounce row dated after today makes the reading unknown', () => {
  const r = bounceGate(stats('future.csv', ['2026-03-01,c1,100,1', '2026-03-09,c1,100,0']), 'c1', { today: '2026-03-02' });
  assert.equal(r.verdict, 'unknown');
  assert.match(r.reasons.join(' '), /dated 2026-03-09, after today/);
  assert.equal(bounceGate(stats('today.csv', ['2026-03-02,c1,100,1']), 'c1', { today: '2026-03-02' }).verdict, 'ok');
});

test('campaign send: a fresh reading of counts that end over 7 days ago is refused; a restart with no counts since is not', () => {
  const old = clearWs({ verdict: 'ok', checkedOn: '2026-03-01', sent: 400, bounced: 2, from: '2026-02-08', to: '2026-02-14' });
  assert.match(campaignClearance(readGates(old), ['C1'], old, TODAY).why, /latest bounce counts end on 2026-02-14/);
  const recent = clearWs({ verdict: 'ok', checkedOn: '2026-03-01', sent: 400, bounced: 2, from: '2026-02-23', to: '2026-03-01' });
  assert.equal(campaignClearance(readGates(recent), ['C1'], recent, TODAY).ok, true);
  const edge = clearWs({ verdict: 'ok', checkedOn: '2026-03-01', sent: 400, bounced: 2, from: '2026-02-17', to: '2026-02-23' });
  assert.equal(campaignClearance(readGates(edge), ['C1'], edge, TODAY).ok, true, 'counts ending exactly 7 days ago still clear');
  const restarted = clearWs({ verdict: 'restarted', checkedOn: '2026-03-01', restartedOn: '2026-03-01', sent: 400, bounced: 30, from: '2026-02-08', to: '2026-02-14' });
  assert.equal(campaignClearance(readGates(restarted), ['C1'], restarted, TODAY).ok, true);
});

test('a rebuild keeps a stop; only the person\'s restart clears it', () => {
  const w = clearWs({ verdict: 'stop', stoppedSince: '2026-03-01', checkedOn: '2026-03-01', sent: 100, bounced: 9 });
  const c = recordCampaign(w, 'C1', { list: 'L1', state: 'paused', builtOn: '2026-03-02' }, { rebuild: true });
  assert.equal(c.verdict, 'stop');
  assert.equal(c.stoppedSince, '2026-03-01');
  assert.throws(() => recordCampaign(w, 'C1', { list: 'L1', state: 'paused', builtOn: '2026-03-02' }), /already recorded/);
  const after = recordBounceGate(w, { campaign: 'C1', sent: 100, bounced: 0, rate: 0, from: '2026-03-02', to: '2026-03-02', verdict: 'ok', reasons: [] }, '2026-03-02');
  assert.equal(after.verdict, 'stop', 'better counts alone never lift a stop');
});
