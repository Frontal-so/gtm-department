// The read-only pipeline review behind the Pipeline review, Single-threaded
// and Forecast skills and the Monday deal review. It reads deals and never
// writes to a CRM. Method: Frontal's pipeline reviewer
// (Frontal-so/go-to-market-orchestrator at 3bccea9,
// plugins/gtm-outbound/skills/pipeline-reviewer/SKILL.md L29-67):
//   gone quiet: 14 days or more since the last logged activity (L33)
//   close date at risk: passed, or within 7 days while gone quiet (L34)
//   parked: more than double the usual days for its stage (L35)
//   one thread: a single engaged contact (L36)
//   no real plan: next step blank or saying nothing concrete (L37)
//   light for its stage: only when the person sets the limit (L38)
//   Red: two or more flags, or quiet 21 days or more, or close date passed (L42)
//   Yellow: exactly one flag (L43). Green: none (L44).
// The canvas words map as: stale = gone quiet or parked; slipping = close date
// at risk; at risk = Red. Every limit can be replaced in the person's metric
// definitions; "close to the limit" (L43) has no number in the source, so it
// stays off unless the person sets one.

import { parseDate, daysBetween, fmt } from './dates.mjs';

export const DEFAULT_LIMITS = { quiet_days: 14, close_soon_days: 7, red_quiet_days: 21, parked_multiple: 2 };
const LIMIT_KEYS = ['quiet_days', 'close_soon_days', 'red_quiet_days', 'parked_multiple', 'light_amount_share'];

// Lines such as "- quiet_days: 10" anywhere in gtm/metric-definitions.md.
export function limitsFrom(text) {
  const limits = { ...DEFAULT_LIMITS };
  const set = {};
  for (const line of String(text || '').split(/\r?\n/)) {
    const m = /^\s*[-*]?\s*`?([a-z_]+)`?\s*:\s*([0-9]+(?:\.[0-9]+)?)\s*$/.exec(line);
    if (m && LIMIT_KEYS.includes(m[1])) { limits[m[1]] = Number(m[2]); set[m[1]] = true; }
  }
  return { limits, set };
}

const VAGUE = /^(follow[ -]?up|check[ -]?in)\.?$/i;
const FLAG_ORDER = ['quiet', 'closeAtRisk', 'parked', 'oneThread', 'noPlan', 'light'];
export const FLAG_LABEL = {
  quiet: 'gone quiet',
  closeAtRisk: 'close date at risk',
  parked: 'parked in a stage',
  oneThread: 'one thread',
  noPlan: 'no real plan',
  light: 'light for its stage',
};
const MOVE = {
  quiet: (d) => `Give ${d.contact_name || '[contact]'} a reason to write back: a short note carrying something useful to them.`,
  oneThread: () => 'Ask the current contact to bring in a second person; propose a [title].',
  closeAtRisk: () => 'Agree a written list of remaining steps with the buyer, ending on a new date.',
  noPlan: () => 'Put a [meeting type] in the calendar for [date].',
  parked: () => 'Find out whether the champion is still active: when did you last speak properly?',
  light: () => 'Ask the owner whether the effort on this deal pays back at this amount.',
};

const num = (v) => (v === undefined || v === null || String(v).trim() === '' ? null : Number(String(v).replace(/[^0-9.-]/g, '')));

export function stagesFrom(records) {
  const map = new Map();
  for (const r of records || []) {
    map.set(r.stage, {
      order: num(r.stage_order),
      probability: num(r.win_probability),
      usualDays: num(r.usual_days_in_stage),
    });
  }
  return map;
}

