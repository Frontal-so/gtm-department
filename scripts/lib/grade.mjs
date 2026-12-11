// List grade: nine checks on a contact list before any send, a weighted
// grade from A to F, and the hard blocks that stop a list whatever its grade.
// Ported from Frontal's list scorecard script (gtm-ops-kit, scripts/score-list.py,
// MIT, Frontal); the method is in .claude/skills/list-grade/checks.md.
//
// Changes from the source, for this repo: verification counts only statuses
// verified in the last 42 days (the same rule as the 90% gate); the gateway
// check reads a yes or no `gateway` column the person fills from their own
// verifier, never a vendor list; the accept titles, the industries and the
// regulated industries come from gtm/icp.md; a check with no data is unknown
// and says what it needs.

import { readText } from './files.mjs';
import { parseDate, daysBetween } from './dates.mjs';
import { DEFAULT_VERIFIED_STATUSES, MAX_VERIFICATION_AGE_DAYS } from './gates.mjs';

export const GRADE_BLOCK_BELOW = 'C';
export const DEFAULT_COMPANY_CAP = 3;

const CATCH_ALL = new Set(['catch_all', 'catch-all', 'catchall', 'accept_all', 'accept-all', 'acceptall', 'unknown_catchall', 'risky']);
const ROLE_MAILBOXES = new Set(['info', 'contact', 'hello', 'admin', 'office', 'sales', 'support', 'team', 'hr', 'jobs', 'careers', 'enquiries', 'inquiries', 'mail', 'hq']);
const JUNK_TITLE = /\b(intern|assistant|coordinator|student|trainee|part[- ]time|retired|aspiring|freelance|volunteer)\b/i;
const FAKE_NAME = /^(admin|info|test|user|unknown|n\/?a)$/i;
const YES = new Set(['yes', 'y', 'true', '1']);

const ALIASES = {
  email: ['email', 'email_address', 'work_email', 'contact_email'],
  first_name: ['first_name', 'firstname', 'first name', 'first'],
  last_name: ['last_name', 'lastname', 'last name', 'last'],
  title: ['title', 'job_title', 'job title', 'position'],
  company: ['company_name', 'company', 'organization', 'account_name'],
  domain: ['company_domain', 'domain', 'website', 'company_website'],
  verification: ['verification_status', 'email_status', 'verification', 'email_verification', 'verify_status'],
  verified_on: ['verified_on', 'verification_date', 'verified_at'],
  gateway: ['gateway', 'security_gateway', 'mail_gateway'],
  industry: ['industry', 'company_industry'],
};

function columnOf(header, key) {
  const lowered = new Map(header.map((h) => [h.toLowerCase().trim(), h]));
  for (const a of ALIASES[key]) if (lowered.has(a)) return lowered.get(a);
  return null;
}

export function normDomain(value) {
  return String(value || '').trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0];
}

const share = (part, whole) => (whole ? (100 * part) / whole : 0);
// 100 when the bad share is at or under okAt, 0 at or over zeroAt, a straight line between.
export function lineScore(badPct, okAt, zeroAt) {
  if (badPct <= okAt) return 100;
  if (badPct >= zeroAt) return 0;
  return (100 * (zeroAt - badPct)) / (zeroAt - okAt);
}

export function gradeOf(avg) {
  return avg >= 90 ? 'A' : avg >= 80 ? 'B' : avg >= 70 ? 'C' : avg >= 60 ? 'D' : 'F';
}

const listItems = (s) => s.replace(/\([^)]*\)/g, '').split(/[,;]/).map((x) => x.trim().toLowerCase()).filter((x) => x && !/to fill/.test(x));

