// The two hard gates the post states, computed from dated counts, never from
// a percentage someone typed in:
//   1. A list goes out only when at least 90% of its rows are verified, and
//      verified recently (an old verification counts as unverified). A row
//      with no email, or no verification data, counts as unverified: the gate
//      fails closed.
//   2. A campaign stops when its bounce rate over the latest 7 days of daily
//      counts is over 5% (exactly 5% does not), and stays stopped until the
//      person restarts it.
// Rates are compared in whole numbers (verified * 10 >= total * 9) so 89.99%
// can never round up to 90%.
//
// Frontal rules behind the numbers (Frontal-so/gtm-ops-kit at e7bb0d3):
//   playbooks/list-quality-scorecard.md L29 (verification coverage under 90% stops)
//   scripts/score-list.py L33-35 (the six verified statuses; catch-all never counts)
//   scripts/score-list.py L111-113 (rows without an email count in the denominator)
//   playbooks/deliverability-incident-response.md L24 (over 5% bounces: stop)
//   playbooks/weekly-rhythm.md L20 (pull the last 7 days per campaign)
//   playbooks/deliverability-incident-response.md (re-verify data older than about 6 weeks)

import { readCsv, requireColumns } from './csv.mjs';
import { parseDate, daysBetween, fmt, addDays } from './dates.mjs';
import { resolve, relative, isAbsolute } from 'node:path';
import { hashFile, readJson, writeJson, readText, PRACTICE_LABEL } from './files.mjs';
import { suppressed, isSuppressed, emailsIn } from './suppression.mjs';

export const VERIFIED_SHARE_MIN = { num: 9, den: 10 }; // 90%
export const BOUNCE_STOP_OVER = { num: 5, den: 100 }; // over 5%
export const BOUNCE_WINDOW_DAYS = 7;
export const BOUNCE_READING_MAX_AGE_DAYS = 7; // a campaign's counts are read at least weekly
export const MAX_VERIFICATION_AGE_DAYS = 42; // about 6 weeks
export const DEFAULT_VERIFIED_STATUSES = ['verified', 'valid', 'ok', 'deliverable', 'safe', 'true'];

