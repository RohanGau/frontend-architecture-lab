// @vitest-environment jsdom
/// <reference lib="dom" />
/// <reference lib="dom.iterable" />
import { describe, expect, it } from 'vitest';
import { SITE } from '../../../shared/site-meta.ts';
import { handle } from './worker.ts';

const apps = JSON.stringify([{ slug: 'react-app', title: 'React app', topic: 'Walkthrough' }]);
const fetchPage = (path: string, host = 'rohangautam.dev', method = 'GET') =>
  handle(new Request(`https://${host}${path}`, { method }), { LAB_APPS: apps });
const head = async (path: string, host?: string) => {
  const res = await fetchPage(path, host);
  return { res, doc: new DOMParser().parseFromString(await res.text(), 'text/html') };
};
const meta = (doc: Document, sel: string) => doc.querySelector(sel)?.getAttribute('content');

describe('hub head metadata (production)', () => {
  it('has title, description, canonical, theme-color and indexable robots', async () => {
    const { doc } = await head('/lab/');
    expect(doc.title).toBe('Frontend Architecture Lab – Rohan Kumar');
    expect(meta(doc, 'meta[name=description]')).toMatch(/^Techie walkthrough of every/);
    expect(doc.querySelector('link[rel=canonical]')?.getAttribute('href')).toBe(
      'https://rohangautam.dev/lab/'
    );
    expect(meta(doc, 'meta[name=theme-color]')).toBe('#0ea5e9');
    expect(meta(doc, 'meta[name=robots]')).toMatch(/^index, follow, max-snippet:-1/);
    expect(meta(doc, 'meta[name=author]')).toBe('Rohan Kumar');
  });

  it('has Open Graph and Twitter card tags with the production image', async () => {
    const { doc } = await head('/lab/');
    expect(meta(doc, 'meta[property="og:type"]')).toBe('website');
    expect(meta(doc, 'meta[property="og:url"]')).toBe('https://rohangautam.dev/lab/');
    expect(meta(doc, 'meta[property="og:site_name"]')).toBe(SITE.name);
    expect(meta(doc, 'meta[property="og:locale"]')).toBe('en_US');
    expect(meta(doc, 'meta[property="og:image"]')).toBe(SITE.ogImage.url);
    expect(meta(doc, 'meta[property="og:image:width"]')).toBe('1200');
    expect(meta(doc, 'meta[property="og:image:height"]')).toBe('630');
    expect(meta(doc, 'meta[property="og:image:alt"]')).toBeTruthy();
    expect(meta(doc, 'meta[name="twitter:card"]')).toBe('summary_large_image');
    expect(meta(doc, 'meta[name="twitter:image"]')).toBe(SITE.ogImage.url);
  });

  it('links every icon from /lab/ and no data: favicon', async () => {
    const { doc } = await head('/lab/');
    const hrefs = [...doc.querySelectorAll('link[rel=icon], link[rel=apple-touch-icon]')].map((l) =>
      l.getAttribute('href')
    );
    expect(hrefs).toEqual([
      '/lab/favicon.svg',
      '/lab/favicon.ico',
      '/lab/icon-16.png',
      '/lab/icon-32.png',
      '/lab/icon-48.png',
      '/lab/icon-192.png',
      '/lab/apple-touch-icon.png',
    ]);
  });

  it('embeds JSON-LD that parses and names every live lab', async () => {
    const { doc, res } = await head('/lab/');
    const ld = JSON.parse(
      doc.querySelector('script[type="application/ld+json"]')?.textContent ?? ''
    );
    expect(ld['@type']).toBe('CollectionPage');
    expect(ld.hasPart[0].url).toBe('https://rohangautam.dev/lab/react-app/');
    // JSON-LD is data, not script: the CSP still has no 'unsafe-inline' for scripts.
    expect(res.headers.get('content-security-policy')).not.toContain("script-src 'unsafe-inline'");
  });

  it('marks the 404 page noindex with the patterned title', async () => {
    const { doc } = await head('/lab/nope');
    expect(doc.title).toBe('Lab not found · Frontend Architecture Lab');
    expect(meta(doc, 'meta[name=robots]')).toBe('noindex, nofollow');
  });

  it('sends no X-Robots-Tag on production', async () => {
    expect((await fetchPage('/lab/')).headers.get('x-robots-tag')).toBeNull();
  });
});

