// Market & ICP calculators: the monthly segment review (D01) and the quarter's three scenarios (D02).
// Method: the campaign keep and stop rule (2x the baseline or more keeps, under 50% stops) and the
// 500-send floor from Frontal's gtm-ops-kit at e7bb0d3, applied here per segment; the confidence
// labels from Frontal's gtm-os at 26e80ad (observed: seen once; validated: two or more campaigns or
// 500 or more sends; proven is never set by a calculator); the account math chain from Frontal's
// outbound-skills at fad1a91 (goal over deal value, then each stage's rate back to the accounts),
// run on three rate sets from your own periods. The segment review and the three-scenario rule are
// this repo's. Both calculators read and write files only; every call stays the person's.

import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { readCsv } from './csv.mjs';
import { parseDate, fmt, addDays, daysBetween } from './dates.mjs';
import { readText } from './files.mjs';
import { decisionValues, isBlank } from './receipts.mjs';
import { readFirstReplies, POSITIVE, SAMPLE_FLOOR, pct } from './replies.mjs';
import { KEEP_AT, STOP_UNDER, baselineOf } from './reporting.mjs';

const EPS = 1e-9;
const lower = (s) => String(s ?? '').trim().toLowerCase();
const num = (s) => { const t = String(s ?? '').replace(/,/g, '').trim(); return t === '' ? NaN : Number(t); };
const dayOf = (s) => String(s || '').slice(0, 10);
const money = (n) => Math.round(n).toLocaleString('en-GB');
const rx = (r) => { const t = r.toFixed(2); return (t === '0.50' && r < STOP_UNDER - EPS) || (t === '2.00' && r < KEEP_AT - EPS) ? r.toFixed(3) : t; };
export const TOO_SMALL_MONTH = 'insufficient sample, read again next month';
export const TIERS = ['Tier 1', 'Tier 2', 'Tier 3'];

const csvOrNull = (file) => (existsSync(file) ? readCsv(file).records : null);

function monthBounds(month) {
  const m = /^(\d{4})-(\d{2})$/.exec(String(month || ''));
  if (!m) throw new Error(`Not a month (YYYY-MM): ${month}`);
  const start = parseDate(`${m[1]}-${m[2]}-01`);
  if (!start) throw new Error(`Not a month (YYYY-MM): ${month}`);
  const next = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 1));
  return { start, end: addDays(next, -1) };
}

function quarterStartOf(d) {
  return new Date(Date.UTC(d.getUTCFullYear(), Math.floor(d.getUTCMonth() / 3) * 3, 1));
}

export function quarterOf(d) {
  return `${d.getUTCFullYear()}-Q${Math.floor(d.getUTCMonth() / 3) + 1}`;
}

// Accounts on hand by segment and tier, from the latest scoring. Disqualified rows are counted apart.
export function accountsOnHand(ws) {
  const rows = csvOrNull(join(ws.work, 'market-icp', 'accounts-scored.csv'));
  if (!rows) return null;
  const by = {};
  for (const r of rows) {
    const seg = r.segment || 'no segment';
    if (!by[seg]) by[seg] = { 'Tier 1': 0, 'Tier 2': 0, 'Tier 3': 0, disqualified: 0, total: 0 };
    const t = TIERS.find((x) => lower(x) === lower(r.tier));
    if (t) { by[seg][t]++; by[seg].total++; } else if (lower(r.tier) === 'disqualified') by[seg].disqualified++;
  }
  return by;
}

// The call for one segment against your agreed baseline (the one the day-21 retro uses).
// Under 500 sends nothing is decided; without a baseline nothing is recommended.
export function segmentCall({ sends, rate, baseline }) {
  if (sends < SAMPLE_FLOOR) return { call: 'too small', ratio: null, text: `Hold: ${TOO_SMALL_MONTH} (${sends} sends, under ${SAMPLE_FLOOR}).` };
  if (!baseline) return { call: 'no baseline', ratio: null, text: 'No baseline set: figures only, no recommendation.' };
  const ratio = rate / baseline;
  if (ratio >= KEEP_AT - EPS) return { call: 'expand', ratio, text: `Expand: ${rx(ratio)}x your baseline (2x or more).` };
  if (ratio < STOP_UNDER - EPS) return { call: 'drop', ratio, text: `Drop: ${rx(ratio)}x your baseline (under 50%).` };
  return { call: 'hold', ratio, text: `Hold: ${rx(ratio)}x your baseline (between 50% and 2x).` };
}

