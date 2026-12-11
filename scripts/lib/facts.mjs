// Missing facts: a draft may state only what the person's own files hold.
// Reads a draft and lists every figure, customer name and quote that is not in
// gtm/facts.md, data/proof-points.csv, data/offer.md or gtm/icp.md (or in a
// file the person named, a CSV read cell by cell) and not inside an open marker. Read by Missing facts
// and Sales content; Outbound and Replies & meetings may run it on any draft.
//
// What it reads: figures written in digits (with a thousands comma, a decimal
// point or a % sign), dates written 2026-02-10, text in double quotes of four
// words or more, and the names of customers in data/customers.csv and
// data/proof-points.csv. A number written in words is not caught: the person
// still reads the draft.

import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { readCsv } from './csv.mjs';

export const MARKERS = ['ASK', 'RESEARCH NEEDED', 'DATA NEEDED'];
const MARKER = /\[(ASK|RESEARCH NEEDED|DATA NEEDED):[^\]]*\]/g;
const GAP_BLOCK = /^#{2,3}\s+Open markers\b/i;
const NUMBER = /(?<![\p{L}\d.,_/-])\d{4}-\d{2}-\d{2}(?!\d)|(?<![\p{L}\d.,_/-])\d+(?:,\d{3})*(?:\.\d+)?%?/gu;
const COUNTERS = /\b(slide|step|section|email|card|page|format|part|week|month|day|option|question|play|tier)\s+\d+\b/gi;
const QUOTE = /"([^"\n]+)"|“([^”\n]+)”/g;

const lower = (s) => String(s ?? '').trim().toLowerCase();
const yes = (s) => lower(s) === 'yes';
const norm = (n) => n.replace(/,/g, '').replace(/%$/, '').replace(/\.0+$/, '');
const words = (s) => lower(s).replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
const read = (f) => (existsSync(f) ? readFileSync(f, 'utf8') : '');
// A CSV the person names is read cell by cell, one cell a line, so a figure right
// after a separating comma ("Example,310,") is read as 310, not lost.
const readCells = (f) => (/\.csv$/i.test(f) && existsSync(f) ? readCsv(f).records.flatMap((r) => Object.values(r)).join('\n') : read(f));

// In a draft, "slide 3" or "step 2" counts the copy, not a claim; in the person's
// own files every figure counts (counters: false).
export function numbersIn(text, { counters = true } = {}) {
  const t = counters ? String(text || '').replace(COUNTERS, ' ') : String(text || '');
  return (t.match(NUMBER) || []).map(norm);
}

// The rows of the facts table in gtm/facts.md.
export function factRows(text) {
  const lines = String(text || '').split(/\r?\n/).filter((l) => /^\|/.test(l.trim()));
  const head = lines.find((l) => /\bfact_id\b/.test(l));
  if (!head) return [];
  const cols = head.split('|').slice(1, -1).map((c) => c.trim());
  return lines
    .slice(lines.indexOf(head) + 1)
    .filter((l) => !/^\|\s*-/.test(l.trim()))
    .map((l) => Object.fromEntries(l.split('|').slice(1, -1).map((c, i) => [cols[i], c.trim()])))
    .filter((r) => r.fact_id);
}

// What a draft may use. internal: true lets facts marked approved_external no through.
export function allowedFrom(ws, { internal = false, also = [] } = {}) {
  const numbers = new Map();
  const add = (text, where) => { for (const n of numbersIn(text, { counters: false })) if (!numbers.has(n)) numbers.set(n, where); };
  const internalOnly = new Map();
  const texts = [];
  for (const r of factRows(read(join(ws.gtm, 'facts.md')))) {
    const body = `${r.fact} ${r.value}`;
    if (internal || yes(r.approved_external)) { add(body, `gtm/facts.md ${r.fact_id}`); texts.push(words(r.fact)); }
    else for (const n of numbersIn(body, { counters: false })) internalOnly.set(n, r.fact_id);
  }
  for (const [f, where] of [[join(ws.data, 'offer.md'), 'data/offer.md'], [join(ws.gtm, 'icp.md'), 'gtm/icp.md'], ...also.map((f) => [f, f])]) {
    const body = readCells(f);
    add(body, where);
    texts.push(words(body));
  }
  const quotes = [];
  const blockedQuotes = [];
  const namesOk = new Set();
  const namesNo = new Map();
  const proofFile = join(ws.data, 'proof-points.csv');
  for (const p of existsSync(proofFile) ? readCsv(proofFile).records : []) {
    add([p.customer_label, p.metric, p.before, p.after, p.period].join(' '), `data/proof-points.csv ${p.claim_id}`);
    if (p.quote_text) (yes(p.quote_approved) ? quotes : blockedQuotes).push({ text: words(p.quote_text), id: p.claim_id });
    if (p.customer_name) (yes(p.name_permission_written) ? namesOk.add(p.customer_name) : namesNo.set(p.customer_name, p.claim_id));
  }
  const custFile = join(ws.data, 'customers.csv');
  for (const c of existsSync(custFile) ? readCsv(custFile).records : []) {
    const name = c.company || c.company_name;
    if (name && !namesOk.has(name) && !namesNo.has(name)) namesNo.set(name, 'no proof point with written permission');
  }
  for (const n of namesOk) namesNo.delete(n);
  return { numbers, internalOnly, quotes, blockedQuotes, texts, namesNo };
}

