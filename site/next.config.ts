import { resolve } from 'node:path';
import type { NextConfig } from 'next';

// Static export mounted at rohangautam.dev/lab/ (docs/adr/0010). `scripts/export.mjs` moves `out/`
// to `dist/lab/` so the Workers asset paths equal the URL paths, then adds CSP and headers.
const repoRoot = resolve(import.meta.dirname, '..');

const config: NextConfig = {
  output: 'export',
  basePath: '/lab',
  trailingSlash: true,
  images: { unoptimized: true },
  poweredByHeader: false,
  reactStrictMode: true,
  // Pages read docs/ and import shared/site-meta.ts, both outside this folder.
  turbopack: { root: repoRoot },
  outputFileTracingRoot: repoRoot,
};

export default config;