// What List grade reads from gtm/icp.md: the accept titles (the Title accept
// table), the industries a list may hold and the regulated industries (the
// "List checks" section). Anything still "(to fill)" is left empty.
export function listRulesFrom(text) {
  const rules = { titles: [], industries: [], regulated: [] };
  let section = '';
  for (const line of String(text || '').split(/\r?\n/)) {
    const h = /^##\s+(.+)$/.exec(line);
    if (h) { section = h[1].trim().toLowerCase(); continue; }
    if (section === 'title accept') {
      const cells = line.split('|').map((c) => c.trim());
      if (cells.length >= 4 && cells[1] && !/^-+$/.test(cells[1]) && cells[1].toLowerCase() !== 'buying role' && !/to fill/.test(cells[2])) rules.titles.push(...listItems(cells[2]));
    }
    if (section === 'list checks') {
      const ind = /^\s*-\s*Industries a list may hold:\s*(.+)$/i.exec(line);
      if (ind && !/to fill/i.test(ind[1])) rules.industries = listItems(ind[1]);
      const reg = /^\s*-\s*Regulated industries[^:]*:\s*(.+)$/i.exec(line);
      if (reg && !/to fill/i.test(reg[1]) && !/^none\b/i.test(reg[1].trim())) rules.regulated = listItems(reg[1]);
    }
  }
  return rules;
}

export function listRulesFor(ws) {
  return listRulesFrom(readText(ws.icp));
}