export function reviewDeal(d, todayDate, limits, stages, set = {}) {
  const notes = [];
  const flags = [];
  const lastRaw = parseDate(d.last_activity_date);
  if (lastRaw && lastRaw > todayDate) notes.push(`last activity dated ${d.last_activity_date}, after the review date: not counted, check the export`);
  const last = lastRaw && lastRaw <= todayDate ? lastRaw : null;
  const quietFor = last ? daysBetween(last, todayDate) : null;
  if (quietFor === null) { if (!lastRaw) notes.push('no last activity date: "gone quiet" cannot be read'); }
  else if (quietFor >= limits.quiet_days) flags.push('quiet');
  const close = parseDate(d.close_date);
  const toClose = close ? daysBetween(todayDate, close) : null;
  const closePassed = toClose !== null && toClose < 0;
  if (toClose === null) notes.push('no close date');
  else if (closePassed || (toClose <= limits.close_soon_days && flags.includes('quiet'))) flags.push('closeAtRisk');
  const enteredRaw = parseDate(d.stage_entered_date);
  if (enteredRaw && enteredRaw > todayDate) notes.push(`stage entered ${d.stage_entered_date}, after the review date: not counted, check the export`);
  const entered = enteredRaw && enteredRaw <= todayDate ? enteredRaw : null;
  const st = stages.get(d.stage);
  const inStage = entered ? daysBetween(entered, todayDate) : null;
  if (inStage === null) { if (!enteredRaw) notes.push('no stage entry date: "parked" not available'); }
  else if (!st?.usualDays) notes.push(`no usual days for stage "${d.stage}": "parked" not available`);
  else if (inStage > limits.parked_multiple * st.usualDays) flags.push('parked');
  const contacts = num(d.contacts);
  if (contacts === 1) { flags.push('oneThread'); notes.push('one thread read from the contact count: engagement not verified'); }
  const next = String(d.next_step || '').trim();
  if (!next || VAGUE.test(next)) flags.push('noPlan');
  if (set.light_amount_share && st) notes.push('light-for-stage check set but needs typical amounts per stage: not available');
  const red = flags.length >= 2 || (quietFor !== null && quietFor >= limits.red_quiet_days) || closePassed;
  const colour = red ? 'Red' : flags.length === 1 ? 'Yellow' : 'Green';
  const main = FLAG_ORDER.find((f) => flags.includes(f)) || null;
  return {
    deal: d.deal_name, company: d.company_name, owner: d.owner || '', stage: d.stage, amount: num(d.amount),
    quietFor, toClose, inStage, flags, colour, notes,
    move: colour === 'Green' || !main ? null : MOVE[main](d),
  };
}

export function reviewPipeline(deals, { today: todayDate, limits = DEFAULT_LIMITS, set = {}, stages = new Map(), quota = null, previous = null }) {
  const open = deals.filter((d) => (d.status || 'open').toLowerCase() === 'open');
  const rows = open.map((d) => reviewDeal(d, todayDate, limits, stages, set));
  const sum = (arr) => arr.reduce((a, r) => a + (r.amount || 0), 0);
  const byStage = new Map();
  for (const r of rows) {
    const s = byStage.get(r.stage) || { count: 0, value: 0, days: [] };
    s.count++; s.value += r.amount || 0; if (r.inStage !== null) s.days.push(r.inStage);
    byStage.set(r.stage, s);
  }
  const haveProb = rows.length > 0 && rows.every((r) => stages.get(r.stage)?.probability !== null && stages.get(r.stage)?.probability !== undefined);
  const weighted = haveProb ? rows.reduce((a, r) => a + (r.amount || 0) * normProb(stages.get(r.stage).probability), 0) : null;
  const openValue = sum(rows);
  const risk = { Red: rows.filter((r) => r.colour === 'Red'), Yellow: rows.filter((r) => r.colour === 'Yellow'), Green: rows.filter((r) => r.colour === 'Green') };
  let movement = null;
  if (previous) {
    const before = new Map(previous.map((d) => [d.deal_name, d]));
    movement = { created: 0, movedForward: 0, won: 0, lost: 0 };
    for (const d of deals) {
      const p = before.get(d.deal_name);
      const s = (d.status || 'open').toLowerCase();
      if (!p) { if (s === 'open') movement.created++; }
      else if ((p.status || 'open').toLowerCase() === 'open') {
        if (s === 'won') movement.won++;
        else if (s === 'lost') movement.lost++;
        else if ((stages.get(d.stage)?.order ?? -1) > (stages.get(p.stage)?.order ?? Infinity)) movement.movedForward++;
      }
    }
  }
  return {
    today: fmt(todayDate), limits, rows, openValue, openCount: rows.length,
    byStage: [...byStage.entries()].map(([stage, s]) => ({ stage, count: s.count, value: s.value, avgDays: s.days.length ? Math.round(s.days.reduce((a, b) => a + b, 0) / s.days.length) : null })),
    weighted, coverage: quota ? openValue / quota : null,
    risk: { red: risk.Red.length, yellow: risk.Yellow.length, green: risk.Green.length, valueAtRisk: sum(risk.Red) + sum(risk.Yellow) },
    movement,
    closed: deals.filter((d) => {
      if (!['won', 'lost'].includes((d.status || '').toLowerCase())) return false;
      const c = parseDate(d.closed_date);
      if (!c) return false;
      const age = daysBetween(c, todayDate);
      return age >= 0 && age <= 7;
    })
      .map((d) => ({ deal: d.deal_name, status: d.status.toLowerCase(), reason: d.lost_reason || '' })),
  };
}

