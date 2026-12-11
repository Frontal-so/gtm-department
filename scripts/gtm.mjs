#!/usr/bin/env node
// One command line for the shared methods the skills call: the workspace, the
// agreements, the gates, the receipts and the stage order. Every command takes
// --root <folder> (default: the repo root) or --practice (the practice
// company), and --today YYYY-MM-DD to pin the date. On the practice company
// "today" defaults to the date its quarter is read as of (practice.json).
//
// Exit codes: 0 done; 1 the command could not run; 2 refused (a gate, an
// agreement or a stage requirement said no). Refusals say why in plain words.

import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, copyFileSync, statSync, appendFileSync } from 'node:fs';
import { join, resolve, basename, relative, isAbsolute, dirname } from 'node:path';
import { pathToFileURL } from 'node:url';
import { workspace, REPO, PRACTICE_ROOT } from './lib/paths.mjs';
import { today as todayOf, fmt, parseDate, daysBetween, addDays } from './lib/dates.mjs';
import { readCsv, writeCsv } from './lib/csv.mjs';
import { listGate, bounceGate, readGates, recordListGate, recordExport, recordCampaign, recordBounceGate, recordRestart, listState, statusesFor, pct, pctUp, MAX_VERIFICATION_AGE_DAYS } from './lib/gates.mjs';
import { STAGES, stageBySlug, canStart, recordAgreement, agreementHolds } from './lib/stage.mjs';
import { hashFile, readJson, writeJson, readText, PRACTICE_LABEL } from './lib/files.mjs';
import { DECISIONS, writeReceipt, recordDecision, decisionValues, isBlank } from './lib/receipts.mjs';
import { reviewPipeline, renderReview, limitsFrom, stagesFrom } from './lib/pipeline.mjs';
import { suppressed, isSuppressed, emailsIn, normEmail } from './lib/suppression.mjs';
import { gradeList, listRulesFor, renderScorecard } from './lib/grade.mjs';
import { replyRates as replyRatesOf, renderRates } from './lib/replies.mjs';
import { allowedFrom, checkDraft, openMarkers, renderCheck } from './lib/facts.mjs';
import { statusLines } from './lib/status.mjs';
import { segments as segmentsOf, renderSegments, scenarios as scenariosOf, renderScenarios, quarterOf } from './lib/market.mjs';
import { retros as retrosOf, renderRetros, experimentsRead, renderExperiments, sampleSize, detectable, variance as varianceOf, renderVariance, capacity as capacityOf, renderCapacity, readerScore, renderReader, metricValue } from './lib/reporting.mjs';

class Refusal extends Error {}

function parseArgs(argv) {
  const pos = [];
  const opt = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const key = a.slice(2);
      const next = argv[i + 1];
      if (next === undefined || next.startsWith('--')) opt[key] = true;
      else { opt[key] = next; i++; }
    } else pos.push(a);
  }
  return { pos, opt };
}

function rootOf(opt) {
  if (opt.practice) return PRACTICE_ROOT;
  if (typeof opt.root === 'string') return resolve(opt.root);
  return resolve(process.env.GTM_ROOT || REPO);
}

// --today, then GTM_TODAY, then (practice only) the date its quarter is read as of.
function today(ws, opt) {
  if (typeof opt.today === 'string') return todayOf(opt.today);
  if (!process.env.GTM_TODAY && ws.isPractice) {
    const asOf = readJson(join(ws.root, 'practice.json'), null)?.asOf;
    if (asOf) return todayOf(asOf);
  }
  return todayOf();
}

const out = (s = '') => process.stdout.write(s + '\n');
const rel = (ws, p) => relative(ws.root, p).split('\\').join('/');
const str = (v) => (typeof v === 'string' ? v : undefined);

function inRoot(ws, p) {
  return isAbsolute(p) ? p : resolve(ws.root, p);
}

function labelled(ws, value) {
  return ws.isPractice ? { label: PRACTICE_LABEL, ...value } : value;
}

// Refuses unless the stage's requirements hold (the same check as the guard).
function needStage(ws, slug, what) {
  const stage = stageBySlug(slug);
  const r = canStart(ws, slug, readGates(ws));
  if (!r.ok) throw new Refusal(`${what} is ${stage.name} work, which cannot start yet: ${r.reasons.join('; ')}.`);
}

// ---------------------------------------------------------------- commands

function doctor(ws) {
  const major = Number(process.versions.node.split('.')[0]);
  const lines = [];
  let ok = true;
  if (major >= 22) lines.push(`ok   Node ${process.versions.node} (the guard needs Node 22 or later)`);
  else { ok = false; lines.push(`FAIL Node ${process.versions.node}: install Node 22 or later. The guard and the scripts are built for Node 22 or later and not tested on older versions.`); }
  const settings = join(REPO, '.claude', 'settings.json');
  lines.push(existsSync(settings) ? 'ok   .claude/settings.json (the guard and the permission rules)' : 'FAIL .claude/settings.json is missing: the guard is off.');
  if (!existsSync(settings)) ok = false;
  for (const [label, p] of [['shared ground (gtm/)', ws.gtm], ['inputs (data/)', ws.data]]) {
    lines.push(existsSync(p) ? `ok   ${label}` : `todo ${label} not created yet: run node scripts/gtm.mjs init`);
  }
  lines.forEach((l) => out(l));
  if (!ok) throw new Refusal('Fix the lines marked FAIL before working with real data.');
}

function copyTree(from, to, made) {
  if (!existsSync(from)) return;
  for (const name of readdirSync(from)) {
    const src = join(from, name);
    const dst = join(to, name);
    if (statSync(src).isDirectory()) { copyTree(src, dst, made); continue; }
    if (existsSync(dst)) continue; // never overwrite the person's file
    mkdirSync(dirname(dst), { recursive: true });
    copyFileSync(src, dst);
    made.push(dst);
  }
}

function init(ws) {
  if (ws.isPractice) throw new Refusal('The practice company is already set up. init creates your own workspace at the repo root.');
  const made = [];
  copyTree(join(REPO, 'templates', 'gtm'), ws.gtm, made);
  copyTree(join(REPO, 'templates', 'data'), ws.data, made);
  for (const d of [ws.work, ws.receipts]) mkdirSync(d, { recursive: true });
  out(made.length ? `Created ${made.length} file(s):\n${made.map((f) => `  ${rel(ws, f)}`).join('\n')}` : 'Nothing to create: every template file already exists (none was overwritten).');
  out('Next: fill gtm/icp.md and gtm/metric-definitions.md with Market & ICP, then agree them (node scripts/gtm.mjs agree icp, then agree metrics).');
}

function status(ws) {
  for (const line of statusLines(ws)) out(line);
}

