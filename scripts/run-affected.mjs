#!/usr/bin/env node
// Runs package scripts only in the apps (and the docs site) a change touches, so hooks stay fast.
// The site renders docs/, so a docs change counts as a site change.
// Usage: node scripts/run-affected.mjs (--staged | --upstream | --all) <script> [<script>...]
//   --staged    apps with staged files (pre-commit)
//   --upstream  apps changed between the upstream branch and HEAD (pre-push); all apps if none
//   --all       every app
// Root-level dependency or workspace changes count as "every app". Scripts an app lacks are skipped.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const [mode, ...scripts] = process.argv.slice(2);
if (!['--staged', '--upstream', '--all'].includes(mode ?? '') || scripts.length === 0) {
  console.error('usage: run-affected.mjs (--staged | --upstream | --all) <script>...');
  process.exit(2);
}

const git = (args) => {
  const r = spawnSync('git', args, { cwd: root, encoding: 'utf8' });
  return r.status === 0 ? r.stdout.split('\n').filter(Boolean) : null;
};

const appsDir = join(root, 'apps');
const apps = [
  ...(existsSync(appsDir)
    ? readdirSync(appsDir, { withFileTypes: true })
        .filter((d) => d.isDirectory() && existsSync(join(appsDir, d.name, 'package.json')))
        .map((d) => ({
          dir: `apps/${d.name}`,
          pkg: JSON.parse(readFileSync(join(appsDir, d.name, 'package.json'), 'utf8')),
          inputs: [`apps/${d.name}/`],
        }))
    : []),
  {
    dir: 'site',
    pkg: JSON.parse(readFileSync(join(root, 'site', 'package.json'), 'utf8')),
    // Its pages are built from docs/; its shadcn copies are pinned to react-app's.
    inputs: [
      'site/',
      'docs/',
      'shared/',
      'apps/react-app/src/components/ui/',
      'apps/react-app/src/lib/',
      'apps/react-app/src/styles/',
    ],
  },
];

const GLOBAL = new Set([
  'package.json',
  'pnpm-lock.yaml',
  'pnpm-workspace.yaml',
  'tsconfig.base.json',
  '.nvmrc',
  '.prettierrc',
]);

let files = null;
if (mode === '--staged') files = git(['diff', '--cached', '--name-only', '--diff-filter=ACMR']);
if (mode === '--upstream') files = git(['diff', '--name-only', '@{upstream}...HEAD']);

const everything = mode === '--all' || files === null || files.some((f) => GLOBAL.has(f));
const targets = everything
  ? apps
  : apps.filter(({ inputs }) => files.some((f) => inputs.some((i) => f.startsWith(i))));

if (targets.length === 0) {
  console.log('run-affected: no app changed, nothing to run.');
  process.exit(0);
}

for (const { dir, pkg } of targets) {
  for (const script of scripts) {
    if (!pkg.scripts?.[script]) continue;
    console.log(`\n> ${pkg.name ?? dir}: ${script}`);
    const r = spawnSync('pnpm', ['--filter', pkg.name ?? `./${dir}`, 'run', script], {
      cwd: root,
      stdio: 'inherit',
    });
    if (r.status !== 0) {
      console.error(`\nrun-affected: "${script}" failed in ${dir}.`);
      process.exit(r.status ?? 1);
    }
  }
}
