// Reporting & ops calculators: the day-21 retro, test sizing and verdicts, the monthly variance
// against the plan, the quarterly capacity ranges, and the reader test's scores.
// Method: Frontal's gtm-ops-kit at e7bb0d3 (playbooks/weekly-rhythm.md, experiment-design.md and
// positive-reply-scoring.md) and signal-engine at 85db8cb (evals/agreement.py), in this repo's own
// words. The variance and capacity tables are this repo's arithmetic: no Frontal source gives a
// variance method, a ramp curve or an attainment benchmark, so none is used.

import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { readCsv } from './csv.mjs';
import { parseDate, fmt, addDays, daysBetween } from './dates.mjs';
import { readText } from './files.mjs';
import { readFirstReplies, POSITIVE, NOT_REPLIES, SAMPLE_FLOOR, band, pct } from './replies.mjs';

export const KEEP_AT = 2; // 2.00x the baseline or more keeps
export const STOP_UNDER = 0.5; // under 0.50x stops; exactly 0.50x is the middle
export const ADOPT_AT = 20; // 20% lift or more, at high confidence, adopts
export const REPEAT_AT = 10; // 10% to under 20% repeats on fresh contacts
export const CIRCUIT_SENDS = 200; // total replies under 1% after 200 sends: the setup is broken
export const READER_MIN = 100; // labels before the reader is trusted on your list
const Z_ALPHA = 1.959964; // two-sided 0.05
const Z_POWER = 0.841621; // 80% power
const EPS = 1e-9;
export const TOO_SMALL = 'insufficient sample, read again next week';

const lower = (s) => String(s ?? '').trim().toLowerCase();
const num = (s) => { const t = String(s ?? '').replace(/,/g, '').replace(/%$/, '').trim(); return t === '' ? NaN : Number(t); };
const dayOf = (s) => String(s || '').slice(0, 10);
const f2 = (n) => (Number.isFinite(n) ? n.toFixed(2) : 'n/a');
// A ratio printed so it never looks like the edge it missed (0.4992 is not "0.50").
const rx = (r) => { const t = r.toFixed(2); return (t === '0.50' && r < STOP_UNDER - EPS) || (t === '2.00' && r < KEEP_AT - EPS) ? r.toFixed(3) : t; };
const money = (n) => Math.round(n).toLocaleString('en-GB');

// ---------------------------------------------------------------- metric definitions

// The value of a `- key: value` line; '' when the line is missing, blank, "(blank ...)", "(to fill ...)" or "none yet".
export function metricValue(text, key) {
  const m = new RegExp(`^\\s*[-*]?\\s*\`?${key}\`?\\s*:\\s*(.*)$`, 'm').exec(String(text || ''));
  if (!m) return '';
  const v = m[1].trim();
  if (!v || v.startsWith('(') || /^none yet/i.test(v)) return '';
  return v;
}

export function baselineOf(text) {
  const raw = metricValue(text, 'baseline_positive_reply_rate');
  const rate = num(raw);
  const from = metricValue(text, 'baseline_from');
  const m = /([\d,]+)\s+sends/.exec(from);
  return {
    rate: Number.isFinite(rate) && rate > 0 ? rate : null,
    setOn: metricValue(text, 'baseline_set_on'),
    from,
    sends: m ? num(m[1]) : null,
  };
}

function baselineLines(b) {
  if (b.rate === null) return ['No baseline is set in `gtm/metric-definitions.md` (`baseline_positive_reply_rate`). The figures are shown and nothing is recommended until you set one: run one campaign for three weeks, and its positive reply rate is your baseline.'];
  const L = [`Baseline: ${b.rate}% positive reply rate${b.setOn ? `, set on ${b.setOn}` : ''}${b.from ? ` (${b.from})` : ''}, from \`gtm/metric-definitions.md\`.`];
  if (b.sends === null) L.push('The baseline does not say how many sends it rests on: add the count to `baseline_from`, because a baseline on under 500 sends is itself a read, not a fact.');
  else if (b.sends < SAMPLE_FLOOR) L.push(`**The baseline rests on ${b.sends} sends, under 500: it is itself a read, not a fact.** Every ratio below inherits that.`);
  return L;
}

// ---------------------------------------------------------------- shared reads

function load(ws) {
  const file = (f) => join(ws.data, f);
  if (!existsSync(file('sends.csv'))) throw new Error('data/sends.csv is missing: every rate needs the sends per day and campaign.');
  const sends = readCsv(file('sends.csv')).records;
  const campaigns = existsSync(file('campaigns.csv')) ? readCsv(file('campaigns.csv')).records : [];
  const experiments = existsSync(file('experiments.csv')) ? readCsv(file('experiments.csv')).records : [];
  const { rows: replies, problems } = readFirstReplies(ws);
  return { sends, campaigns, experiments, replies, problems, defs: readText(ws.metrics) };
}

function sentBetween(sends, id, to, from = '') {
  let sent = 0;
  let bounced = 0;
  for (const r of sends) if (r.campaign_id === id && r.date <= to && r.date > from) { sent += Number(r.sent) || 0; bounced += Number(r.bounced) || 0; }
  return { sent, bounced };
}

function repliesBetween(replies, id, to, from = '') {
  const mine = replies.filter((r) => r.campaign_id === id && dayOf(r.received_at) <= to && dayOf(r.received_at) > from);
  return { positive: mine.filter((r) => POSITIVE.has(r.counted)).length, replied: mine.filter((r) => !NOT_REPLIES.has(r.counted)).length };
}

// ---------------------------------------------------------------- the day-21 retro

// The call at a retro. Under 500 sends nothing is decided; without a baseline nothing is recommended.
export function retroCall({ sent, rate, baseline, ended = false }) {
  if (sent < SAMPLE_FLOOR) {
    return ended
      ? { call: 'too small', ratio: null, text: `Insufficient sample (${sent} sends, under 500), and nothing was sent in the last 7 days: the figures stay a read. No keep or stop call can be made on them. If it sends again, it is read again on the next of day 28, 35 and on.` }
      : { call: 'too small', ratio: null, text: `Insufficient sample (${sent} sends, under 500), read again next week.` };
  }
  if (!baseline) return { call: 'no baseline', ratio: null, text: 'No baseline set: figures only, no recommendation.' };
  const ratio = rate / baseline;
  if (ratio >= KEEP_AT - EPS) return { call: 'keep', ratio, text: `Keep, and consider scaling: ${rx(ratio)}x your baseline (2x or more keeps).` };
  if (ratio < STOP_UNDER - EPS) return { call: 'stop', ratio, text: `Stop: ${rx(ratio)}x your baseline (under 50% stops).` };
  return { call: 'change', ratio, text: `Test one change: ${rx(ratio)}x your baseline, between 50% and 2x. Plan one single-variable test through Experiments.` };
}

