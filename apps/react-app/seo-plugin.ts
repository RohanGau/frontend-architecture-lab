// Injects the shared head metadata into index.html at build time and keeps stage out of search
// (docs/adr/0009). Env comes from CLOUDFLARE_ENV, the same switch that picks the stage Worker.
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Plugin } from 'vite';
import {
  AUTHOR_LD,
  SITE,
  STAGE_ROBOTS_HEADER,
  buildHead,
  envFromCloudflare,
  originFor,
  pageTitle,
  type SiteEnv,
} from '../../shared/site-meta.ts';

export const BASE = '/lab/react-app/';
const TITLE = pageTitle('Techie walkthrough');
const DESCRIPTION =
  'Techie walkthrough of the Frontend Architecture Lab apps and topics: each app with its overview, a link to open it, and the curriculum topics it covers.';

export function headFor(env: SiteEnv): string {
  return buildHead({
    env,
    title: TITLE,
    description: DESCRIPTION,
    path: BASE,
    iconBase: BASE,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: `${SITE.name}: walkthrough`,
      url: `${originFor(env)}${BASE}`,
      description: DESCRIPTION,
      applicationCategory: 'DeveloperApplication',
      operatingSystem: 'Any',
      inLanguage: SITE.language,
      isAccessibleForFree: true,
      author: AUTHOR_LD,
    },
  });
}

/** Replaces the marker comment in index.html with the head tags. */
export const injectHead = (html: string, env: SiteEnv): string =>
  html.replace('<!--seo-head-->', headFor(env));

/** Header rule appended to dist/_headers on stage builds, so every asset carries noindex. */
export const stageHeaderRule = `\n${BASE}*\n  X-Robots-Tag: ${STAGE_ROBOTS_HEADER}\n`;

export function seoPlugin(env: SiteEnv = envFromCloudflare(process.env.CLOUDFLARE_ENV)): Plugin {
  let outDir = 'dist';
  return {
    name: 'lab-seo',
    configResolved(config) {
      outDir = join(config.root, config.build.outDir);
    },
    transformIndexHtml: { order: 'pre', handler: (html) => injectHead(html, env) },
    closeBundle() {
      const file = join(outDir, '_headers');
      if (env !== 'stage' || !existsSync(file)) return;
      if (!readFileSync(file, 'utf8').includes('X-Robots-Tag'))
        appendFileSync(file, stageHeaderRule);
    },
  };
}
