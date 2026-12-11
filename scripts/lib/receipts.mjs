// Decision receipts and the decision log. Claude Code prepares every field
// except "Your decision", which stays blank until the person decides. The
// guard reads the same field with decisionValues() to refuse any edit that
// fills or changes it.

import { readFileSync, writeFileSync, mkdirSync, existsSync, appendFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { PRACTICE_LABEL } from './files.mjs';

export const BLANK = '(blank: yours to fill)';
const FIELD = /^\s*(?:[-*]\s+)?(?:\*\*)?Your decision(?:\*\*)?\s*:\s*(?:\*\*)?\s*(.*?)\s*$/i;

// The value of every "Your decision:" line, in order.
export function decisionValues(text) {
  if (typeof text !== 'string') return [];
  const out = [];
  for (const line of text.split(/\r?\n/)) {
    const m = FIELD.exec(line);
    if (m) out.push(m[1]);
  }
  return out;
}

export function isBlank(value) {
  const v = (value || '').trim();
  return v === '' || v === BLANK || /^_+$/.test(v);
}

// True when going from `before` to `after` fills, changes or removes a
// recorded decision. A new blank field is fine; removing a blank one is fine.
export function decisionTouched(before, after) {
  const a = decisionValues(before || '');
  const b = decisionValues(after || '');
  for (let i = 0; i < b.length; i++) {
    const old = i < a.length ? a[i] : '';
    if (!isBlank(b[i]) && b[i].trim() !== (old || '').trim()) return true;
  }
  for (let i = b.length; i < a.length; i++) {
    if (!isBlank(a[i])) return true;
  }
  for (let i = 0; i < Math.min(a.length, b.length); i++) {
    if (!isBlank(a[i]) && b[i].trim() !== a[i].trim()) return true;
  }
  return false;
}

export const DECISIONS = {
  D01: { agent: 'Market & ICP', rhythm: 'Every month', handover: 'Wins and losses by segment', call: 'expand, hold or drop', slug: 'segments', method: "A composition of Frontal pieces: the campaign keep and stop rule (2x and under 50% of the baseline) and the 500-send floor (cited in Campaign retro), applied here per segment; the segment review itself is this repo's." },
  D02: { agent: 'Market & ICP', rhythm: 'Every quarter', handover: 'Three scenarios', call: "the quarter's plan", slug: 'quarter-plan', method: "Frontal's account math chain, run on three rate sets from your own past periods; the three-scenario rule is this repo's." },
  D03: { agent: 'Signals', rhythm: 'When it happens', handover: 'A fresh signal + evidence', call: 'act, hold or drop', slug: 'signal', method: "Frontal's signal method: every account ends on act, hold or suppress with one reason, in the order fit failure, layoff hold, no fresh signal; one receipt per account per day is this repo's." },
  D04: { agent: 'Lists & data', rhythm: 'When it happens', handover: 'A data or bounce incident', call: 'pause, limit or restart', slug: 'incident', method: "Frontal's deliverability incident playbook gives every move and threshold (cited in `.claude/skills/deliverability/incident.md`); the standing pause and the hand-over to you are this repo's." },
  D05: { agent: 'Outbound', rhythm: 'Every Monday', handover: 'A pipeline gap memo', call: 'the move and its owner', slug: 'pipeline-gap', scaffold: true, method: "Built on Frontal's read-only pipeline review (weekly, coverage only with a quota, three moves); the Monday gap memo and an owner per move are this repo's." },
  D06: { agent: 'Replies & meetings', rhythm: 'When it happens', handover: 'A positive reply', call: "who owns it, what's next", slug: 'positive-reply', method: "Frontal's reply rules (cited in the Replies & meetings skills that apply them): a person answers the same day, a referral within 24 hours, a closer joins at 50 or more a week; who owns a reply below that is yours to say." },
  D07: { agent: 'Deals', rhythm: 'Every Monday', handover: 'Deal exceptions', call: 'which deals get help', slug: 'deal-help', method: "Frontal's pipeline review: the exception list and the three moves that protect the most value." },
  D08: { agent: 'Deals', rhythm: 'Every Monday', handover: 'The evidence per deal', call: 'the number we commit', slug: 'commit', scaffold: true, method: "The evidence is Frontal's pipeline review; no Frontal method sets a commit number, so this receipt names none." },
  D09: { agent: 'Deals', rhythm: 'When it happens', handover: 'A deal changes', call: 'step in or reforecast', slug: 'deal-change', scaffold: true, method: "The moves are Frontal's pipeline review; the trigger (a change between two reads of the same deal) and the reforecast option are this repo's." },
  D10: { agent: 'Deals', rhythm: 'When it happens', handover: 'A win or a loss', call: 'one change to ICP or message', slug: 'win-loss', method: "The recorded win or loss reason is Frontal's; one change at a time is Frontal's rule for campaign tests, carried to deals by this repo." },
  D11: { agent: 'Content & ads', rhythm: 'Every month', handover: 'Channel results', call: 'scale, fix or stop', slug: 'channels', scaffold: true, method: "A monthly roll-up by channel of campaign verdicts made under Frontal's campaign rules; no Frontal rule exists at channel level, so none is set." },
  D12: { agent: 'Reporting & ops', rhythm: 'Every month', handover: 'The variance, explained', call: 'what we correct', slug: 'variance', scaffold: true, method: "Arithmetic on your plan against what happened; causes only from logged entries; no Frontal source gives a variance method." },
  D13: { agent: 'Reporting & ops', rhythm: 'Every quarter', handover: 'Ramp and attainment ranges', call: 'hiring and quotas', slug: 'capacity', scaffold: true, method: "Arithmetic on your own rep data; no Frontal source gives a ramp curve, an attainment benchmark or a hiring ratio, so none is used and no headcount or quota is proposed." },
  D14: { agent: 'Reporting & ops', rhythm: 'Every quarter', handover: 'A one-page draft', call: 'the board memo', slug: 'board-memo', scaffold: true, method: "Frontal's strategy-deck discipline (one yes or no ask, DATA NEEDED for any unknown figure, rejected options at their strongest), on one page fed by the quarterly review; the page format is this repo's." },
};

export const SCAFFOLD = 'Repo evidence scaffold: the evidence pieces cite Frontal sources; this receipt\'s shape is this repo\'s, not a Frontal playbook method.';

export const SECTIONS = [
  'What changed',
  'The evidence and its date',
  'Known',
  'Assumed',
  'Options',
  'Recommendation',
];

function bullets(items) {
  if (!items || items.length === 0) return '- (none)';
  return items.map((s) => `- ${s}`).join('\n');
}

// r: { id, date, subject, practice, whatChanged[], evidence[], known[], assumed[],
//      options[], recommendation, owner, checkDate, inputs[], madeBy }
export function renderReceipt(r) {
  const d = DECISIONS[r.id];
  if (!d) throw new Error(`Unknown decision id ${r.id}`);
  const head = (r.practice ? `> ${PRACTICE_LABEL}\n\n` : '')
    + (d.scaffold ? `> ${SCAFFOLD}\n\n` : '');
  return `# Decision receipt ${r.id}: ${d.handover} → ${d.call}${r.subject ? ` (${r.subject})` : ''}

${head}Agent: ${d.agent} · Rhythm: ${d.rhythm} · Prepared on: ${r.date}

## What changed
${bullets(r.whatChanged)}

## The evidence and its date
${bullets(r.evidence)}

## Known
${bullets(r.known)}

## Assumed
${bullets(r.assumed)}

## Options
${bullets(r.options)}

## Recommendation
${r.recommendation || '(none)'}

## Your decision
Your decision: ${BLANK}

## Owner and check date
- Owner (proposed): ${r.owner || '(yours to name)'}
- Check date (proposed): ${r.checkDate || '(yours to set)'}

## Made from
- Skill(s): ${r.madeBy}
- Method: ${d.method}
${(r.inputs || []).map((p) => `- Input: ${p}`).join('\n')}
`;
}

export function receiptPath(ws, r) {
  const d = DECISIONS[r.id];
  const tail = r.subject ? `_${String(r.subject).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}` : '';
  return join(ws.receipts, `${r.date}_${r.id}_${d.slug}${tail}.md`);
}

// A receipt file is never overwritten: the same content again changes
// nothing, and different content goes to a new numbered file, so a recorded
// decision can never be erased by running the producing command again.
export function writeReceipt(ws, r) {
  const text = renderReceipt(r);
  const first = receiptPath(ws, r);
  let file = first;
  for (let n = 2; existsSync(file); n++) {
    if (readFileSync(file, 'utf8').replace(/\r\n/g, '\n') === text) {
      logReceipt(ws, r, file);
      return file;
    }
    file = first.replace(/\.md$/, `_${n}.md`);
  }
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, text);
  logReceipt(ws, r, file);
  return file;
}

