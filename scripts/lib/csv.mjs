// CSV read and write with no dependency. Handles quoted fields, commas and
// line breaks inside quotes, doubled quotes, CRLF line ends and a leading BOM.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

export function parseCsv(text) {
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; } else { quoted = false; }
      } else {
        field += ch;
      }
      continue;
    }
    if (ch === '"') { quoted = true; continue; }
    if (ch === ',') { row.push(field); field = ''; continue; }
    if (ch === '\r') continue;
    if (ch === '\n') { row.push(field); rows.push(row); row = []; field = ''; continue; }
    field += ch;
  }
  if (field !== '' || row.length > 0) { row.push(field); rows.push(row); }
  const nonEmpty = rows.filter((r) => !(r.length === 1 && r[0].trim() === ''));
  if (nonEmpty.length === 0) return { header: [], records: [] };
  const header = nonEmpty[0].map((h) => h.trim());
  const records = nonEmpty.slice(1).map((r) => {
    const rec = {};
    header.forEach((h, idx) => { rec[h] = (r[idx] ?? '').trim(); });
    return rec;
  });
  return { header, records };
}

export function readCsv(file) {
  return parseCsv(readFileSync(file, 'utf8'));
}

function quote(value) {
  const s = value === undefined || value === null ? '' : String(value);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function toCsv(header, records) {
  const lines = [header.map(quote).join(',')];
  for (const rec of records) lines.push(header.map((h) => quote(rec[h])).join(','));
  return lines.join('\n') + '\n';
}

export function writeCsv(file, header, records) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, toCsv(header, records));
}

// Throws a plain-language error when a required column is missing.
export function requireColumns(header, needed, label) {
  const missing = needed.filter((c) => !header.includes(c));
  if (missing.length) {
    const err = new Error(`${label}: missing column(s) ${missing.join(', ')}. Expected at least: ${needed.join(', ')}.`);
    err.code = 'MISSING_COLUMNS';
    throw err;
  }
}
