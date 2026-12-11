// Decision receipts: the person's field stays blank, a recorded decision is
// never erased by preparing the receipt again, and the decision log follows.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { workspace } from '../scripts/lib/paths.mjs';
import { writeReceipt, recordDecision, decisionValues, isBlank, decisionTouched, SCAFFOLD, BLANK } from '../scripts/lib/receipts.mjs';
import { PRACTICE_LABEL } from '../scripts/lib/files.mjs';

const spec = (over = {}) => ({
  id: 'D04', subject: 'C1', date: '2026-02-02',
  whatChanged: ['Campaign C1 passed 5% bounces.'], evidence: ['data/sends.csv read 2026-02-02'],
  known: ['the counts'], assumed: ['the cause'], options: ['Pause', 'Limit', 'Restart'],
  recommendation: 'Keep it stopped and re-verify.', owner: 'Outbound owner', checkDate: '2026-02-09',
  inputs: ['data/sends.csv'], madeBy: 'deliverability', ...over,
});

const fresh = () => workspace(mkdtempSync(join(tmpdir(), 'gtm-receipts-')));

test('a new receipt leaves the decision blank and is logged once', () => {
  const ws = fresh();
  const f = writeReceipt(ws, spec());
  const text = readFileSync(f, 'utf8');
  assert.deepEqual(decisionValues(text), [BLANK]);
  for (const h of ['What changed', 'The evidence and its date', 'Known', 'Assumed', 'Options', 'Recommendation', 'Your decision', 'Owner and check date', 'Made from']) assert.match(text, new RegExp(`## ${h}`));
  assert.equal(writeReceipt(ws, spec()), f, 'the same content again changes nothing');
  const log = readFileSync(ws.decisionLog, 'utf8');
  assert.equal(log.split('- Receipt: work/receipts/2026-02-02_D04_incident_c1.md').length, 2);
});

test('preparing a receipt again never erases a recorded decision', () => {
  const ws = fresh();
  const f = writeReceipt(ws, spec());
  recordDecision(ws, f, 'Pause; re-verify L1 first');
  const again = writeReceipt(ws, spec());
  assert.notEqual(again, f);
  assert.match(again, /_2\.md$/);
  assert.deepEqual(decisionValues(readFileSync(f, 'utf8')), ['Pause; re-verify L1 first']);
  assert.ok(isBlank(decisionValues(readFileSync(again, 'utf8'))[0]));
  assert.match(readFileSync(ws.decisionLog, 'utf8'), /- Your decision: Pause; re-verify L1 first/);
  assert.equal(readdirSync(ws.receipts).length, 2);
});

test('a recorded decision is never replaced, and an empty one is refused', () => {
  const ws = fresh();
  const f = writeReceipt(ws, spec());
  assert.throws(() => recordDecision(ws, f, '   '), /needs words/);
  recordDecision(ws, f, 'Restart at half volume');
  assert.throws(() => recordDecision(ws, f, 'Stop'), /already holds a decision/);
});

test('decisions with no Frontal source say so; sourced ones do not', () => {
  const ws = fresh();
  const d05 = readFileSync(writeReceipt(ws, spec({ id: 'D05', subject: '' })), 'utf8');
  assert.ok(d05.includes(SCAFFOLD));
  const d04 = readFileSync(writeReceipt(ws, spec()), 'utf8');
  assert.ok(!d04.includes(SCAFFOLD));
});

test('a practice receipt and its log carry the practice label', () => {
  const ws = fresh();
  const f = writeReceipt(ws, spec({ practice: true }));
  assert.ok(readFileSync(f, 'utf8').includes(PRACTICE_LABEL));
  assert.ok(readFileSync(ws.decisionLog, 'utf8').includes(PRACTICE_LABEL));
});

test('decisionTouched: filling, changing or deleting a decision is caught; other edits are not', () => {
  const blank = `## Your decision\nYour decision: ${BLANK}\n`;
  const filled = '## Your decision\nYour decision: Hold\n';
  assert.equal(decisionTouched(blank, filled), true);
  assert.equal(decisionTouched(filled, '## Your decision\nYour decision: Drop\n'), true);
  assert.equal(decisionTouched(filled, '## Your decision\n'), true);
  assert.equal(decisionTouched(filled, `# Title\n${filled}`), false);
  assert.equal(decisionTouched(blank, ''), false);
  assert.equal(decisionTouched('', `${blank}${blank}`), false);
});