function bandClash(call, rate) {
  if (call === 'keep' && rate < 1) return 'The ratio says keep but the absolute rate is under 1%: the ratio and the band disagree, so the call is yours.';
  if (call === 'stop' && rate >= 2) return 'The ratio says stop but the absolute rate is 2% or more: the ratio and the band disagree, so the call is yours.';
  return '';
}

// The day-21 retro runs every day. A campaign's first read is on its day 21 (day 1 is the launch
// date, so day 21 is launch + 20), on its first 21 days of figures; when a run was missed, the next
// run within 7 days (day 21 exactly 7 days back included) reads it, still on its first 21 days.
// A campaign read on too small a sample is
// read again on day 28, 35 and on, each time it sent in the 7 days since (a paused campaign that
// restarts is read again; one that stays stopped is not).
// opts.lastRun: the date of the latest earlier retro file, if any. Without one (a cloud run, or
// --print) only today's day 21 and today's re-reads are read.
export function retros(ws, asOf, opts = {}) {
  const F = fmt(asOf);
  const F7 = fmt(addDays(asOf, -7));
  const yesterday = fmt(addDays(asOf, -1));
  const lastRun = opts.lastRun && opts.lastRun < F ? opts.lastRun : yesterday;
  const firstAfter = lastRun >= F7 ? lastRun : fmt(addDays(asOf, -8));
  const ctx = load(ws);
  const base = baselineOf(ctx.defs);
  const entries = [];
  const noSends = [];
  for (const c of ctx.campaigns) {
    const launch = parseDate(c.launch_date);
    if (!launch) continue;
    const id = c.campaign_id;
    const d21 = addDays(launch, 20);
    const day21 = fmt(d21);
    if (day21 > F) continue;
    const first = day21 > firstAfter;
    const sinceDay21 = daysBetween(d21, asOf);
    if (!ctx.sends.some((r) => r.campaign_id === id && Number(r.sent) > 0)) {
      if (first) noSends.push({ id, name: c.name, channel: c.channel, day21 });
      continue;
    }
    // A re-read: 7, 14 or more days after day 21, the last read was under 500 sends, and it sent since.
    const s7 = sentBetween(ctx.sends, id, F7).sent;
    const sNow = sentBetween(ctx.sends, id, F).sent;
    const reread = !first && sinceDay21 > 0 && sinceDay21 % 7 === 0 && s7 < SAMPLE_FLOOR && sNow > s7;
    if (!first && !reread) continue;
    const through = first ? day21 : F;
    const { sent, bounced } = sentBetween(ctx.sends, id, through);
    const { positive, replied } = repliesBetween(ctx.replies, id, through);
    const rate = pct(positive, sent);
    const ended = sent === sentBetween(ctx.sends, id, fmt(addDays(parseDate(through), -7))).sent;
    const verdict = retroCall({ sent, rate, baseline: base.rate, ended });
    const test = ctx.experiments.find((x) => x.control_campaign_id === id || x.variant_campaign_id === id);
    entries.push({
      id, name: c.name || '', segment: c.segment || '', owner: c.owner || '', launch: c.launch_date, day21, through, day: daysBetween(launch, asOf) + 1,
      reread, sent, bounced, positive, replied, rate, band: band(rate, sent), ...verdict, clash: verdict.ratio === null ? '' : bandClash(verdict.call, rate),
      test: test ? { id: test.experiment_id, arm: test.control_campaign_id === id ? 'control' : 'variant' } : null,
    });
  }
  return { date: F, from: fmt(addDays(parseDate(firstAfter), 1)), baseline: base, entries, noSends, problems: ctx.problems };
}

const CHANGE_ORDER = 'list and segment, then the offer, the subject line, the opening, the call to action, the timing, the length';

export function renderRetros(r, { practice } = {}) {
  const L = [`# Campaign retros, ${r.date}`, ''];
  if (practice) L.push('> Practice company: fictional practice data. Not a result, not a benchmark.', '');
  L.push(`Made by \`node scripts/gtm.mjs retro\` (Campaign retro) from \`data/campaigns.csv\`, \`data/sends.csv\`, \`work/replies-meetings/first-replies.csv\` (first replies only) and \`gtm/metric-definitions.md\`. It covers every campaign whose day 21 falls ${r.from === r.date ? `on ${r.date}` : `between ${r.from} and ${r.date} (the days since the last retro page, so a missed run is caught up)`}, read on its first 21 days, and any campaign read 7 days ago on under 500 sends that has sent since, read on its figures to ${r.date}.`, '');
  L.push(...baselineLines(r.baseline), '');
  L.push('Positive reply rate = first replies labelled interested, soft or referral, over all sends. At 500 sends or more: 2x your baseline or more keeps, under 50% stops, anything between gets one single-variable test. Under 500 sends the figures are recorded and nothing is decided.', '');
  if (!r.entries.length) {
    const friday = parseDate(r.date).getUTCDay() === 5;
    L.push(`No campaign${r.noSends.length ? ' with sends' : ''} reaches day 21 ${r.from === r.date ? 'today' : `between ${r.from} and ${r.date}`}, and none is waiting on a re-read.${friday ? ' This entry is kept so the week has its Friday log.' : ''}`);
  } else {
    L.push('| Campaign | Segment | Day 21 | Read on | Sent | Positive | Positive reply rate | Band | Ratio to baseline | Recommendation |', '|---|---|---|---|---|---|---|---|---|---|');
    for (const e of r.entries) L.push(`| ${e.id} | ${e.segment} | ${e.day21} | day ${e.day}${e.reread ? ' (re-read)' : ''} | ${e.sent} | ${e.positive} | ${f2(e.rate)}% | ${e.band} | ${e.ratio === null ? 'n/a' : `${rx(e.ratio)}x`} | ${e.call} |`);
    for (const e of r.entries) {
      L.push('', `## ${e.id}: ${e.name}`, '');
      L.push(`- Launched ${e.launch}; day 21 on ${e.day21}; read on ${r.date} (day ${e.day})${e.reread ? ', a re-read: last week it had under 500 sends' : ''}.`);
      L.push(`- Figures to ${e.through}${e.reread ? '' : ', its first 21 days'}.`);
      L.push(`- Sent ${e.sent} (bounced ${e.bounced}); first replies ${e.replied} (out-of-office and bounce messages left out); positive ${e.positive}; positive reply rate ${f2(e.rate)}%.`);
      L.push(`- Band, for information: ${e.band}.`);
      L.push(`- Recommendation: ${e.text}`);
      if (e.clash) L.push(`- ${e.clash}`);
      if (e.call === 'change') L.push(`- The one change: pick one variable, in this order (${CHANGE_ORDER}), never a later one while an earlier one is broken, and register it with Experiments before it launches.`);
      if (e.test) L.push(`- ${e.id} is the ${e.test.arm} arm of test ${e.test.id}: the test itself is judged by Test verdict, on its registered measurement date.`);
      L.push(`- Owner: ${e.owner || '(yours to name)'}`);
      L.push('- Your outcome, and why: (blank: yours to fill; a retro with no logged outcome does not count)');
    }
  }
  if (r.noSends.length) {
    L.push('', '## No sends recorded', '');
    for (const n of r.noSends) L.push(`- ${n.id} (${n.name}, channel ${n.channel || 'not stated'}) reaches day 21 on ${n.day21} but has no rows in \`data/sends.csv\`: a positive reply rate needs sends, so it has no retro here.`);
  }
  if (r.problems.length) { L.push('', '## Problems in the labelled file', ''); for (const p of r.problems) L.push(`- ${p}`); }
  return `${L.join('\n')}\n`;
}

