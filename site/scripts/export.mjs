// After `next build`: moves the static export from out/ to dist/lab/ (asset paths equal URL paths,
// as ADR-0004 needs), gives every page a CSP that allows only its own inline scripts by hash, writes
// _headers and copies the shared icons. Env: CLOUDFLARE_ENV=stage marks the stage build.
import { createHash } from 'node:crypto';
import { cpSync, existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const SITE_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const BASE = '/lab';

/** Next streams its RSC payload in inline <script>s; they are the only scripts we need to allow. */
const SCRIPT = /<script(\s[^>]*)?>([\s\S]*?)<\/script>/g;
const isExecutable = (attrs = '') =>
  !/\ssrc=/.test(attrs) && !/\stype=["']?application\/(?:ld\+)?json/.test(attrs);

export function inlineScriptHashes(html) {
  const hashes = new Set();
  for (const [, attrs, body] of html.matchAll(SCRIPT)) {
    if (!isExecutable(attrs) || body === '') continue;
    hashes.add(`'sha256-${createHash('sha256').update(body, 'utf8').digest('base64')}'`);
  }
  return [...hashes];
}

/** Page policy. frame-ancestors cannot be set in a meta tag, so it lives in HEADER_CSP. */
export function pagePolicy(hashes) {
  return [
    "default-src 'none'",
    `script-src 'self' ${[...hashes, 'https://static.cloudflareinsights.com'].join(' ')}`,
    "style-src 'self'",
    "img-src 'self' data:",
    "font-src 'self'",
    "connect-src 'self' https://cloudflareinsights.com",
    "manifest-src 'self'",
    "base-uri 'none'",
    "form-action 'none'",
  ].join('; ');
}

/** Two policies intersect, so the header only adds what a meta tag cannot carry. */
export const HEADER_CSP =
  "frame-ancestors 'none'; base-uri 'none'; form-action 'none'; object-src 'none'";

export function injectCsp(html) {
  const meta = `<meta http-equiv="Content-Security-Policy" content="${pagePolicy(inlineScriptHashes(html))}"/>`;
  const charset = /<meta charSet="utf-8"\/>/i;
  if (!charset.test(html)) throw new Error('export: page has no <meta charSet>, cannot place CSP');
  return html.replace(charset, (m) => `${m}${meta}`);
}

export function headersFile(stage) {
  const page = [
    `${BASE}/*`,
    '  X-Content-Type-Options: nosniff',
    '  X-Frame-Options: DENY',
    '  Referrer-Policy: strict-origin-when-cross-origin',
    '  Permissions-Policy: camera=(), microphone=(), geolocation=()',
    `  Content-Security-Policy: ${HEADER_CSP}`,
    ...(stage ? ['  X-Robots-Tag: noindex, nofollow'] : []),
  ];
  const immutable = [
    `${BASE}/_next/static/*`,
    '  Cache-Control: public, max-age=31536000, immutable',
  ];
  return `${[page.join('\n'), immutable.join('\n')].join('\n\n')}\n`;
}

function* htmlFiles(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* htmlFiles(path);
    else if (entry.name.endsWith('.html')) yield path;
  }
}

export function exportSite({
  siteDir = SITE_DIR,
  stage = process.env.CLOUDFLARE_ENV === 'stage',
} = {}) {
  const out = join(siteDir, 'out');
  const dist = join(siteDir, 'dist');
  const mount = join(dist, BASE.slice(1));
  if (!existsSync(out)) throw new Error('export: out/ is missing, run `next build` first');
  rmSync(dist, { recursive: true, force: true });
  cpSync(out, mount, { recursive: true });
  cpSync(join(siteDir, '..', 'shared', 'brand'), mount, { recursive: true });
  let pages = 0;
  for (const file of htmlFiles(mount)) {
    writeFileSync(file, injectCsp(readFileSync(file, 'utf8')));
    pages++;
  }
  writeFileSync(join(dist, '_headers'), headersFile(stage));
  return pages;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const pages = exportSite();
  console.log(`export: ${pages} pages -> dist${BASE}/ with per-page CSP`);
}
