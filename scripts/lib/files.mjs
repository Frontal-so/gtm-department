// Small file helpers shared by the gates, the stage state and the guard.

export const PRACTICE_LABEL = 'Practice company: fictional practice data. Not a result, not a benchmark.';

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname } from 'node:path';

// sha256 of a text file with line ends normalised, so a list read on Windows
// and on macOS gives the same hash. null when the file is missing.
export function hashFile(file) {
  if (!existsSync(file)) return null;
  const text = readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  return createHash('sha256').update(text).digest('hex');
}

export function readJson(file, fallback) {
  if (!existsSync(file)) return fallback;
  try { return JSON.parse(readFileSync(file, 'utf8')); } catch { return fallback; }
}

export function writeJson(file, value) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify(value, null, 2) + '\n');
}

export function readText(file) {
  return existsSync(file) ? readFileSync(file, 'utf8') : '';
}