function agree(ws, what, opt) {
  if (!['icp', 'metrics'].includes(what)) throw new Error('Usage: agree icp | agree metrics [--by "<who>"]');
  const a = recordAgreement(ws, what, fmt(today(ws, opt)), str(opt.by));
  out(`Agreed ${what} on ${a.date} by ${a.by}. Any later edit to the file voids this agreement until you agree it again.`);
}

function requireStage(ws, slug, opt) {
  const stage = stageBySlug(slug);
  if (!stage) throw new Error(`Unknown stage "${slug}". Stages: ${STAGES.map((s) => s.slug).join(', ')}`);
  const r = canStart(ws, slug, readGates(ws), { skill: str(opt.skill) });
  if (!r.ok) throw new Refusal(`${stage.name} cannot start yet: ${r.reasons.join('; ')}.`);
  out(`${stage.name} can start: ${r.reasons.join('; ') || 'nothing to wait for'}.`);
}

function listGateCmd(ws, file, opt) {
  if (!file) throw new Error('Usage: list-gate <list.csv> [--name <list name>]');
  needStage(ws, 'lists-data', 'Gating a list');
  const abs = inRoot(ws, file);
  if (!existsSync(abs)) throw new Error(`No such list: ${file}`);
  const name = str(opt.name) || basename(abs).replace(/\.csv$/i, '');
  const d = today(ws, opt);
  const result = listGate(abs, d, { verifiedStatuses: statusesFor(ws) });
  recordListGate(ws, name, result, fmt(d));
  out(`List ${name}: ${result.verdict === 'pass' ? 'PASS' : 'REFUSED'}`);
  result.reasons.forEach((r) => out(`- ${r}`));
  if (result.verdict !== 'pass') throw new Refusal(`List ${name} does not go out: under 90% verified, or no verification data. Re-verify it and run the gate again, or prepare the incident for the person (node scripts/gtm.mjs incident --list ${name}).`);
}

function gradeOfFile(ws, abs, d) {
  const { header, records } = readCsv(abs);
  return gradeList(header, records, { rules: listRulesFor(ws), today: d, verifiedStatuses: statusesFor(ws) });
}

// List grade: the nine checks, a grade from A to F, the hard blocks; the
// scorecard goes to work/lists/<list>/scorecard.md. Below C or a hard block
// is a refusal, and export-list refuses the same list.
function gradeCmd(ws, target, opt) {
  if (!target) throw new Error('Usage: grade <list name or list.csv> [--name <list name>]');
  needStage(ws, 'lists-data', 'Grading a list');
  const rec = readGates(ws).lists[target];
  const abs = rec?.file ? resolve(ws.root, rec.file) : inRoot(ws, target);
  if (!existsSync(abs)) throw new Error(`No such list: ${target}`);
  const name = str(opt.name) || (rec ? target : basename(abs).replace(/\.csv$/i, ''));
  if (!/^[A-Za-z0-9._-]+$/.test(name)) throw new Error(`A list name uses letters, digits, dots, dashes and underscores only: "${name}".`);
  const d = today(ws, opt);
  const g = gradeOfFile(ws, abs, d);
  const file = join(ws.work, 'lists', name, 'scorecard.md');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, renderScorecard(name, rel(ws, abs), g, { practice: ws.isPractice, date: fmt(d) }));
  out(`List ${name}: grade ${g.grade} (${Math.round(g.avg)} of 100), ${g.scored} of 9 checks scored. Scorecard: ${rel(ws, file)}`);
  g.hardBlocks.forEach((x) => out(`- Hard block: ${x}`));
  if (g.blocked) throw new Refusal(`List ${name} does not go out: ${g.hardBlocks.length ? 'a hard block' : `grade ${g.grade} is below C`}. Fix the top issues in the scorecard and grade it again.`);
}

// The send-ready file: only rows with an email verified in the last 6 weeks,
// and never anyone on the opt-out or do-not-contact list.
function exportList(ws, name, opt) {
  if (!name) throw new Error('Usage: export-list <list name>');
  needStage(ws, 'lists-data', 'Exporting a list');
  const rec = readGates(ws).lists[name];
  const st = listState(rec, ws);
  if (!st.ok) throw new Refusal(`List ${name} is not exported: ${st.why}.`);
  const d = today(ws, opt);
  const g = gradeOfFile(ws, resolve(ws.root, rec.file), d);
  if (g.blocked) throw new Refusal(`List ${name} is not exported: ${g.hardBlocks[0] || `its List grade is ${g.grade}, below C`} (node scripts/gtm.mjs grade ${name} writes the scorecard).`);
  const statuses = statusesFor(ws);
  const sup = suppressed(ws);
  const { header, records } = readCsv(resolve(ws.root, rec.file));
  const dropped = { unverified: 0, suppressed: 0 };
  const keep = records.filter((r) => {
    const s = (r.verification_status || '').toLowerCase();
    const on = parseDate(r.verified_on);
    const age = on ? daysBetween(on, d) : null;
    const fresh = r.email && statuses.has(s) && age !== null && age >= 0 && age <= MAX_VERIFICATION_AGE_DAYS;
    if (!fresh) { dropped.unverified++; return false; }
    if (isSuppressed(sup, r.email)) { dropped.suppressed++; return false; }
    return true;
  });
  const file = join(ws.work, 'exports', `${name}.csv`);
  writeCsv(file, header, keep);
  recordExport(ws, name, file, keep.length, fmt(d));
  out(`Exported ${keep.length} of ${records.length} rows to ${rel(ws, file)}.`);
  out(`- Left out: ${dropped.unverified} not verified in the last ${MAX_VERIFICATION_AGE_DAYS} days or with no email; ${dropped.suppressed} on the opt-out or do-not-contact list.`);
}

const SAFE_STATES = new Set(['paused', 'draft']);

function campaignRecord(ws, id, opt) {
  if (!id || typeof opt.list !== 'string' || typeof opt.state !== 'string') throw new Error('Usage: campaign-record <campaign id> --list <list name> --state paused|draft [--name "<name in the sending tool>"] [--segment <segment>] [--rebuild]');
  if (!SAFE_STATES.has(opt.state.toLowerCase())) throw new Refusal(`A campaign is only ever built paused or as a draft, never "${opt.state}". Launching is the person's call, in the sending tool.`);
  needStage(ws, 'outbound', 'Building a campaign');
  const rec = readGates(ws).lists[opt.list];
  const st = listState(rec, ws);
  if (!st.ok) throw new Refusal(`Campaign ${id} is not built: list ${opt.list} is ${st.why}.`);
  const exp = rec.export;
  if (!exp?.file) throw new Refusal(`Campaign ${id} is not built: list ${opt.list} has no send-ready export yet (node scripts/gtm.mjs export-list ${opt.list}).`);
  const expAbs = resolve(ws.root, exp.file);
  if (hashFile(expAbs) !== exp.sha256) throw new Refusal(`Campaign ${id} is not built: the export ${exp.file} is missing or changed since export-list wrote it. Export the list again.`);
  if (!exp.rows) throw new Refusal(`Campaign ${id} is not built: the export ${exp.file} has no rows.`);
  const sup = suppressed(ws);
  const hits = emailsIn(readText(expAbs)).filter((e) => isSuppressed(sup, e));
  if (hits.length) throw new Refusal(`Campaign ${id} is not built: the export holds ${hits.length} address(es) now on the opt-out or do-not-contact list. Export the list again (they drop out).`);
  const fields = { list: opt.list, listSha256: rec.sha256, export: { file: exp.file, sha256: exp.sha256, rows: exp.rows }, state: opt.state.toLowerCase(), builtOn: fmt(today(ws, opt)), name: str(opt.name) || null, segment: str(opt.segment) || null };
  let c;
  try { c = recordCampaign(ws, id, fields, { rebuild: !!opt.rebuild }); } catch (e) { throw new Refusal(e.message); }
  out(`Campaign ${id} recorded as ${c.state} on list ${opt.list} (${exp.rows} rows from ${exp.file})${opt.rebuild ? `; bounce state kept: ${c.verdict}` : ''}.`);
  out('- Launching it is the person\'s call, in the sending tool. Any load or send for it is checked against this record by the guard.');
}