// The decision log gets one entry per receipt, decision blank.
export function logReceipt(ws, r, file) {
  const d = DECISIONS[r.id];
  if (!existsSync(ws.decisionLog)) {
    mkdirSync(dirname(ws.decisionLog), { recursive: true });
    writeFileSync(ws.decisionLog, (r.practice ? `# Decision log\n\n> ${PRACTICE_LABEL}\n\n` : '# Decision log\n\n') + 'One entry per decision receipt. Claude Code adds entries with the decision blank; only the person fills "Your decision" (by hand, or through `node scripts/gtm.mjs decide`, which asks first).\n');
  }
  const rel = relative(ws.root, file).split('\\').join('/');
  const entry = `\n### ${r.date} · ${r.id} · ${d.handover} → ${d.call}${r.subject ? ` (${r.subject})` : ''}\n- Receipt: ${rel}\n- Your decision: ${BLANK}\n- Owner: ${r.owner || '(yours to name)'}\n- Check date: ${r.checkDate || '(yours to set)'}\n- Outcome at the check date: (read at the next review)\n`;
  const current = readFileSync(ws.decisionLog, 'utf8');
  if (!current.includes(`- Receipt: ${rel}\n`)) appendFileSync(ws.decisionLog, entry);
}

// Used only by `gtm.mjs decide`, which the permission rules make ask first.
export function recordDecision(ws, receiptFile, text) {
  const value = String(text || '').trim();
  if (isBlank(value)) throw new Error('A decision needs words: pass --decision "<what you decided>".');
  const body = readFileSync(receiptFile, 'utf8');
  const vals = decisionValues(body);
  if (vals.length !== 1) throw new Error(`Expected one "Your decision:" line in ${receiptFile}, found ${vals.length}.`);
  if (!isBlank(vals[0])) throw new Error(`This receipt already holds a decision ("${vals[0]}"). Make a new receipt to change it.`);
  writeFileSync(receiptFile, body.replace(FIELD_LINE, `Your decision: ${value}`));
  const rel = relative(ws.root, receiptFile).split('\\').join('/');
  if (existsSync(ws.decisionLog)) {
    const log = readFileSync(ws.decisionLog, 'utf8');
    const marker = `- Receipt: ${rel}\n- Your decision: ${BLANK}`;
    if (log.includes(marker)) writeFileSync(ws.decisionLog, log.replace(marker, `- Receipt: ${rel}\n- Your decision: ${value}`));
  }
}

const FIELD_LINE = /^Your decision: .*$/m;
