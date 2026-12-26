#!/usr/bin/env node
// Downloads the current Learning release of the `architecture` track (ADR-0011) so the site build
// reads topics from it instead of docs/. CI runs it once per push or rebuild, in the
// `learning-release` job, when the environment has LEARNING_USE_RELEASE=true; verify, vitals and deploy
// download that one file and point LEARNING_RELEASE_FILE at it. Fails loudly: a deploy must never
// fall back to the files silently once the environment says it builds from releases.
//
//   LEARNING_API_URL=https://api.example.com node site/scripts/fetch-learning-release.mjs [out]
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const TRACK = 'architecture';
export const DEFAULT_OUT = fileURLToPath(
  new URL('../.learning/architecture.json', import.meta.url)
);

const sleep = (ms) => new Promise((done) => setTimeout(done, ms));
const retryable = (status) => status === 408 || status === 429 || status >= 500;

/**
 * GET with retries: the API may be waking from idle (502/503) or slow, so a network error, a
 * timeout or a 408/429/5xx is retried with backoff before the deploy fails. Other answers fail
 * at once.
 */
async function getWithRetries(url, fetchImpl, { attempts = 4, delayMs = 2000, wait = sleep } = {}) {
  for (let attempt = 1; ; attempt++) {
    let problem;
    try {
      const res = await fetchImpl(url, { signal: AbortSignal.timeout(30_000) });
      if (res.ok) return res;
      if (!retryable(res.status)) throw new Error(`GET ${url.pathname}: HTTP ${res.status}`);
      problem = `HTTP ${res.status}`;
    } catch (err) {
      if (err.message.startsWith('GET ')) throw err;
      problem = err.message;
    }
    if (attempt >= attempts) {
      throw new Error(`GET ${url.pathname}: ${problem} (gave up after ${attempts} attempts)`);
    }
    console.warn(
      `learning: GET ${url.pathname}: ${problem}; retrying (${attempt}/${attempts - 1})`
    );
    await wait(delayMs * 2 ** (attempt - 1));
  }
}

/** Fetches the current release and checks its body against the checksum the API sends as ETag. */
export async function fetchRelease(apiUrl, { fetchImpl = fetch, track = TRACK, retry } = {}) {
  const base = new URL(apiUrl);
  if (base.protocol !== 'https:' && !['localhost', '127.0.0.1'].includes(base.hostname)) {
    throw new Error(`LEARNING_API_URL must use https: ${base.origin}`);
  }
  const url = new URL(`/api/v1/learning/tracks/${track}/releases/current`, base);
  const res = await getWithRetries(url, fetchImpl, retry);
  const body = await res.text();
  const etag = (res.headers.get('etag') ?? '').replace(/^W\//, '').replaceAll('"', '');
  const checksum = createHash('sha256').update(body).digest('hex');
  if (etag !== checksum) throw new Error(`release checksum mismatch (ETag ${etag || 'missing'})`);
  const data = JSON.parse(body);
  if (data.track !== track || typeof data.number !== 'number') {
    throw new Error(`not a ${track} release`);
  }
  return { body, number: data.number };
}

async function main() {
  const apiUrl = process.env.LEARNING_API_URL;
  if (!apiUrl) throw new Error('LEARNING_API_URL is not set');
  const out = resolve(process.argv[2] ?? DEFAULT_OUT);
  const { body, number } = await fetchRelease(apiUrl);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, body);
  console.log(`learning: ${TRACK} release ${number} -> ${out}`);
  if (process.env.GITHUB_ENV) {
    writeFileSync(process.env.GITHUB_ENV, `LEARNING_RELEASE_FILE=${out}\n`, { flag: 'a' });
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error(`fetch-learning-release: ${err.message}`);
    process.exit(1);
  });
}