function bounceCheck(ws, file, opt) {
  if (!file || typeof opt.campaign !== 'string') throw new Error('Usage: bounce-check <daily counts.csv> --campaign <id>');
  const abs = inRoot(ws, file);
  if (!existsSync(abs)) throw new Error(`No such file: ${file}`);
  const d = today(ws, opt);
  const prev = readGates(ws).campaigns[opt.campaign];
  const result = bounceGate(abs, opt.campaign, { since: prev?.restartedOn || null, today: d });
  if (result.to && daysBetween(parseDate(result.to), d) > 7) result.reasons.push(`The latest counts end on ${result.to}, more than 7 days before today: no send for ${opt.campaign} is cleared until the counts run up to the last 7 days (a day with no sends is a row with 0 sent and 0 bounced).`);
  const rec = recordBounceGate(ws, result, fmt(d));
  out(`Campaign ${opt.campaign}: ${rec.verdict.toUpperCase()}`);
  result.reasons.forEach((r) => out(`- ${r}`));
  if (!prev?.builtOn) out(`- ${opt.campaign} was not built with campaign-record here: its counts are kept, and no load or send for it is cleared until it is recorded.`);
  if (rec.verdict === 'stop') {
    const rule = readJson(ws.standing, null)?.pauseOverFivePercent;
    const on = rule?.approved && !rule.revoked;
    out(on
      ? '- Your standing safety rule is on: pause this campaign in the sending tool now (the guard allows that one call), read its state back, then prepare the D04 receipt (node scripts/gtm.mjs incident --campaign ' + opt.campaign + '). Pause, limit or restart stays your call.'
      : '- No standing safety rule: ask the person to pause it in the sending tool, and prepare the D04 receipt (node scripts/gtm.mjs incident --campaign ' + opt.campaign + ').');
    throw new Refusal(`Campaign ${opt.campaign} is stopped for bounces over 5%. No send or resume goes through until the person runs: node scripts/gtm.mjs restart ${opt.campaign}`);
  }
  if (rec.verdict === 'unknown') throw new Refusal(`Campaign ${opt.campaign}'s counts cannot be read: it is not cleared to send until they are fixed.`);
}

function restart(ws, campaign, opt) {
  if (!campaign) throw new Error('Usage: restart <campaign id> [--limit <sends a day>]');
  let rec;
  try { rec = recordRestart(ws, campaign, fmt(today(ws, opt)), typeof opt.limit === 'string' ? Number(opt.limit) : null); } catch (e) { throw new Refusal(e.message); }
  out(`Campaign ${campaign} restarted on ${rec.restartedOn}${rec.dailyLimit ? `, limited to ${rec.dailyLimit} sends a day` : ''}. Bounces are now read from this date. Record why in its D04 receipt.`);
}

function standingRule(ws, action, opt) {
  const date = fmt(today(ws, opt));
  const st = readJson(ws.standing, {});
  delete st.label;
  if (action === 'approve') {
    if (typeof opt.by !== 'string' || !opt.by.trim()) throw new Error('Usage: standing-rule approve --by "<your name or role, in your words>"');
    st.pauseOverFivePercent = { approved: true, by: opt.by.trim(), date, revoked: null, rule: 'Pause a campaign through the connected sending tool once its bounce rate over the last 7 days passes 5%, then hand pause, limit or restart to me as a D04 receipt.' };
  } else if (action === 'revoke') {
    if (!st.pauseOverFivePercent) throw new Error('There is no standing rule to revoke.');
    st.pauseOverFivePercent.revoked = date;
  } else throw new Error('Usage: standing-rule approve --by "<who>" | standing-rule revoke');
  writeJson(ws.standing, labelled(ws, st));
  out(action === 'approve' ? `Standing safety rule on, approved by ${st.pauseOverFivePercent.by} on ${date}. Revoke it any time: node scripts/gtm.mjs standing-rule revoke` : `Standing safety rule revoked on ${date}. Every pause now asks you first.`);
}

function receipt(ws, specFile, opt) {
  if (!specFile) throw new Error('Usage: receipt <spec.json>  (fields: id, subject, whatChanged[], evidence[], known[], assumed[], options[], recommendation, owner, checkDate, inputs[], madeBy)');
  const spec = JSON.parse(readFileSync(inRoot(ws, specFile), 'utf8'));
  if (!DECISIONS[spec.id]) throw new Error(`Unknown decision id "${spec.id}" (D01 to D14).`);
  if (!spec.madeBy || !Array.isArray(spec.inputs) || spec.inputs.length === 0) throw new Error('A receipt names the skill that made it (madeBy) and its input files (inputs).');
  if ('decision' in spec) throw new Refusal('A receipt never carries a decision: that field is the person\'s.');
  const r = { ...spec, date: spec.date || fmt(today(ws, opt)), practice: ws.isPractice || spec.practice };
  const file = writeReceipt(ws, r);
  out(`Receipt written: ${rel(ws, file)} (your decision left blank; logged in gtm/decision-log.md).`);
}

function decide(ws, file, opt) {
  if (!file || typeof opt.decision !== 'string') throw new Error('Usage: decide <receipt.md> --decision "<what you decided>"');
  recordDecision(ws, inRoot(ws, file), opt.decision);
  out(`Recorded your decision in ${file} and the decision log.`);
}

