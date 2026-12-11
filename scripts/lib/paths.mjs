// Where things live inside a workspace root (the repo root, or the practice
// company at examples/practice-company). Every script takes --root.

import { resolve, join, dirname } from 'node:path';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const PRACTICE_ROOT = join(REPO, 'examples', 'practice-company');

export function workspace(root) {
  const base = resolve(root || process.env.GTM_ROOT || REPO);
  return {
    root: base,
    gtm: join(base, 'gtm'),
    data: join(base, 'data'),
    work: join(base, 'work'),
    state: join(base, 'work', 'state'),
    receipts: join(base, 'work', 'receipts'),
    icp: join(base, 'gtm', 'icp.md'),
    metrics: join(base, 'gtm', 'metric-definitions.md'),
    decisionRights: join(base, 'gtm', 'decision-rights.md'),
    decisionLog: join(base, 'gtm', 'decision-log.md'),
    forecast: join(base, 'gtm', 'forecast.md'),
    gates: join(base, 'work', 'state', 'gates.json'),
    stage: join(base, 'work', 'state', 'stage.json'),
    standing: join(base, 'work', 'state', 'standing-rules.json'),
    isPractice: isPracticeRoot(base),
  };
}

// The practice company is marked by its practice.json (label and the date its
// quarter is read as of), so a copy of it in another folder is still practice.
export function isPracticeRoot(base) {
  return base === resolve(PRACTICE_ROOT) || existsSync(join(base, 'practice.json'));
}

export function exists(p) {
  return existsSync(p);
}
