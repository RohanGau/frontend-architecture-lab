#!/usr/bin/env node
// Cross-repo consistency check for js-fundamentals, data-structure-and-algorithm and
// frontend-architecture-lab (this repo; the only one that sees the other two, so it hosts the check).
// Diffs the shared files and conventions listed in docs/CONVENTIONS.md and exits 1 on drift.
// Needs the three repos side by side (default: this repo's parent folder, or $WORK_DIR). Not part of
// `pnpm verify`. CI runs it in the `consistency` job of all three ci.yml files (siblings at develop,
// non-blocking). Run locally: `pnpm consistency`.
// Justified differences are listed in EXCEPTIONS below and in each repo's CONVENTIONS "Exceptions".
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const work = process.env.WORK_DIR ? resolve(process.env.WORK_DIR) : resolve(here, '..');
const JS = 'js-fundamentals';
const DSA = 'data-structure-and-algorithm';
const LAB = 'frontend-architecture-lab';
const REPOS = [JS, DSA, LAB];
const dir = (r) => join(work, r);

const problems = [];
const notes = [];
const fail = (check, msg) => problems.push(`[${check}] ${msg}`);
const read = (r, f) => (existsSync(join(dir(r), f)) ? readFileSync(join(dir(r), f), 'utf8') : null);

// Justified differences: check name -> { repo: reason }. A repo listed here is skipped for that check.
const EXCEPTIONS = {
  'hook pre-commit': {
    [LAB]: 'also runs typecheck and lint in touched apps (run-affected.mjs), ADR-0003',
  },
  'hook pre-push': { [LAB]: 'runs pnpm check plus affected apps only, not pnpm verify, ADR-0003' },
  'lint-staged': { [LAB]: 'per-repo checks differ (tracker gate vs check-labs)' },
  'ci job verify steps': { [LAB]: 'adds pnpm lint; workspace has apps' },
  'ci job deploy steps': {
    [LAB]: 'deploy runs gated pnpm lab:deploy, not a single wrangler deploy, ADR-0006',
  },
  'script verify': { [LAB]: 'verify also runs lint' },
  'ci job names': {
    [LAB]: 'no learning-code-report job: the architecture track has no runnable code',
  },
  'gitignore repo block': { '*': 'repo-specific by design' },
};
const excused = (check, repo) => {
  const e = EXCEPTIONS[check];
  if (e && (e[repo] || e['*'])) {
    notes.push(`exception [${check}] ${repo}: ${e[repo] || e['*']}`);
    return true;
  }
  return false;
};

/** Every repo that is not excused must hold the same value as the first such repo. */
function same(check, get, show = (v) => String(v).slice(0, 200)) {
  const vals = [];
  for (const r of REPOS) {
    if (excused(check, r)) continue;
    const v = get(r);
    if (v == null) fail(check, `${r}: missing`);
    else vals.push([r, v]);
  }
  const [first, ...rest] = vals;
  if (!first) return;
  for (const [r, v] of rest)
    if (v !== first[1])
      fail(
        check,
        `${r} differs from ${first[0]}\n      ${first[0]}: ${show(first[1])}\n      ${r}: ${show(v)}`
      );
}

// 1. Byte-identical files.
for (const f of [
  '.nvmrc',
  '.prettierrc',
  '.husky/commit-msg',
  'scripts/check-commit-msg.mjs',
  'scripts/check-agents.mjs',
])
  same(`file ${f}`, (r) => read(r, f));

const pkg = (r) => JSON.parse(read(r, 'package.json'));

