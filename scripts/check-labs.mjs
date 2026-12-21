#!/usr/bin/env node
// Checks that every lab app (package.json "lab" manifest) is mounted consistently at
// /lab/<dir>/ (docs/adr/0004, 0005). Static text checks only, so it is fast enough for hooks.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { HOSTS, HUB, labApps, root } from './lab-apps.mjs';

const REQUIRED_SCRIPTS = ['typecheck', 'lint', 'test', 'build', 'build:stage'];
const SLUG = /^[a-z0-9][a-z0-9-]*$/;
const errors = [];

for (const { dir, path, pkg } of labApps()) {
  const err = (msg) => errors.push(`apps/${dir}: ${msg}`);
  const read = (file) =>
    existsSync(join(path, file)) ? readFileSync(join(path, file), 'utf8') : null;

  if (!SLUG.test(dir)) err(`folder name must match ${SLUG} (it is the URL segment)`);
  if (
    typeof pkg.lab !== 'object' ||
    pkg.lab === null ||
    typeof pkg.lab.title !== 'string' ||
    !pkg.lab.title.trim()
  ) {
    err('package.json "lab" must be an object with a non-empty "title"');
  }
  for (const s of REQUIRED_SCRIPTS)
    if (!pkg.scripts?.[s]) err(`package.json needs a "${s}" script`);

  const viteFile = readdirSync(path).find((f) => /^vite\.config\.[cm]?[jt]s$/.test(f));
  const vite = viteFile ? read(viteFile) : null;
  if (!vite) err('missing vite.config.*');
  else if (!new RegExp(`base:\\s*['"]/lab/${dir}/['"]`).test(vite))
    err(`${viteFile} needs base: '/lab/${dir}/'`);

  const toml = read('wrangler.toml');
  if (!toml) err('missing wrangler.toml');
  else {
    const stageAt = toml.search(/^\[env\.stage\]/m);
    if (stageAt === -1) err('wrangler.toml needs an [env.stage] section');
    const top = stageAt === -1 ? toml : toml.slice(0, stageAt);
    const stage = stageAt === -1 ? '' : toml.slice(stageAt);
    const assets = toml.match(/^\[assets\]\n([\s\S]*?)(?=^\[|(?![\s\S]))/m)?.[1] ?? '';
    if (!new RegExp(`^base_path\\s*=\\s*"/lab/${dir}"`, 'm').test(assets)) {
      err(`wrangler.toml needs [assets] base_path = "/lab/${dir}"`);
    }
    for (const [name, section, host] of [
      ['top level', top, HOSTS.prod],
      ['[env.stage]', stage, HOSTS.stage],
    ]) {
      if (!/^workers_dev\s*=\s*false/m.test(section))
        err(`wrangler.toml ${name} needs workers_dev = false`);
      const patterns = [...section.matchAll(/pattern\s*=\s*"([^"]+)"/g)].map((m) => m[1]).sort();
      const want = [`${host}/lab/${dir}`, `${host}/lab/${dir}/*`];
      if (JSON.stringify(patterns) !== JSON.stringify(want)) {
        err(
          `wrangler.toml ${name} routes must be exactly ${want.join(' and ')}; found ${patterns.join(', ') || 'none'}`
        );
      }
    }
  }

  const headers = read('public/_headers');
  if (headers) {
    for (const line of headers.split('\n')) {
      if (!line.trim() || /^\s/.test(line) || line.startsWith('#')) continue;
      if (!line.startsWith(`/lab/${dir}/`))
        err(`public/_headers rule "${line}" must start with /lab/${dir}/`);
    }
  }
}

// An app outside the manifest must not claim /lab paths: it would skip the gate and the index.
const appsDir = join(root, 'apps');
const labDirs = new Set(labApps().map((a) => a.dir));
for (const dir of existsSync(appsDir) ? readdirSync(appsDir) : []) {
  if (dir === HUB || labDirs.has(dir)) continue;
  const tomlPath = join(appsDir, dir, 'wrangler.toml');
  if (
    existsSync(tomlPath) &&
    /pattern\s*=\s*"[^"]*\/lab(\/|")/.test(readFileSync(tomlPath, 'utf8'))
  ) {
    errors.push(
      `apps/${dir}: wrangler.toml claims a /lab route but package.json has no "lab" manifest`
    );
  }
}

// The hub is not a lab app, but it serves the walkthrough SPA from its ASSETS binding (docs/adr/0010):
// both environments need the same [assets] block, and the Vite base must be the /lab/ root.
const hubPath = join(appsDir, HUB);
if (existsSync(join(hubPath, 'wrangler.toml'))) {
  const toml = readFileSync(join(hubPath, 'wrangler.toml'), 'utf8');
  for (const header of ['[assets]', '[env.stage.assets]']) {
    const block = toml.match(
      new RegExp(`^\\${header.replace(/\./g, '\\.')}\\n([\\s\\S]*?)(?=^\\[|(?![\\s\\S]))`, 'm')
    )?.[1];
    if (block === undefined) errors.push(`apps/${HUB}: wrangler.toml needs ${header}`);
    else
      for (const line of [
        'directory = "./dist-web"',
        'binding = "ASSETS"',
        'run_worker_first = true',
      ])
        if (!block.includes(line)) errors.push(`apps/${HUB}: ${header} needs ${line}`);
  }
  const webVite = join(hubPath, 'web/vite.config.ts');
  if (!existsSync(webVite) || !/base:\s*['"]\/lab\/['"]/.test(readFileSync(webVite, 'utf8')))
    errors.push(`apps/${HUB}: web/vite.config.ts needs base: '/lab/'`);
}

if (errors.length) {
  console.error(`check-labs: ${errors.length} problem(s)\n  ${errors.join('\n  ')}`);
  process.exit(1);
}
console.log(`check-labs: ${labApps().length} lab app(s) mounted correctly.`);
