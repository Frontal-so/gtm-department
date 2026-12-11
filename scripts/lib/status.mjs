// Where the work stands, in plain lines: the agreements, the lists and
// campaigns with their gates, the standing safety rule, which stages can start
// and why not, and the receipts waiting for the person's decision. Printed by
// `node scripts/gtm.mjs status` and by the session-start hook, so both say the
// same thing.

import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { readGates, listState, pct } from './gates.mjs';
import { STAGES, canStart, agreementHolds } from './stage.mjs';
import { readJson } from './files.mjs';
import { decisionValues, isBlank } from './receipts.mjs';

export function openReceipts(ws) {
  if (!existsSync(ws.receipts)) return [];
  return readdirSync(ws.receipts)
    .filter((f) => f.endsWith('.md'))
    .filter((f) => decisionValues(readFileSync(join(ws.receipts, f), 'utf8')).some(isBlank));
}

export function campaignLine(k, c) {
  if (c.verdict === 'built') return `- Campaign ${k}: built ${c.state} on ${c.builtOn} on list ${c.list}; no bounce counts read yet`;
  const where = c.from ? ` (${c.bounced} bounces on ${c.sent} sends, ${c.from} to ${c.to}, read ${c.checkedOn})` : c.checkedOn ? ` (no sends counted, read ${c.checkedOn})` : '';
  return `- Campaign ${k}: ${c.verdict}${c.stoppedSince ? ` since ${c.stoppedSince}` : ''}${where}`;
}

export function statusLines(ws) {
  const L = [];
  L.push(`Workspace: ${ws.root}${ws.isPractice ? ' (practice company: fictional practice data)' : ''}`);
  for (const what of ['icp', 'metrics']) L.push(`- ${agreementHolds(ws, what).why}`);
  const gates = readGates(ws);
  for (const [k, l] of Object.entries(gates.lists || {})) {
    const st = listState(l, ws);
    L.push(`- List ${k}: ${l.verdict} (${pct(l.share)} verified, checked ${l.checkedOn})${l.verdict === 'pass' && !st.ok ? `, but ${st.why}` : ''}`);
  }
  for (const [k, c] of Object.entries(gates.campaigns || {})) L.push(campaignLine(k, c));
  const rule = readJson(ws.standing, null)?.pauseOverFivePercent;
  L.push(`- Standing safety rule (pause a campaign once its bounces pass 5%): ${rule?.approved && !rule.revoked ? `on, approved ${rule.date}` : 'off'}`);
  L.push('Stages:');
  for (const s of STAGES) {
    const r = canStart(ws, s.slug, gates);
    L.push(`  ${s.n} ${s.name}: ${r.ok ? 'can start' : `waits: ${r.reasons.join('; ')}`}`);
  }
  const open = openReceipts(ws);
  L.push(open.length ? `Receipts waiting for your decision (${open.length}):\n${open.map((f) => `  work/receipts/${f}`).join('\n')}` : 'No receipt is waiting for your decision.');
  return L;
}