// header, records: the list. opts: today (Date), verifiedStatuses (Set),
// rules ({ titles, industries, regulated }), cap (contacts per company).
export function gradeList(header, records, opts = {}) {
  const rules = opts.rules || { titles: [], industries: [], regulated: [] };
  const cap = opts.cap ?? DEFAULT_COMPANY_CAP;
  const verifiedSet = opts.verifiedStatuses || new Set(DEFAULT_VERIFIED_STATUSES);
  const maxAge = opts.maxAgeDays ?? MAX_VERIFICATION_AGE_DAYS;
  const rows = records.filter((r) => Object.values(r).some((v) => String(v ?? '').trim()));
  const n = rows.length;
  const col = Object.fromEntries(Object.keys(ALIASES).map((k) => [k, columnOf(header, k)]));
  const get = (r, k) => (col[k] ? String(r[col[k]] ?? '').trim() : '');
  const checks = [];
  const issues = [];
  const hardBlocks = [];
  const add = (no, name, score, weight, detail) => checks.push({ no, name, score, weight, detail });

  if (!n) return { rows: 0, checks, issues, hardBlocks: ['The list has no rows.'], scored: 0, avg: 0, grade: 'F', blocked: true, smallList: false };

  // 1. Verification coverage (counted double)
  if (col.verification) {
    let fresh = 0;
    for (const r of rows) {
      const s = get(r, 'verification').toLowerCase();
      if (!get(r, 'email') || !verifiedSet.has(s)) continue;
      if (col.verified_on && opts.today) {
        const on = parseDate(get(r, 'verified_on'));
        const age = on ? daysBetween(on, opts.today) : null;
        if (age === null || age < 0 || age > maxAge) continue;
      }
      fresh++;
    }
    const cov = share(fresh, n);
    add(1, 'Verification coverage', Math.max(0, 100 - (100 - cov) * 2), 2, `${cov.toFixed(1)}% verified in the last ${maxAge} days (${fresh} of ${n})`);
    if (cov < 90) hardBlocks.push(`Only ${cov.toFixed(1)}% verified in the last ${maxAge} days: re-verify before any send (90% or stop).`);
  } else {
    add(1, 'Verification coverage', null, 2, 'unknown: no verification column. Run the outside verifier, then grade again');
    hardBlocks.push('No verification data: the list cannot go out until it is verified.');
  }

  // 2. Duplicate emails
  const emails = rows.map((r) => get(r, 'email').toLowerCase()).filter(Boolean);
  const dup = emails.length - new Set(emails).size;
  const dupPct = share(dup, emails.length);
  add(2, 'Duplicate emails', lineScore(dupPct, 1, 10), 1, `${dup} duplicates (${dupPct.toFixed(1)}%)`);
  if (dupPct > 1) issues.push([2, `${dup} duplicate emails (${dupPct.toFixed(1)}%): run Dedupe before upload.`]);

  // 3. Company concentration (shared with Company cap)
  const counts = companyCounts(rows, get);
  const over = [...counts].filter(([, c]) => c > cap);
  const overRows = over.reduce((s, [, c]) => s + c - cap, 0);
  const overPct = share(overRows, n);
  add(3, 'Company concentration', lineScore(overPct, 2, 20), 1, `${over.length} companies above the cap of ${cap} (${overRows} rows over)`);
  if (over.length) issues.push([3, `Over the cap of ${cap} a company: ${over.sort((a, b) => b[1] - a[1]).slice(0, 3).map(([d, c]) => `${d} x${c}`).join(', ')}. Run Company cap.`]);

  // 4. Title match against the Title accept list
  if (rules.titles.length && col.title) {
    const titled = rows.filter((r) => get(r, 'title'));
    const match = titled.filter((r) => rules.titles.some((t) => get(r, 'title').toLowerCase().includes(t))).length;
    const rel = share(match, titled.length);
    add(4, 'Title match', rel >= 80 ? 100 : rel >= 40 ? 50 : 0, 1, `${rel.toFixed(1)}% of titles match Title accept`);
    if (rel < 80) issues.push([1, `Title drift: only ${rel.toFixed(1)}% match Title accept in gtm/icp.md. Tighten the search.`]);
  } else {
    add(4, 'Title match', null, 1, col.title ? 'unknown: fill Title accept in gtm/icp.md' : 'unknown: no title column');
  }

  // 5. Junk titles
  if (col.title) {
    const bad = rows.filter((r) => JUNK_TITLE.test(get(r, 'title'))).length;
    const badPct = share(bad, n);
    add(5, 'Junk titles', lineScore(badPct, 2, 10), 1, `${bad} rows (${badPct.toFixed(1)}%)`);
    if (badPct > 2) issues.push([2, `${bad} junk titles (intern, assistant and the like): filter by seniority.`]);
  } else add(5, 'Junk titles', null, 1, 'unknown: no title column');

  // 6. Risky addresses: role mailboxes plus catch-all results
  const role = emails.filter((e) => ROLE_MAILBOXES.has(e.split('@')[0])).length;
  const rolePct = share(role, emails.length);
  let caPct = 0;
  let note = `${role} role mailboxes (${rolePct.toFixed(1)}%)`;
  if (col.verification) {
    const ca = rows.filter((r) => CATCH_ALL.has(get(r, 'verification').toLowerCase())).length;
    caPct = share(ca, n);
    note += `, ${ca} catch-all or risky (${caPct.toFixed(1)}%)`;
  } else note += ', catch-all unknown (no verification column)';
  add(6, 'Risky addresses', lineScore(rolePct + caPct, 5, 30), 1, note);
  if (role) issues.push([2, `${role} role mailboxes (info@, sales@ and the like): drop them from cold sends.`]);
  if (caPct > 15) issues.push([2, `${caPct.toFixed(1)}% catch-all: resolve or send apart.`]);

  // 7. Industry fit (counted double)
  if (rules.industries.length && col.industry) {
    const withInd = rows.filter((r) => get(r, 'industry'));
    const fit = withInd.filter((r) => rules.industries.some((t) => get(r, 'industry').toLowerCase().includes(t))).length;
    const fitPct = share(fit, withInd.length);
    add(7, 'Industry fit', Math.min(100, (fitPct * 100) / 80), 2, `${fitPct.toFixed(1)}% in the industries gtm/icp.md lists`);
    if (fitPct < 80) issues.push([1, `${(100 - fitPct).toFixed(0)}% of rows outside the listed industries.`]);
  } else {
    add(7, 'Industry fit', null, 2, col.industry ? 'unknown: fill "Industries a list may hold" in gtm/icp.md' : 'unknown: no industry column');
  }

  // 8. Name quality
  if (col.first_name) {
    const good = rows.filter((r) => {
      const fn = get(r, 'first_name');
      const ln = get(r, 'last_name');
      return fn && ln && !FAKE_NAME.test(fn) && !fn.includes('@') && !(fn.length > 1 && fn === fn.toUpperCase() && /[A-Z]/.test(fn));
    }).length;
    const goodPct = share(good, n);
    add(8, 'Name quality', goodPct >= 95 ? 100 : Math.max(0, goodPct), 1, `${goodPct.toFixed(1)}% have a clean first and last name`);
    if (goodPct < 95) issues.push([3, `${n - good} rows with a missing or suspect name: fix them before writing first lines.`]);
  } else add(8, 'Name quality', null, 1, 'unknown: no name columns');

  // 9. Gateway share (a yes or no column from the person's own verifier)
  const regulatedList = rules.regulated.length && col.industry && rows.some((r) => rules.regulated.some((t) => get(r, 'industry').toLowerCase().includes(t)));
  const gwFilled = col.gateway ? rows.filter((r) => get(r, 'gateway')).length : 0;
  if (col.gateway && gwFilled) {
    const gw = rows.filter((r) => YES.has(get(r, 'gateway').toLowerCase())).length;
    const gwPct = share(gw, n);
    add(9, 'Gateway share', lineScore(gwPct, 10, 50), 1, `${gw} rows (${gwPct.toFixed(1)}%) behind a mail security gateway`);
    if (gw) issues.push([1, `${gw} rows behind a mail security gateway (${gwPct.toFixed(1)}%): send them apart or last, never mixed in.`]);
    if (gw && gw < n && regulatedList) hardBlocks.push(`${gw} gateway rows mixed into a list in a regulated industry: split them into their own list first.`);
  } else {
    add(9, 'Gateway share', null, 1, 'unknown: fill the gateway column (yes or no) from your verifier or a mail-record lookup');
    issues.push([1, 'Gateway status unknown: mark each row yes or no before sending.']);
  }

  const scored = checks.filter((c) => c.score !== null);
  const totalW = scored.reduce((s, c) => s + c.weight, 0);
  const avg = totalW ? scored.reduce((s, c) => s + c.score * c.weight, 0) / totalW : 0;
  const grade = totalW ? gradeOf(avg) : 'F';
  const blocked = hardBlocks.length > 0 || 'CDF'.indexOf(grade) > 'CDF'.indexOf(GRADE_BLOCK_BELOW);
  return { rows: n, checks, issues: issues.sort((a, b) => a[0] - b[0]).map((x) => x[1]), hardBlocks, scored: scored.length, avg, grade, blocked, smallList: n < 100 };
}

