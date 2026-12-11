// The two lists nobody is ever written to again: opt-outs (data/suppression.csv,
// written the same day by the Opt-outs skill) and do not contact
// (data/do-not-contact.csv). Both always win over any list, campaign or
// message. Rows are never removed by Claude Code: the guard refuses any edit
// that drops an address, and only the person edits them by hand.
//
// Frontal rule behind it (Frontal-so/go-to-market-orchestrator at 3bccea9):
//   plugins/gtm-outbound/skills/gtm-context/modules/exclusion-rules.md L11-18
//   (the opt-out and do-not-contact lists always win; nothing puts an
//   opted-out person back)

import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { readCsv } from './csv.mjs';

export const SUPPRESSION_FILES = ['suppression.csv', 'do-not-contact.csv'];

const EMAIL = /[A-Za-z0-9._%+'-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g;

export function normEmail(s) {
  return String(s || '').trim().toLowerCase();
}

// Every email address in a piece of text, lowercased, in order of first sight.
export function emailsIn(text) {
  const seen = new Set();
  for (const m of String(text || '').matchAll(EMAIL)) seen.add(normEmail(m[0]));
  return [...seen];
}

// { emails: Set, domains: Set, files: [relative paths read] }
// A do-not-contact row with a company_domain and no email keeps the whole
// domain out (a customer, a rival, a partner).
export function suppressed(ws) {
  const emails = new Set();
  const domains = new Set();
  const files = [];
  for (const name of SUPPRESSION_FILES) {
    const file = join(ws.data, name);
    if (!existsSync(file)) continue;
    files.push(`data/${name}`);
    const { records } = readCsv(file);
    for (const r of records) {
      const e = normEmail(r.email);
      if (e) emails.add(e);
      else if (r.company_domain && name === 'do-not-contact.csv') domains.add(String(r.company_domain).trim().toLowerCase().replace(/^www\./, ''));
    }
  }
  return { emails, domains, files };
}

export function isSuppressed(set, email) {
  const e = normEmail(email);
  if (!e) return false;
  if (set.emails.has(e)) return true;
  const domain = e.split('@')[1] || '';
  return set.domains.has(domain);
}

// Addresses present before and missing after (case-insensitive). Used by the
// guard to keep both files append-only.
export function removedAddresses(before, after) {
  const now = new Set(emailsIn(after));
  return emailsIn(before).filter((e) => !now.has(e));
}

export function isSuppressionPath(relPath) {
  return /^(?:examples\/practice-company\/)?data\/(suppression|do-not-contact)\.csv$/.test(relPath);
}