// ---------------------------------------------------------------- sizing and verdicts

// Sends per arm for a two-proportion test at 80% power and two-sided 0.05 (rates as fractions).
export function sampleSize(p1, p2) {
  if (!(p1 > 0 && p1 < 1 && p2 > 0 && p2 < 1) || Math.abs(p1 - p2) < EPS) return Infinity;
  const z = Z_ALPHA + Z_POWER;
  return Math.ceil((z * z * (p1 * (1 - p1) + p2 * (1 - p2))) / ((p1 - p2) ** 2));
}

// The smallest higher rate that n sends per arm can tell apart from p1, or null.
export function detectable(p1, n) {
  if (!(p1 > 0 && p1 < 1 && n > 0)) return null;
  let lo = p1;
  let hi = 0.999;
  if (sampleSize(p1, hi) > n) return null;
  for (let i = 0; i < 80; i++) { const mid = (lo + hi) / 2; if (sampleSize(p1, mid) <= n) hi = mid; else lo = mid; }
  return hi;
}

export function liftOf(rc, rv) { return rc > 0 ? (100 * (rv - rc)) / rc : null; }

// The verdict for a measured test. arms: { c: {sent, bounced, positive, replied}, v: {...} }
export function verdictOf({ type, registeredOn, launchDate, c, v }) {
  const reasons = [];
  if (registeredOn && launchDate && registeredOn > launchDate) return { verdict: 'no verdict', lift: null, reasons: ['registered after its launch: the criteria were not written before the data came in'] };
  const bc = pct(c.bounced, c.sent);
  const bv = pct(v.bounced, v.sent);
  if (bc > 0 && bv > 0 && Math.max(bc, bv) >= 2 * Math.min(bc, bv) - EPS) return { verdict: 'void', lift: null, reasons: [`one arm bounced at twice the other's rate or more (${f2(bc)}% against ${f2(bv)}%): the lists were not equivalent`] };
  const withheld = (bc === 0) !== (bv === 0) ? `one arm has no bounces and the other ${f2(Math.max(bc, bv))}%: no rule covers this, so whether the lists were equivalent is your call` : '';
  for (const [name, a] of [['control', c], ['variant', v]]) {
    if (a.sent >= CIRCUIT_SENDS && pct(a.replied, a.sent) < 1) reasons.push(`the ${name} has total replies of ${f2(pct(a.replied, a.sent))}% after ${a.sent} sends, under 1%: the setup is broken and both arms lose`);
  }
  if (reasons.length) return { verdict: 'no verdict', lift: null, reasons };
  const rc = pct(c.positive, c.sent) / 100;
  const rv = pct(v.positive, v.sent) / 100;
  const lift = liftOf(rc, rv);
  if (withheld) return { verdict: 'your call first', lift, reasons: [withheld] };
  if (lower(type) === 'combined') return { verdict: 'hypothesis only', lift, reasons: ['a combined test (targeting and copy at once) gives hypotheses, not conclusions: split a winner into single-variable tests before adopting anything'] };
  if (c.sent < SAMPLE_FLOOR || v.sent < SAMPLE_FLOOR) return { verdict: 'observation', lift, reasons: [`under 500 sends in an arm (${c.sent} and ${v.sent}): an observation, never a learning`] };
  if (lift === null) return { verdict: 'observation', lift, reasons: ['the control has no positive reply, so a lift cannot be computed'] };
  if (lift < -EPS) return { verdict: 'drop', lift, reasons: ['the variant did worse than the control: drop it, and write down why it lost'] };
  if (lift < REPEAT_AT - EPS) return { verdict: 'inconclusive', lift, reasons: ['under 10% lift: inconclusive, so the variant is dropped and the control kept; the next test aims at a bigger effect'] };
  if (lift < ADOPT_AT - EPS) return { verdict: 'repeat', lift, reasons: ['10% to 20% lift: repeat it on fresh contacts before adopting'] };
  const need = sampleSize(rc, rv);
  if (c.sent >= need && v.sent >= need) return { verdict: 'adopt', lift, need, reasons: [`20% lift or more at high confidence: single-variable, registered before launch, measured at day 21, not void, and each arm at or over the ${money(need)} sends this lift needs`] };
  return { verdict: 'repeat', lift, need, reasons: [`20% lift or more, but each arm needs ${money(need)} sends for high confidence at these rates (${c.sent} and ${v.sent} sent): repeat on fresh contacts before adopting`] };
}