// observed: seen once; validated: two or more campaigns, or 500 sends or more. Proven needs the same
// result review after review, which only the person can say, so no calculator sets it.
export function confidenceOf({ sends, campaigns }) {
  return sends >= SAMPLE_FLOOR || campaigns >= 2 ? 'validated' : 'observed';
}

// The segment review: per segment, from the start of the quarter (or --from) to the month's end
// (or the date it is read on, if earlier).
export function segments(ws, { month, from, asOf, dealsFile }) {
  const { start, end } = monthBounds(month);
  const toD = end.getTime() < asOf.getTime() ? end : asOf;
  const fromD = from ? parseDate(from) : quarterStartOf(start);
  if (!fromD) throw new Error(`Not a date (YYYY-MM-DD): ${from}`);
  if (fromD.getTime() > toD.getTime()) throw new Error(`The window is empty: ${fmt(fromD)} is after ${fmt(toD)}.`);
  const F = fmt(fromD);
  const T = fmt(toD);
  const inWin = (d) => { const x = dayOf(d); return Boolean(x) && x >= F && x <= T; };
  const missing = [];
  const sends = csvOrNull(join(ws.data, 'sends.csv'));
  if (!sends) throw new Error('data/sends.csv is missing: the segment rates need the sends per day and campaign.');
  const campaigns = csvOrNull(join(ws.data, 'campaigns.csv')) || [];
  if (!campaigns.length) missing.push('data/campaigns.csv');
  const { rows: replies, problems } = readFirstReplies(ws);
  const meetings = csvOrNull(join(ws.data, 'meetings.csv'));
  if (!meetings) missing.push('data/meetings.csv');
  const dealsPath = dealsFile || join(ws.data, 'deals.csv');
  const deals = csvOrNull(dealsPath);
  if (!deals) missing.push('data/deals.csv');
  const accounts = csvOrNull(join(ws.data, 'accounts.csv')) || [];
  const onHand = accountsOnHand(ws);
  if (!onHand) missing.push('work/market-icp/accounts-scored.csv');
  const segOfDomain = new Map(accounts.map((a) => [lower(a.domain), a.segment]));
  const segOfCampaign = new Map(campaigns.map((c) => [c.campaign_id, c.segment]));

  const names = [...new Set([
    ...Object.keys(onHand || {}).filter((s) => s !== 'no segment'),
    ...campaigns.map((c) => c.segment).filter(Boolean),
    ...(deals || []).map((d) => d.segment).filter(Boolean),
  ])];
  const blank = () => ({ sends: 0, positive: 0, campaigns: [], noSends: [], loaded: new Set(), loadedKnown: true, meetings: 0, opportunities: 0, won: [], lost: [] });
  const seg = Object.fromEntries(names.map((s) => [s, blank()]));
  const at = (s) => { const k = s || 'no segment'; if (!seg[k]) seg[k] = blank(); return seg[k]; };

  for (const c of campaigns) {
    const s = at(c.segment);
    const sent = sends.filter((r) => r.campaign_id === c.campaign_id && inWin(r.date)).reduce((a, r) => a + (Number(r.sent) || 0), 0);
    if (!sent) {
      const launched = parseDate(c.launch_date);
      if (launched && fmt(launched) <= T) s.noSends.push(`${c.campaign_id} (${c.channel || 'no channel'})`);
      continue;
    }
    s.sends += sent;
    s.campaigns.push(c.campaign_id);
    s.positive += replies.filter((r) => r.campaign_id === c.campaign_id && inWin(r.received_at) && POSITIVE.has(r.counted)).length;
    // Accounts loaded: the company domains on the send-ready exports of the campaign's lists.
    const lists = String(c.list || '').split(/[;|]/).map((x) => x.trim()).filter(Boolean);
    if (!lists.length) s.loadedKnown = false;
    for (const l of lists) {
      const ex = csvOrNull(join(ws.work, 'exports', `${l}.csv`));
      if (!ex) { s.loadedKnown = false; continue; }
      for (const r of ex) { const d = lower(r.company_domain) || lower(String(r.email || '').split('@')[1]); if (d) s.loaded.add(d); }
    }
  }
  if (meetings) for (const m of meetings) if (lower(m.status) === 'held' && inWin(m.meeting_date)) at(segOfCampaign.get(m.campaign_id) || segOfDomain.get(lower(m.company_domain))).meetings++;
  if (deals) {
    for (const d of deals) {
      const s = at(d.segment || segOfDomain.get(lower(d.company_domain)));
      if (inWin(d.created_date)) s.opportunities++;
      const st = lower(d.status);
      if ((st === 'won' || st === 'lost') && inWin(d.closed_date)) {
        const created = parseDate(dayOf(d.created_date));
        const closed = parseDate(dayOf(d.closed_date));
        const row = { deal: d.deal_name, amount: num(d.amount), days: created && closed ? daysBetween(created, closed) : null, reason: d.lost_reason || '' };
        (st === 'won' ? s.won : s.lost).push(row);
      }
    }
  }

  const totalSends = Object.values(seg).reduce((a, s) => a + s.sends, 0);
  const totalPositive = Object.values(seg).reduce((a, s) => a + s.positive, 0);
  const allRate = totalSends ? pct(totalPositive, totalSends) : 0;
  const base = baselineOf(readText(ws.metrics));
  const baseline = base.rate;
  const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
  const rows = Object.entries(seg).filter(([name, s]) => name !== 'no segment' || s.sends || s.meetings || s.opportunities || s.won.length || s.lost.length).map(([name, s]) => {
    const rate = pct(s.positive, s.sends);
    const closed = s.won.length + s.lost.length;
    const verdict = segmentCall({ sends: s.sends, rate, baseline });
    return {
      segment: name, tiers: onHand?.[name] || null, campaigns: s.campaigns, noSends: s.noSends,
      loaded: s.campaigns.length ? (s.loadedKnown ? s.loaded.size : null) : 0,
      sends: s.sends, positive: s.positive, rate, meetings: meetings ? s.meetings : null, opportunities: deals ? s.opportunities : null,
      won: s.won, lost: s.lost, winRate: closed ? (100 * s.won.length) / closed : null,
      avgWon: mean(s.won.map((w) => w.amount).filter(Number.isFinite)), daysToClose: mean(s.won.map((w) => w.days).filter((x) => x !== null)),
      confidence: confidenceOf({ sends: s.sends, campaigns: s.campaigns.length }), ...verdict,
    };
  });
  return { month, from: F, to: T, baseline: base, allRate, totalSends, totalPositive, rows, missing, problems, dealsFile: dealsFile || null };
}

