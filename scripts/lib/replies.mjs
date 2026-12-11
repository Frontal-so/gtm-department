// Reply labels and rates: the 11 labels, the first reply only, the positive reply rate and its bands,
// the pause rule for hostile replies and opt-outs, the week's positive count for a closer, day 21.
// Method: Frontal's gtm-ops-kit at e7bb0d3 (playbooks/positive-reply-scoring.md and
// playbooks/weekly-rhythm.md), in this repo's own words. One calculator, read by Positive replies,
// Angry replies, Closer hand-off and Real reply rate.

import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { readCsv } from './csv.mjs';
import { parseDate, fmt, addDays, isoWeekday } from './dates.mjs';

export const LABELS = [
  'positive_interested', 'positive_soft', 'positive_referral', 'neutral_question', 'negative_notnow',
  'negative_notfit', 'negative_hostile', 'unsubscribe', 'ooo', 'bounce', 'other',
];
export const POSITIVE = new Set(['positive_interested', 'positive_soft', 'positive_referral']);
export const NOT_REPLIES = new Set(['ooo', 'bounce']);
export const SAMPLE_FLOOR = 500;
export const UNSURE_BELOW = 0.7;
export const HOSTILE_OVER = 0.3;
export const UNSUB_OVER = 2;
export const CLOSER_AT = 50;
export const FIRST_REPLIES = ['work', 'replies-meetings', 'first-replies.csv'];

const lower = (s) => String(s ?? '').trim().toLowerCase();
const num = (s) => (String(s ?? '').trim() === '' ? NaN : Number(s));
export const pct = (a, b) => (b ? (100 * a) / b : 0);

// The band is information only: the keep, stop or test call is the day-21 retro's.
export function band(ratePct, sent) {
  if (sent < SAMPLE_FLOOR) return `report only, decide nothing (under ${SAMPLE_FLOOR} sends)`;
  if (ratePct < 1) return 'under 1%: fix or stop (the sending setup first, then the copy, then the list)';
  if (ratePct < 2) return 'between 1% and 2%: the source has no rule here, so no call';
  if (ratePct <= 5) return '2% to 5%: keep it running and iterate';
  return 'above 5%: scale it';
}

// Strictly over: exactly 0.30% or 2.00% does not flag. No sample floor: a protective flag fires at any volume.
export function pauseFlag({ sent, hostile, unsubscribed }) {
  const hostilePct = pct(hostile, sent);
  const unsubPct = pct(unsubscribed, sent);
  const reasons = [];
  if (hostilePct > HOSTILE_OVER) reasons.push(`hostile replies are ${hostilePct.toFixed(2)}% of sends, over ${HOSTILE_OVER}%`);
  if (unsubPct > UNSUB_OVER) reasons.push(`opt-outs are ${unsubPct.toFixed(2)}% of sends, over ${UNSUB_OVER}%`);
  return { hostilePct, unsubPct, flag: reasons.length > 0, reasons, small: sent < SAMPLE_FLOOR };
}

// Keeps only the first message from each contact, checked against every reply already labelled.
export function firstReplies(messages, alreadyLabelled = []) {
  const seen = new Set(alreadyLabelled.map((r) => lower(r.email)));
  const first = [];
  let later = 0;
  for (const m of [...messages].sort((a, b) => String(a.received_at).localeCompare(String(b.received_at)))) {
    const e = lower(m.email);
    if (!e) continue;
    if (seen.has(e)) { later++; continue; }
    seen.add(e);
    first.push(m);
  }
  return { first, later };
}

// The label a row counts as: a stated confidence under 0.7 is `other`, whatever the guess.
export function countedLabel(row) {
  const label = lower(row.label);
  const c = num(row.confidence);
  if (label !== 'other' && Number.isFinite(c) && c < UNSURE_BELOW) return 'other';
  return label;
}

export function readFirstReplies(ws) {
  const file = join(ws.root, ...FIRST_REPLIES);
  if (!existsSync(file)) return { rows: [], problems: [`${FIRST_REPLIES.join('/')} does not exist yet: run Reply sorter first.`] };
  const { records } = readCsv(file);
  const problems = [];
  const seen = new Set();
  const rows = [];
  for (const r of records) {
    const label = countedLabel(r);
    if (!LABELS.includes(label)) { problems.push(`${r.reply_id || r.email}: "${r.label}" is not one of the 11 labels; left out.`); continue; }
    if (seen.has(lower(r.email))) { problems.push(`${r.email} has more than one labelled reply; only the first counts.`); continue; }
    seen.add(lower(r.email));
    rows.push({ ...r, counted: label });
  }
  return { rows, problems };
}