// The draft's copy: what is left once the notes for the person, code spans, link targets, list
// numbers and the open-markers block are set aside. A note is a line under the title, before the
// copy starts, that opens with ">" and a marker: "Made by", "Made on", "Practice company" or "Note".
// Every other blockquote is copy, and is checked, a quote or claim led with ">" under the title too.
const NOTE_LINE = /^\s*>\s*(made by|made on|practice company|notes?)\b/i;
function copyLines(draft) {
  const out = [];
  let inGap = false;
  let inFence = false;
  let inHead = true;
  String(draft || '').split(/\r?\n/).forEach((raw, i) => {
    if (inHead && raw.trim() && !/^\s*(#|>|<!--|---\s*$)/.test(raw)) inHead = false;
    if (GAP_BLOCK.test(raw)) inGap = true;
    else if (/^#{1,2}\s/.test(raw) && inGap) inGap = false;
    if (inGap) return;
    if (/^\s*```/.test(raw)) { inFence = !inFence; return; }
    if (inFence || (inHead && NOTE_LINE.test(raw)) || /^\s*<!--/.test(raw) || /^---\s*$/.test(raw)) return;
    const line = raw.replace(/^\s*>\s?/, '').replace(/`[^`]*`/g, ' ').replace(/\]\([^)]*\)/g, ']').replace(/^\s*\d+\.\s+/, '').replace(/^\s*#+\s*/, '');
    out.push({ n: i + 1, raw, line });
  });
  return out;
}

export function openMarkers(draft) {
  const found = [];
  String(draft || '').split(/\r?\n/).forEach((l, i) => { for (const m of l.matchAll(MARKER)) found.push({ line: i + 1, kind: m[1], text: m[0] }); });
  return found;
}

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// A customer name in any case, as a whole word.
function nameIn(text, name) {
  return new RegExp(`(?<![\\p{L}\\d])${escapeRe(name)}(?![\\p{L}\\d])`, 'iu').test(text);
}

export function checkDraft(draft, allowed) {
  const findings = [];
  for (const { n, line } of copyLines(draft)) {
    const bare = line.replace(MARKER, ' ');
    for (const num of numbersIn(bare)) {
      if (allowed.numbers.has(num)) continue;
      const fid = allowed.internalOnly.get(num);
      findings.push({ line: n, kind: 'figure', text: num, why: fid ? `only in ${fid}, which is for internal use (approved_external: no)` : 'not in your facts, proof points, offer or ICP' });
    }
    for (const m of bare.matchAll(QUOTE)) {
      const q = m[1] || m[2];
      if (q.trim().split(/\s+/).length < 4) continue;
      const w = words(q);
      if (allowed.quotes.some((x) => x.text === w) || allowed.texts.some((t) => t.includes(w))) continue;
      const blocked = allowed.blockedQuotes.find((x) => x.text === w);
      findings.push({ line: n, kind: 'quote', text: q, why: blocked ? `${blocked.id}'s quote is not approved by the customer` : 'not an approved quote and not in your facts' });
    }
    for (const [name, why] of allowed.namesNo) {
      if (nameIn(bare, name)) findings.push({ line: n, kind: 'customer name', text: name, why: `named without written permission (${why})` });
    }
  }
  return findings;
}

export function renderCheck(file, findings, markers) {
  const lines = [];
  if (!findings.length) lines.push(`${file}: no figure, quote or customer name outside your facts.`);
  else {
    lines.push(`${file}: ${findings.length} claim(s) not backed by your facts. Each becomes a fact you confirm, or an [ASK: ...] marker:`);
    for (const f of findings) lines.push(`- line ${f.line}, ${f.kind} "${f.text}": ${f.why}`);
  }
  if (markers.length) {
    const by = MARKERS.map((k) => [k, markers.filter((m) => m.kind === k).length]).filter(([, c]) => c).map(([k, c]) => `${c} ${k}`);
    lines.push(`Open markers (${by.join(', ')}), each a question for you:`);
    for (const m of markers) lines.push(`- line ${m.line}: ${m.text}`);
  } else lines.push('Open markers: none.');
  return lines.join('\n');
}
