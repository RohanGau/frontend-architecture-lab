import { originFor, type SiteEnv } from '../../../../../shared/site-meta.ts';
import { ICONS } from './icons.gen.ts';

export type CrawlAsset = { body: string | ArrayBuffer; type: string; cache: string };

const bytes = (base64: string): ArrayBuffer =>
  Uint8Array.from(atob(base64), (c) => c.charCodeAt(0)).buffer as ArrayBuffer;

export const robotsTxt = (env: SiteEnv): string =>
  env === 'stage'
    ? 'User-agent: *\nDisallow: /\n'
    : `User-agent: *\nAllow: /lab/\n\nSitemap: ${originFor(env)}/lab/sitemap.xml\n`;

/** /lab/ plus one entry per published lab. No lastmod: the hub does not know when a lab changed. */
export function sitemapXml(env: SiteEnv, slugs: readonly string[]): string {
  const origin = originFor(env);
  const urls = ['/lab/', ...slugs.map((s) => `/lab/${s}/`)];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((u) => `<url><loc>${origin}${u}</loc></url>`)
    .join('\n')}\n</urlset>\n`;
}

/** Files the hub serves itself under /lab/: icons, robots.txt, sitemap.xml. Null for anything else. */
export function crawlAsset(
  pathname: string,
  env: SiteEnv,
  slugs: readonly string[]
): CrawlAsset | null {
  if (pathname === '/lab/robots.txt') {
    return {
      body: robotsTxt(env),
      type: 'text/plain; charset=utf-8',
      cache: 'public, max-age=300',
    };
  }
  if (pathname === '/lab/sitemap.xml') {
    return {
      body: sitemapXml(env, slugs),
      type: 'application/xml; charset=utf-8',
      cache: 'public, max-age=300',
    };
  }
  const file = /^\/lab\/([\w-]+\.(?:svg|ico|png))$/.exec(pathname)?.[1];
  const icon = file ? ICONS[file] : undefined;
  if (icon) {
    return { body: bytes(icon.base64), type: icon.type, cache: 'public, max-age=86400' };
  }
  return null;
}
