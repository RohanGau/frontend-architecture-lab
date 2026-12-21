#!/usr/bin/env node
// Checks that every lab app (package.json "lab" manifest) is mounted consistently at
// /lab/<dir>/ (docs/adr/0004, 0005), and that the docs site in site/ owns exactly /lab and /lab/*
// (docs/adr/0010). Static text checks only, so it is fast enough for hooks.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { HOSTS, labApps, RESERVED, root, SITE } from './lab-apps.mjs';

const REQUIRED_SCRIPTS = ['typecheck', 'lint', 'test', 'build', 'build:stage'];
const SLUG = /^[a-z0-9][a-z0-9-]*$/;
const errors = [];

/** Top-level and [env.stage] sections of a wrangler.toml, each with its routes and workers_dev. */
function checkRoutes(toml, err, want) {
  const stageAt = toml.search(/^\[env\.stage\]/m);
  if (stageAt === -1) err('wrangler.toml needs an [env.stage] section');
  const top = stageAt === -1 ? toml : toml.slice(0, stageAt);
  const stage = stageAt === -1 ? '' : toml.slice(stageAt);
  for (const [name, section, host] of [
    ['top level', top, HOSTS.prod],
    ['[env.stage]', stage, HOSTS.stage],
  ]) {
    if (!/^workers_dev\s*=\s*false/m.test(section))
      err(`wrangler.toml ${name} needs workers_dev = false`);
    const patterns = [...section.matchAll(/pattern\s*=\s*"([^"]+)"/g)].map((m) => m[1]).sort();
    const expected = want(host);
    if (JSON.stringify(patterns) !== JSON.stringify(expected)) {
      err(
        `wrangler.toml ${name} routes must be exactly ${expected.join(' and ')}; found ${patterns.join(', ') || 'none'}`
      );
    }
  }
}

for (const { dir, path, pkg } of labApps()) {
  const err = (msg) => errors.push(`apps/${dir}: ${msg}`);
  const read = (file) =>
    existsSync(join(path, file)) ? readFileSync(join(path, file), 'utf8') : null;

  if (!SLUG.test(dir)) err(`folder name must match ${SLUG} (it is the URL segment)`);
  if (RESERVED.includes(dir))
    err(`folder name "${dir}" is reserved: the docs site serves /lab/${dir}/`);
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
    checkRoutes(toml, err, (host) => [`${host}/lab/${dir}`, `${host}/lab/${dir}/*`]);
    const assets = toml.match(/^\[assets\]\n([\s\S]*?)(?=^\[|(?![\s\S]))/m)?.[1] ?? '';
    if (!new RegExp(`^base_path\\s*=\\s*"/lab/${dir}"`, 'm').test(assets)) {
      err(`wrangler.toml needs [assets] base_path = "/lab/${dir}"`);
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
  if (labDirs.has(dir)) continue;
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

// The docs site: a Next static export under basePath /lab, served by one Worker on /lab and /lab/*.
{
  const err = (msg) => errors.push(`${SITE.dir}: ${msg}`);
  const read = (file) =>
    existsSync(join(SITE.path, file)) ? readFileSync(join(SITE.path, file), 'utf8') : null;
  const pkg = JSON.parse(read('package.json') ?? '{}');
  if (pkg.name !== SITE.name) err(`package.json name must be "${SITE.name}"`);
  for (const s of REQUIRED_SCRIPTS)
    if (!pkg.scripts?.[s]) err(`package.json needs a "${s}" script`);
  const next = read('next.config.ts');
  if (!next) err('missing next.config.ts');
  else {
    if (!/basePath:\s*['"]\/lab['"]/.test(next)) err("next.config.ts needs basePath: '/lab'");
    if (!/output:\s*['"]export['"]/.test(next)) err("next.config.ts needs output: 'export'");
  }
  const toml = read('wrangler.toml');
  if (!toml) err('missing wrangler.toml');
  else checkRoutes(toml, err, (host) => [`${host}/lab`, `${host}/lab/*`]);
}

if (errors.length) {
  console.error(`check-labs: ${errors.length} problem(s)\n  ${errors.join('\n  ')}`);
  process.exit(1);
}
console.log(`check-labs: ${labApps().length} lab app(s) and the docs site mounted correctly.`);