export function experimentsRead(ws, asOf) {
  const T = fmt(asOf);
  const ctx = load(ws);
  const base = baselineOf(ctx.defs);
  const tests = ctx.experiments.map((x) => {
    const checks = [];
    const b = base.rate === null ? null : base.rate / 100;
    if (b === null) checks.push('No baseline: no test. Run one campaign for three weeks; its positive reply rate is the baseline.');
    const type = lower(x.type);
    if (type === 'combined') checks.push('Combined (targeting and copy at once): it gives hypotheses only, and a winner is re-run as single-variable tests before anything is adopted.');
    else if (!['copy', 'list', 'targeting'].includes(type)) checks.push(`Type "${x.type}" is not one of list (targeting), copy or combined: classify it before launch.`);
    const min = num(x.min_sends_per_arm);
    if (!Number.isFinite(min)) checks.push('No minimum sends per arm registered.');
    else if (min < SAMPLE_FLOOR) checks.push(`Minimum ${min} sends per arm, under 500: whatever happens is an observation, never a learning.`);
    const liftWanted = num((/(\d+(?:\.\d+)?)\s*%/.exec(x.success_threshold || '') || [])[1]);
    const sizing = {};
    if (b !== null) {
      if (Number.isFinite(liftWanted)) { sizing.target = b * (1 + liftWanted / 100); sizing.need = sampleSize(b, sizing.target); }
      sizing.twice = sampleSize(b, 2 * b);
      if (Number.isFinite(min)) sizing.detect = detectable(b, min);
    }
    const launch = parseDate(x.launch_date);
    if (x.registered_on && x.launch_date && x.registered_on > x.launch_date) checks.push(`Registered on ${x.registered_on}, after its launch on ${x.launch_date}: not pre-registered, so it gets no verdict.`);
    if (launch && x.measure_on) {
      const day = daysBetween(launch, parseDate(x.measure_on) || launch) + 1;
      if (day !== 21) checks.push(`Measured on ${x.measure_on}, day ${day}: the rule is day 21 (${fmt(addDays(launch, 20))}).`);
    }
    if (x.control_campaign_id && x.registered_on) {
      const s = sentBetween(ctx.sends, x.control_campaign_id, x.registered_on);
      const rp = repliesBetween(ctx.replies, x.control_campaign_id, x.registered_on);
      if (s.sent >= CIRCUIT_SENDS && pct(rp.replied, s.sent) < 1) checks.push(`Before launch: the control ${x.control_campaign_id} had total replies of ${f2(pct(rp.replied, s.sent))}% after ${s.sent} sends on ${x.registered_on}, under 1%. The setup is broken and both arms would lose: fix it first.`);
    }
    let result = null;
    const measured = x.measure_on && x.measure_on <= T && launch && x.variant_campaign_id;
    if (measured) {
      const arm = (id) => ({ id, ...sentBetween(ctx.sends, id, x.measure_on), ...repliesBetween(ctx.replies, id, x.measure_on) });
      const c = arm(x.control_campaign_id);
      const v = arm(x.variant_campaign_id);
      const call = b === null
        ? { verdict: 'no verdict', lift: null, reasons: ['no baseline is set in `gtm/metric-definitions.md`, and with no baseline there is no test (Experiments)'] }
        : verdictOf({ type, registeredOn: x.registered_on, launchDate: x.launch_date, c, v });
      result = { c, v, rc: pct(c.positive, c.sent), rv: pct(v.positive, v.sent), ...call };
    }
    return { ...x, checks, sizing, liftWanted, min, result, state: !launch ? 'registered, not launched' : measured ? 'measured' : `running, measured on ${x.measure_on || '(no date)'}` };
  });
  return { date: T, baseline: base, tests, problems: ctx.problems };
}

const sz = (n) => (Number.isFinite(n) ? money(n) : 'no size can show it');

export function renderExperiments(r, { practice } = {}) {
  const L = [`# Experiments and test verdicts, ${r.date}`, ''];
  if (practice) L.push('> Practice company: fictional practice data. Not a result, not a benchmark.', '');
  L.push('Made by `node scripts/gtm.mjs experiments` (Experiments and Test verdict) from `data/experiments.csv`, `data/sends.csv`, `work/replies-meetings/first-replies.csv` and `gtm/metric-definitions.md`. Each test changes one thing, its thresholds are fixed in the register before launch, and both arms are read on the positive reply rate at day 21.', '');
  L.push(...baselineLines(r.baseline), '');
  L.push('Sizes are sends per arm for a two-proportion test at 80% power and two-sided 0.05, computed from your own baseline. Lift = (variant rate minus control rate) over the control rate.', '');
  if (!r.tests.length) L.push('No test is registered in `data/experiments.csv`.');
  for (const t of r.tests) {
    L.push(`## ${t.experiment_id}: ${t.variable || '(variable not stated)'}`, '');
    L.push(`- Hypothesis: ${t.hypothesis || '(not written: a test needs one sentence)'}`);
    L.push(`- Type: ${t.type || '(not stated)'}. Constants: ${t.constants || '(not listed)'}.`);
    L.push(`- Registered on ${t.registered_on || '(no date)'}; launch ${t.launch_date || '(not launched)'}; measured on ${t.measure_on || '(no date)'}. Control ${t.control_campaign_id || '(none)'}, variant ${t.variant_campaign_id || '(none yet)'}. State: ${t.state}.`);
    L.push(`- Success: ${t.success_threshold || '(not set)'}. Failure: ${t.failure_threshold || '(not set)'}. Minimum per arm: ${Number.isFinite(t.min) ? t.min : '(not set)'}.`);
    if (r.baseline.rate !== null) {
      const b = r.baseline.rate;
      const parts = [];
      if (t.sizing.need !== undefined) parts.push(`a ${t.liftWanted}% lift on your ${b}% baseline (to ${f2(100 * t.sizing.target)}%) needs about ${sz(t.sizing.need)} sends per arm`);
      parts.push(`doubling it (to ${f2(2 * b)}%) needs about ${sz(t.sizing.twice)}`);
      if (t.sizing.detect !== undefined) parts.push(t.sizing.detect === null ? `at ${t.min} per arm no effect can show` : `at ${t.min} per arm only a rise to about ${f2(100 * t.sizing.detect)}% (${f2(t.sizing.detect / (b / 100))}x) can show`);
      L.push(`- Size: ${parts.join('; ')}.`);
    }
    for (const c of t.checks) L.push(`- Check: ${c}`);
    if (t.result) {
      const x = t.result;
      L.push('', `Measured on ${t.measure_on}:`, '');
      L.push('| Arm | Campaign | Sent | Bounced | First replies | Positive | Positive reply rate |', '|---|---|---|---|---|---|---|');
      L.push(`| control | ${x.c.id} | ${x.c.sent} | ${x.c.bounced} (${f2(pct(x.c.bounced, x.c.sent))}%) | ${x.c.replied} | ${x.c.positive} | ${f2(x.rc)}% |`);
      L.push(`| variant | ${x.v.id} | ${x.v.sent} | ${x.v.bounced} (${f2(pct(x.v.bounced, x.v.sent))}%) | ${x.v.replied} | ${x.v.positive} | ${f2(x.rv)}% |`);
      L.push('', `- Lift: ${x.lift === null ? 'n/a' : `${x.lift.toFixed(1)}%`}.`);
      L.push(`- **Verdict: ${x.verdict}.** ${x.reasons.join('; ')}.`);
      if (x.verdict === 'drop' || x.verdict === 'inconclusive') L.push('- Why it lost or showed nothing: (Test verdict writes this from the copy and the replies; a documented loss is kept)');
      L.push('- Your decision (adopt, repeat or drop): (blank: yours to fill)');
    }
    L.push('');
  }
  if (r.problems.length) { L.push('## Problems in the labelled file', ''); for (const p of r.problems) L.push(`- ${p}`); }
  return `${L.join('\n').trimEnd()}\n`;
}