function normProb(p) {
  return p > 1 ? p / 100 : p;
}

const money = (v) => (v === null || v === undefined ? 'not available' : Math.round(v).toLocaleString('en-GB'));

export function renderReview(r, { practice = false, inputs = [], quotaGiven = false, probabilitiesGiven = false, previousGiven = false } = {}) {
  const lines = [];
  lines.push(`# Pipeline review, ${r.today} (read only)`);
  if (practice) lines.push('', '> Practice company: fictional practice data. Not a result, not a benchmark.');
  lines.push('', `Made by the Pipeline review skill with \`node scripts/gtm.mjs pipeline-review\`. Nothing was written to a CRM. Inputs: ${inputs.join(', ') || 'none named'}.`);
  lines.push('', '## Headline', '');
  lines.push(`- Open pipeline: ${money(r.openValue)} in ${r.openCount} deal(s).`);
  lines.push(`- Weighted value: ${probabilitiesGiven && r.weighted !== null ? `${money(r.weighted)} (stage probabilities from data/stages.csv)` : 'not available: no win probability given for every stage.'}`);
  lines.push(`- Coverage: ${quotaGiven && r.coverage !== null ? `${r.coverage.toFixed(2)} times the quota (open value over quota; no target ratio is assumed)` : 'not available: no quota given.'}`);
  lines.push(`- Risk: ${r.risk.red} Red, ${r.risk.yellow} Yellow, ${r.risk.green} Green; ${money(r.risk.valueAtRisk)} sits in Red and Yellow.`);
  lines.push(`- Movement since the last read: ${previousGiven && r.movement ? `${r.movement.created} created, ${r.movement.movedForward} moved forward, ${r.movement.won} won, ${r.movement.lost} lost` : 'not available: no earlier snapshot or stage history.'}`);
  lines.push(`- Limits used: gone quiet at ${r.limits.quiet_days} days, close date within ${r.limits.close_soon_days} days, Red when quiet ${r.limits.red_quiet_days} days, parked past ${r.limits.parked_multiple} times the usual days. Canvas words: stale = gone quiet or parked; slipping = close date at risk; at risk = Red.`);
  for (const colour of ['Red', 'Yellow']) {
    const rows = r.rows.filter((x) => x.colour === colour);
    lines.push('', `## ${colour} (${rows.length})`, '');
    if (!rows.length) { lines.push('- none'); continue; }
    lines.push('| Deal | Owner | Stage | Amount | Flags | Quiet (days) | Close in (days) | Move to suggest |', '|---|---|---|---|---|---|---|---|');
    for (const x of rows) {
      lines.push(`| ${x.deal} | ${x.owner} | ${x.stage} | ${money(x.amount)} | ${x.flags.map((f) => FLAG_LABEL[f]).join(', ') || 'quiet past the Red limit'} | ${x.quietFor ?? 'n/a'} | ${x.toClose ?? 'n/a'} | ${x.move || ''} |`);
    }
  }
  lines.push('', '## By stage', '', '| Stage | Deals | Value | Average days in stage |', '|---|---|---|---|');
  for (const s of r.byStage) lines.push(`| ${s.stage} | ${s.count} | ${money(s.value)} | ${s.avgDays ?? 'not available'} |`);
  lines.push('', '## Closed in the last 7 days', '');
  lines.push(r.closed.length ? r.closed.map((c) => `- ${c.deal}: ${c.status}${c.reason ? ` (${c.reason})` : ''}`).join('\n') : '- none recorded');
  // The three moves that protect the most value (L80): Red and Yellow deals by amount.
  const top = r.rows.filter((x) => x.move).sort((a, b) => (b.amount || 0) - (a.amount || 0)).slice(0, 3);
  lines.push('', '## Three moves for this week', '');
  lines.push(top.length ? top.map((x, i) => `${i + 1}. ${x.deal} (${money(x.amount)}, ${x.owner || 'no owner'}): ${x.move}`).join('\n') : '- none: no deal is Red or Yellow');
  lines.push('', 'Which deals get help, and who gives it, is the person\'s call (D07).');
  const notes = r.rows.filter((x) => x.notes.length);
  lines.push('', '## What the data could not show', '');
  lines.push(notes.length ? notes.map((x) => `- ${x.deal}: ${x.notes.join('; ')}`).join('\n') : '- nothing missing');
  lines.push('', '## CRM changes to consider (not made)', '', '- Listed by the skill for the person; any change is made only after the person says yes to that exact change.');
  return lines.join('\n') + '\n';
}
