#!/usr/bin/env node
// Post-deploy smoke test: every live lab URL must answer 200 (docs/adr/0006).
// Usage: node scripts/smoke.mjs --stage | --prod [--dry-run]
// URLs come from the same manifests lab-deploy uses: the hub at /lab/ plus /lab/<dir>/ for every
// app with a "lab" field in package.json. Retries cover edge propagation after a deploy.
import { HOSTS, labApps } from './lab-apps.mjs';

const args = process.argv.slice(2);
const target = args.includes('--prod') ? 'prod' : args.includes('--stage') ? 'stage' : null;
if (!target || (args.includes('--prod') && args.includes('--stage'))) {
  console.error('usage: smoke.mjs --stage | --prod [--dry-run]');
  process.exit(2);
}

const smokeUrls = (host) => [
  `https://${host}/lab/`,
  `https://${host}/lab/robots.txt`,
  `https://${host}/lab/sitemap.xml`,
  `https://${host}/lab/favicon.svg`,
  ...labApps().map((a) => `https://${host}/lab/${a.dir}/`),
];

const urls = smokeUrls(HOSTS[target]);
if (args.includes('--dry-run')) {
  console.log([...urls, '(+ the hub script and stylesheet named in /lab/)'].join('\n'));
  process.exit(0);
}

const ATTEMPTS = 6;
const DELAY_MS = 10_000;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function check(url, accept = () => true) {
  let last = 'no response';
  for (let i = 1; i <= ATTEMPTS; i++) {
    try {
      const res = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(15_000) });
      if (res.status === 200 && accept(res)) return { url, ok: true };
      last = `HTTP ${res.status}${res.status === 200 ? ` (unexpected content-type ${res.headers.get('content-type')})` : ''}`;
    } catch (err) {
      last = err instanceof Error ? err.message : String(err);
    }
    console.log(`attempt ${i}/${ATTEMPTS}: ${url} -> ${last}`);
    if (i < ATTEMPTS) await sleep(DELAY_MS);
  }
  return { url, ok: false, last };
}

// The walkthrough is a React SPA from the hub's ASSETS binding (docs/adr/0010): a 200 for /lab/ says
// nothing about the script it loads, so read the page and check that its script and stylesheet answer
// 200 with the right content type.
async function checkHubAssets(host) {
  const page = `https://${host}/lab/`;
  let html;
  try {
    html = await (await fetch(page, { signal: AbortSignal.timeout(15_000) })).text();
  } catch (err) {
    return [{ url: `${page} (assets)`, ok: false, last: String(err) }];
  }
  const found = [
    [/<script[^>]+type="module"[^>]+src="([^"]+)"/, /javascript/],
    [/<link[^>]+rel="stylesheet"[^>]+href="([^"]+)"/, /text\/css/],
  ].map(([re, type]) => [re.exec(html)?.[1], type]);
  return Promise.all(
    found.map(async ([path, type]) => {
      if (!path) return { url: `${page} (no asset link in the HTML)`, ok: false, last: 'missing' };
      const url = new URL(path, page).href;
      const r = await check(url, (res) => type.test(res.headers.get('content-type') ?? ''));
      return r;
    })
  );
}

const results = [
  ...(await Promise.all(urls.map((u) => check(u)))),
  ...(await checkHubAssets(HOSTS[target])),
];
for (const r of results)
  console.log(`${r.ok ? 'ok  ' : 'FAIL'} ${r.url}${r.ok ? '' : ` (${r.last})`}`);
process.exit(results.every((r) => r.ok) ? 0 : 1);
