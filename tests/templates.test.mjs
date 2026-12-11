// The blank workspace a person starts from: every data template is
// documented and holds its header only, init copies the shared ground
// without overwriting, the ICP and the metric definitions cannot be agreed
// while a field is unfilled, and the 14 receipt templates match the
// decisions the code writes.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync, mkdtempSync, writeFileSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative, dirname, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { REPO } from '../scripts/lib/paths.mjs';
import { unfilledLines } from '../scripts/lib/stage.mjs';
import { DECISIONS, SECTIONS, SCAFFOLD, decisionValues, isBlank } from '../scripts/lib/receipts.mjs';

const T = join(REPO, 'templates');
const CLI = join(REPO, 'scripts', 'gtm.mjs');
const cli = (args) => spawnSync(process.execPath, [CLI, ...args], { encoding: 'utf8', env: { ...process.env, GTM_TODAY: '' } });

function walk(dir) {
  return readdirSync(dir).flatMap((n) => (statSync(join(dir, n)).isDirectory() ? walk(join(dir, n)) : [join(dir, n)]));
}

test('every data template holds its header only, and the data README documents every column', () => {
  const readme = readFileSync(join(T, 'data', 'README.md'), 'utf8');
  const csvs = walk(join(T, 'data')).filter((f) => f.endsWith('.csv'));
  assert.ok(csvs.length >= 30, `expected the full set of data templates, found ${csvs.length}`);
  for (const f of csvs) {
    const name = relative(join(T, 'data'), f).split('\\').join('/');
    const lines = readFileSync(f, 'utf8').split(/\r?\n/).filter((l) => l.trim());
    assert.equal(lines.length, 1, `${name} must hold its header row only`);
    const doc = name.startsWith('lists/') ? 'lists/<list>.csv' : name;
    const at = readme.indexOf(`**\`${doc}\`**`);
    assert.ok(at >= 0, `${name} is not described in templates/data/README.md`);
    const next = readme.indexOf('\n**`', at + 1);
    const block = readme.slice(at, next < 0 ? undefined : next);
    for (const col of lines[0].split(',')) assert.ok(block.includes(`\`${col}\``), `${name}: column ${col} is not described in the README`);
  }
});

test('init copies the shared ground and the data templates, and never overwrites a file', () => {
  const root = mkdtempSync(join(tmpdir(), 'gtm-init-'));
  const r = cli(['init', '--root', root]);
  assert.equal(r.status, 0, r.stderr);
  for (const f of ['icp.md', 'metric-definitions.md', 'assumptions.md', 'decision-rights.md', 'decision-log.md', 'forecast.md', 'sources.md', 'facts.md', 'lessons.md']) {
    assert.ok(existsSync(join(root, 'gtm', f)), `gtm/${f} not created`);
  }
  for (const f of ['README.md', 'offer.md', 'deals.csv', 'sends.csv', 'suppression.csv', 'lists/list-template.csv']) assert.ok(existsSync(join(root, 'data', f)), `data/${f} not created`);
  writeFileSync(join(root, 'gtm', 'facts.md'), '# mine\n');
  const again = cli(['init', '--root', root]);
  assert.equal(again.status, 0, again.stderr);
  assert.equal(readFileSync(join(root, 'gtm', 'facts.md'), 'utf8'), '# mine\n', 'init overwrote a file the person had changed');
});

test('the blank ICP and metric definitions cannot be agreed; filled, they can, though their help text names the marker', () => {
  const root = mkdtempSync(join(tmpdir(), 'gtm-agree-'));
  assert.equal(cli(['init', '--root', root]).status, 0);
  for (const what of ['icp', 'metrics']) {
    const file = join(root, 'gtm', what === 'icp' ? 'icp.md' : 'metric-definitions.md');
    const refused = cli(['agree', what, '--root', root, '--today', '2026-01-06']);
    assert.notEqual(refused.status, 0, `${what} was agreed while blank`);
    assert.match(refused.stderr + refused.stdout, /\(to fill\)/);
    const text = readFileSync(file, 'utf8');
    const open = new Set(unfilledLines(text));
    assert.ok(open.size > 0);
    const filled = text.split('\n').map((l, i) => (open.has(i + 1) ? l.replace(/\(to fill[^)]*\)/gi, 'filled by the person') : l)).join('\n');
    assert.match(filled, /"\(to fill\)"/, 'the help text should still mention the marker');
    writeFileSync(file, filled);
    const ok = cli(['agree', what, '--root', root, '--today', '2026-01-06', '--by', 'test']);
    assert.equal(ok.status, 0, ok.stderr);
  }
});

test('unfilledLines finds fields, list items and table cells, not a quoted mention', () => {
  const text = ['Help: a field still marked "(to fill)" stops it.', '- currency: (to fill: one currency)', '| champion | (to fill) |', '(to fill: a paragraph)', '- (to fill)', '- quiet_days: 14'].join('\n');
  assert.deepEqual(unfilledLines(text), [2, 3, 4, 5]);
});

test('the decision-rights template lists no connector tool as read-only', () => {
  const text = readFileSync(join(T, 'gtm', 'decision-rights.md'), 'utf8');
  const m = /^#+\s*Connector tools that only read\s*$([\s\S]*?)(?=^#+\s|(?![\s\S]))/im.exec(text);
  assert.ok(m, 'the section the guard reads is missing');
  assert.equal([...m[1].matchAll(/`([^`]+)`/g)].length, 0, 'a backticked name under that heading would let a tool pass without asking');
});

test('one receipt template per decision, in the shape the code writes, decision blank', () => {
  const dir = join(T, 'receipts');
  const files = readdirSync(dir).filter((f) => f.endsWith('.md')).sort();
  assert.deepEqual(files, Object.entries(DECISIONS).map(([id, d]) => `${id}-${d.slug}.md`).sort());
  const heads = [...SECTIONS, 'Your decision', 'Owner and check date', 'Made from'];
  for (const [id, d] of Object.entries(DECISIONS)) {
    const text = readFileSync(join(dir, `${id}-${d.slug}.md`), 'utf8');
    assert.ok(text.includes(`# Decision receipt ${id}: ${d.handover} → ${d.call}`), `${id}: title`);
    assert.ok(text.includes(`Agent: ${d.agent} · Rhythm: ${d.rhythm}`), `${id}: agent and rhythm`);
    let at = -1;
    for (const h of heads) {
      const i = text.indexOf(`\n## ${h}\n`);
      assert.ok(i > at, `${id}: section "${h}" missing or out of order`);
      at = i;
    }
    const vals = decisionValues(text);
    assert.equal(vals.length, 1, `${id}: one decision line`);
    assert.ok(isBlank(vals[0]), `${id}: decision must be blank`);
    assert.equal(text.includes(SCAFFOLD), Boolean(d.scaffold), `${id}: scaffold line`);
    assert.ok(d.method && text.includes(`- Method: ${d.method}`), `${id}: method line`);
  }
});

test('every relative link in templates/ resolves', () => {
  for (const f of walk(T).filter((p) => p.endsWith('.md'))) {
    const text = readFileSync(f, 'utf8');
    for (const [, target] of text.matchAll(/\]\(([^)#\s]+)(?:#[^)]*)?\)/g)) {
      if (/^[a-z]+:/i.test(target)) continue;
      assert.ok(existsSync(resolve(dirname(f), target)), `${relative(REPO, f)}: ${target} does not resolve`);
    }
  }
});