// Opt-outs are added the same day and never removed by Claude Code.
function suppress(ws, email, opt) {
  const e = normEmail(email);
  if (!e || emailsIn(e)[0] !== e) throw new Error('Usage: suppress <email> [--reason "<why>"] [--channel email|phone|network|other]');
  const file = join(ws.data, 'suppression.csv');
  const header = ['email', 'company_domain', 'opted_out_on', 'channel', 'reason'];
  if (existsSync(file) && isSuppressed(suppressed(ws), e)) { out(`${e} is already on the opt-out or do-not-contact list. Nothing changed.`); return; }
  if (!existsSync(file)) writeCsv(file, header, []);
  const text = readFileSync(file, 'utf8');
  const row = { email: e, company_domain: e.split('@')[1], opted_out_on: fmt(today(ws, opt)), channel: str(opt.channel) || 'email', reason: str(opt.reason) || 'asked not to be contacted' };
  const line = header.map((h) => (/[",\n]/.test(row[h]) ? `"${row[h].replace(/"/g, '""')}"` : row[h])).join(',');
  appendFileSync(file, `${text.endsWith('\n') || text === '' ? '' : '\n'}${line}\n`);
  out(`Added ${e} to data/suppression.csv on ${row.opted_out_on}. Nobody on it is written to again; any campaign whose export holds the address is refused until the list is exported again.`);
}

// ---------------------------------------------------------------- D04

const INCIDENT_SOURCE = 'Frontal-so/gtm-ops-kit at e7bb0d3: the deliverability incident playbook (L20-24, L42, L44), the weekly rhythm (L20) and the list quality scorecard (L29)';

function codeClass(r) {
  const code = String(r.bounce_code || '').trim();
  const type = String(r.bounce_type || '').trim().toLowerCase();
  if (code === '5.1.1') return '5.1.1';
  if (/^5\.7\./.test(code) || type === 'policy') return '5.7.x';
  if (/^4\./.test(code) || type === 'soft') return 'soft';
  if (!code) return 'no code';
  return 'other hard';
}

function histogram(ws, c, id, inputs) {
  const file = join(ws.data, 'bounces.csv');
  if (!existsSync(file) || !c.from) return null;
  inputs.push(rel(ws, file));
  const from = parseDate(c.from);
  const to = parseDate(c.to);
  const h = { '5.1.1': 0, '5.7.x': 0, soft: 0, 'other hard': 0, 'no code': 0 };
  for (const r of readCsv(file).records) {
    if (r.campaign_id !== id) continue;
    const d = parseDate(r.date);
    if (!d || d < from || d > to) continue;
    h[codeClass(r)]++;
  }
  return h;
}

// The owner role the person named for a kind of work in gtm/decision-rights.md ("Work | Owner role"),
// or null while that row still reads "(yours to name)" or is missing.
function workOwner(ws, work) {
  const m = new RegExp(`^\\|\\s*${work}\\s*\\|\\s*([^|]*?)\\s*\\|`, 'mi').exec(readText(ws.decisionRights));
  const who = m ? m[1].trim() : '';
  return who && !/^\(.*\)$/.test(who) ? `${who} (${work.toLowerCase()}, in gtm/decision-rights.md)` : null;
}

// The latest inbox placement test on or before the day, from data/placement.csv, or null.
function latestPlacement(ws, d) {
  const file = join(ws.data, 'placement.csv');
  if (!existsSync(file)) return null;
  const rows = readCsv(file).records.filter((r) => { const t = parseDate(r.test_date); return t && t <= d; });
  rows.sort((a, b) => (a.test_date < b.test_date ? -1 : a.test_date > b.test_date ? 1 : 0));
  const r = rows[rows.length - 1];
  if (!r) return null;
  const seeds = Number(r.seeds), inbox = Number(r.inbox);
  return { file, row: r, share: Number.isFinite(seeds) && seeds > 0 && Number.isFinite(inbox) ? inbox / seeds : null };
}

function campaignIncident(ws, id, opt) {
  const g = readGates(ws);
  const c = g.campaigns[id];
  if (!c || !c.checkedOn) throw new Refusal(`No bounce reading for campaign ${id}: run node scripts/gtm.mjs bounce-check <daily counts.csv> --campaign ${id} first.`);
  const band = c.rate !== null && c.rate !== undefined && c.bounced * 50 >= c.sent; // 2% or more
  if (!['stop', 'unknown'].includes(c.verdict) && !band) throw new Refusal(`Campaign ${id} has no incident: ${c.bounced} bounces on ${c.sent} sends (${pctUp(c.rate)}) is under 2%.`);
  const d = today(ws, opt);
  const inputs = [rel(ws, ws.gates)];
  if (c.statsFile) inputs.push(c.statsFile);
  const l = c.list ? g.lists[c.list] : null;
  if (l?.file) inputs.push(l.file);
  const h = histogram(ws, c, id, inputs);
  const campaignsFile = join(ws.data, 'campaigns.csv');
  const row = existsSync(campaignsFile) ? readCsv(campaignsFile).records.find((r) => r.campaign_id === id) : null;
  if (row) inputs.push(rel(ws, campaignsFile));
  const rule = readJson(ws.standing, null)?.pauseOverFivePercent;
  const ruleOn = rule?.approved && !rule.revoked;
  const window = c.from ? `${c.from} to ${c.to}` : 'no dated counts';
  const counts = `${c.bounced} bounces on ${c.sent} sends from ${window} (${pctUp(c.rate)})`;

  const whatChanged = [];
  if (c.verdict === 'unknown') whatChanged.push(`Campaign ${id}'s counts could not be read on ${c.checkedOn}: it is not cleared to send until they are fixed.`);
  else if (c.verdict === 'stop') whatChanged.push(`Campaign ${id}'s bounces passed 5%: ${counts}, read on ${c.checkedOn}. It is stopped since ${c.stoppedSince}: no load, send or resume for it goes through until you restart it.`);
  else whatChanged.push(`Campaign ${id}'s bounces are in the 2 to 5% band: ${counts}, read on ${c.checkedOn}. The rule for this band is pause and re-verify; the 5% gate has not stopped it.`);

  const evidence = [`Daily counts: ${c.statsFile || 'the counts file'} as read on ${c.checkedOn}, the latest 7 days${c.restartedOn ? ` from the restart on ${c.restartedOn}` : ''} (${window}).`];
  if (l) evidence.push(`List ${c.list}: ${l.verified} of ${l.total} rows verified in the last 6 weeks (${pct(l.share)}) when gated on ${l.checkedOn}; ${l.stale} stale, ${l.missing} with no status or date, ${l.noEmail} with no email. ${listState(l, ws).ok ? 'Its file is unchanged since.' : `Now: ${listState(l, ws).why}.`}`);
  if (h) evidence.push(`Bounce codes in the window (data/bounces.csv): ${Object.entries(h).map(([k, v]) => `${k} ${v}`).join(', ')}.`);
  evidence.push(ruleOn
    ? `Standing safety rule: on (approved by ${rule.by} on ${rule.date}). The pause through the connected sending tool is allowed alone; read the campaign's state back in the tool and note it here.`
    : 'Standing safety rule: off. The person is asked to pause the campaign in the sending tool.');
  const pl = latestPlacement(ws, d);
  if (pl) {
    inputs.push(rel(ws, pl.file));
    evidence.push(pl.share === null
      ? `Latest placement test (data/placement.csv): ${pl.row.test_date}, ${pl.row.sender_group}; its seed counts could not be read.`
      : `Latest placement test (data/placement.csv): ${pl.row.test_date}, ${pl.row.sender_group}, ${pl.row.inbox} of ${pl.row.seeds} seeds in the inbox (${pct(pl.share)}), ${pl.row.spam} in spam${pl.share < 0.8 ? '; under 80%, a placement incident as well' : ''}.`);
  }

  const known = [`The counts and dates above, from the files named under Made from.`];
  const assumed = ['Every bounce type counts in the rate (the definition in gtm/metric-definitions.md).', 'The campaign\'s state in the sending tool: this receipt cannot see it.'];
  if (!pl) assumed.push('Inbox placement: no test on or before this day in data/placement.csv, so it is not known.');
  if (!h) assumed.push('The cause: no bounce codes were given (data/bounces.csv), so the tree below is not picked from codes.');
  else if (h['no code']) assumed.push(`${h['no code']} bounce(s) had no code: their cause is not known.`);

  const options = [
    `Pause: the campaign stays stopped. Re-verify its list and keep only verified rows; hard bounces go to data/do-not-contact.csv; for gateway policy bounces (5.7.x) take those rows out of the mixed send, since re-verifying will not help.`,
    `Limit: once fixed, restart at half the volume per mailbox for two weeks; after a total failure, restart at 25% of the volume with copy that already worked.`,
    `Restart: only after the fix, with node scripts/gtm.mjs restart ${id} (add --limit <sends a day> to cap it). Judge it after 7 days and 200 or more sends; it is recovered at bounces under 2% and inbox placement over 85%.`,
  ];

  let rec;
  const coded = h ? h['5.1.1'] + h['5.7.x'] + h.soft + h['other hard'] : 0;
  const mostly = (k) => coded > 0 && h[k] * 2 > coded;
  if (c.verdict === 'unknown') rec = 'Fix the counts first (each row a date, a campaign id and whole numbers); until then the campaign does not send. Then read the bounces again.';
  else if (c.rate > 0.10) rec = 'Over 10%: the list is poisoned. Keep the campaign stopped, re-verify the whole list and grade it again (List grade) before any restart.';
  else if (mostly('5.1.1')) rec = 'Mostly 5.1.1 (no such mailbox): the list is the cause. Keep it stopped, re-verify the list, keep only verified rows, grade it again, then decide on a limited restart.';
  else if (mostly('5.7.x')) rec = 'Mostly 5.7.x (refused by policy): a mail gateway is the cause. Re-verifying will not help: tag the gateway domains, take those rows out of the mixed send, then decide on a limited restart.';
  else if (mostly('soft')) rec = 'Mostly soft bounces: sender reputation is the cause. Check the list, then restart at half the volume for two weeks.';
  else if (c.verdict === 'stop') rec = h ? 'The codes are mixed: keep it stopped and re-verify the list first, then read the codes again after the fix.' : 'Keep it stopped and re-verify the list. Add the bounce codes (data/bounces.csv) so the cause can be picked before any restart.';
  else rec = '2 to 5%: pause it and re-verify the list before more sends (the gate has not stopped it).';

  const spec = {
    id: 'D04', subject: id, date: fmt(d), whatChanged, evidence, known, assumed, options,
    recommendation: `${rec} Rules: ${INCIDENT_SOURCE}.`,
    owner: workOwner(ws, 'List quality and sending') || (row?.owner ? `${row.owner} (the campaign's owner in data/campaigns.csv)` : null),
    checkDate: fmt(addDays(d, 7)),
    inputs, madeBy: 'deliverability, verify (node scripts/gtm.mjs incident)', practice: ws.isPractice,
  };
  return spec;
}

function listIncident(ws, name, opt) {
  const l = readGates(ws).lists[name];
  if (!l) throw new Refusal(`List ${name} has not been through the 90% gate: run list-gate first.`);
  const st = listState(l, ws);
  if (l.verdict === 'pass' && st.ok) throw new Refusal(`List ${name} has no incident: it passed the gate on ${l.checkedOn} (${pct(l.share)}) and is unchanged.`);
  const d = today(ws, opt);
  const toCheck = l.stale + l.missing;
  return {
    id: 'D04', subject: name, date: fmt(d),
    whatChanged: [l.verdict === 'pass' ? `List ${name} passed the gate on ${l.checkedOn}, but ${st.why}.` : `List ${name} failed the 90% gate on ${l.checkedOn}: ${l.verified} of ${l.total} rows verified in the last 6 weeks (${pct(l.share)}). Nothing from it loads or sends.`],
    evidence: [`Gate counts (work/state/gates.json, ${l.checkedOn}): ${l.verified} verified, ${l.stale} older than 6 weeks, ${l.missing} with no status or date, ${l.unverified} with a status that is not verified, ${l.noEmail} with no email.`],
    known: ['The counts above, computed from the list file as it was when gated.'],
    assumed: ['Why rows are unverified: the gate counts them; it cannot say whether the source is old, a verifier was not run, or the rows are bad.'],
    options: [
      `Pause: hold the list. Re-verify the ${toCheck} stale or unchecked row(s), move rows with no email to needs-data (Dedupe), and run the gate again.`,
      'Limit: not open for a list. Under 90% a list stops whatever its grade, so it is never sent in part.',
      `Restart: after re-verifying, node scripts/gtm.mjs list-gate ${l.file} --name ${name}; it goes out only at 90% or more.`,
    ],
    recommendation: `Hold it and re-verify the ${toCheck} stale or unchecked row(s) first; rows that come back unverified stay out. Rules: ${INCIDENT_SOURCE}.`,
    owner: workOwner(ws, 'List quality and sending'),
    checkDate: fmt(addDays(d, 7)),
    inputs: [rel(ws, ws.gates), l.file],
    madeBy: 'verify, data-age (node scripts/gtm.mjs incident)', practice: ws.isPractice,
  };
}

function incident(ws, opt) {
  const spec = typeof opt.campaign === 'string' ? campaignIncident(ws, opt.campaign, opt)
    : typeof opt.list === 'string' ? listIncident(ws, opt.list, opt)
    : null;
  if (!spec) throw new Error('Usage: incident --campaign <id> | incident --list <list name>');
  const file = writeReceipt(ws, spec);
  out(`D04 receipt written: ${rel(ws, file)} (pause, limit or restart is yours; the decision is left blank).`);
}

// ---------------------------------------------------------------- Deals

const NO_DEALS = `No deal data here, so nothing was reviewed and nothing was written. The Monday deal review reads deals one of two ways:
  1. Your CRM connector, attached to the scheduled task. The run uses its read tools only; the connector itself can write, so the guard asks before any CRM write, and an ask makes a cloud run wait: nothing is written while you are away.
  2. A private copy of this repo (a new private repository, never a public fork) holding your own data/deals.csv.
Never commit deals to a public fork. See docs/data-path.md.`;

// ---------------------------------------------------------------- replies

function replyRates(ws, opt) {
  needStage(ws, 'replies-meetings', 'Scoring replies');
  const d = today(ws, opt);
  const r = replyRatesOf(ws, d);
  const file = join(ws.work, 'replies-meetings', `${fmt(d)}_wednesday-scores.md`);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, renderRates(r, { practice: ws.isPractice }));
  out(`Reply scores as of ${fmt(d)} (${r.from} to ${r.to}): ${rel(ws, file)}`);
  for (const c of r.campaigns) out(`- ${c.id}: ${c.sent} sent, ${c.positive} positive, ${c.rate.toFixed(2)}% (${c.band})${c.flag ? `; PAUSE FLAG: ${c.reasons.join('; ')}` : ''}${c.day21ThisWeek ? `; day 21 on ${c.day21}` : ''}`);
  out(`- Positive first replies this week: ${r.positiveWeek}${r.closer ? ' (50 or more: a closer is needed)' : ''}. Waiting to be handled: ${r.queue.length}${r.queue.some((q) => q.overdue) ? ', some overdue' : ''}.`);
  if (r.problems.length) out(`- Problems in the labelled file: ${r.problems.length} (listed in the scores).`);
}

// Missing facts: every figure, quote and customer name in a draft must be in the
// person's own files or inside an open marker. Writes nothing; refuses (exit 2)
// while a claim is unbacked, and lists every open marker as a question.
function factsCheck(ws, target, opt) {
  if (!target) throw new Error('Usage: facts-check <draft.md> [--internal] [--also <file the person named>]');
  const abs = inRoot(ws, target);
  if (!existsSync(abs)) throw new Error(`No such draft: ${target}`);
  const also = typeof opt.also === 'string' ? [inRoot(ws, opt.also)] : [];
  const text = readFileSync(abs, 'utf8');
  const findings = checkDraft(text, allowedFrom(ws, { internal: Boolean(opt.internal), also }));
  out(renderCheck(rel(ws, abs), findings, openMarkers(text)));
  if (findings.length) throw new Refusal(`${rel(ws, abs)} states ${findings.length} figure(s), quote(s) or customer name(s) your facts do not hold. Confirm each into gtm/facts.md (with your yes), or mark it [ASK: ...], then check again.`);
}

function pipelineReview(ws, opt) {
  const d = today(ws, opt);
  // A review for a past date with no export named reads that date's snapshot when one was kept.
  const sameDay = join(ws.work, 'deals', 'snapshots', `${fmt(d)}_deals.csv`);
  const dealsFile = str(opt.deals) ? inRoot(ws, str(opt.deals)) : (typeof opt.today === 'string' && existsSync(sameDay) ? sameDay : inRoot(ws, 'data/deals.csv'));
  if (!existsSync(dealsFile)) throw new Refusal(NO_DEALS);
  const { records: deals } = readCsv(dealsFile);
  if (deals.length === 0) throw new Refusal(NO_DEALS);
  const inputs = [rel(ws, dealsFile)];
  const stagesFile = inRoot(ws, str(opt.stages) || 'data/stages.csv');
  const stages = existsSync(stagesFile) ? stagesFrom(readCsv(stagesFile).records) : new Map();
  if (existsSync(stagesFile)) inputs.push(rel(ws, stagesFile));
  const defs = readText(ws.metrics);
  if (defs) inputs.push(rel(ws, ws.metrics));
  const { limits, set } = limitsFrom(defs);
  const quota = typeof opt.quota === 'string' ? Number(opt.quota) : null;
  const snapDir = join(ws.work, 'deals', 'snapshots');
  const earlier = existsSync(snapDir) ? readdirSync(snapDir).filter((f) => /^\d{4}-\d{2}-\d{2}_deals\.csv$/.test(f) && f.slice(0, 10) < fmt(d)).sort() : [];
  const previous = earlier.length ? readCsv(join(snapDir, earlier[earlier.length - 1])).records : null;
  if (previous) inputs.push(`work/deals/snapshots/${earlier[earlier.length - 1]}`);
  const review = reviewPipeline(deals, { today: d, limits, set, stages, quota, previous });
  const probabilitiesGiven = review.weighted !== null;
  const text = renderReview(review, { practice: ws.isPractice, inputs, quotaGiven: quota !== null, probabilitiesGiven, previousGiven: !!previous });
  const summary = `${review.risk.red} Red, ${review.risk.yellow} Yellow, ${review.risk.green} Green. Which deals get help (D07) and the number you commit (D08) are yours.`;
  if (opt.print) {
    // A scheduled run: the review is the run's final message; no file is written.
    out(text);
    out(summary);
    return;
  }
  const file = join(ws.work, 'deals', `${fmt(d)}_pipeline-review.md`);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, text);
  writeCsv(join(snapDir, `${fmt(d)}_deals.csv`), Object.keys(deals[0]), deals);
  out(`Pipeline review written: ${rel(ws, file)}`);
  out(summary);
  if (opt.json) out(JSON.stringify(review));
}

// ---------------------------------------------------------------- Reporting & ops

// Writes a dated output under work/, or prints it with --print (a scheduled run writes no file).
function writeOut(ws, opt, parts, text) {
  if (opt.print) { out(text); return null; }
  const file = join(ws.work, ...parts);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, text);
  return file;
}

// Campaign retro, run daily: every campaign at day 21 today (or since a missed run), and the
// too-small reads of 7, 14 or more days ago that have sent since. A file is written when a read is due,
// and every Friday for the week's log. A page that exists is kept, never rewritten, so an outcome the
// person logged on it stays. --print reads no earlier page: it reads today's day 21 and re-reads only.
function retroCmd(ws, opt) {
  needStage(ws, 'reporting-ops', 'A campaign retro');
  const d = today(ws, opt);
  const dir = join(ws.work, 'reporting-ops', 'retros');
  const earlier = existsSync(dir) ? readdirSync(dir).filter((f) => /^\d{4}-\d{2}-\d{2}\.md$/.test(f) && f.slice(0, 10) < fmt(d)).sort() : [];
  const r = retrosOf(ws, d, { lastRun: earlier.length && !opt.print ? earlier[earlier.length - 1].slice(0, 10) : null });
  const due = r.entries.length > 0 || r.noSends.length > 0 || d.getUTCDay() === 5;
  const page = join(dir, `${fmt(d)}.md`);
  const kept = due && !opt.print && existsSync(page);
  const file = due && !kept ? writeOut(ws, opt, ['reporting-ops', 'retros', `${fmt(d)}.md`], renderRetros(r, { practice: ws.isPractice })) : null;
  if (file) out(`Retros as of ${fmt(d)}: ${rel(ws, file)}`);
  if (kept) out(`Kept: ${rel(ws, page)} exists already and is not rewritten, so any outcome logged on it stays. The reads below are today's.`);
  if (!r.entries.length) out(`- No campaign${r.noSends.length ? ' with sends' : ''} reaches day 21 today, and none is waiting on a re-read${due ? '' : ': no file written (Friday keeps the week\'s log)'}.`);
  for (const e of r.entries) out(`- ${e.id}: ${e.sent} sent, ${e.positive} positive, ${e.rate.toFixed(2)}%${e.ratio === null ? '' : `, ${e.ratio.toFixed(2)}x the baseline`}: ${e.call}${e.reread ? ' (re-read)' : ''}`);
  if (r.baseline.rate === null) out('- No baseline is set: figures only.');
  out('- Keep, stop or change is the person\'s call; log the outcome and why in the file.');
}

// Experiments and Test verdict: the register's checks and sizes, and the verdict of every test measured by today.
function experimentsCmd(ws, opt) {
  needStage(ws, 'reporting-ops', 'Reading tests');
  const d = today(ws, opt);
  const r = experimentsRead(ws, d);
  const file = writeOut(ws, opt, ['reporting-ops', 'experiments', `${fmt(d)}.md`], renderExperiments(r, { practice: ws.isPractice }));
  if (file) out(`Tests as of ${fmt(d)}: ${rel(ws, file)}`);
  if (!r.tests.length) out('- No test is registered in data/experiments.csv.');
  for (const t of r.tests) out(`- ${t.experiment_id}: ${t.state}${t.result ? `; verdict: ${t.result.verdict}${t.result.lift === null ? '' : ` (lift ${t.result.lift.toFixed(1)}%)`}` : ''}${t.checks.length ? `; ${t.checks.length} check(s) to read` : ''}`);
}

// The honest size of a test, from your own rate (percentages in, sends per arm out). Writes nothing.
function sampleSizeCmd(ws, opt) {
  const base = Number(opt.base);
  const usage = 'Usage: sample-size --base <your positive reply rate, %> [--target <%> | --lift <%>] [--per-arm <sends>]';
  if (!(base > 0 && base < 100)) throw new Error(usage);
  const target = typeof opt.target === 'string' ? Number(opt.target) : typeof opt.lift === 'string' ? base * (1 + Number(opt.lift) / 100) : null;
  if (target !== null && !(target > 0 && target < 100)) throw new Error(usage);
  const sz = (n) => (Number.isFinite(n) ? `about ${n.toLocaleString('en-GB')}` : 'no size');
  out('Sends per arm for a two-proportion test at 80% power, two-sided 0.05 (Frontal\'s experiment settings).');
  if (target !== null) out(`- From ${base}% to ${target.toFixed(2)}%: ${sz(sampleSize(base / 100, target / 100))} sends per arm.`);
  else for (const k of [1.2, 1.5, 2]) out(`- From ${base}% to ${(base * k).toFixed(2)}% (${k}x): ${sz(sampleSize(base / 100, (base * k) / 100))} sends per arm.`);
  if (typeof opt['per-arm'] === 'string') {
    const n = Number(opt['per-arm']);
    const p = detectable(base / 100, n);
    out(p === null ? `- At ${n} sends per arm no rise from ${base}% can show.` : `- At ${n} sends per arm only a rise from ${base}% to about ${(100 * p).toFixed(2)}% (${(p / (base / 100)).toFixed(2)}x) or more can show.`);
    if (n < 500) out('- Under 500 per arm, whatever happens is an observation, never a learning.');
  }
}

// The monthly variance (D12): plan against actual per segment and line, and what was logged in the period.
function varianceCmd(ws, opt) {
  needStage(ws, 'reporting-ops', 'The variance review');
  const d = today(ws, opt);
  const period = str(opt.month) || str(opt.quarter) || fmt(d).slice(0, 7);
  const v = varianceOf(ws, period, d);
  const file = writeOut(ws, opt, ['reporting-ops', 'variance', `${period}.md`], renderVariance(v, { practice: ws.isPractice }));
  if (file) out(`Variance for ${period} as of ${fmt(d)}: ${rel(ws, file)}`);
  const gaps = v.rows.filter((r) => r.gap);
  const needed = v.rows.filter((r) => r.plan === null);
  out(`- ${gaps.length} gap(s) between plan and actual${v.material ? ` (material variance ${v.material})` : ' (no material variance set: all listed)'}; ${needed.length} line(s) with no plan number (DATA NEEDED); ${v.logged.length} logged entr${v.logged.length === 1 ? 'y' : 'ies'} in the period.`);
  out('- What to correct is the person\'s call (D12).');
}

// The monthly segment review (D01): per segment, the quarter to the month's end, against the all-segment rate.
function segmentsCmd(ws, opt) {
  needStage(ws, 'market-icp', 'The segment review');
  const d = today(ws, opt);
  const month = str(opt.month) || fmt(d).slice(0, 7);
  const dealsFile = str(opt.deals) ? inRoot(ws, opt.deals) : null;
  if (dealsFile && !existsSync(dealsFile)) throw new Error(`No such file: ${opt.deals}`);
  const s = segmentsOf(ws, { month, from: str(opt.from), asOf: d, dealsFile });
  const file = writeOut(ws, opt, ['market-icp', 'segments', `${month}.md`], renderSegments(s, { practice: ws.isPractice, dealsLabel: dealsFile ? rel(ws, dealsFile) : 'data/deals.csv' }));
  if (file) out(`Segment review for ${s.from} to ${s.to}: ${rel(ws, file)}`);
  out(`- Baseline ${s.baseline.rate === null ? 'not set: figures only' : `${s.baseline.rate}%`}; all segments ${s.allRate.toFixed(2)}% (${s.totalPositive} on ${s.totalSends} sends).`);
  for (const r of s.rows) out(`- ${r.segment}: ${r.sends} sends, ${r.sends ? `${r.rate.toFixed(2)}%` : 'no rate'}; ${r.text}`);
  out('- Expand, hold or drop is the person\'s call (D01).');
}

// The quarter's plan (D02): Account math's chain on low, base and high rate sets from your own periods.
function scenariosCmd(ws, opt) {
  needStage(ws, 'market-icp', 'The quarter\'s scenarios');
  const d = today(ws, opt);
  const period = str(opt.period) || quarterOf(d);
  const dv = str(opt['deal-value']) ? Number(String(opt['deal-value']).replace(/,/g, '')) : null;
  if (dv !== null && !(dv > 0)) throw new Error('--deal-value must be a positive amount.');
  const s = scenariosOf(ws, { period, asOf: d, dealValue: dv });
  const file = writeOut(ws, opt, ['market-icp', 'scenarios', `${period}.md`], renderScenarios(s, { practice: ws.isPractice }));
  if (file) out(`Three scenarios for ${period} as of ${fmt(d)}: ${rel(ws, file)}`);
  for (const k of ['low', 'base', 'high']) {
    const sc = s.scenarios[k];
    out(sc ? `- ${sc.name}: ${sc.deals} deals, about ${sc.accounts} accounts${s.onHandTotal !== null ? ` against ${s.onHandTotal} on hand` : ''}` : `- ${k}: blank (one period of rates only: you give it)`);
  }
  out('- The quarter\'s plan is the person\'s call (D02).');
}

const prevQuarter = (d) => { const y = d.getUTCFullYear(); const q = Math.floor(d.getUTCMonth() / 3) + 1; return q === 1 ? `${y - 1}-Q4` : `${y}-Q${q - 1}`; };

// The quarterly capacity read (D13): attainment per rep and quarter, ranges, and next quarter's coverage.
function capacityCmd(ws, opt) {
  needStage(ws, 'reporting-ops', 'The capacity review');
  const d = today(ws, opt);
  const quarter = str(opt.quarter) || prevQuarter(d);
  const c = capacityOf(ws, quarter, d);
  const file = writeOut(ws, opt, ['reporting-ops', 'capacity', `${quarter}.md`], renderCapacity(c, { practice: ws.isPractice }));
  if (file) out(`Capacity for ${quarter} as of ${fmt(d)}: ${rel(ws, file)}`);
  out(`- ${c.cells.length} rep-quarter(s) from ${c.periods[0] || 'none'} to ${quarter}; ${c.bands.length ? `${c.bands.length} tenure band(s)` : 'no tenure bands set: each rep on their own'}; next quarter quotas given for ${c.coverage.filter((x) => x.quota !== null).length} of ${c.coverage.length} rep(s).`);
  out('- Hiring and quotas are the person\'s call (D13). No headcount or quota is proposed.');
}

// Reader test: your hand labels against one or two runs of the reader. Writes the scores; decides nothing.
function readerScoreCmd(ws, opt) {
  const usage = 'Usage: reader-score --predictions <run 1.csv>[,<run 2.csv>] [--labels data/reader-labels.csv]';
  const files = String(typeof opt.predictions === 'string' ? opt.predictions : '').split(',').map((x) => x.trim()).filter(Boolean);
  if (!files.length || files.length > 2) throw new Error(usage);
  const labelsFile = inRoot(ws, str(opt.labels) || 'data/reader-labels.csv');
  if (!existsSync(labelsFile)) throw new Refusal(`${rel(ws, labelsFile)} does not exist: label the records by hand first (at least 100).`);
  const labels = readCsv(labelsFile);
  for (const col of ['record_id', 'human_signals', 'labelled_by']) if (!labels.header.includes(col)) throw new Error(`${rel(ws, labelsFile)} has no ${col} column.`);
  const unlabelled = labels.records.filter((r) => !String(r.labelled_by || '').trim());
  if (unlabelled.length) throw new Refusal(`${unlabelled.length} row(s) in ${rel(ws, labelsFile)} have no labelled_by: every label is made by a person, by hand, and says who.`);
  const runs = files.map((f) => {
    const abs = inRoot(ws, f);
    if (!existsSync(abs)) throw new Error(`No such file: ${f}`);
    const p = readCsv(abs);
    for (const col of ['record_id', 'predicted_signals']) if (!p.header.includes(col)) throw new Error(`${f} has no ${col} column.`);
    return { name: basename(abs, '.csv'), file: rel(ws, abs), score: readerScore(labels.records, p.records) };
  });
  const d = today(ws, opt);
  const text = renderReader({ date: fmt(d), labelsFile: rel(ws, labelsFile), runs, agreement: metricValue(readText(ws.metrics), 'reader_agreement') }, { practice: ws.isPractice });
  const file = writeOut(ws, opt, ['reporting-ops', 'reader-test', `${fmt(d)}.md`], text);
  if (file) out(`Reader test as of ${fmt(d)}: ${rel(ws, file)}`);
  for (const r of runs) out(`- ${r.name}: exact ${r.score.exact.toFixed(1)}%, precision ${r.score.precision.toFixed(1)}%, recall ${r.score.recall.toFixed(1)}% on ${r.score.scored} of ${r.score.labels} labels`);
  if (labels.records.length < 100) out('- Under 100 labels: the reader stays unverified on your list.');
}

// ---------------------------------------------------------------- main

const COMMANDS = {
  doctor: (ws) => doctor(ws),
  init: (ws) => init(ws),
  status: (ws) => status(ws),
  agree: (ws, p, o) => agree(ws, p[0], o),
  require: (ws, p, o) => requireStage(ws, p[0], o),
  'list-gate': (ws, p, o) => listGateCmd(ws, p[0], o),
  grade: (ws, p, o) => gradeCmd(ws, p[0], o),
  'export-list': (ws, p, o) => exportList(ws, p[0], o),
  'campaign-record': (ws, p, o) => campaignRecord(ws, p[0], o),
  'bounce-check': (ws, p, o) => bounceCheck(ws, p[0], o),
  restart: (ws, p, o) => restart(ws, p[0], o),
  'standing-rule': (ws, p, o) => standingRule(ws, p[0], o),
  incident: (ws, p, o) => incident(ws, o),
  suppress: (ws, p, o) => suppress(ws, p[0], o),
  segments: (ws, p, o) => segmentsCmd(ws, o),
  scenarios: (ws, p, o) => scenariosCmd(ws, o),
  receipt: (ws, p, o) => receipt(ws, p[0], o),
  decide: (ws, p, o) => decide(ws, p[0], o),
  'pipeline-review': (ws, p, o) => pipelineReview(ws, o),
  'reply-rates': (ws, p, o) => replyRates(ws, o),
  'facts-check': (ws, p, o) => factsCheck(ws, p[0], o),
  retro: (ws, p, o) => retroCmd(ws, o),
  experiments: (ws, p, o) => experimentsCmd(ws, o),
  'sample-size': (ws, p, o) => sampleSizeCmd(ws, o),
  variance: (ws, p, o) => varianceCmd(ws, o),
  capacity: (ws, p, o) => capacityCmd(ws, o),
  'reader-score': (ws, p, o) => readerScoreCmd(ws, o),
};

export function main(argv) {
  const [cmd, ...rest] = argv;
  if (!cmd || !COMMANDS[cmd]) {
    out(`Usage: node scripts/gtm.mjs <command> [--root <folder> | --practice] [--today YYYY-MM-DD]\nCommands: ${Object.keys(COMMANDS).join(', ')}`);
    return cmd ? 1 : 0;
  }
  const { pos, opt } = parseArgs(rest);
  try {
    COMMANDS[cmd](workspace(rootOf(opt)), pos, opt);
    return 0;
  } catch (e) {
    process.stderr.write(`${e instanceof Refusal ? 'Refused' : 'Error'}: ${e.message}\n`);
    return e instanceof Refusal ? 2 : 1;
  }
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  process.exitCode = main(process.argv.slice(2));
}