// "- verified_statuses: verified, valid, ok" in gtm/metric-definitions.md
// replaces the default set. Catch-all spellings are never accepted.
export function verifiedStatusesFrom(text) {
  for (const line of String(text || '').split(/\r?\n/)) {
    const m = /^\s*[-*]?\s*`?verified_statuses`?\s*:\s*(.+)$/i.exec(line);
    if (m) {
      const set = m[1].split(/[,;]/).map((s) => s.replace(/[`*]/g, '').trim().toLowerCase()).filter((s) => s && !/catch.?all|accept.?all/.test(s));
      if (set.length) return new Set(set);
    }
  }
  return new Set(DEFAULT_VERIFIED_STATUSES);
}

export function statusesFor(ws) {
  return verifiedStatusesFrom(readText(ws.metrics));
}

export function listGate(file, todayDate, opts = {}) {
  const verifiedSet = opts.verifiedStatuses || new Set(DEFAULT_VERIFIED_STATUSES);
  const maxAge = opts.maxAgeDays ?? MAX_VERIFICATION_AGE_DAYS;
  const { header, records } = readCsv(file);
  const result = { file, total: 0, verified: 0, stale: 0, unverified: 0, missing: 0, noEmail: 0, share: null, verdict: 'fail', reasons: [] };
  try {
    requireColumns(header, ['email', 'verification_status', 'verified_on'], 'List');
  } catch (e) {
    result.reasons.push(`${e.message} Without verification data the list cannot go out.`);
    return result;
  }
  for (const r of records) {
    if (Object.values(r).every((v) => !String(v).trim())) continue; // a fully blank line is not a row
    result.total++;
    if (!r.email) { result.noEmail++; continue; }
    const status = (r.verification_status || '').toLowerCase();
    const on = parseDate(r.verified_on);
    if (!status) { result.missing++; continue; }
    if (!verifiedSet.has(status)) { result.unverified++; continue; }
    if (!on) { result.missing++; continue; }
    const age = daysBetween(on, todayDate);
    if (age < 0) { result.missing++; continue; } // a date in the future is not evidence
    if (age > maxAge) { result.stale++; continue; }
    result.verified++;
  }
  if (result.total === 0) {
    result.reasons.push('The list has no rows: nothing to verify.');
    return result;
  }
  result.share = result.verified / result.total;
  const pass = result.verified * VERIFIED_SHARE_MIN.den >= result.total * VERIFIED_SHARE_MIN.num;
  result.verdict = pass ? 'pass' : 'fail';
  result.reasons.push(`${result.verified} of ${result.total} rows verified in the last ${maxAge} days (${pct(result.share)}); the rule is 90% or stop.`);
  if (result.stale) result.reasons.push(`${result.stale} verification(s) older than ${maxAge} days count as unverified: re-verify them before sending.`);
  if (result.missing) result.reasons.push(`${result.missing} row(s) have no verification status or no valid date: they count as unverified.`);
  if (result.noEmail) result.reasons.push(`${result.noEmail} row(s) have no email: they count as unverified (move them to needs-data with Dedupe).`);
  return result;
}

// stats rows: date, campaign_id, sent, bounced (daily counts).
// Reads the latest 7 days of the campaign's counts (the last dated row and the
// 6 days before it), never before `since` (the restart date after a restart).
export function bounceGate(statsFile, campaignId, opts = {}) {
  const { header, records } = readCsv(statsFile);
  requireColumns(header, ['date', 'campaign_id', 'sent', 'bounced'], 'Campaign stats');
  const since = opts.since ? parseDate(opts.since) : null;
  const asOf = opts.today ? (opts.today instanceof Date ? opts.today : parseDate(opts.today)) : null;
  const rows = [];
  const problems = [];
  for (const r of records) {
    if (r.campaign_id !== campaignId) continue;
    const d = parseDate(r.date);
    if (!d) { problems.push(`a row without a valid date (${r.date || 'blank'})`); continue; }
    if (asOf && d > asOf) { problems.push(`a row dated ${r.date}, after today (${fmt(asOf)})`); continue; }
    if (since && d < since) continue;
    rows.push({ d, raw: r });
  }
  const out = { campaign: campaignId, file: statsFile, sent: 0, bounced: 0, rate: null, from: null, to: null, since: since ? fmt(since) : null, verdict: 'ok', reasons: [] };
  if (problems.length) {
    out.verdict = 'unknown';
    out.reasons.push(`The counts cannot be trusted: ${problems.join('; ')}. Treat the campaign as not cleared to send until they are fixed.`);
    return out;
  }
  if (rows.length === 0) {
    out.reasons.push(since ? `No counts since the restart on ${fmt(since)}: no bounce rate to read yet.` : 'No counts for this campaign yet: no bounce rate to read.');
    return out;
  }
  const last = rows.reduce((m, r) => (r.d > m ? r.d : m), rows[0].d);
  const first = addDays(last, -(BOUNCE_WINDOW_DAYS - 1));
  const start = since && since > first ? since : first;
  for (const { d, raw } of rows) {
    if (d < start) continue;
    const s = toCount(raw.sent);
    const b = toCount(raw.bounced);
    if (s === null) problems.push(`${raw.date}: sent is not a whole number`);
    if (b === null) problems.push(`${raw.date}: bounced is not a whole number`);
    if (s === null || b === null) continue;
    out.sent += s;
    out.bounced += b;
  }
  out.from = fmt(start);
  out.to = fmt(last);
  if (problems.length) {
    out.verdict = 'unknown';
    out.reasons.push(`The counts cannot be trusted: ${problems.join('; ')}. Treat the campaign as not cleared to send until they are fixed.`);
    return out;
  }
  if (out.sent === 0) {
    out.reasons.push(`Nothing sent from ${out.from} to ${out.to}: no bounce rate to read.`);
    return out;
  }
  out.rate = out.bounced / out.sent;
  const over = out.bounced * BOUNCE_STOP_OVER.den > out.sent * BOUNCE_STOP_OVER.num;
  out.verdict = over ? 'stop' : 'ok';
  out.reasons.push(`${out.bounced} bounces on ${out.sent} sends from ${out.from} to ${out.to} (${pctUp(out.rate)}); over 5% in the latest 7 days stops the campaign.`);
  return out;
}

function toCount(v) {
  if (v === undefined || v === null || String(v).trim() === '') return null;
  return /^\d+$/.test(String(v).trim()) ? Number(v) : null;
}

// Two decimals, rounded towards the safe side: a verified share rounds down
// (89.996% never reads as 90.00%), a bounce rate rounds up (5.004% never
// reads as 5.00%). The verdicts use the exact counts, never these strings.
export function pct(x) {
  if (x === null || x === undefined) return 'n/a';
  return `${(Math.floor(x * 10000 + 1e-7) / 100).toFixed(2)}%`;
}

export function pctUp(x) {
  if (x === null || x === undefined) return 'n/a';
  return `${(Math.ceil(x * 10000 - 1e-7) / 100).toFixed(2)}%`;
}

// ---------------------------------------------------------------- records
// work/state/gates.json, written only by scripts/gtm.mjs.

export function readGates(ws) {
  const g = readJson(ws.gates, null) || {};
  return { lists: g.lists || {}, campaigns: g.campaigns || {} };
}

// The practice company's records say what they are on their first line.
function writeGates(ws, g) {
  writeJson(ws.gates, ws.isPractice ? { label: PRACTICE_LABEL, lists: g.lists, campaigns: g.campaigns } : g);
}

const relTo = (ws, p) => relative(ws.root, isAbsolute(p) ? p : resolve(ws.root, p)).split('\\').join('/');

export function recordListGate(ws, name, result, dateStr) {
  const g = readGates(ws);
  const abs = isAbsolute(result.file) ? result.file : resolve(ws.root, result.file);
  g.lists[name] = { file: relTo(ws, abs), sha256: hashFile(abs), total: result.total, verified: result.verified, stale: result.stale, missing: result.missing, unverified: result.unverified, noEmail: result.noEmail, share: result.share, verdict: result.verdict, checkedOn: dateStr };
  writeGates(ws, g);
  return g.lists[name];
}

export function recordExport(ws, name, file, rows, dateStr) {
  const g = readGates(ws);
  if (!g.lists[name]) throw new Error(`List ${name} has no gate record.`);
  g.lists[name].export = { file: relTo(ws, file), sha256: hashFile(file), rows, exportedOn: dateStr };
  writeGates(ws, g);
  return g.lists[name].export;
}

// A rebuild (a new export after an opt-out, a list gated again) replaces the
// list and export it is tied to, and keeps every bounce reading: a rebuild can
// never clear a stop, only the person's restart does.
export function recordCampaign(ws, id, fields, { rebuild = false } = {}) {
  const g = readGates(ws);
  const prev = g.campaigns[id];
  // A campaign whose bounces were read before it was recorded has no builtOn:
  // recording it keeps those readings.
  if (prev?.builtOn && !rebuild) throw new Error(`Campaign ${id} is already recorded (${prev.state}, built ${prev.builtOn}). To tie it to a new export of its list, run campaign-record again with --rebuild (its bounce readings and any stop stay).`);
  if (!prev?.builtOn && rebuild) throw new Error(`Campaign ${id} is not recorded yet: nothing to rebuild.`);
  const reading = prev && prev.verdict
    ? { verdict: prev.verdict, sent: prev.sent, bounced: prev.bounced, rate: prev.rate, from: prev.from, to: prev.to, checkedOn: prev.checkedOn, stoppedSince: prev.stoppedSince, restartedOn: prev.restartedOn, ...(prev.dailyLimit ? { dailyLimit: prev.dailyLimit } : {}), ...(prev.statsFile ? { statsFile: prev.statsFile } : {}) }
    : { verdict: 'built', sent: 0, bounced: 0, rate: null, from: null, to: null, checkedOn: null, stoppedSince: null, restartedOn: null };
  g.campaigns[id] = { ...fields, ...(prev?.builtOn ? { firstBuiltOn: prev.firstBuiltOn || prev.builtOn } : {}), ...reading };
  writeGates(ws, g);
  return g.campaigns[id];
}

export function recordBounceGate(ws, result, dateStr) {
  const g = readGates(ws);
  const prev = g.campaigns[result.campaign] || {};
  const rec = { ...prev, sent: result.sent, bounced: result.bounced, rate: result.rate, from: result.from, to: result.to, checkedOn: dateStr, verdict: result.verdict, ...(result.file ? { statsFile: relTo(ws, result.file) } : {}) };
  if (result.verdict === 'stop') {
    rec.stoppedSince = prev.verdict === 'stop' && prev.stoppedSince ? prev.stoppedSince : dateStr;
  } else if (prev.verdict === 'stop') {
    // A stop stays until the person restarts it, even if later counts look better.
    rec.verdict = 'stop';
  } else if (result.verdict === 'ok' && prev.restartedOn) {
    rec.verdict = 'restarted';
  }
  g.campaigns[result.campaign] = rec;
  writeGates(ws, g);
  return rec;
}

export function recordRestart(ws, campaign, dateStr, limit) {
  const g = readGates(ws);
  const rec = g.campaigns[campaign];
  if (!rec || rec.verdict !== 'stop') throw new Error(`Campaign "${campaign}" is not stopped; nothing to restart.`);
  rec.verdict = 'restarted';
  rec.restartedOn = dateStr;
  rec.checkedOn = dateStr;
  if (limit) rec.dailyLimit = limit;
  writeGates(ws, g);
  return rec;
}

// ---------------------------------------------------------------- clearance

// A list record is clear while it passed and its file is unchanged.
export function listState(l, ws) {
  if (!l) return { ok: false, why: 'it has not been through the 90% gate' };
  if (l.verdict !== 'pass') return { ok: false, why: `under 90% verified (${pct(l.share)})` };
  if (!ws) return { ok: true };
  if (!l.file || !l.sha256) return { ok: false, why: 'its gate record names no file to compare: run the 90% gate again' };
  const now = hashFile(resolve(ws.root, l.file));
  if (!now) return { ok: false, why: `its file ${l.file} is missing` };
  if (now !== l.sha256) return { ok: false, why: `its file ${l.file} changed after it passed the gate: run the 90% gate again` };
  return { ok: true };
}

function tokensOf(mentioned) {
  const tokens = new Set();
  for (const m of mentioned) {
    const s = String(m);
    tokens.add(s);
    for (const t of s.split(/[^A-Za-z0-9_.-]+/)) if (t) { tokens.add(t); tokens.add(t.replace(/\.csv$/i, '')); }
  }
  return tokens;
}

const BLOCKED = { stop: 'stopped for bounces over 5%', unknown: 'not cleared: its bounce counts could not be read' };

// A campaign send (load leads, enrol, launch, resume, schedule) must name a
// campaign recorded by `gtm.mjs campaign-record`, and that campaign's list,
// export and bounce reading must all be clear.
export function campaignClearance(g, mentioned, ws, todayDate) {
  const tokens = tokensOf(mentioned);
  const camps = Object.entries(g?.campaigns || {});
  const named = camps.filter(([k, c]) => tokens.has(k) || (c.name && tokens.has(c.name)));
  if (named.length === 0) {
    return { ok: false, why: camps.length
      ? `this call names no campaign recorded here (recorded: ${camps.map(([k]) => k).join(', ')}). Every campaign send names a campaign built with node scripts/gtm.mjs campaign-record.`
      : 'no campaign has been recorded here. A campaign is built paused with node scripts/gtm.mjs campaign-record, on a list that passed the 90% gate, before anything is loaded or sent.' };
  }
  const sup = ws ? suppressed(ws) : null;
  const okWhy = [];
  for (const [id, c] of named) {
    if (BLOCKED[c.verdict]) return { ok: false, why: `campaign ${id} is ${BLOCKED[c.verdict]}${c.stoppedSince ? ` (since ${c.stoppedSince})` : ''}. Only the person restarts a stopped campaign: node scripts/gtm.mjs restart ${id}.` };
    const l = g.lists?.[c.list];
    const ls = listState(l, ws);
    if (!ls.ok) return { ok: false, why: `campaign ${id}'s list ${c.list} is ${ls.why}. Unverified lists do not send.` };
    if (c.listSha256 && l.sha256 !== c.listSha256) return { ok: false, why: `campaign ${id}'s list ${c.list} changed since the campaign was built: build it again on the list as it is now.` };
    if (ws) {
      const exp = c.export;
      if (!exp?.file || !exp?.sha256) return { ok: false, why: `campaign ${id} names no export to compare: build it again with campaign-record.` };
      const now = hashFile(resolve(ws.root, exp.file));
      if (now !== exp.sha256) return { ok: false, why: `campaign ${id}'s export ${exp.file} is missing or changed since the campaign was built.` };
      const hits = emailsIn(readText(resolve(ws.root, exp.file))).filter((e) => isSuppressed(sup, e));
      if (hits.length) return { ok: false, why: `campaign ${id}'s export holds ${hits.length} address(es) on the opt-out or do-not-contact list (${hits.slice(0, 3).join(', ')}). Export the list again (suppressed rows drop out) and build the campaign again.` };
    }
    if (todayDate) {
      const lastReading = parseDate(c.checkedOn || c.builtOn || '');
      const age = lastReading ? daysBetween(lastReading, todayDate) : null;
      if (age === null || age > BOUNCE_READING_MAX_AGE_DAYS) return { ok: false, why: `campaign ${id}'s bounce counts were last read ${c.checkedOn ? `on ${c.checkedOn}` : 'never'}; read the latest 7 days first (node scripts/gtm.mjs bounce-check data/sends.csv --campaign ${id}).` };
      // The reading must be of recent counts, not a recent reading of old counts. A restart with
      // no counts since it has nothing newer to read.
      const restartedSince = c.restartedOn && (!c.to || c.to < c.restartedOn);
      const lastData = c.to && !restartedSince ? parseDate(c.to) : null;
      if (lastData && daysBetween(lastData, todayDate) > BOUNCE_READING_MAX_AGE_DAYS) return { ok: false, why: `campaign ${id}'s latest bounce counts end on ${c.to}, more than 7 days ago. Export its daily counts up to today (a day with no sends is a row with 0 sent and 0 bounced) and read them again: node scripts/gtm.mjs bounce-check data/sends.csv --campaign ${id}.` };
    }
    okWhy.push(`${id} on ${c.list} (${pct(l.share)} verified${c.rate !== null && c.rate !== undefined ? `, bounces ${pctUp(c.rate)} from ${c.from} to ${c.to}` : ''})`);
  }
  return { ok: true, why: `Gates clear: ${okWhy.join('; ')}.` };
}

// Keys that hold a blind copy list, at any depth.
function bccValues(input, out = [], depth = 0) {
  if (!input || typeof input !== 'object' || depth > 6) return out;
  for (const [k, v] of Object.entries(input)) {
    if (/bcc$/i.test(k)) out.push(Array.isArray(v) ? v.join(' ') : typeof v === 'object' ? JSON.stringify(v) : String(v));
    else if (v && typeof v === 'object') bccValues(v, out, depth + 1);
  }
  return out;
}

// The people a message is addressed to (To, CC, BCC, recipients, attendees, at
// any depth), one entry per recipient: the addresses in it, or none when the
// recipient is given as an id or a name only.
const RECIPIENT_KEY = /(^|_)(to|cc|bcc|recipients?|attendees?|invitees?|guests?|participants?)(_(emails?|address(es)?|list|ids?))?$/;
function recipientEntries(v, depth = 0) {
  if (v === null || v === undefined || depth > 6) return [];
  if (typeof v === 'string' || typeof v === 'number') return String(v).split(/[,;\n]+/).map((s) => s.trim()).filter(Boolean).map((raw) => ({ raw, emails: emailsIn(raw) }));
  if (Array.isArray(v)) return v.flatMap((x) => recipientEntries(x, depth + 1));
  if (typeof v === 'object') { const raw = JSON.stringify(v); return [{ raw, emails: emailsIn(raw) }]; }
  return [];
}
function recipients(input, out = [], depth = 0) {
  if (!input || typeof input !== 'object' || depth > 6) return out;
  for (const [k, v] of Object.entries(input)) {
    const key = k.replace(/([a-z0-9])([A-Z])/g, '$1_$2').toLowerCase();
    if (RECIPIENT_KEY.test(key) && !/^(reply|from|sender)/.test(key)) out.push(...recipientEntries(v));
    else if (v && typeof v === 'object') recipients(v, out, depth + 1);
  }
  return out;
}

// A one-to-one message (a reply, a forward, one email, an invite answer)
// always asks the person. It is refused when it would write to a person who
// opted out or is named on the do-not-contact list, or blind-copy several
// people at once (a list going out by another door). A company-level
// do-not-contact row (a customer, an open deal, a rival, a partner) keeps the
// company out of every list and campaign, but a single message to someone
// there, such as a reply to a customer, asks with a note: refusing it would
// stop the person answering their own customers.
export function messageClearance(input, ws) {
  const text = JSON.stringify(input ?? {});
  const sup = ws ? suppressed(ws) : { emails: new Set(), domains: new Set() };
  const all = emailsIn(text);
  const hits = all.filter((e) => sup.emails.has(e));
  if (hits.length) return { ok: false, why: `${hits.join(', ')} ${hits.length > 1 ? 'are' : 'is'} on the opt-out list or named on the do-not-contact list. Nobody on those lists is written to again.` };
  const bcc = emailsIn(bccValues(input).join(' '));
  if (bcc.length >= 2) return { ok: false, why: `this message blind-copies ${bcc.length} people. Several people at once is a list going out: build it as a campaign on a list that passed the 90% gate.` };
  const to = recipients(input);
  const domains = new Set(to.flatMap((x) => x.emails).map((e) => e.split('@')[1]));
  if (domains.size >= 3) return { ok: false, why: `this message is addressed to people at ${domains.size} companies (${[...domains].slice(0, 4).join(', ')}${domains.size > 4 ? ', ...' : ''}). One message reaches one account and your own team; people at three companies or more is a list going out: build it as a campaign on a list that passed the 90% gate.` };
  const ids = to.filter((x) => !x.emails.length).map((x) => x.raw);
  const idNote = ids.length ? ` ${ids.length} recipient(s) are given without an email address (${ids.slice(0, 3).join(', ')}), so the opt-out and do-not-contact lists could not be checked for them: check them yourself before you say yes.` : '';
  const atCompany = all.filter((e) => isSuppressed({ emails: new Set(), domains: sup.domains }, e));
  if (atCompany.length) return { ok: true, why: `${atCompany.join(', ')} ${atCompany.length > 1 ? 'work' : 'works'} at a company on the do-not-contact list (a customer, an open deal, a rival or a partner): that company stays out of every list and campaign, and a single message there is only ever the person's own call.${idNote}` };
  return { ok: true, why: `No recipient with an address is on the opt-out or do-not-contact list.${idNote}` };
}