// `catalog:` specifiers resolve to the version in the repo's pnpm-workspace.yaml catalog.
const catalogOf = (r) => {
  const t = read(r, 'pnpm-workspace.yaml') ?? '';
  // Only the `catalog:` block holds versions; it ends at the next top-level key.
  const block = t.split(/^catalog:\n/m)[1]?.split(/^(?=[^\s#])/m)[0] ?? '';
  const cat = {};
  for (const m of block.matchAll(/^ {2}['"]?([^'":\s]+)['"]?:\s*(\S+)\s*$/gm)) cat[m[1]] = m[2];
  return cat;
};
const resolveDeps = (r, p) => {
  const cat = catalogOf(r);
  return Object.fromEntries(
    Object.entries({ ...p.dependencies, ...p.devDependencies }).map(([n, v]) => [
      n,
      v === 'catalog:' ? cat[n] : v,
    ])
  );
};

// 1b. Shared UI library (docs/CONVENTIONS.md, "UI library"): same files under each repo's UI root.
const UI_ROOT = { [JS]: 'playground', [DSA]: 'playground/src', [LAB]: 'apps/react-app/src' };
const uiFiles = (r) => {
  const out = [];
  const walk = (rel) => {
    const abs = join(dir(r), UI_ROOT[r], rel);
    if (!existsSync(abs)) return;
    for (const e of readdirSync(abs, { withFileTypes: true }))
      e.isDirectory() ? walk(join(rel, e.name)) : out.push(join(rel, e.name));
  };
  walk('components/ui');
  return [...out, 'lib/utils.ts', 'styles/theme.css'].sort();
};
same('ui file list', (r) => uiFiles(r).join('\n'));
for (const f of uiFiles(LAB)) same(`ui ${f}`, (r) => read(r, join(UI_ROOT[r], f)));
same(
  'ui components.json',
  (r) =>
    read(r, r === LAB ? 'apps/react-app/components.json' : 'components.json')?.replace(
      /"css": "[^"]*"/,
      '"css": "-"'
    ) ?? null
);
const UI_PKG = {
  [JS]: 'package.json',
  [DSA]: 'package.json',
  [LAB]: 'apps/react-app/package.json',
};
const UI_DEPS = [
  'tailwindcss',
  '@tailwindcss/vite',
  'class-variance-authority',
  'clsx',
  'tailwind-merge',
  'lucide-react',
  '@radix-ui/react-slot',
  '@radix-ui/react-tabs',
  '@radix-ui/react-separator',
];
const uiPkgDeps = (r) => resolveDeps(r, JSON.parse(read(r, UI_PKG[r])));
for (const r of REPOS) {
  const all = uiPkgDeps(r);
  for (const d of UI_DEPS) if (!all[d]) fail('ui deps', `${r}: missing ${d}`);
}
same('ui dep versions', (r) => {
  const all = uiPkgDeps(r);
  return UI_DEPS.map((d) => `${d}@${all[d]}`).join('\n');
});

// 1c. Playground shell (docs/CONVENTIONS.md, "Playground shell"): `shell/**` under the UI root is
// byte-identical in the two playgrounds. This repo has no playground, so it is not compared.
const SHELL_REPOS = [JS, DSA];
const shellFiles = (r) => {
  const out = [];
  const walk = (rel) => {
    const abs = join(dir(r), UI_ROOT[r], rel);
    if (!existsSync(abs)) return;
    for (const e of readdirSync(abs, { withFileTypes: true }))
      e.isDirectory() ? walk(join(rel, e.name)) : out.push(join(rel, e.name));
  };
  walk('shell');
  return out.sort();
};
const sameIn = (check, repos, get) => {
  const [a, b] = repos.map((r) => [r, get(r)]);
  if (a[1] == null || b[1] == null) fail(check, `${a[1] == null ? a[0] : b[0]}: missing`);
  else if (a[1] !== b[1]) fail(check, `${b[0]} differs from ${a[0]}`);
};
sameIn('shell file list', SHELL_REPOS, (r) => shellFiles(r).join('\n') || null);
for (const f of shellFiles(DSA))
  sameIn(`shell ${f}`, SHELL_REPOS, (r) => read(r, join(UI_ROOT[r], f)));

// 1d. Brand icons (docs/CONVENTIONS.md, ADR-0009): the icon files in LAB `shared/brand/` are
// byte-identical to the same names in each playground's `public/`.
const BRAND_DIR = { [JS]: 'playground/public', [DSA]: 'playground/public', [LAB]: 'shared/brand' };
const bytes = (r, f) => {
  const abs = join(dir(r), BRAND_DIR[r], f);
  return existsSync(abs) ? readFileSync(abs).toString('base64') : null;
};
const brandRoot = join(dir(LAB), BRAND_DIR[LAB]);
const brandFiles = existsSync(brandRoot) ? readdirSync(brandRoot).sort() : [];
if (!brandFiles.length) fail('brand icons', `${LAB}: ${BRAND_DIR[LAB]}/ is empty or missing`);
for (const f of brandFiles)
  same(
    `brand ${f}`,
    (r) => bytes(r, f),
    () => '(binary)'
  );

// 2. Hooks and lint-staged.
for (const h of ['pre-commit', 'pre-push']) same(`hook ${h}`, (r) => read(r, `.husky/${h}`));
same('lint-staged', (r) => {
  const t = read(r, 'lint-staged.config.mjs');
  return t && t.includes("'prettier --write --ignore-unknown'") ? 'prettier-first' : null;
});

// 3. Ignore files: shared base block must be identical, repo-specific block is free.
const base = (text, marker) => (text == null ? null : text.split(marker)[0].trim());
same('gitignore base', (r) => base(read(r, '.gitignore'), '# --- repo specific ---'));
same('prettierignore base', (r) => base(read(r, '.prettierignore'), '# --- repo specific ---'));
for (const r of REPOS) excused('gitignore repo block', r);

// 4. CI layout: header before `jobs:`, and per job the timeout, needs and step lines.
function ciJobs(r) {
  const t = read(r, '.github/workflows/ci.yml');
  if (t == null) return null;
  const [header, jobs] = t.split(/^jobs:\n/m);
  const out = { header: header.trim(), jobs: {} };
  const parts = jobs.split(/^  ([a-z-]+):\n/m);
  for (let i = 1; i < parts.length; i += 2) {
    const body = parts[i + 1];
    out.jobs[parts[i]] = {
      timeout: (body.match(/timeout-minutes: (\d+)/) ?? [])[1],
      needs: (body.match(/needs: (.*)/) ?? [])[1] ?? '',
      steps: [...body.matchAll(/^\s+- (?:run|uses): (.*)$/gm)].map((m) => m[1].trim()).join('\n'),
    };
  }
  return out;
}
const ci = Object.fromEntries(REPOS.map((r) => [r, ciJobs(r)]));
same('ci header', (r) => ci[r]?.header ?? null);
same('ci job names', (r) => (ci[r] ? Object.keys(ci[r].jobs).join(',') : null));
for (const job of ['verify', 'vitals', 'consistency', 'deploy']) {
  same(`ci job ${job} timeout`, (r) => ci[r]?.jobs[job]?.timeout ?? null);
  same(`ci job ${job} needs`, (r) => (ci[r]?.jobs[job] ? ci[r].jobs[job].needs : null));
}
same('ci job verify steps', (r) => ci[r]?.jobs.verify?.steps ?? null);
same('ci job vitals steps', (r) => ci[r]?.jobs.vitals?.steps ?? null);
same('ci job deploy steps', (r) => ci[r]?.jobs.deploy?.steps ?? null);
same('ci job consistency steps', (r) => ci[r]?.jobs.consistency?.steps ?? null);

// 5. package.json: scripts, engines, packageManager, tool versions.
same('engines', (r) => JSON.stringify(pkg(r).engines));
same('packageManager', (r) => pkg(r).packageManager);
for (const s of ['check', 'typecheck', 'test', 'build', 'vitals', 'format', 'verify', 'prepare'])
  for (const r of REPOS) if (!pkg(r).scripts?.[s]) fail('scripts', `${r}: missing script "${s}"`);
same('script verify', (r) => pkg(r).scripts?.verify);
same('script vitals', (r) => pkg(r).scripts?.vitals);
same('script prepare', (r) => pkg(r).scripts?.prepare);
same('script format', (r) => pkg(r).scripts?.format);
for (const r of REPOS) {
  const v = pkg(r).scripts?.verify ?? '';
  const order = ['check', 'typecheck', 'test', 'build'].map((s) => v.indexOf(`pnpm ${s}`));
  if (order.some((i) => i < 0) || order.some((x, i) => i && x < order[i - 1]))
    fail(
      'script verify',
      `${r}: verify must run check, typecheck, test, build in that order: ${v}`
    );
}

// Tool versions: root deps, workspace catalog, apps and the LAB docs site.
const versions = {}; // tool -> [[where, version]]
function collect(r, file, where) {
  const p = JSON.parse(readFileSync(file, 'utf8'));
  for (const [name, ver] of Object.entries(resolveDeps(r, p)))
    if (ver) (versions[name] ??= []).push([where, ver]);
}
for (const r of REPOS) {
  collect(r, join(dir(r), 'package.json'), r);
  const apps = join(dir(r), 'apps');
  if (existsSync(apps))
    for (const a of readdirSync(apps))
      if (existsSync(join(apps, a, 'package.json')))
        collect(r, join(apps, a, 'package.json'), `${r}/apps/${a}`);
  const site = join(dir(r), 'site', 'package.json');
  if (existsSync(site)) collect(r, site, `${r}/site`);
  for (const [name, ver] of Object.entries(catalogOf(r)))
    (versions[name] ??= []).push([`${r} catalog`, ver]);
}
for (const [name, list] of Object.entries(versions)) {
  if (new Set(list.map(([w]) => w.split('/')[0].replace(' catalog', ''))).size < 2) continue;
  const distinct = new Set(list.map(([, v]) => v));
  if (distinct.size > 1)
    fail('versions', `${name}: ${list.map(([w, v]) => `${w}=${v}`).join(', ')}`);
}

// 6. Docs: required files, AGENTS.md skeleton, CONVENTIONS body, skills.
for (const r of REPOS)
  for (const f of [
    'AGENTS.md',
    'CLAUDE.md',
    'docs/TRACKER.md',
    'docs/CONVENTIONS.md',
    'docs/agents/HANDOFF.md',
    'docs/agents/PREFERENCES.md',
    'docs/agents/GLOSSARY.md',
    'docs/adr',
    'scripts/check-agents.local.mjs',
  ])
    if (!existsSync(join(dir(r), f))) fail('docs', `${r}: missing ${f}`);

const h2 = (r) =>
  (read(r, 'AGENTS.md') ?? '')
    .split('\n')
    .filter((l) => l.startsWith('## '))
    .map((l) => l.replace(/\s*\(.*$/, ''))
    .join(' | ');
same('AGENTS.md sections', h2);
same('AGENTS.md ecosystem wording', (r) => {
  const line = (read(r, 'AGENTS.md') ?? '').split('\n').find((l) => l.startsWith('- Ecosystem:'));
  return line?.split(' This repo is')[0] ?? null;
});
same('AGENTS.md writing style', (r) => (read(r, 'AGENTS.md') ?? '').trim().split('\n').pop());
same(
  'CONVENTIONS body',
  (r) => read(r, 'docs/CONVENTIONS.md')?.split('## Exceptions in this repo')[0]
);
for (const r of REPOS) {
  const hd = (read(r, 'docs/agents/HANDOFF.md') ?? '').split('\n').length;
  if (hd >= 60) fail('HANDOFF', `${r}: ${hd} lines, keep under 60`);
}

const skillsOf = (r) => {
  const d = join(dir(r), '.agents/skills');
  return existsSync(d) ? readdirSync(d) : [];
};
for (const r of REPOS) {
  const s = skillsOf(r);
  if (!s.includes('save-context')) fail('skills', `${r}: missing save-context`);
  if (!s.some((n) => n.startsWith('start-'))) fail('skills', `${r}: missing a start-<x> skill`);
}

// 7. Decisions index: each TRACKER links the ADRs of the other two repos.
for (const r of REPOS) {
  const t = read(r, 'docs/TRACKER.md') ?? '';
  for (const o of REPOS.filter((x) => x !== r))
    if (!t.includes(`github.com/RohanGau/${o}/blob/`))
      fail('decisions', `${r}: TRACKER links no ADR of ${o}`);
}

for (const n of [...new Set(notes)]) console.log(`  note: ${n}`);
if (problems.length) {
  console.error(`check-consistency: ${problems.length} drift(s)\n  ${problems.join('\n  ')}`);
  process.exit(1);
}
console.log(`check-consistency: ok (${REPOS.join(', ')})`);