function dayOf(iso) { return String(iso || '').slice(0, 10); }
// Handled on or before the as-of date (a later handled_at is not known yet on that date).
function handledBy(r, to) { const h = String(r.handled_at || '').trim(); return Boolean(h) && dayOf(h) <= to; }

// Everything the Wednesday scores need, as of a date. Rates to date per campaign; counts for the 7 days to that date.
export function replyRates(ws, asOf) {
  const to = fmt(asOf);
  const from = fmt(addDays(asOf, -6));
  const wd = isoWeekday(asOf);
  const monday = fmt(addDays(asOf, 1 - wd));
  const sunday = fmt(addDays(asOf, 7 - wd));
  const sendsFile = join(ws.data, 'sends.csv');
  if (!existsSync(sendsFile)) throw new Error('data/sends.csv is missing: the rates need the sends per day and campaign.');
  const sends = readCsv(sendsFile).records.filter((r) => r.date <= to);
  const camps = existsSync(join(ws.data, 'campaigns.csv')) ? readCsv(join(ws.data, 'campaigns.csv')).records : [];
  const { rows: labelled, problems } = readFirstReplies(ws);
  const replies = labelled.filter((r) => dayOf(r.received_at) <= to);
  const ids = [...new Set(sends.filter((r) => r.date >= from && Number(r.sent) > 0).map((r) => r.campaign_id))].sort();
  const campaigns = ids.map((id) => {
    const s = sends.filter((r) => r.campaign_id === id);
    const sent = s.reduce((a, r) => a + Number(r.sent || 0), 0);
    const sentWeek = s.filter((r) => r.date >= from).reduce((a, r) => a + Number(r.sent || 0), 0);
    const mine = replies.filter((r) => r.campaign_id === id);
    const week = mine.filter((r) => dayOf(r.received_at) >= from);
    const count = (rows, l) => rows.filter((r) => r.counted === l).length;
    const byLabel = Object.fromEntries(LABELS.map((l) => [l, count(mine, l)]));
    const weekByLabel = Object.fromEntries(LABELS.map((l) => [l, count(week, l)]));
    const positive = mine.filter((r) => POSITIVE.has(r.counted)).length;
    const replied = mine.filter((r) => !NOT_REPLIES.has(r.counted)).length;
    // Opt-outs: the larger of the sending tool's count and the replies labelled unsubscribe, so a reply opt-out is never missed.
    const toolUnsub = s.reduce((a, r) => a + (Number(r.unsubscribed) || 0), 0);
    const unsubscribed = Math.max(toolUnsub, byLabel.unsubscribe);
    const rate = pct(positive, sent);
    const flag = pauseFlag({ sent, hostile: byLabel.negative_hostile, unsubscribed });
    const c = camps.find((x) => x.campaign_id === id);
    const launch = c && parseDate(c.launch_date);
    const day21 = launch ? fmt(addDays(launch, 20)) : '';
    return {
      id, segment: c?.segment || '', owner: c?.owner || '', sent, sentWeek, replied, positive, rate, band: band(rate, sent),
      byLabel, weekByLabel, positiveWeek: week.filter((r) => POSITIVE.has(r.counted)).length,
      unsubscribed, toolUnsub, labelUnsub: byLabel.unsubscribe, ...flag,
      day21, day21ThisWeek: Boolean(day21) && day21 >= monday && day21 <= sunday,
    };
  });
  const weekRows = replies.filter((r) => dayOf(r.received_at) >= from);
  const positiveWeek = weekRows.filter((r) => POSITIVE.has(r.counted)).length;
  const queue = replies
    .filter((r) => ['positive_interested', 'positive_referral', 'negative_hostile', 'other'].includes(r.counted) && !handledBy(r, to))
    .map((r) => ({ ...r, handling: r.counted === 'other' && lower(r.label) !== 'other' ? `a person reads it and gives the label (stated confidence ${r.confidence}, under 0.7)` : r.handling, overdue: r.due_by && dayOf(r.due_by) < to }));
  const late = replies.filter((r) => r.due_by && handledBy(r, to) && String(r.handled_at) > String(r.due_by));
  return { from, to, monday, sunday, weekday: wd, campaigns, positiveWeek, closer: positiveWeek >= CLOSER_AT, queue, late, problems };
}