const opt = (v, f) => (v === null || v === undefined ? 'unknown' : f(v));

export function renderSegments(s, { practice, dealsLabel = 'data/deals.csv' } = {}) {
  const L = [`# Segment review, ${s.month}`, ''];
  if (practice) L.push('> Practice company: fictional practice data. Not a result, not a benchmark.', '');
  L.push(`Made by \`node scripts/gtm.mjs segments\` for ${s.from} to ${s.to}, from \`data/campaigns.csv\`, \`data/sends.csv\`, \`work/replies-meetings/first-replies.csv\` (first replies only), \`data/meetings.csv\` (held), \`${dealsLabel}\`, \`data/accounts.csv\`, \`work/market-icp/accounts-scored.csv\` and the send-ready exports in \`work/exports/\`.`);
  const b = s.baseline;
  L.push('', b.rate === null
    ? 'No baseline is set in `gtm/metric-definitions.md` (`baseline_positive_reply_rate`): the figures are shown and nothing is recommended until you set one.'
    : `Baseline: your agreed positive reply rate, ${b.rate}%${b.setOn ? `, set on ${b.setOn}` : ''}${b.from ? ` (${b.from})` : ''}, from \`gtm/metric-definitions.md\`, the same one the day-21 retro reads. A segment at 2x the baseline or more, at 500 sends or more, reads expand; under 50% of it reads drop; in between, or under 500 sends, hold.`);
  L.push('', `All segments together in the window: ${s.totalPositive} positive first replies on ${s.totalSends} sends, ${s.allRate.toFixed(2)}%. The call is yours (D01): expanding or dropping a segment is an edit to \`gtm/icp.md\`, which asks you and voids the ICP agreement.`, '');
  L.push('## Results per segment', '');
  L.push('| Segment | Tier 1 / 2 / 3 on hand | Campaigns that sent | Accounts loaded | Sends | Positive | Positive reply rate | Meetings held | Opportunities | Won | Lost | Win rate | Average won | Days to close |');
  L.push('|---|---|---|---|---|---|---|---|---|---|---|---|---|---|');
  for (const r of s.rows) {
    const t = r.tiers ? `${r.tiers['Tier 1']} / ${r.tiers['Tier 2']} / ${r.tiers['Tier 3']}` : 'unknown';
    L.push(`| ${r.segment} | ${t} | ${r.campaigns.join(', ') || 'none'} | ${opt(r.loaded, String)} | ${r.sends} | ${r.positive} | ${r.sends ? `${r.rate.toFixed(2)}%` : 'n/a'} | ${opt(r.meetings, String)} | ${opt(r.opportunities, String)} | ${r.won.length} | ${r.lost.length} | ${opt(r.winRate, (x) => `${x.toFixed(0)}%`)} | ${opt(r.avgWon, money)} | ${opt(r.daysToClose, (x) => x.toFixed(0))} |`);
  }
  L.push('', '## What the numbers meet', '');
  L.push('| Segment | Sends | Rate against your baseline | Reads | Confidence |');
  L.push('|---|---|---|---|---|');
  for (const r of s.rows) L.push(`| ${r.segment} | ${r.sends} | ${r.ratio === null ? 'n/a' : `${rx(r.ratio)}x`} | ${r.text} | ${r.confidence} |`);
  L.push('', 'Confidence: observed is one campaign under 500 sends; validated is two campaigns or more, or 500 sends or more. Proven needs the same result review after review: only you can say it.');
  const losses = s.rows.flatMap((r) => r.lost.map((l) => ({ ...l, segment: r.segment })));
  L.push('', '## Losses in the window, with their recorded reason', '');
  if (!losses.length) L.push('None.');
  for (const l of losses) L.push(`- ${l.deal} (${l.segment}, ${Number.isFinite(l.amount) ? money(l.amount) : 'no amount'}): ${l.reason || 'no reason recorded'}`);
  const quiet = s.rows.filter((r) => r.noSends.length);
  if (quiet.length) {
    L.push('', '## Campaigns with no sends in the window', '');
    for (const r of quiet) L.push(`- ${r.segment}: ${r.noSends.join(', ')}. Not in the rates; their results are read in the channel review (D11).`);
  }
  if (s.missing.length || s.problems.length) {
    L.push('', '## Missing or unreadable', '');
    for (const m of s.missing) L.push(`- ${m} is missing: its figures show as unknown.`);
    for (const p of s.problems) L.push(`- ${p}`);
  }
  return `${L.join('\n')}\n`;
}

