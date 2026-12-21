#!/usr/bin/env node
// Manual, gated deploy of every lab app plus the /lab hub (docs/adr/0005).
// Usage: pnpm lab:deploy --stage | --prod [--dry-run]
// 1. check-labs must pass, or nothing deploys.
// 2. Each lab app runs typecheck, lint, test, build; it deploys only if all pass.
//    A failing app is skipped and keeps its last deployed version.
// 3. The hub (walkthrough SPA built to dist-web, then Worker) deploys last, listing only the apps
//    that deployed in this run.
// Uses your local wrangler login; CI never deploys.
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { HUB, labApps, root } from './lab-apps.mjs';

const args = process.argv.slice(2);
const unknown = args.filter((a) => !['--stage', '--prod', '--dry-run', '--'].includes(a));
if (unknown.length) {
  console.error(`lab-deploy: unknown argument(s): ${unknown.join(' ')}`);
  console.error('usage: lab-deploy.mjs --stage | --prod [--dry-run]');
  process.exit(2);
}
const target = args.includes('--prod') ? 'prod' : args.includes('--stage') ? 'stage' : null;
const dryRun = args.includes('--dry-run');
if (!target || (args.includes('--prod') && args.includes('--stage'))) {
  console.error('usage: lab-deploy.mjs --stage | --prod [--dry-run]');
  process.exit(2);
}

// Pin the Cloudflare environment so a CLOUDFLARE_ENV left in the shell cannot make a
// --prod run build (and deploy) the stage config, or the reverse.
const childEnv = { ...process.env };
delete childEnv.CLOUDFLARE_ENV;
if (target === 'stage') childEnv.CLOUDFLARE_ENV = 'stage';

const run = (cmd, cmdArgs, cwd = root) => {
  console.log(
    `\n$ ${cmd} ${cmdArgs.join(' ')}${cwd === root ? '' : `   (in ${cwd.slice(root.length + 1)})`}`
  );
  return spawnSync(cmd, cmdArgs, { cwd, stdio: 'inherit', env: childEnv }).status === 0;
};

if (!run('node', ['scripts/check-labs.mjs'])) {
  console.error('\nlab-deploy: check-labs failed, nothing deployed.');
  process.exit(1);
}

const build = target === 'stage' ? 'build:stage' : 'build';
const deployed = [];
const failed = [];

for (const { dir, path, pkg } of labApps()) {
  console.log(`\n=== ${dir} (${target}) ===`);
  const step = ['typecheck', 'lint', 'test', build].find(
    (s) => !run('pnpm', ['--filter', pkg.name, 'run', s])
  );
  if (step) {
    failed.push(`${dir} (${step})`);
    continue;
  }
  // The Vite build already chose the environment; wrangler follows the generated dist/wrangler.json.
  if (!run('pnpm', ['exec', 'wrangler', 'deploy', ...(dryRun ? ['--dry-run'] : [])], path)) {
    failed.push(`${dir} (deploy)`);
    continue;
  }
  deployed.push({
    slug: dir,
    title: pkg.lab.title,
    ...(pkg.lab.topic ? { topic: pkg.lab.topic } : {}),
  });
}

console.log(`\n=== ${HUB} (${target}) ===`);
const hubPath = join(root, 'apps', HUB);
// The hub serves its walkthrough SPA from ./dist-web (ASSETS binding, docs/adr/0010), so the web
// build must run right before the upload; `test` regenerates the docs it embeds.
const hubOk =
  ['typecheck', 'lint', 'test', 'build:web'].every((s) =>
    run('pnpm', ['--filter', HUB, 'run', s])
  ) &&
  run(
    'pnpm',
    [
      'exec',
      'wrangler',
      'deploy',
      `--env=${target === 'stage' ? 'stage' : ''}`,
      '--var',
      `LAB_APPS:${JSON.stringify(deployed)}`,
      ...(dryRun ? ['--dry-run'] : []),
    ],
    hubPath
  );

console.log(`\nlab-deploy ${target}${dryRun ? ' (dry run)' : ''}:`);
console.log(`  deployed: ${deployed.map((a) => a.slug).join(', ') || 'none'}`);
console.log(`  skipped:  ${failed.join(', ') || 'none'}`);
console.log(
  `  hub:      ${hubOk ? `listing ${deployed.length} app(s)` : 'FAILED, previous hub still live'}`
);
process.exit(failed.length || !hubOk ? 1 : 0);