// Contacts per company: the company domain, else the email's domain.
export function companyCounts(rows, get) {
  const counts = new Map();
  for (const r of rows) {
    const e = get(r, 'email');
    const d = normDomain(get(r, 'domain')) || (e.includes('@') ? e.split('@').pop().toLowerCase() : '');
    if (d) counts.set(d, (counts.get(d) || 0) + 1);
  }
  return counts;
}

export function renderScorecard(name, file, g, { practice = false, date = '' } = {}) {
  const lines = [`# List grade: ${name}`, ''];
  if (practice) lines.push('> Practice company: fictional practice data. Not a result, not a benchmark.', '');
  lines.push(`File: \`${file}\` (${g.rows} rows). Graded on ${date} with \`node scripts/gtm.mjs grade\`.`, '');
  lines.push(`**Grade: ${g.grade} (${Math.round(g.avg)} of 100)**, ${g.scored} of 9 checks scored.${g.blocked ? ' **Blocked: this list does not go out.**' : ''}`, '');
  if (g.smallList) lines.push(`Under 100 rows: the shares are weak evidence; read the list by eye as well.`, '');
  lines.push('| Check | Score | Detail |', '|---|---|---|');
  for (const c of g.checks) lines.push(`| ${c.no}. ${c.name}${c.weight === 2 ? ' (counts double)' : ''} | ${c.score === null ? 'unknown' : Math.round(c.score)} | ${c.detail} |`);
  lines.push('', '## Hard blocks', '', ...(g.hardBlocks.length ? g.hardBlocks.map((x) => `- ${x}`) : ['None.']));
  lines.push('', '## Top issues', '', ...(g.issues.length ? g.issues.slice(0, 6).map((x, i) => `${i + 1}. ${x}`) : ['None found.']));
  lines.push('', '## The rule', '', 'Below C, the list does not go out: fix the top issues and grade again, aiming for B or better. A hard block stops the list whatever the grade.', '');
  return lines.join('\n');
}