// ---------------------------------------------------------------- the variance against the plan

const LINES = [['sends', /^sends$/], ['positive', /^positive replies$/], ['meetings', /^meetings$/], ['opportunities', /^opportunities$/], ['won', /^won value$/]];
const LINE_NAMES = { sends: 'Sends', positive: 'Positive replies', meetings: 'Meetings', opportunities: 'Opportunities', won: 'Won value' };

// The "plan by month" table of gtm/forecast.md: rows with a YYYY-MM month and a segment.
export function planFrom(text) {
  const rows = [];
  let head = null;
  for (const line of String(text || '').split(/\r?\n/)) {
    if (!/^\s*\|/.test(line)) { head = null; continue; }
    const cells = line.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
    if (!head) { head = cells.map((c) => lower(c)); continue; }
    if (cells.every((c) => /^:?-+:?$/.test(c))) continue;
    const mi = head.indexOf('month');
    const si = head.indexOf('segment');
    if (mi < 0 || si < 0 || !/^\d{4}-\d{2}$/.test(cells[mi] || '')) continue;
    const row = { month: cells[mi], segment: cells[si] };
    for (const [key, re] of LINES) { const i = head.findIndex((h) => re.test(h)); const v = i < 0 ? NaN : num(cells[i]); row[key] = Number.isFinite(v) ? v : null; }
    rows.push(row);
  }
  return rows;
}

function monthsOf(period) {
  if (/^\d{4}-\d{2}$/.test(period)) return [period];
  const q = /^(\d{4})-Q([1-4])$/.exec(period);
  if (q) { const y = q[1]; const s = (Number(q[2]) - 1) * 3; return [1, 2, 3].map((i) => `${y}-${String(s + i).padStart(2, '0')}`); }
  throw new Error(`Not a month (YYYY-MM) or a quarter (YYYY-Qn): ${period}`);
}