// ---------------------------------------------------------------- the three scenarios (D02)

// The rate sets: base is the latest period's rate at each step; low and high the lowest and highest
// across your periods. With one period only, low and high stay blank: you give them.
export function rateSets(rows) {
  const periods = [...new Set(rows.map((r) => String(r.period || '').trim()).filter(Boolean))].sort();
  if (!periods.length) return { periods, steps: [], base: null, low: null, high: null };
  const latest = periods[periods.length - 1];
  const steps = rows.filter((r) => r.period === latest).map((r) => ({ from: lower(r.from_stage), to: lower(r.to_stage) }));
  const val = (r) => { const n = num(r.rate); return Number.isFinite(n) && n > 0 && n <= 1 ? n : null; };
  const of = (st) => rows.filter((r) => lower(r.from_stage) === st.from && lower(r.to_stage) === st.to).map((r) => ({ period: r.period, rate: val(r) })).filter((x) => x.rate !== null);
  const set = (pick) => {
    const out = steps.map((st) => ({ ...st, ...pick(of(st), st) }));
    return out.every((x) => x.rate !== null) ? out : null;
  };
  const base = set((xs) => { const x = xs.find((y) => y.period === latest); return { rate: x ? x.rate : null, period: latest }; });
  const multi = periods.length > 1;
  const low = multi ? set((xs) => { const x = xs.reduce((a, b) => (a && a.rate <= b.rate ? a : b), null); return { rate: x ? x.rate : null, period: x?.period }; }) : null;
  const high = multi ? set((xs) => { const x = xs.reduce((a, b) => (a && a.rate >= b.rate ? a : b), null); return { rate: x ? x.rate : null, period: x?.period }; }) : null;
  return { periods, steps, base, low, high };
}

