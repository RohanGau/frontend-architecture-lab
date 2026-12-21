import { describe, expect, it, vi } from 'vitest';
import { parseAdr, parseTracker } from './modules/docs/index.ts';
import { inline } from './modules/page/index.ts';
import { handle } from './worker.ts';

const apps = JSON.stringify([
  { slug: 'react-app', title: 'React app', topic: 'Pragmatic architecture' },
  { slug: 'Bad Slug', title: 'dropped' },
  { slug: 'x-app', title: '<script>alert(1)</script>' },
]);
const get = (path: string, LAB_APPS = apps, host = 'rohangautam.dev') =>
  handle(new Request(`https://${host}${path}`), { LAB_APPS });

describe('lab-hub', () => {
  it('redirects /lab to /lab/ keeping the query', async () => {
    const res = await get('/lab?x=1');
    expect(res.status).toBe(308);
    expect(res.headers.get('Location')).toBe('https://rohangautam.dev/lab/?x=1');
  });

  it('lists only valid apps, escaped, with links under /lab/<slug>/', async () => {
    const res = await get('/lab/');
    const html = await res.text();
    expect(res.status).toBe(200);
    expect(html).toContain('<a href="/lab/react-app/">React app</a>');
    expect(html).not.toContain('Bad Slug');
    expect(html).toContain('&lt;script&gt;');
    // The only <script> is the non-executable JSON-LD block.
    expect(html.match(/<script[^>]*>/g)).toEqual(['<script type="application/ld+json">']);
  });

  it('allows exactly its inline style by hash, and nothing else of its own', async () => {
    const res = await get('/lab/');
    const css = /<style>([\s\S]*?)<\/style>/.exec(await res.text())?.[1] ?? '';
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(css));
    const hash = btoa(String.fromCharCode(...new Uint8Array(digest)));
    const csp = res.headers.get('Content-Security-Policy') ?? '';
    expect(csp).toContain("default-src 'none'");
    expect(csp).toContain(`style-src 'sha256-${hash}'`);
    expect(csp).not.toContain('unsafe-inline');
  });

  it('marks stage', async () => {
    expect(await (await get('/lab/', apps, 'stage.rohangautam.dev')).text()).toContain(
      'class="badge"'
    );
    expect(await (await get('/lab/')).text()).not.toContain('class="badge"');
  });

  it('survives a malformed LAB_APPS', async () => {
    const res = await get('/lab/', '{not json');
    expect(res.status).toBe(200);
    expect(await res.text()).toContain('No lab is live yet.');
  });

  it('turns an unexpected exception into its own 500, not a Cloudflare error page', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    const env = {
      get LAB_APPS(): string {
        throw new Error('binding exploded');
      },
    };
    const res = await handle(new Request('https://rohangautam.dev/lab/'), env);
    expect(res.status).toBe(500);
    expect(res.headers.get('Cache-Control')).toBe('no-store');
    expect(log).toHaveBeenCalled();
    log.mockRestore();
  });

  it('answers unclaimed /lab paths with its own 404', async () => {
    const res = await get('/lab/not-deployed/');
    expect(res.status).toBe(404);
    expect(await res.text()).toContain('/lab/not-deployed/');
  });

  it('rejects writes', async () => {
    const res = await handle(new Request('https://rohangautam.dev/lab/', { method: 'POST' }), {});
    expect(res.status).toBe(405);
  });
});

describe('docs rendering', () => {
  const live = new Set(['astro-faux-spa']);

  it('links live apps and repo docs, and escapes everything else', () => {
    expect(inline('`apps/astro-faux-spa` (here)', live)).toBe(
      '<a href="/lab/astro-faux-spa/"><code>apps/astro-faux-spa</code></a> (here)'
    );
    expect(inline('`apps/other` <b>', live)).toBe('<code>apps/other</code> &lt;b&gt;');
    expect(inline('([note](topics/dom-depth.md))', live)).toBe(
      '(<a href="https://github.com/RohanGau/frontend-architecture-lab/blob/main/docs/topics/dom-depth.md">note</a>)'
    );
    expect(inline('[x](javascript:alert(1))', live)).not.toContain('href');
  });

  it('reads both TRACKER tables and rejects an unknown status', () => {
    const md = (status: string) =>
      `## Core modules\n\n| # | Topic | Lives in | Status |\n| - | - | - | - |\n| 1 | A | \`x\` | ${status} |\n\n## Special topics\n\n| Topic | Lives in | Status |\n| - | - | - |\n| B | y | todo |\n`;
    const { core, special } = parseTracker(md('in progress ([note](topics/a.md))'));
    expect(core).toEqual([
      { n: '1', title: 'A', where: '`x`', status: 'in progress', extra: '([note](topics/a.md))' },
    ]);
    expect(special.map((t) => t.title)).toEqual(['B']);
    expect(() => parseTracker(md('started'))).toThrow(/unknown status/);
  });
});

describe('lab-hub hardening', () => {
  it('sends security headers on the index and the 404', async () => {
    for (const path of ['/lab/', '/lab/nope']) {
      const res = await get(path);
      expect(res.headers.get('x-content-type-options')).toBe('nosniff');
      expect(res.headers.get('x-frame-options')).toBe('DENY');
      const csp = res.headers.get('content-security-policy') ?? '';
      expect(csp).toContain("default-src 'none'");
      expect(csp).toContain("frame-ancestors 'none'");
      expect(csp).not.toContain('unsafe-inline');
    }
  });

  it('answers HEAD with headers and no body', async () => {
    const res = await handle(new Request('https://rohangautam.dev/lab/', { method: 'HEAD' }), {});
    expect(res.status).toBe(200);
    expect(await res.text()).toBe('');
  });

  it('renders the index with a main landmark and a document language', async () => {
    const html = await (await get('/lab/')).text();
    expect(html).toMatch(/<html[^>]* lang="en"/);
    expect(html).toContain('<main');
    expect(html).toContain('<h1');
  });
});

describe('parseAdr', () => {
  it('reads id, title and status from an ADR file', () => {
    expect(parseAdr('0009-x.md', '---\nstatus: proposed\n---\n\n# Use X\n')).toEqual({
      id: '0009',
      title: 'Use X',
      status: 'proposed',
      path: 'docs/adr/0009-x.md',
    });
    expect(() => parseAdr('x.md', '# T')).toThrow(/NNNN/);
  });
});
