#!/usr/bin/env node
// Serves the production builds that the Web Vitals gate measures (lighthouserc.cjs runs this).
// Needs `pnpm build` first. Prints "vitals: ready" once every page answers 200.
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import targetsModule from './vitals-targets.cjs';

const { root, targets } = targetsModule;
const { hub, apps } = targets();
const children = [];
const start = (args, cwd = root) => {
  const child = spawn('pnpm', args, { cwd, stdio: ['ignore', 'ignore', 'inherit'] });
  children.push(child);
};
const stop = () => children.forEach((c) => c.kill('SIGTERM'));
for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => (stop(), process.exit(0)));
process.on('exit', stop);

const listed = apps.map(({ dir }) => {
  const { lab } = JSON.parse(readFileSync(join(root, 'apps', dir, 'package.json'), 'utf8'));
  return { slug: dir, title: lab.title, ...(lab.topic ? { topic: lab.topic } : {}) };
});
// `wrangler dev` runs each built Worker in workerd with its _headers, as in production. A Vite
// app follows the redirected config its build wrote (dist/wrangler.json). One inspector port
// each, or they collide on 9229.
const serve = (dir, port, extra = []) =>
  start(
    [
      'exec',
      'wrangler',
      'dev',
      '--port',
      String(port),
      '--inspector-port',
      String(port + 1000),
      ...extra,
    ],
    join(root, 'apps', dir)
  );
serve('lab-hub', hub.port, ['--var', `LAB_APPS:${JSON.stringify(listed)}`]);
for (const { dir, port } of apps) serve(dir, port);

const urls = [hub.url, ...apps.map((a) => a.url)];
const deadline = Date.now() + 90_000;
for (const url of urls) {
  for (;;) {
    const ok = await fetch(url).then(
      (r) => r.ok,
      () => false
    );
    if (ok) break;
    if (Date.now() > deadline) {
      console.error(`vitals: ${url} did not answer 200 within 90 s (run \`pnpm build\` first)`);
      process.exit(1);
    }
    await new Promise((r) => setTimeout(r, 500));
  }
}
console.log(`vitals: ready (${urls.length} pages)`);
await new Promise(() => {});
