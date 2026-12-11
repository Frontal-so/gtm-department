#!/usr/bin/env node
// The repository's own check: `npm run check` (or `node scripts/check.mjs [repo root] [--allow-waiting]`).
// Node built-ins only. It reads the files, never your workspace (root gtm/, data/, work/, .env, .mcp.json), and fails,
// naming the rule, whenever the repository stops keeping a promise its README makes:
//  1 exactly 8 agents, each listing its 8 skills and its decisions      10 no banned word or framing
//  2 exactly 64 skills with valid frontmatter                            11 no tile waiting
//  3 each skill states its tile: name, line, every chip number           12 the tests pass (run last)
//  4 each skill has its sections and cites a Frontal source at its commit 13 .gitignore keeps your workspace out
//  5 the 14 decisions each have a receipt template and a practice receipt 14 the README's first steps
//  6 every relative link resolves                                        15 the scheduled prompts' safety lines
//  7 no en or em dash                                                    16 every number in a "Frontal's rule" is cited
//  8 every practice file is labelled                                     17 no third-party name
//  9 no dependency, no .py file, strict settings, hooks in exec form
// Rules 10 and 17 compare hashes (scripts/check-names.json), so this repository names nobody, not even in its check.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname, resolve, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';

const argv = process.argv.slice(2);
const ROOT = resolve(argv.find((a) => !a.startsWith('--')) ?? join(dirname(fileURLToPath(import.meta.url)), '..'));
const ALLOW_WAITING = argv.includes('--allow-waiting');

