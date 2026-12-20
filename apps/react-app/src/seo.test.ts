import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import indexHtml from '../index.html?raw';
import { SITE } from '../../../shared/site-meta';
import { BASE, injectHead, seoPlugin, stageHeaderRule } from '../seo-plugin';

const parse = (env: 'production' | 'stage') =>
  new DOMParser().parseFromString(injectHead(indexHtml, env), 'text/html');
const meta = (doc: Document, sel: string) => doc.querySelector(sel)?.getAttribute('content');

describe('react-app head metadata (production)', () => {
  const doc = parse('production');

  it('has the patterned title, description, canonical, theme-color and robots', () => {
    expect(doc.title).toBe('Techie walkthrough · Frontend Architecture Lab');
    expect(meta(doc, 'meta[name=description]')?.length).toBeGreaterThan(50);
    expect(doc.querySelector('link[rel=canonical]')?.getAttribute('href')).toBe(
      'https://rohangautam.dev/lab/react-app/'
    );
    expect(meta(doc, 'meta[name=theme-color]')).toBe('#0ea5e9');
    expect(meta(doc, 'meta[name=robots]')).toMatch(/^index, follow, max-snippet:-1/);
    expect(meta(doc, 'meta[name=author]')).toBe('Rohan Kumar');
  });

  it('has Open Graph and Twitter tags', () => {
    expect(meta(doc, 'meta[property="og:type"]')).toBe('website');
    expect(meta(doc, 'meta[property="og:url"]')).toBe('https://rohangautam.dev/lab/react-app/');
    expect(meta(doc, 'meta[property="og:site_name"]')).toBe(SITE.name);
    expect(meta(doc, 'meta[property="og:locale"]')).toBe('en_US');
    expect(meta(doc, 'meta[property="og:image"]')).toBe(SITE.ogImage.url);
    expect(meta(doc, 'meta[property="og:image:width"]')).toBe('1200');
    expect(meta(doc, 'meta[property="og:image:height"]')).toBe('630');
    expect(meta(doc, 'meta[property="og:image:alt"]')).toBeTruthy();
    expect(meta(doc, 'meta[name="twitter:card"]')).toBe('summary_large_image');
  });

  it('links icons under the /lab/react-app/ base, never a data: URI', () => {
    const hrefs = [...doc.querySelectorAll('link[rel=icon], link[rel=apple-touch-icon]')].map(
      (l) => l.getAttribute('href') ?? ''
    );
    expect(hrefs).toContain('/lab/react-app/favicon.svg');
    expect(hrefs).toContain('/lab/react-app/apple-touch-icon.png');
    for (const h of hrefs) {
      expect(h.startsWith(BASE)).toBe(true);
      const file = h.slice(BASE.length);
      expect(
        readFileSync(join(process.cwd(), 'public', file)).equals(
          readFileSync(join(process.cwd(), '../../shared/brand', file))
        )
      ).toBe(true);
    }
  });

  it('embeds WebApplication JSON-LD that parses, and the CSP needs no script allowance for it', () => {
    const ld = JSON.parse(
      doc.querySelector('script[type="application/ld+json"]')?.textContent ?? ''
    );
    expect(ld['@type']).toBe('WebApplication');
    expect(ld.url).toBe('https://rohangautam.dev/lab/react-app/');
    const headers = readFileSync(join(process.cwd(), 'public/_headers'), 'utf8');
    expect(headers).not.toContain("'unsafe-inline'");
  });

  it('leaves no marker behind', () => {
    expect(injectHead(indexHtml, 'production')).not.toContain('<!--seo-head-->');
  });
});

describe('stage is never indexed', () => {
  it('uses noindex meta and the stage canonical', () => {
    const doc = parse('stage');
    expect(meta(doc, 'meta[name=robots]')).toBe('noindex, nofollow');
    expect(doc.querySelector('link[rel=canonical]')?.getAttribute('href')).toBe(
      'https://stage.rohangautam.dev/lab/react-app/'
    );
  });

  it('adds X-Robots-Tag to dist/_headers on a stage build only, once', () => {
    const run = (env: 'production' | 'stage', twice = false) => {
      const dir = mkdtempSync(join(tmpdir(), 'seo-'));
      const file = join(dir, '_headers');
      writeFileSync(file, '/lab/react-app/*\n  X-Frame-Options: DENY\n');
      const plugin = seoPlugin(env);
      (plugin.configResolved as (c: unknown) => void)({ root: dir, build: { outDir: '.' } });
      const close = plugin.closeBundle as () => void;
      close();
      if (twice) close();
      return readFileSync(file, 'utf8');
    };
    expect(run('stage', true)).toContain(stageHeaderRule.trim());
    expect(run('stage', true).match(/X-Robots-Tag/g)).toHaveLength(1);
    expect(run('production')).not.toContain('X-Robots-Tag');
  });
});