// Goal to accounts, walking each stage's rate back from won. Deals needed are whole deals.
export function chain(goal, dealValue, set) {
  const deals = Math.ceil(goal / dealValue - EPS);
  const walk = [{ stage: 'won', n: deals }];
  let n = deals;
  for (const st of [...set].reverse()) { n /= st.rate; walk.push({ stage: st.from, n }); }
  return { deals, walk, accounts: Math.ceil(n - EPS) };
}

function dealValueOf(ws, given, deals) {
  if (Number.isFinite(given) && given > 0) return { value: given, source: 'given with --deal-value' };
  const m = /Average deal value used:\s*([\d,]+)/i.exec(readText(ws.forecast));
  if (m) return { value: num(m[1]), source: 'your figure in gtm/forecast.md' };
  const won = (deals || []).filter((d) => lower(d.status) === 'won').map((d) => num(d.amount)).filter(Number.isFinite);
  if (won.length) return { value: won.reduce((a, b) => a + b, 0) / won.length, source: `the average of ${won.length} won deal(s) in data/deals.csv` };
  return null;
}

export function scenarios(ws, { period, asOf, dealValue }) {
  const quota = csvOrNull(join(ws.data, 'quota.csv'));
  const goals = (quota || []).filter((r) => String(r.period).trim() === period).map((r) => ({ segment: r.segment, goal: num(r.quota) })).filter((g) => Number.isFinite(g.goal) && g.goal > 0);
  if (!goals.length) throw new Error(`No goal for ${period} in data/quota.csv: give the goal and its split by segment first (Account math asks for it; it is never filled in for you).`);
  const deals = csvOrNull(join(ws.data, 'deals.csv'));
  const dv = dealValueOf(ws, dealValue, deals);
  if (!dv) throw new Error('No average deal value: give one with --deal-value, write it in gtm/forecast.md, or record won deals in data/deals.csv.');
  const ratesFile = csvOrNull(join(ws.data, 'funnel-rates.csv'));
  if (!ratesFile) throw new Error('data/funnel-rates.csv is missing: the scenarios run on your own rates at each step, never on a filled-in one.');
  const sets = rateSets(ratesFile);
  if (!sets.base) throw new Error('data/funnel-rates.csv has no complete set of rates for its latest period: give a rate at every step.');
  const onHand = accountsOnHand(ws);
  const names = { low: 'Low', base: 'Base', high: 'High' };
  const result = {};
  for (const key of ['low', 'base', 'high']) {
    const set = sets[key];
    if (!set) { result[key] = null; continue; }
    const rows = goals.map((g) => {
      const c = chain(g.goal, dv.value, set);
      const h = onHand?.[g.segment] || null;
      return { segment: g.segment, goal: g.goal, ...c, onHand: h, gap: h ? c.accounts - h.total : null };
    });
    result[key] = { name: names[key], set, rows, accounts: rows.reduce((a, r) => a + r.accounts, 0), deals: rows.reduce((a, r) => a + r.deals, 0) };
  }
  // The latest segment review on file, and whether its decision is recorded.
  let d01 = null;
  if (existsSync(ws.receipts)) {
    const f = readdirSync(ws.receipts).filter((x) => /^\d{4}-\d{2}-\d{2}_D01_/.test(x) && x.slice(0, 10) <= fmt(asOf)).sort().pop();
    if (f) { const v = decisionValues(readText(join(ws.receipts, f)))[0]; d01 = { file: `work/receipts/${f}`, decided: v !== undefined && !isBlank(v), decision: v || '' }; }
  }
  const total = goals.reduce((a, g) => a + g.goal, 0);
  const onHandTotal = onHand ? goals.reduce((a, g) => a + (onHand[g.segment]?.total || 0), 0) : null;
  return { period, date: fmt(asOf), goals, total, dealValue: dv, periods: sets.periods, scenarios: result, onHandTotal, onHandMissing: !onHand, d01 };
}