const LABEL = 'Practice company: fictional practice data. Not a result, not a benchmark.';
const PRACTICE = 'examples/practice-company';
// The Frontal source repositories every rule cites, at the commits the skills were built from.
const RUN = {
  'gtm-ops-kit': 'e7bb0d3621e8880b3c7b47678850dafb50891975',
  'gtm-os': '26e80adb414e3287994e03c4f41e2172affaa561',
  'outbound-skills': 'fad1a9113873aafecb7f91d703cb8c77d93a98cd',
  'go-to-market-orchestrator': '3bccea9be97cbdb3da549b3551d0a1ad393f77c1',
  'signal-engine': '85db8cb0f9f06201da0360ed830feea7480ba986',
  'ads-skills': '31656bd61471a3eec952ed30e9337778bb0b5565',
};
// Skills built from Frontal sources that are cited as a whole, with the exact wording each one carries.
const HELD = [
  { skills: ['objection-mining', 'win-patterns', 'winning-copy'], url: 'https://github.com/kenny589/gtm-flywheel/tree/ba67446', words: "Source: Frontal's earlier public GTM loop repository, commit ba67446." },
  { skills: ['call-review', 'icp-fit', 'follow-up', 'next-campaign'], url: 'https://frontal.so/resources/get-5-claude-code-sales-agents-for-free', words: "Source: Frontal's public sales-agent pack." },
  { skills: ['paid-search', 'paid-social', 'ad-refresh', 'dead-ads', 'retargeting-lists'], url: 'https://github.com/Frontal-so/ads-skills/tree/31656bd', words: 'Frontal paid-media source, commit 31656bd' },
];
const HELD_URLS = new Set(HELD.map((h) => h.url));
const SECTIONS = ['When to use', 'Reads', 'Steps', "Frontal's rule", 'Output', 'Never', 'Hands over'];
const SAFETY = [
  [/one repository/i, '"one repository"'],
  [/outside a Project/, '"outside a Project"'],
  [/only the connectors it needs/i, '"only the connectors it needs"'],
  [/never commit/i, '"never commit"'],
  [/a scheduled prompt is not consent/i, '"a scheduled prompt is not consent"'],
  [/stop at the decision/i, '"stop at the decision"'],
];
const GITIGNORE_START = '# Private copy block:';
const GITIGNORE_END = '# End of the private copy block.';
const WORKSPACE_DIRS = new Set(['gtm', 'data', 'work']);
const URL_RE = /https?:\/\/[^\s<>"'`)\]]+/g;

// ---------------------------------------------------------------- files
const files = [];
(function walk(dir) {
  for (const e of readdirSync(join(ROOT, dir), { withFileTypes: true })) {
    const rel = dir ? `${dir}/${e.name}` : e.name;
    if (e.isDirectory()) {
      if (e.name === '.git' || e.name === 'node_modules' || (!dir && WORKSPACE_DIRS.has(e.name))) continue;
      walk(rel);
    } else if (e.isFile()) {
      if (!dir && (/^\.env(\..*)?$/.test(e.name) || e.name === '.mcp.json')) continue;
      if (rel === '.claude/settings.local.json') continue;
      files.push(rel);
    }
  }
})('');
files.sort();
const BINARY = /\.(png|jpe?g|gif|ico|pdf|zip|woff2?)$/i;
const TEXT = new Map(files.filter((f) => !BINARY.test(f)).map((f) => [f, readFileSync(join(ROOT, f), 'utf8').replace(/\r\n/g, '\n')]));
const has = (rel) => existsSync(join(ROOT, rel));
const get = (rel) => TEXT.get(rel) ?? readFileSync(join(ROOT, rel), 'utf8').replace(/\r\n/g, '\n');
const lines = (s) => s.split('\n');
const toPosix = (p) => p.split(sep).join('/');

// ---------------------------------------------------------------- rules
const RULES = [];
const rule = (n, title) => { const r = { n, title, problems: [], notes: [] }; RULES.push(r); return r; };
const front = (text) => {
  const m = text.match(/^---\n([\s\S]*?)\n---\n/);
  if (!m) return null;
  const f = {}; let key = null;
  for (const l of m[1].split('\n')) {
    const kv = l.match(/^([a-zA-Z-]+):\s*(.*)$/);
    if (kv) { key = kv[1]; f[key] = kv[2]; } else if (key && /^\s+-\s+/.test(l)) { f[key] = [].concat(f[key] || [], l.replace(/^\s+-\s+/, '')); }
  }
  return f;
};
const section = (text, name) => (text.split(new RegExp(`^## ${name}\\s*$`, 'm'))[1] || '').split(/^## /m)[0];
const nums = (s) => s.match(/\d+(?:[.,]\d+)?/g) || [];
const cleanUrl = (u) => u.replace(/[.,;:]+$/, '');
const isCitation = (url) => {
  const m = url.match(/^https:\/\/github\.com\/Frontal-so\/([a-z0-9-]+)\/blob\/([0-9a-f]{40})\/[^\s#?]+(?:#L(\d+)(?:-L(\d+))?)?$/);
  if (m) return RUN[m[1]] === m[2] && (!m[4] || +m[4] >= +m[3]);
  // A whole repository at its commit (full or short hash).
  const t = url.match(/^https:\/\/github\.com\/Frontal-so\/([a-z0-9-]+)\/tree\/([0-9a-f]{7,40})$/);
  if (t) return !!RUN[t[1]] && RUN[t[1]].startsWith(t[2]);
  return HELD_URLS.has(url);
};

let tiles = { agents: [] };
try { tiles = JSON.parse(get('scripts/tiles.json')); } catch (e) { /* reported by rule 1 */ }
const agents = tiles.agents || [];
const allTiles = agents.flatMap((a) => a.tiles || []);
const decisions = [];
agents.forEach((a) => (a.decisions || []).forEach((d) => decisions.push({ ...d, agent: a, id: `D${String(decisions.length + 1).padStart(2, '0')}` })));

// 1. agents
{
  const r = rule(1, 'Exactly 8 agents in work order, each listing its 8 skills and its decisions');
  if (!has('scripts/tiles.json')) r.problems.push('scripts/tiles.json is missing or not JSON');
  if (agents.length !== 8) r.problems.push(`scripts/tiles.json lists ${agents.length} agents, not 8`);
  agents.forEach((a, i) => { if (a.order !== i + 1) r.problems.push(`scripts/tiles.json: ${a.slug} has order ${a.order}, expected ${i + 1}`); });
  const onDisk = has('.claude/agents') ? readdirSync(join(ROOT, '.claude/agents')).filter((f) => f.endsWith('.md')) : [];
  const want = agents.map((a) => `${a.slug}.md`);
  for (const f of onDisk) if (!want.includes(f)) r.problems.push(`.claude/agents/${f} is not one of the 8 agents`);
  for (const a of agents) {
    const rel = `.claude/agents/${a.slug}.md`;
    if (!has(rel)) { r.problems.push(`${rel} is missing`); continue; }
    const t = get(rel); const f = front(t);
    if (!f) { r.problems.push(`${rel}: no frontmatter`); continue; }
    if (f.name !== a.slug) r.problems.push(`${rel}: frontmatter name is "${f.name}", expected "${a.slug}"`);
    if (!f.description) r.problems.push(`${rel}: no description`);
    for (const x of a.tiles || []) {
      if (!(f.skills || []).includes(x.skill)) r.problems.push(`${rel}: skills list lacks ${x.skill}`);
      if (!(f.description || '').includes(x.skill)) r.problems.push(`${rel}: description lacks ${x.skill}`);
    }
    for (const d of decisions.filter((x) => x.agent === a)) {
      if (!(f.description || '').includes(d.id)) r.problems.push(`${rel}: description lacks ${d.id}`);
      if (d.handover && !t.includes(d.handover)) r.problems.push(`${rel}: text lacks the hand-over "${d.handover}"`);
    }
  }
}

// 2. skills and frontmatter
{
  const r = rule(2, 'Exactly 64 skills, 8 per agent, each with valid frontmatter');
  if (allTiles.length !== 64) r.problems.push(`scripts/tiles.json lists ${allTiles.length} tiles, not 64`);
  for (const a of agents) if ((a.tiles || []).length !== 8) r.problems.push(`scripts/tiles.json: ${a.slug} has ${(a.tiles || []).length} tiles, not 8`);
  const slugs = allTiles.map((t) => t.skill);
  for (const s of new Set(slugs.filter((s, i) => slugs.indexOf(s) !== i))) r.problems.push(`scripts/tiles.json: skill ${s} appears twice`);
  const onDisk = has('.claude/skills') ? readdirSync(join(ROOT, '.claude/skills'), { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name) : [];
  for (const d of onDisk) if (!slugs.includes(d)) r.problems.push(`.claude/skills/${d} is not one of the 64 tiles`);
  if (onDisk.length !== 64) r.problems.push(`.claude/skills holds ${onDisk.length} skill folders, not 64`);
  for (const s of slugs) {
    const rel = `.claude/skills/${s}/SKILL.md`;
    if (!has(rel)) { r.problems.push(`${rel} is missing`); continue; }
    const f = front(get(rel));
    if (!f) { r.problems.push(`${rel}: no frontmatter`); continue; }
    if (f.name !== s) r.problems.push(`${rel}: name is "${f.name}", expected the folder name "${s}"`);
    if (!/^[a-z0-9-]{1,64}$/.test(f.name || '') || /claude|anthropic/.test(f.name || '')) r.problems.push(`${rel}: name must be 1 to 64 lowercase letters, digits or hyphens, without a reserved word`);
    if (typeof f.description !== 'string' || !f.description.trim() || f.description.length > 1024) r.problems.push(`${rel}: description must be 1 to 1,024 characters (has ${typeof f.description === 'string' ? f.description.length : 0})`);
  }
}

// 3. each skill states its tile
{
  const r = rule(3, 'Each skill states its tile: the name in its title, the line in its text, every chip number');
  for (const tile of allTiles) {
    const rel = `.claude/skills/${tile.skill}/SKILL.md`;
    if (!has(rel)) continue;
    const t = get(rel);
    const title = (t.match(/^# (.*)$/m) || [])[1] || '';
    if (!title.includes(tile.name)) r.problems.push(`${rel}: title lacks the tile name "${tile.name}"`);
    if (!t.includes(tile.line)) r.problems.push(`${rel}: text lacks the tile line "${tile.line}"`);
    for (const n of nums(tile.chip || '')) if (!t.includes(n)) r.problems.push(`${rel}: chip number ${n} ("${tile.chip}") missing`);
  }
}

// 4. sections and citations
{
  const r = rule(4, "Each skill has its seven sections, names a decision or none, and cites a Frontal source at its commit");
  for (const tile of allTiles) {
    const rel = `.claude/skills/${tile.skill}/SKILL.md`;
    if (!has(rel)) continue;
    const t = get(rel);
    for (const s of SECTIONS) if (!new RegExp(`^## ${s}\\s*$`, 'm').test(t)) r.problems.push(`${rel}: section "## ${s}" missing`);
    if (!/\bD(0[1-9]|1[0-4])\b|\bnone\b/i.test(section(t, 'Hands over'))) r.problems.push(`${rel}: "Hands over" names no decision (D01 to D14) and not "none"`);
    const rule_ = section(t, "Frontal's rule");
    const held = HELD.find((h) => h.skills.includes(tile.skill));
    if (held) {
      if (!rule_.includes(held.url)) r.problems.push(`${rel}: "Frontal's rule" lacks its source ${held.url}`);
      if (!rule_.includes(held.words)) r.problems.push(`${rel}: "Frontal's rule" lacks the wording "${held.words}"`);
    } else if (!(rule_.match(URL_RE) || []).map(cleanUrl).some(isCitation)) {
      r.problems.push(`${rel}: "Frontal's rule" has no permalink to a Frontal source file at its commit`);
    }
  }
  // Any link into one of the source repositories, anywhere, is a permalink at the run commit (or a cited whole repository).
  for (const [rel, t] of TEXT) {
    lines(t).forEach((l, i) => {
      for (const u of (l.match(URL_RE) || []).map(cleanUrl)) {
        const m = u.match(/^https:\/\/github\.com\/Frontal-so\/([a-z0-9-]+)\/(blob|tree)\//);
        if (m && RUN[m[1]] && !isCitation(u)) r.problems.push(`${rel}:${i + 1}: ${u} is not a permalink at the cited commit`);
      }
    });
  }
}

// 5. the 14 decisions, their templates and practice receipts
{
  const r = rule(5, 'The 14 decisions each have a receipt template and a practice receipt with a blank decision');
  if (decisions.length !== 14) r.problems.push(`scripts/tiles.json lists ${decisions.length} decisions, not 14`);
  const T = 'templates/receipts', R = `${PRACTICE}/work/receipts`;
  const tFiles = has(T) ? readdirSync(join(ROOT, T)).filter((f) => /^D\d\d-.*\.md$/.test(f)) : [];
  const rFiles = has(R) ? readdirSync(join(ROOT, R)).filter((f) => f.endsWith('.md')).sort() : [];
  const heads = (s) => lines(s).filter((l) => /^#{2,3} /.test(l));
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const templates = {};
  for (const d of decisions) {
    const found = tFiles.filter((f) => f.startsWith(`${d.id}-`));
    if (found.length !== 1) { r.problems.push(`${T}: ${found.length} templates for ${d.id}, expected 1`); continue; }
    const rel = `${T}/${found[0]}`; const t = get(rel);
    templates[d.id] = t;
    const title = lines(t).find((l) => l.startsWith('# ')) || '';
    if (!title.includes(d.id) || !title.includes(d.handover) || !title.includes(d.call)) r.problems.push(`${rel}: title does not name ${d.id}, "${d.handover}" and "${d.call}"`);
    if (!t.includes(`Agent: ${d.agent.name} · Rhythm: ${d.rhythm} · Prepared on:`)) r.problems.push(`${rel}: agent line does not say "${d.agent.name}" and "${d.rhythm}"`);
    if (!lines(t).includes('Your decision: (blank: yours to fill)')) r.problems.push(`${rel}: the decision line is not blank`);
  }
  for (const f of tFiles) if (!decisions.some((d) => f.startsWith(`${d.id}-`))) r.problems.push(`${T}/${f} belongs to no decision`);
  const seen = new Set();
  for (const f of rFiles) {
    const rel = `${R}/${f}`; const rec = get(rel);
    const id = f.split('_')[1];
    const t = templates[id];
    if (!t) { r.problems.push(`${rel}: no template for "${id}"`); continue; }
    seen.add(id);
    const say = (m) => r.problems.push(`${rel}: ${m}`);
    const dec = lines(rec).filter((l) => l.startsWith('Your decision:'));
    if (dec.length !== 1 || dec[0] !== 'Your decision: (blank: yours to fill)') say('the decision field is not blank ("Your decision: (blank: yours to fill)")');
    if (!lines(rec).slice(0, 5).some((l) => l.includes(LABEL))) say('no practice label in its first lines');
    if (JSON.stringify(heads(t)) !== JSON.stringify(heads(rec))) say("its headings differ from the template's");
    const tTitle = (lines(t).find((l) => l.startsWith('# ')) || '').replace(/ \(.*\)$/, '');
    const rTitle = (lines(rec).find((l) => l.startsWith('# ')) || '').replace(/ \(.*\)$/, '');
    if (tTitle !== rTitle) say(`title "${rTitle}" differs from the template's "${tTitle}"`);
    const agentLine = (s) => (lines(s).find((l) => l.startsWith('Agent:')) || '').replace(/Prepared on: .*/, '');
    if (agentLine(t) !== agentLine(rec)) say("agent line differs from the template's");
    if (!rec.includes(`Prepared on: ${f.slice(0, 10)}`)) say('prepared-on date differs from the file name');
    if (t.includes('> Repo evidence scaffold') !== rec.includes('> Repo evidence scaffold')) say("scaffold line differs from the template's");
    const method = (s) => lines(s).find((l) => l.startsWith('- Method:'));
    if (method(t) !== method(rec)) say("method line differs from the template's");
    const made = section(rec, 'Made from');
    const skillLine = lines(made).find((l) => l.startsWith('- Skill(s): ')) || '';
    if (!allTiles.some((x) => new RegExp(`(^|[ ,(])${esc(x.skill)}([ ,)]|$)`).test(skillLine.slice(12)))) say('"Made from" names no skill of the 64');
    const inputs = lines(made).filter((l) => l.startsWith('- Input: ')).map((l) => l.slice(9).replace(/ \(.*\)$/, ''));
    if (!inputs.length) say('"Made from" lists no input');
    for (const inp of inputs) if (!has(`${PRACTICE}/${inp}`)) say(`input ${inp} is not a file of the practice company`);
    // data/history/<date>_X.csv is the practice's export of data/X.csv read on that date.
    const asRead = inputs.map((x) => x.replace(/^data\/history\/\d{4}-\d{2}-\d{2}_/, 'data/'));
    const isCampaign = /_D04_incident_c\d/i.test(f);
    for (const l of lines(t).filter((x) => x.startsWith('- Input: ') && (isCampaign || !x.endsWith(' (a campaign incident)')))) {
      const want = l.replace(/^- Input: /, '').replace(/ \(a campaign incident\)$/, '');
      const re = new RegExp('^' + esc(want).replace(/<[^>]+>/g, '.+').replace(/\\\[[^\]]*\\\]/g, '.*') + '$');
      if (!asRead.some((x) => re.test(x))) say(`template input ${want} missing`);
    }
  }
  for (const d of decisions) if (!seen.has(d.id)) r.problems.push(`${R}: no practice receipt for ${d.id}`);
}

// 6. relative links
{
  const r = rule(6, 'Every relative link resolves');
  let count = 0;
  for (const [rel, t] of TEXT) {
    if (!rel.endsWith('.md')) continue;
    let fence = false;
    lines(t).forEach((l, i) => {
      if (/^\s*(```|~~~)/.test(l)) { fence = !fence; return; }
      if (fence) return;
      const bare = l.replace(/`[^`]*`/g, '');
      const hrefs = [...bare.matchAll(/\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g)].map((m) => m[1]);
      const def = bare.match(/^\s{0,3}\[[^\]]+\]:\s*<?([^\s>]+)>?/);
      if (def) hrefs.push(def[1]);
      for (const href of hrefs) {
        if (/^[a-z][a-z0-9+.-]*:/i.test(href) || href.startsWith('#')) continue;
        count++;
        let p = href.split('#')[0].split('?')[0];
        try { p = decodeURIComponent(p); } catch { /* keep as written */ }
        const abs = p.startsWith('/') ? join(ROOT, p) : resolve(ROOT, dirname(rel), p);
        const inside = toPosix(relative(ROOT, abs));
        if (inside.startsWith('..')) r.problems.push(`${rel}:${i + 1}: ${href} points outside the repository`);
        else if (!existsSync(abs)) r.problems.push(`${rel}:${i + 1}: ${href} does not resolve`);
      }
    });
  }
  r.notes.push(`${count} relative links`);
}

// 7. dashes
{
  const r = rule(7, 'No en or em dash (U+2013, U+2014) in any file');
  for (const [rel, t] of TEXT) lines(t).forEach((l, i) => { if (/[\u2013\u2014]/.test(l)) r.problems.push(`${rel}:${i + 1}`); });
}

// 8. practice labels
{
  const r = rule(8, 'Every practice file is labelled fictional practice data');
  for (const rel of files) {
    if (rel.startsWith(`${PRACTICE}/`)) {
      if (rel.endsWith('.md')) { if (!lines(get(rel)).slice(0, 5).some((l) => l.includes(LABEL))) r.problems.push(`${rel}: no practice label in its first lines`); }
      else if (rel.endsWith('.json')) {
        let label; try { label = JSON.parse(get(rel)).label; } catch { /* below */ }
        if (label !== LABEL) r.problems.push(`${rel}: "label" is not the practice label`);
      } else if (rel.endsWith('.csv')) {
        let dir = dirname(rel), ok = false;
        while (!ok && (dir === PRACTICE || dir.startsWith(`${PRACTICE}/`))) {
          if (has(`${dir}/README.md`)) { ok = get(`${dir}/README.md`).includes('fictional practice data'); break; }
          dir = dirname(dir);
        }
        if (!ok) r.problems.push(`${rel}: its folder's README does not say "fictional practice data"`);
      } else r.problems.push(`${rel}: a practice file that cannot carry a label`);
    } else if (rel.endsWith('.csv') && !rel.startsWith('templates/data/')) {
      r.problems.push(`${rel}: a data file outside ${PRACTICE}/ and templates/data/`);
    }
  }
}

// 9. dependencies, .py files, settings, hooks
{
  const r = rule(9, 'No dependency, no .py file, strict JSON settings, hooks in exec form pointing at scripts that exist');
  let pkg = null;
  try { pkg = JSON.parse(get('package.json')); } catch { r.problems.push('package.json is missing or not JSON'); }
  if (pkg) {
    for (const k of ['dependencies', 'devDependencies', 'peerDependencies', 'optionalDependencies', 'bundleDependencies', 'bundledDependencies']) {
      if (pkg[k] && Object.keys(pkg[k]).length) r.problems.push(`package.json: ${k} is not empty`);
    }
    if (pkg.scripts?.check !== 'node scripts/check.mjs') r.problems.push('package.json: scripts.check is not "node scripts/check.mjs"');
    if (!/^node --test\b/.test(pkg.scripts?.test || '')) r.problems.push('package.json: scripts.test does not run node --test');
  }
  for (const f of files) if (/\.py$/i.test(f)) r.problems.push(`${f}: a .py file (the repository runs on Node alone)`);
  let settings = null;
  try { settings = JSON.parse(get('.claude/settings.json')); } catch { r.problems.push('.claude/settings.json is missing or not strict JSON'); }
  if (settings) {
    const ran = [];
    for (const [event, groups] of Object.entries(settings.hooks || {})) {
      for (const g of groups || []) for (const h of g.hooks || []) {
        if (h.type !== 'command') continue;
        if (!Array.isArray(h.args) || /\s/.test(h.command || ' ')) { r.problems.push(`.claude/settings.json: a ${event} hook is not in exec form (command plus args)`); continue; }
        for (const a of h.args) {
          const m = String(a).match(/^\$\{CLAUDE_PROJECT_DIR\}\/(.+)$/);
          if (m && !has(m[1])) r.problems.push(`.claude/settings.json: ${event} hook runs ${m[1]}, which does not exist`);
          if (m) ran.push({ event, script: m[1], onFailure: h.onFailure });
        }
      }
    }
    if (!ran.some((x) => x.event === 'PreToolUse' && x.script === 'scripts/hooks/guard.mjs' && x.onFailure === 'block')) r.problems.push('.claude/settings.json: PreToolUse does not run scripts/hooks/guard.mjs with "onFailure": "block"');
    if (!ran.some((x) => x.event === 'SessionStart' && x.script === 'scripts/hooks/session-start.mjs')) r.problems.push('.claude/settings.json: SessionStart does not run scripts/hooks/session-start.mjs');
  }
}

// Hash matching for rules 10 and 17.
let NAMES = null;
try { NAMES = JSON.parse(get('scripts/check-names.json')); } catch { /* reported below */ }
const cache = new Map();
const h16 = (s) => { let v = cache.get(s); if (v === undefined) { v = createHash('sha256').update(s).digest('hex').slice(0, 16); cache.set(s, v); } return v; };
const words = (s) => s.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
const sweep = (set, strip) => {
  const found = [];
  const starts = new Set(NAMES.starts);
  for (const [rel, t] of TEXT) {
    if (rel === 'scripts/check-names.json') continue;
    [rel, ...lines(t)].forEach((l, i) => {
      const w = words(strip(l));
      for (let a = 0; a < w.length; a++) {
        if (!starts.has(h16(w[a]))) continue;
        let p = '';
        for (let k = 0; k < NAMES.maxWords && a + k < w.length; k++) {
          p = k ? `${p} ${w[a + k]}` : w[a];
          if (set.has(h16(p))) found.push(`${rel}${i ? `:${i}` : ' (path)'}: "${p}"`);
        }
      }
    });
  }
  return found;
};

// 10. banned words and framings (outside URLs: a live docs address may hold one)
{
  const r = rule(10, 'No banned word or framing (checked outside URLs, from hashes)');
  if (!NAMES) r.problems.push('scripts/check-names.json is missing or not JSON');
  else r.problems.push(...sweep(new Set(NAMES.banned), (l) => l.replace(URL_RE, ' ')));
}

// 11. waiting tiles
{
  const r = rule(11, 'No tile is waiting');
  for (const x of allTiles) {
    if (x.waiting || /WAITING/i.test(`${x.name} ${x.line} ${x.chip}`)) (ALLOW_WAITING ? r.notes : r.problems).push(`${x.skill} is marked waiting in scripts/tiles.json`);
  }
}

// 13. .gitignore
{
  const r = rule(13, '.gitignore keeps your workspace and secrets out of the repository');
  if (!has('.gitignore')) r.problems.push('.gitignore is missing');
  else {
    const gi = lines(get('.gitignore')).map((l) => l.trim());
    for (const need of ['.env', '.mcp.json']) if (!gi.includes(need)) r.problems.push(`.gitignore lacks ${need}`);
    const s = gi.findIndex((l) => l.startsWith(GITIGNORE_START)), e = gi.indexOf(GITIGNORE_END);
    if (s < 0 || e < s) r.problems.push(`.gitignore lacks the private copy block ("${GITIGNORE_START}" to "${GITIGNORE_END}")`);
    else {
      const block = gi.slice(s + 1, e).filter((l) => l && !l.startsWith('#'));
      const want = ['/gtm/', '/data/', '/work/'];
      if (!block.length) r.notes.push('the private copy block is empty: a private copy, your workspace committed on purpose (docs/data-path.md)');
      else if (JSON.stringify([...block].sort()) !== JSON.stringify([...want].sort())) r.problems.push(`.gitignore: the private copy block must hold exactly ${want.join(', ')} (holds ${block.join(', ')})`);
    }
    for (const l of gi) {
      if (/^!/.test(l) && !l.includes(`${PRACTICE}/`)) r.problems.push(`.gitignore re-includes ${l.slice(1)}, which is not a practice path`);
      if (/^(\*\*\/)?(gtm|data|work)\/?$/.test(l)) r.problems.push(`.gitignore: "${l}" is not anchored to the root, so it hides the practice company's and the templates' folders of that name`);
    }
  }
}

// 14. README first steps
{
  const r = rule(14, "The README's first steps: the desktop app, start with Market & ICP, agree the ICP and the metric definitions before any campaign");
  if (!has('README.md')) r.problems.push('README.md is missing');
  else {
    const t = get('README.md'); const top = lines(t).slice(0, 60);
    const need = [
      [(l) => /desktop app/i.test(l), '"desktop app"'],
      [(l) => l.includes('Market & ICP'), '"Market & ICP"'],
      [(l) => /\bagree/i.test(l) && /\bICP\b/.test(l) && /metric definitions/i.test(l), 'one line that says to agree the ICP and the metric definitions'],
      [(l) => /before any\b/i.test(l) && /campaign/i.test(l), 'one line that says "before any" ... "campaign"'],
    ];
    for (const [test, what] of need) if (!top.some(test)) r.problems.push(`README.md: the first 60 lines lack ${what}`);
    if (!/\]\(docs\/data-path\.md(#[^)]*)?\)/.test(t)) r.problems.push('README.md does not link docs/data-path.md (how to keep real data private)');
  }
}

// 15. scheduled prompts
{
  const r = rule(15, 'Every scheduled prompt carries the safety lines');
  const S = 'schedules';
  const md = has(S) ? readdirSync(join(ROOT, S)).filter((f) => f.endsWith('.md')) : [];
  if (!md.includes('monday-deal-review.md')) r.problems.push(`${S}/monday-deal-review.md is missing`);
  for (const f of md) {
    const t = get(`${S}/${f}`);
    const miss = SAFETY.filter(([re]) => !re.test(t)).map(([, w]) => w);
    if (miss.length) r.problems.push(`${S}/${f} lacks ${miss.join(', ')}`);
  }
}

// 16. per-number provenance in each "Frontal's rule"
{
  const r = rule(16, "In each \"Frontal's rule\", every line with a number is cited to a Frontal source or marked as this repo's choice");
  for (const tile of allTiles) {
    const rel = `.claude/skills/${tile.skill}/SKILL.md`;
    if (!has(rel)) continue;
    const sec = section(get(rel), "Frontal's rule");
    const defs = {};
    for (const m of sec.matchAll(/^\[(\d+)\]:\s*(\S+)/gm)) {
      defs[m[1]] = cleanUrl(m[2]);
      if (!isCitation(defs[m[1]])) r.problems.push(`${rel}: note [${m[1]}] ${m[2]} is not a Frontal source at its commit`);
    }
    for (const l of lines(sec)) {
      if (/^\[\d+\]:/.test(l)) continue;
      const bare = l.replace(URL_RE, ' ').replace(/\[\d+\]/g, ' ').replace(/^\s*(?:[-*]|\d+[.)])\s+/, '');
      if (!/(?<![\w.])\d/.test(bare)) continue;
      if (/^\s*(?:[-*]\s+)?This repo's choices?:/.test(l)) continue;
      const cited = (l.match(URL_RE) || []).map(cleanUrl).some(isCitation);
      const refs = [...l.matchAll(/\[(\d+)\]/g)].map((m) => m[1]);
      if (!cited && !(refs.length && refs.every((n) => defs[n] && isCitation(defs[n])))) r.problems.push(`${rel}: "${l.trim().slice(0, 90)}" has a number and no citation`);
    }
  }
}

// 17. third-party names (inside URLs too; only the cited Frontal sources are taken out first)
{
  const r = rule(17, 'No third-party name anywhere in the repository (from hashes)');
  if (!NAMES) r.problems.push('scripts/check-names.json is missing or not JSON');
  else {
    const allowed = [...HELD_URLS];
    r.problems.push(...sweep(new Set(NAMES.names), (l) => allowed.reduce((s, u) => s.split(u).join(' '), l)));
  }
}

// 12. the tests, last
{
  const r = rule(12, 'The tests pass');
  if (!has('tests')) r.problems.push('tests/ is missing');
  else {
    const run = spawnSync(process.execPath, ['--test', '--test-reporter=tap', 'tests/*.test.mjs'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
    const out = `${run.stdout || ''}${run.stderr || ''}`;
    const count = (k) => +((out.match(new RegExp(`^# ${k} (\\d+)$`, 'm')) || [])[1] || 0);
    const total = count('tests'), pass = count('pass'), failed = count('fail');
    if (run.status !== 0 || failed || !total) {
      r.problems.push(`node --test: ${pass} of ${total} passed, exit ${run.status}${run.error ? ` (${run.error.message})` : ''}`);
      for (const l of out.split('\n').filter((x) => /^\s*not ok /.test(x)).slice(0, 15)) r.problems.push(l.trim());
    } else r.notes.push(`${pass} of ${total} tests pass`);
  }
}

// ---------------------------------------------------------------- report
RULES.sort((a, b) => a.n - b.n);
const MAX = 25;
console.log(`gtm-department check (${ROOT === process.cwd() ? '.' : ROOT})`);
for (const r of RULES) {
  const ok = !r.problems.length;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${String(r.n).padStart(2)}. ${r.title}${r.notes.length ? ` (${r.notes.join('; ')})` : ''}`);
  for (const p of r.problems.slice(0, MAX)) console.log(`        - ${p}`);
  if (r.problems.length > MAX) console.log(`        - ... and ${r.problems.length - MAX} more`);
}
const failed = RULES.filter((r) => r.problems.length);
console.log(failed.length ? `\n${RULES.length - failed.length} of ${RULES.length} rules pass. Failed: ${failed.map((r) => r.n).join(', ')}.` : `\nAll ${RULES.length} rules pass.`);
process.exitCode = failed.length ? 1 : 0;