describe('stage is never indexed', () => {
  it('uses noindex meta, a stage canonical and X-Robots-Tag on pages and files', async () => {
    const { doc, res } = await head('/lab/', 'stage.rohangautam.dev');
    expect(meta(doc, 'meta[name=robots]')).toBe('noindex, nofollow');
    expect(doc.querySelector('link[rel=canonical]')?.getAttribute('href')).toBe(
      'https://stage.rohangautam.dev/lab/'
    );
    expect(res.headers.get('x-robots-tag')).toBe('noindex, nofollow');
    for (const path of ['/lab/favicon.svg', '/lab/sitemap.xml', '/lab/robots.txt']) {
      const r = await fetchPage(path, 'stage.rohangautam.dev');
      expect(r.headers.get('x-robots-tag'), path).toBe('noindex, nofollow');
    }
    expect(await (await fetchPage('/lab/robots.txt', 'stage.rohangautam.dev')).text()).toContain(
      'Disallow: /'
    );
  });
});

// First bytes of each format: PNG signature, ICO header, '<svg'. Byte-for-byte equality with
// shared/brand is guaranteed by gen-docs.mjs, which embeds those files.
const MAGIC: Record<string, number[]> = {
  'image/png': [0x89, 0x50, 0x4e, 0x47],
  'image/x-icon': [0, 0, 1, 0],
  'image/svg+xml': [0x3c, 0x73, 0x76, 0x67],
};

describe('icon routes', () => {
  const cases: [string, string][] = [
    ['/lab/favicon.svg', 'image/svg+xml'],
    ['/lab/favicon.ico', 'image/x-icon'],
    ['/lab/icon-16.png', 'image/png'],
    ['/lab/icon-32.png', 'image/png'],
    ['/lab/icon-48.png', 'image/png'],
    ['/lab/icon-192.png', 'image/png'],
    ['/lab/apple-touch-icon.png', 'image/png'],
  ];
  it.each(cases)('%s is 200 with %s, cached, has the right file signature', async (path, type) => {
    const res = await fetchPage(path);
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toBe(type);
    expect(res.headers.get('cache-control')).toContain('max-age=86400');
    const bytes = new Uint8Array(await res.arrayBuffer());
    expect(Array.from(bytes.slice(0, 4))).toEqual(MAGIC[type]);
  });

  it('allows same-origin images in the CSP and 404s unknown icons', async () => {
    const csp = (await fetchPage('/lab/')).headers.get('content-security-policy') ?? '';
    expect(csp).toContain("img-src 'self' data:");
    expect((await fetchPage('/lab/icon-999.png')).status).toBe(404);
  });
});

describe('crawl files', () => {
  it('robots.txt points at the lab sitemap on production', async () => {
    const res = await fetchPage('/lab/robots.txt');
    expect(res.headers.get('content-type')).toBe('text/plain; charset=utf-8');
    expect(await res.text()).toContain('Sitemap: https://rohangautam.dev/lab/sitemap.xml');
  });

  it('sitemap.xml lists /lab/ and each published lab with absolute URLs', async () => {
    const res = await fetchPage('/lab/sitemap.xml');
    expect(res.headers.get('content-type')).toBe('application/xml; charset=utf-8');
    const xml = await res.text();
    expect(xml).toContain('<loc>https://rohangautam.dev/lab/</loc>');
    expect(xml).toContain('<loc>https://rohangautam.dev/lab/react-app/</loc>');
  });

  it('supports HEAD without a body', async () => {
    const res = await fetchPage('/lab/sitemap.xml', 'rohangautam.dev', 'HEAD');
    expect(res.status).toBe(200);
    expect(await res.text()).toBe('');
  });
});
