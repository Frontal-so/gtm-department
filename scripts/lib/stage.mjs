// Stage state: the order the work runs, what each stage needs from the one
// before, and the person's agreements. Only scripts/gtm.mjs writes
// work/state/; the guard refuses any other write there.
//
// The first pass runs the 8 stages in canvas order. After that each stage's
// rhythm (the morning sweep, the Monday review, the day-21 retro, the monthly
// and quarterly reviews) starts whenever what it works from exists, so the
// rhythms run side by side. Deals has one narrow exception: its read-only
// review skills run on their own, so the Monday deal review can run in a fresh
// cloud clone with no state.

import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { hashFile, readJson, writeJson, PRACTICE_LABEL } from './files.mjs';
import { listState } from './gates.mjs';

export { hashFile, readJson, writeJson };

export const STAGES = [
  { n: 1, slug: 'market-icp', name: 'Market & ICP' },
  { n: 2, slug: 'signals', name: 'Signals' },
  { n: 3, slug: 'lists-data', name: 'Lists & data' },
  { n: 4, slug: 'outbound', name: 'Outbound' },
  { n: 5, slug: 'replies-meetings', name: 'Replies & meetings' },
  { n: 6, slug: 'deals', name: 'Deals' },
  { n: 7, slug: 'content-ads', name: 'Content & ads' },
  { n: 8, slug: 'reporting-ops', name: 'Reporting & ops' },
];

// Deals skills that only read deal data: they may run with nothing before them.
export const DEALS_STANDALONE = new Set(['pipeline-review', 'single-threaded', 'forecast', 'lost-deals']);

// Market & ICP's handover to Lists & data.
export const SCORES_PATH = ['work', 'market-icp', 'accounts-scored.csv'];

export function stageBySlug(slug) {
  return STAGES.find((s) => s.slug === slug) || null;
}

export function readState(ws) {
  return readJson(ws.stage, { agreements: {} });
}

const AGREEABLE = { icp: 'icp', metrics: 'metrics' };

// An agreement holds while the file is unchanged since the person agreed.
export function agreementHolds(ws, what) {
  const st = readState(ws);
  const a = st.agreements?.[what];
  if (!a) return { ok: false, why: `${label(what)} not agreed yet` };
  const file = what === 'icp' ? ws.icp : ws.metrics;
  const now = hashFile(file);
  if (!now) return { ok: false, why: `${label(what)} file is missing` };
  if (now !== a.sha256) return { ok: false, why: `${label(what)} changed after it was agreed on ${a.date}: agree it again` };
  return { ok: true, why: `${label(what)} agreed on ${a.date}` };
}

function label(what) {
  return what === 'icp' ? 'The ICP (gtm/icp.md, with its accept and reject rules)' : 'The metric definitions (gtm/metric-definitions.md)';
}

// A field still waiting for the person: "(to fill" opening a line, a list
// item, a table cell or the value after a colon. A sentence that only
// mentions the marker in quotes (as the templates' own help text does) is
// not a field. Returns the line numbers.
const UNFILLED = /(?:^\s*(?:[-*]\s+)?|[:|]\s*)\(to fill\b/i;
export function unfilledLines(text) {
  return String(text || '').split(/\r?\n/).flatMap((l, i) => (UNFILLED.test(l) ? [i + 1] : []));
}

export function recordAgreement(ws, what, date, by) {
  if (!AGREEABLE[what]) throw new Error(`Only "icp" and "metrics" are agreed this way, not "${what}".`);
  const file = what === 'icp' ? ws.icp : ws.metrics;
  const sha = hashFile(file);
  if (!sha) throw new Error(`${file} does not exist yet.`);
  const open = unfilledLines(readFileSync(file, 'utf8'));
  if (open.length) throw new Error(`${file} still has fields marked "(to fill)" (line ${open.join(', ')}). Fill them before agreeing.`);
  const st = readState(ws);
  st.agreements = st.agreements || {};
  st.agreements[what] = { sha256: sha, date, by: by || 'the person, in the chat' };
  writeJson(ws.stage, ws.isPractice ? { label: PRACTICE_LABEL, ...st } : st);
  return st.agreements[what];
}

// What each stage needs before its work may start.
export function requirements(ws, gates) {
  const icp = () => agreementHolds(ws, 'icp');
  const metrics = () => agreementHolds(ws, 'metrics');
  const scores = () => (existsSync(join(ws.root, ...SCORES_PATH))
    ? { ok: true, why: 'account scores handed over by Market & ICP' }
    : { ok: false, why: `no account scores yet (${SCORES_PATH.join('/')}): run Market & ICP's Account scoring first` });
  const clearedList = () => {
    const clear = Object.entries(gates?.lists || {}).filter(([, l]) => listState(l, ws).ok);
    return clear.length
      ? { ok: true, why: `a list cleared the 90% gate and is unchanged (${clear.map(([k]) => k).join(', ')})` }
      : { ok: false, why: 'no list has cleared the 90% verification gate, or the list changed since: run Lists & data first' };
  };
  const campaign = () => {
    const built = Object.entries(gates?.campaigns || {}).filter(([, c]) => ['paused', 'draft'].includes(c.state) && c.builtOn);
    return built.length
      ? { ok: true, why: `a campaign was built paused or as a draft (${built.map(([k]) => k).join(', ')})` }
      : { ok: false, why: 'no campaign recorded yet (node scripts/gtm.mjs campaign-record): run Outbound first' };
  };
  return {
    'market-icp': [],
    signals: [icp],
    'lists-data': [icp, metrics, scores],
    outbound: [icp, metrics, clearedList],
    'replies-meetings': [icp, metrics, campaign],
    deals: [icp, metrics, campaign],
    'content-ads': [icp, metrics],
    'reporting-ops': [icp, metrics, campaign],
  };
}

// opts.skill: the skill being started, when the call is a skill. The Deals
// agent itself and its read-only review skills run standalone; its other
// skills follow Replies & meetings.
export function canStart(ws, slug, gates, opts = {}) {
  const req = requirements(ws, gates)[slug];
  if (!req) return { ok: false, reasons: [`unknown stage "${slug}"`] };
  if (slug === 'deals' && (!opts.skill || DEALS_STANDALONE.has(opts.skill))) {
    return { ok: true, reasons: ['Deals review reads deal data only (standalone)'] };
  }
  const results = req.map((f) => f());
  const failed = results.filter((r) => !r.ok).map((r) => r.why);
  return { ok: failed.length === 0, reasons: failed.length ? failed : results.map((r) => r.why) };
}