export function variance(ws, period, asOf) {
  const T = fmt(asOf);
  const months = monthsOf(period);
  const inPeriod = (d) => months.includes(String(d || '').slice(0, 7)) && dayOf(d) <= T;
  const file = (f) => join(ws.data, f);
  const csv = (f) => (existsSync(file(f)) ? readCsv(file(f)).records : null);
  const ctx = load(ws);
  const accounts = csv('accounts.csv') || [];
  const meetings = csv('meetings.csv');
  const deals = csv('deals.csv');
  const segOfDomain = new Map(accounts.map((a) => [lower(a.domain), a.segment]));
  const segOfCampaign = new Map(ctx.campaigns.map((c) => [c.campaign_id, c.segment]));
  const plan = planFrom(readText(ws.forecast)).filter((p) => months.includes(p.month));
  const segments = [...new Set([...plan.map((p) => p.segment), ...ctx.campaigns.map((c) => c.segment).filter(Boolean)])];
  const actual = Object.fromEntries(segments.map((s) => [s, { sends: 0, positive: 0, meetings: 0, opportunities: 0, won: 0 }]));
  const add = (seg, key, n) => { const s = seg || 'no segment'; if (!actual[s]) actual[s] = { sends: 0, positive: 0, meetings: 0, opportunities: 0, won: 0 }; actual[s][key] += n; };
  for (const r of ctx.sends) if (inPeriod(r.date)) add(segOfCampaign.get(r.campaign_id), 'sends', Number(r.sent) || 0);
  for (const r of ctx.replies) if (inPeriod(r.received_at) && POSITIVE.has(r.counted)) add(segOfCampaign.get(r.campaign_id), 'positive', 1);
  const missing = [];
  if (meetings) {
    for (const m of meetings) if (lower(m.status) === 'held' && inPeriod(m.meeting_date)) add(segOfCampaign.get(m.campaign_id) || segOfDomain.get(lower(m.company_domain)), 'meetings', 1);
  } else missing.push('data/meetings.csv');
  if (deals) {
    for (const d of deals) {
      const seg = d.segment || segOfDomain.get(lower(d.company_domain));
      if (inPeriod(d.created_date)) add(seg, 'opportunities', 1);
      if (lower(d.status) === 'won' && inPeriod(d.closed_date)) add(seg, 'won', num(d.amount) || 0);
    }
  } else missing.push('data/deals.csv');
  const material = metricValue(ctx.defs, 'material_variance');
  const materialPct = num((/(\d+(?:\.\d+)?)\s*%/.exec(material) || [])[1]);
  const rows = [];
  for (const seg of Object.keys(actual)) {
    for (const [key] of LINES) {
      const planned = plan.filter((p) => p.segment === seg);
      const missingPlan = !planned.length || planned.some((p) => p[key] === null);
      const planN = missingPlan ? null : planned.reduce((a, p) => a + p[key], 0);
      const act = actual[seg][key];
      const gap = planN === null ? null : act - planN;
      const gapPct = planN ? (100 * gap) / planN : null;
      const over = gap !== null && gap !== 0 && (!Number.isFinite(materialPct) || (gapPct !== null && Math.abs(gapPct) >= materialPct - EPS) || planN === 0);
      rows.push({ segment: seg, line: key, plan: planN, actual: act, gap, gapPct, listed: planN === null || over });
    }
  }
  // Logged entries in the period: the decision log, the retros whose outcome the person logged, and
  // the stops and refusals the gates recorded. A retro read with no outcome logged is listed apart.
  const logged = [];
  const unlogged = [];
  for (const m of readText(ws.decisionLog).matchAll(/^###\s+(\d{4}-\d{2}-\d{2})\s+·\s+(D\d{2})\s+·\s+(.+)$/gm)) if (inPeriod(m[1])) logged.push({ date: m[1], what: `${m[2]}: ${m[3].trim()}`, source: 'gtm/decision-log.md' });
  const retroDir = join(ws.work, 'reporting-ops', 'retros');
  if (existsSync(retroDir)) {
    for (const f of readdirSync(retroDir).filter((x) => /^\d{4}-\d{2}-\d{2}\.md$/.test(x)).sort()) {
      const d = f.slice(0, 10);
      if (!inPeriod(d)) continue;
      const text = readText(join(retroDir, f));
      const outcomes = {};
      for (const s of text.split(/^## /m).slice(1)) {
        const id = (/^(\S+):/.exec(s) || [])[1];
        const o = /^- Your outcome, and why: (.*)$/m.exec(s);
        if (id && o) outcomes[id] = o[1].trim();
      }
      for (const m of text.matchAll(/^\| (\S+) \| ([^|]*) \| \d{4}-\d{2}-\d{2} \| day \d+[^|]* \| (\d+) \| (\d+) \| ([\d.]+)% \| [^|]* \| ([^|]*) \| ([^|]*) \|$/gm)) {
        const read = `read: ${m[7].trim()}, ${m[5]}% on ${m[3]} sends${m[6].trim() !== 'n/a' ? `, ${m[6].trim()} the baseline` : ''}`;
        const said = outcomes[m[1]] || '';
        const entry = { date: d, source: `work/reporting-ops/retros/${f}`, segment: m[2].trim() };
        const who = `retro of ${m[1]} (${m[2].trim() || 'no segment'})`;
        if (!said || /^\(blank/i.test(said)) unlogged.push({ ...entry, what: `${who}: no outcome logged (${read})` });
        else logged.push({ ...entry, what: `${who}: outcome logged: ${said} (${read})` });
      }
    }
  }
  const gates = readText(join(ws.state, 'gates.json'));
  if (gates) {
    let g = {};
    try { g = JSON.parse(gates); } catch { g = {}; }
    for (const [id, c] of Object.entries(g.campaigns || {})) {
      if (c.stoppedSince && inPeriod(c.stoppedSince)) logged.push({ date: c.stoppedSince, what: `campaign ${id} stopped for bounces over 5%`, source: 'work/state/gates.json', segment: c.segment });
      if (c.restartedOn && inPeriod(c.restartedOn)) logged.push({ date: c.restartedOn, what: `campaign ${id} restarted${c.dailyLimit ? ` at ${c.dailyLimit} sends a day` : ''}`, source: 'work/state/gates.json', segment: c.segment });
    }
    for (const [id, l] of Object.entries(g.lists || {})) if (l.verdict && l.verdict !== 'pass' && inPeriod(l.checkedOn)) logged.push({ date: l.checkedOn, what: `list ${id} refused at the 90% gate (${(100 * (l.share || 0)).toFixed(1)}% verified)`, source: 'work/state/gates.json' });
  }
  logged.sort((a, b) => a.date.localeCompare(b.date));
  // Positive reply rates per segment, with the under-500 flag.
  const rates = Object.entries(actual).filter(([, a]) => a.sends > 0).map(([seg, a]) => ({ segment: seg, sends: a.sends, positive: a.positive, rate: pct(a.positive, a.sends), small: a.sends < SAMPLE_FLOOR }));
  return { period, months, date: T, rows, logged, unlogged, rates, material, missing, planFound: plan.length > 0 };
}

export function renderVariance(v, { practice } = {}) {
  const L = [`# Variance against the plan, ${v.period}`, ''];
  if (practice) L.push('> Practice company: fictional practice data. Not a result, not a benchmark.', '');
  L.push(`Made by \`node scripts/gtm.mjs variance\` on ${v.date} from \`gtm/forecast.md\` (the plan by month), \`data/sends.csv\`, \`data/campaigns.csv\`, \`work/replies-meetings/first-replies.csv\`, \`data/meetings.csv\` (held meetings), \`data/deals.csv\` (opportunities by created date, won value by close date), \`gtm/decision-log.md\`, \`work/reporting-ops/retros/\` and \`work/state/gates.json\`. Arithmetic only: plan, actual, gap. A cause is listed only where something was logged; nothing is inferred.`, '');
  if (!v.planFound) L.push(`**DATA NEEDED: no plan line for ${v.period} in \`gtm/forecast.md\`.** The actuals are shown; a gap needs a plan.`, '');
  if (v.missing.length) L.push(`Missing input: ${v.missing.join(', ')} (those lines show 0 and are not a real actual).`, '');
  L.push(v.material ? `Material variance (from \`gtm/metric-definitions.md\`): ${v.material}. Gaps at or over it are marked.` : 'No material variance is set in `gtm/metric-definitions.md`, so every gap is listed.', '');
  L.push('| Segment | Line | Plan | Actual | Gap | Gap % of plan |', '|---|---|---|---|---|---|');
  for (const r of v.rows) {
    const fmtN = (n) => (n === null ? '' : r.line === 'won' ? money(n) : String(n));
    L.push(`| ${r.segment} | ${LINE_NAMES[r.line]} | ${r.plan === null ? '**DATA NEEDED**' : fmtN(r.plan)} | ${fmtN(r.actual)} | ${r.gap === null ? '' : `${r.gap > 0 ? '+' : ''}${fmtN(r.gap)}`} | ${r.gapPct === null ? '' : `${r.gapPct > 0 ? '+' : ''}${r.gapPct.toFixed(0)}%`}${r.listed && r.gap ? (v.material ? ' (material)' : '') : ''} |`);
  }
  L.push('', '## Positive reply rate by segment, for the period', '');
  if (!v.rates.length) L.push('No sends in the period.');
  for (const r of v.rates) L.push(`- ${r.segment}: ${r.positive} positive over ${r.sends} sends, ${f2(r.rate)}%${r.small ? ' (under 500 sends: a read, not a basis for a decision)' : ''}.`);
  L.push('', '## Logged in the period (the only causes this review may name)', '');
  if (!v.logged.length) L.push('Nothing was logged in the period. Every gap above is unexplained: name it as assumed, or find out.');
  for (const e of v.logged) L.push(`- ${e.date}: ${e.what} (${e.source})`);
  if (v.unlogged && v.unlogged.length) {
    L.push('', 'Retro reads with no outcome logged, not counted as causes (log the outcome on the retro page to count it):', '');
    for (const e of v.unlogged) L.push(`- ${e.date}: ${e.what} (${e.source})`);
  }
  L.push('', 'Which entry explains which gap is read by the agent and written into the D12 receipt as known (a logged cause) or assumed. What to correct is your decision.');
  return `${L.join('\n')}\n`;
}

// ---------------------------------------------------------------- capacity: ramp and attainment

function quarterBounds(q) {
  const m = /^(\d{4})-Q([1-4])$/.exec(q);
  if (!m) throw new Error(`Not a quarter (YYYY-Qn): ${q}`);
  const y = Number(m[1]);
  const s = (Number(m[2]) - 1) * 3;
  const start = new Date(Date.UTC(y, s, 1));
  const end = new Date(Date.UTC(y, s + 3, 0));
  return { start: fmt(start), end: fmt(end), next: Number(m[2]) === 4 ? `${y + 1}-Q1` : `${y}-Q${Number(m[2]) + 1}` };
}
function monthsInSeat(start, end) {
  const a = parseDate(start);
  const b = parseDate(end);
  if (!a || !b || b < a) return null;
  let m = (b.getUTCFullYear() - a.getUTCFullYear()) * 12 + (b.getUTCMonth() - a.getUTCMonth());
  if (b.getUTCDate() < a.getUTCDate()) m--;
  return Math.max(0, m);
}

// "0-3, 4-12, 13+" (months in seat), or blank.
export function bandsFrom(text) {
  const raw = metricValue(text, 'tenure_bands');
  const bands = [];
  for (const part of raw.split(/[,;]/)) {
    const r = /(\d+)\s*(?:-|to)\s*(\d+)/.exec(part);
    const p = /(\d+)\s*\+/.exec(part);
    if (r) bands.push({ label: `${r[1]} to ${r[2]} months`, lo: Number(r[1]), hi: Number(r[2]) });
    else if (p) bands.push({ label: `${p[1]} months or more`, lo: Number(p[1]), hi: Infinity });
  }
  return bands;
}

const median = (xs) => { const s = [...xs].sort((a, b) => a - b); const n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };

export function capacity(ws, quarter, asOf) {
  const T = fmt(asOf);
  const { end: qEnd, next } = quarterBounds(quarter);
  const nb = quarterBounds(next);
  const file = (f) => join(ws.data, f);
  const need = [];
  for (const f of ['reps.csv', 'rep-quotas.csv', 'deals.csv']) if (!existsSync(file(f))) need.push(`data/${f}`);
  if (need.length) throw new Error(`Capacity needs ${need.join(', ')}.`);
  const reps = readCsv(file('reps.csv')).records;
  const quotas = readCsv(file('rep-quotas.csv')).records;
  const deals = readCsv(file('deals.csv')).records;
  const defs = readText(ws.metrics);
  const bands = bandsFrom(defs);
  const periods = [...new Set(quotas.map((q) => q.period))].filter((p) => /^\d{4}-Q[1-4]$/.test(p) && p <= quarter).sort();
  const cells = [];
  for (const rep of reps) {
    for (const p of periods) {
      const b = quarterBounds(p);
      if (rep.start_date && rep.start_date > b.end) continue;
      if (rep.end_date && rep.end_date < b.start) continue;
      const q = quotas.find((x) => x.period === p && x.rep_id === rep.rep_id);
      const won = deals.filter((d) => d.owner === rep.rep_id && lower(d.status) === 'won' && d.closed_date >= b.start && d.closed_date <= b.end && d.closed_date <= T);
      const wonValue = won.reduce((a, d) => a + (num(d.amount) || 0), 0);
      const quota = q ? num(q.quota) : NaN;
      cells.push({ rep: rep.rep_id, role: rep.role, period: p, tenure: monthsInSeat(rep.start_date, b.end), quota: Number.isFinite(quota) ? quota : null, won: wonValue, deals: won.length, attainment: Number.isFinite(quota) && quota > 0 ? (100 * wonValue) / quota : null });
    }
  }
  const groups = bands.length
    ? bands.map((b) => ({ label: b.label, cells: cells.filter((c) => c.attainment !== null && c.tenure !== null && c.tenure >= b.lo && c.tenure <= b.hi) }))
    : reps.map((r) => ({ label: r.rep_id, cells: cells.filter((c) => c.attainment !== null && c.rep === r.rep_id) }));
  const ranges = groups.map((g) => ({ label: g.label, n: g.cells.length, reps: [...new Set(g.cells.map((c) => c.rep))], quarters: [...new Set(g.cells.map((c) => c.period))].sort(), low: g.cells.length ? Math.min(...g.cells.map((c) => c.attainment)) : null, mid: g.cells.length ? median(g.cells.map((c) => c.attainment)) : null, high: g.cells.length ? Math.max(...g.cells.map((c) => c.attainment)) : null }));
  const coverage = reps.filter((r) => !r.end_date || r.end_date >= nb.start).map((r) => {
    const open = deals.filter((d) => d.owner === r.rep_id && lower(d.status) === 'open' && d.close_date >= nb.start && d.close_date <= nb.end);
    const openValue = open.reduce((a, d) => a + (num(d.amount) || 0), 0);
    const q = quotas.find((x) => x.period === next && x.rep_id === r.rep_id);
    const quota = q ? num(q.quota) : NaN;
    return { rep: r.rep_id, open: open.length, openValue, quota: Number.isFinite(quota) ? quota : null, coverage: Number.isFinite(quota) && quota > 0 ? openValue / quota : null };
  });
  return { quarter, next, date: T, end: qEnd, bands, reps, cells, ranges, coverage, periods };
}

export function renderCapacity(c, { practice } = {}) {
  const L = [`# Capacity: ramp and attainment, ${c.quarter}`, ''];
  if (practice) L.push('> Practice company: fictional practice data. Not a result, not a benchmark.', '');
  L.push(`Made by \`node scripts/gtm.mjs capacity\` on ${c.date} from \`data/reps.csv\`, \`data/rep-quotas.csv\` and \`data/deals.csv\` (won value by owner and close date; open deals closing in ${c.next}). Arithmetic on your own data only: no ramp curve, no attainment benchmark and no hiring ratio is used, and no headcount or quota is proposed. Reps are shown by their role label, never by name.`, '');
  L.push(c.bands.length ? `Tenure bands (from \`gtm/metric-definitions.md\`): ${c.bands.map((b) => b.label).join(', ')}.` : 'No tenure bands are set in `gtm/metric-definitions.md` (`tenure_bands`), so each rep is shown on their own.', '');
  L.push('## Attainment per rep and quarter', '');
  L.push('| Rep | Role | Quarter | Months in seat at quarter end | Quota | Won value | Deals won | Attainment |', '|---|---|---|---|---|---|---|---|');
  for (const x of c.cells) L.push(`| ${x.rep} | ${x.role || ''} | ${x.period} | ${x.tenure ?? ''} | ${x.quota === null ? 'no quota' : money(x.quota)} | ${money(x.won)} | ${x.deals} | ${x.attainment === null ? 'not computed (no quota)' : `${x.attainment.toFixed(0)}%`} |`);
  L.push('', `## Ranges${c.bands.length ? ' by tenure band' : ' per rep'}`, '');
  L.push('Each range is lowest, middle and highest attainment, with how many rep-quarters it covers. Read the count before the range: a range on one or two quarters is a read, not a pattern.', '');
  L.push('| Group | Rep-quarters | Reps | Quarters | Lowest | Middle | Highest |', '|---|---|---|---|---|---|---|');
  for (const r of c.ranges) L.push(`| ${r.label} | ${r.n} | ${r.reps.join(', ')} | ${r.quarters.join(', ')} | ${r.low === null ? '' : `${r.low.toFixed(0)}%`} | ${r.mid === null ? '' : `${r.mid.toFixed(0)}%`} | ${r.high === null ? '' : `${r.high.toFixed(0)}%`} |`);
  L.push('', `## Next quarter (${c.next}): open pipeline against quota`, '');
  L.push('| Rep | Open deals closing in the quarter | Open value | Quota | Coverage |', '|---|---|---|---|---|');
  for (const x of c.coverage) L.push(`| ${x.rep} | ${x.open} | ${money(x.openValue)} | ${x.quota === null ? `**DATA NEEDED**: no ${c.next} quota in \`data/rep-quotas.csv\`` : money(x.quota)} | ${x.coverage === null ? 'only when a quota is given' : `${x.coverage.toFixed(2)}x`} |`);
  L.push('', 'Hiring and quotas are your decision (D13). This page reports ranges and makes no judgment about which of them the data supports.');
  return `${L.join('\n')}\n`;
}

// ---------------------------------------------------------------- the reader test

const signalSet = (s) => new Set(String(s || '').split(/[;|]/).map((x) => lower(x)).filter(Boolean));

// labels: rows with record_id and human_signals; predictions: rows with record_id and predicted_signals.
export function readerScore(labels, predictions) {
  const byId = new Map(predictions.map((p) => [p.record_id, p]));
  let exact = 0; let tp = 0; let fp = 0; let fn = 0; let scored = 0;
  const unmatched = [];
  for (const l of labels) {
    const p = byId.get(l.record_id);
    if (!p) { unmatched.push(l.record_id); continue; }
    scored++;
    const want = signalSet(l.human_signals);
    const got = signalSet(p.predicted_signals);
    if (want.size === got.size && [...want].every((x) => got.has(x))) exact++;
    for (const x of got) if (want.has(x)) tp++; else fp++;
    for (const x of want) if (!got.has(x)) fn++;
  }
  return { labels: labels.length, scored, unmatched, exact: scored ? (100 * exact) / scored : 0, precision: tp + fp ? (100 * tp) / (tp + fp) : 0, recall: tp + fn ? (100 * tp) / (tp + fn) : 0, tp, fp, fn };
}

export function renderReader({ date, labelsFile, runs, agreement }, { practice } = {}) {
  const L = [`# Reader test, ${date}`, ''];
  if (practice) L.push('> Practice company: fictional practice data. Not a result, not a benchmark.', '');
  L.push(`Made by \`node scripts/gtm.mjs reader-score\` from \`${labelsFile}\` (your labels, made by hand and blind to the reader) and ${runs.map((r) => `\`${r.file}\``).join(' and ')} (the reader's output on the same records). Exact match: the reader found exactly the signals you labelled, an empty set included. Precision: of the signals it found, the share you also labelled. Recall: of the signals you labelled, the share it found.`, '');
  const n = runs[0]?.score.labels || 0;
  if (n < READER_MIN) L.push(`**${n} labels, under 100: the reader stays unverified on your list.** Label at least 100 (100 to 200 is better) before you trust it.`, '');
  L.push('| Run | Records scored | Exact match | Precision | Recall | Not in the run |', '|---|---|---|---|---|---|');
  for (const r of runs) L.push(`| ${r.name} | ${r.score.scored} of ${r.score.labels} | ${r.score.exact.toFixed(1)}% | ${r.score.precision.toFixed(1)}% | ${r.score.recall.toFixed(1)}% | ${r.score.unmatched.length} |`);
  L.push('');
  if (runs.length === 2) {
    const gap = runs[1].score.exact - runs[0].score.exact;
    L.push(`The second run's exact match is ${Math.abs(gap).toFixed(1)} points ${gap >= 0 ? 'above' : 'below'} the first's.`);
    L.push(agreement
      ? `Your agreement points (\`reader_agreement\` in \`gtm/metric-definitions.md\`): ${agreement}. Keep the first run's model if it lands within that of the second; the choice is yours.`
      : 'No agreement points are set (`reader_agreement` in `gtm/metric-definitions.md`): Frontal\'s rule is "within a couple of points" and keeps the smaller model if it lands there; set the points and the choice is yours.');
  }
  return `${L.join('\n')}\n`;
}

