#!/usr/bin/env node
// Post-deploy smoke test: every live lab URL must answer 200 (docs/adr/0006).
// Usage: node scripts/smoke.mjs --stage | --prod [--dry-run]
// URLs come from the same manifests lab-deploy uses: the docs site at /lab/ (home and one docs
// page, so client routes are covered too) plus /lab/<dir>/ for every app with a "lab" field in
// package.json. Retries cover edge propagation after a deploy.
import { HOSTS, labApps } from './lab-apps.mjs';

const args = process.argv.slice(2);
const target = args.includes('--prod') ? 'prod' : args.includes('--stage') ? 'stage' : null;
if (!target || (args.includes('--prod') && args.includes('--stage'))) {
  console.error('usage: smoke.mjs --stage | --prod [--dry-run]');
  process.exit(2);
}

const smokeUrls = (host) => [
  `https://${host}/lab/`,
  `https://${host}/lab/docs/tracker/`,
  ...labApps().map((a) => `https://${host}/lab/${a.dir}/`),
];

const urls = smokeUrls(HOSTS[target]);
if (args.includes('--dry-run')) {
  console.log(urls.join('\n'));
  process.exit(0);
}

const ATTEMPTS = 6;
const DELAY_MS = 10_000;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function check(url) {
  let last = 'no response';
  for (let i = 1; i <= ATTEMPTS; i++) {
    try {
      const res = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(15_000) });
      if (res.status === 200) return { url, ok: true };
      last = `HTTP ${res.status}`;
    } catch (err) {
      last = err instanceof Error ? err.message : String(err);
    }
    console.log(`attempt ${i}/${ATTEMPTS}: ${url} -> ${last}`);
    if (i < ATTEMPTS) await sleep(DELAY_MS);
  }
  return { url, ok: false, last };
}

const results = await Promise.all(urls.map(check));
for (const r of results)
  console.log(`${r.ok ? 'ok  ' : 'FAIL'} ${r.url}${r.ok ? '' : ` (${r.last})`}`);
process.exit(results.every((r) => r.ok) ? 0 : 1);