export function renderRates(r, { practice } = {}) {
  const L = [];
  L.push(`# Wednesday reply scores, ${r.to}`, '');
  if (practice) L.push('> Practice company: fictional practice data. Not a result, not a benchmark.', '');
  L.push(`Made by \`node scripts/gtm.mjs reply-rates\` from \`work/replies-meetings/first-replies.csv\` (first replies only, labelled by Reply sorter) and \`data/sends.csv\`. Campaigns that sent in the 7 days ${r.from} to ${r.to}.`);
  if (r.weekday !== 3) L.push('', `Note: ${r.to} is not a Wednesday. The rates are the same; the rhythm is weekly, never daily.`);
  L.push('', 'Positive reply rate = first replies labelled interested, soft or referral, over all sends to date. Out-of-office and bounce messages are not replies. Opt-outs are the larger of the sending tool\'s count and the replies labelled unsubscribe. Under 500 sends the rate is reported and nothing is decided. The band is information: the keep, stop or test call is made at the day-21 retro against your baseline.', '');
  L.push('| Campaign | Sent to date | Sent this week | Positive (to date) | Positive reply rate | Band | Hostile | Opt-outs | Pause flag | Day 21 |');
  L.push('|---|---|---|---|---|---|---|---|---|---|');
  for (const c of r.campaigns) {
    L.push(`| ${c.id} | ${c.sent} | ${c.sentWeek} | ${c.positive} | ${c.rate.toFixed(2)}% | ${c.band} | ${c.byLabel.negative_hostile} (${c.hostilePct.toFixed(2)}%) | ${c.unsubscribed} (${c.unsubPct.toFixed(2)}%) | ${c.flag ? `**yes**: ${c.reasons.join('; ')}${c.small ? ' (small sample: under 500 sends)' : ''}` : 'no'} | ${c.day21}${c.day21ThisWeek ? ' (this week: the retro is due)' : ''} |`);
  }
  if (!r.campaigns.length) L.push('| (no campaign sent in the last 7 days) | | | | | | | | | |');
  L.push('', '## First replies this week, by label', '');
  const shown = ['positive_interested', 'positive_soft', 'positive_referral', 'neutral_question', 'negative_notnow', 'negative_notfit', 'negative_hostile', 'unsubscribe', 'ooo', 'bounce', 'other'];
  L.push(`| Campaign | ${shown.join(' | ')} |`, `|---|${shown.map(() => '---').join('|')}|`);
  for (const c of r.campaigns) L.push(`| ${c.id} | ${shown.map((l) => c.weekByLabel[l]).join(' | ')} |`);
  L.push('', '## Closer hand-off', '');
  L.push(r.closer
    ? `**${r.positiveWeek} positive first replies in the 7 days to ${r.to}: 50 or more.** A dedicated closer is needed; the hand-off is due Wednesday morning. Build the pack with Closer hand-off.`
    : `${r.positiveWeek} positive first replies in the 7 days to ${r.to}: ${50 - r.positiveWeek} short of 50. No hand-off.`);
  L.push('', '## Still to handle', '');
  if (!r.queue.length) L.push('Nothing waiting: every interested reply, referral, hostile reply and unsure reply has been handled.');
  for (const q of r.queue) L.push(`- ${q.reply_id}, ${q.company_name}, ${q.counted}${q.due_by ? `, due ${q.due_by}` : ''}${q.overdue ? ' **(overdue)**' : ''}: ${q.handling || ''}`);
  if (r.late.length) {
    L.push('', 'Handled after the due time:');
    for (const q of r.late) L.push(`- ${q.reply_id}, ${q.company_name}, ${q.counted}: due ${q.due_by}, handled ${q.handled_at}.`);
  }
  if (r.problems.length) { L.push('', '## Problems in the labelled file', ''); for (const p of r.problems) L.push(`- ${p}`); }
  return `${L.join('\n')}\n`;
}