const pctR = (r) => `${+(r * 100).toFixed(1)}%`;
const plural = (st) => { const w = st === 'contacted' ? 'contacted' : /y$/.test(st) ? `${st.slice(0, -1)}ies` : `${st}s`; return w[0].toUpperCase() + w.slice(1); };

export function renderScenarios(s, { practice } = {}) {
  const L = [`# Three scenarios for ${s.period}`, ''];
  if (practice) L.push('> Practice company: fictional practice data. Not a result, not a benchmark.', '');
  L.push(`Made by \`node scripts/gtm.mjs scenarios\` on ${s.date} from \`data/quota.csv\` (the goal and its split), the average deal value (${s.dealValue.source}), \`data/funnel-rates.csv\` (your own rates, periods ${s.periods.join(', ')}) and \`work/market-icp/accounts-scored.csv\` (accounts on hand, not disqualified). Account math's chain, run on three rate sets: base is your latest period; low and high are your lowest and highest rate at each step across your periods.`, '');
  L.push(`- Goal: ${money(s.total)} won value in ${s.period} (${s.goals.map((g) => `${g.segment} ${money(g.goal)}`).join(', ')}).`);
  L.push(`- Average deal value: ${money(s.dealValue.value)}.`);
  L.push(`- Latest segment review (D01): ${s.d01 ? `${s.d01.file}, ${s.d01.decided ? `decision recorded: ${s.d01.decision}` : 'decision still blank'}` : 'none on file yet'}.`, '');
  L.push('## The rate sets', '');
  const base = s.scenarios.base.set;
  L.push('| Step | Low | Base | High |', '|---|---|---|---|');
  base.forEach((st, i) => {
    const cell = (k) => (s.scenarios[k] ? `${pctR(s.scenarios[k].set[i].rate)} (${s.scenarios[k].set[i].period})` : 'blank: you give it');
    L.push(`| ${st.from} to ${st.to} | ${cell('low')} | ${cell('base')} | ${cell('high')} |`);
  });
  if (!s.scenarios.low) L.push('', 'One period of rates only: low and high stay blank until you give them.');
  for (const key of ['low', 'base', 'high']) {
    const sc = s.scenarios[key];
    if (!sc) continue;
    L.push('', `## ${sc.name}: ${sc.deals} deals, about ${money(sc.accounts)} accounts`, '');
    L.push(`| Segment | Goal | ${['Deals', ...sc.set.slice().reverse().map((st, i, a) => (i === a.length - 1 ? 'Accounts needed' : plural(st.from)))].join(' | ')} | Accounts on hand (Tier 1 / 2 / 3) | Gap |`);
    L.push(`|---|---|${sc.set.map(() => '---|').join('')}---|---|---|`);
    for (const r of sc.rows) {
      const steps = r.walk.slice(1).map((w, i, a) => (i === a.length - 1 ? money(r.accounts) : w.n.toFixed(1)));
      const h = r.onHand ? `${r.onHand.total} (${r.onHand['Tier 1']} / ${r.onHand['Tier 2']} / ${r.onHand['Tier 3']})` : 'unknown';
      L.push(`| ${r.segment} | ${money(r.goal)} | ${r.deals} | ${steps.join(' | ')} | ${h} | ${r.gap === null ? 'unknown' : r.gap > 0 ? `${r.gap} short` : `${-r.gap} spare`} |`);
    }
    if (s.onHandTotal !== null) { const g = sc.accounts - s.onHandTotal; L.push(`| all | ${money(s.total)} | ${sc.deals} | ${sc.set.map((x, i, a) => (i === a.length - 1 ? money(sc.accounts) : '')).join(' | ')} | ${s.onHandTotal} | ${g > 0 ? `${g} short` : `${-g} spare`} |`); }
  }
  L.push('', '## What this hands over', '');
  L.push('The quarter\'s plan is yours (D02): which scenario to plan on, and how to close any gap (more accounts through Lookalikes, a better rate at one step, or a smaller goal). The plan you choose goes into `gtm/forecast.md` only with your yes. Every rate here is your own; none is a benchmark.');
  return `${L.join('\n')}\n`;
}
