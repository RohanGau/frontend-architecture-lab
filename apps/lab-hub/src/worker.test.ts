// @vitest-environment jsdom
/// <reference lib="dom" />
import { describe, expect, it, vi } from 'vitest';
import { WEB_ASSETS } from './modules/assets/index.ts';
import { parseAdr, parseTracker } from './modules/docs/index.ts';
import { CSP } from './modules/page/index.ts';
import { handle, type HubEnv } from './worker.ts';

const apps = JSON.stringify([
  { slug: 'react-app', title: 'React app', topic: 'Baseline' },
  { slug: 'Bad Slug', title: 'dropped' },
]);

/** Stands in for the ASSETS binding: serves a few built files, 404s the rest. */
const ASSETS = {
  fetch: async (request: Request) => {
    const path = new URL(request.url).pathname;
    return path === WEB_ASSETS.js || path === WEB_ASSETS.css[0]
      ? new Response('/* built */', { headers: { 'Content-Type': 'application/octet-stream' } })
      : new Response('missing', { status: 404 });
  },
} as unknown as HubEnv['ASSETS'];

const get = (path: string, LAB_APPS = apps, host = 'rohangautam.dev', method = 'GET') =>
  handle(new Request(`https://${host}${path}`, { method }), { LAB_APPS, ASSETS });
const doc = async (res: Response) => new DOMParser().parseFromString(await res.text(), 'text/html');

describe('lab-hub', () => {
  it('redirects /lab to /lab/ keeping the query', async () => {
    const res = await get('/lab?x=1');
    expect(res.status).toBe(308);
    expect(res.headers.get('Location')).toBe('https://rohangautam.dev/lab/?x=1');
  });

  it('serves /lab/ with the SPA mount, its built files and a server-rendered fallback list', async () => {
    const res = await get('/lab/');
    const html = await res.text();
    expect(res.status).toBe(200);
    expect(res.headers.get('Content-Type')).toBe('text/html; charset=utf-8');
    expect(html).toContain('<div id="root"><div class="fallback">');
    expect(html).toContain(`<script type="module" src="${WEB_ASSETS.js}"></script>`);
    expect(html).toContain(`<link rel="stylesheet" href="${WEB_ASSETS.css[0]}">`);
    // Fallback: every entry with overview text, a link for the published app, a reason for the rest.
    expect(html).toContain('<a href="/lab/react-app/">Open React app</a>');
    expect(html).toContain('Open Module federation spike (unavailable)');
    expect(html).toContain('Practised in the production repo');
    expect(html).not.toContain('Bad Slug');
  });

  it('embeds only data blocks and the one module script, and no inline style or handler', async () => {
    const html = await (await get('/lab/')).text();
    expect(html.match(/<script[^>]*>/g)).toEqual([
      '<script type="application/ld+json">',
      '<script id="hub-state" type="application/json">',
      `<script type="module" src="${WEB_ASSETS.js}">`,
    ]);
    expect(html).not.toMatch(/<style[\s>]/);
    expect(html).not.toMatch(/\sstyle=/);
    expect(html).not.toMatch(/\son[a-z]+=/);
    const state = JSON.parse(
      /id="hub-state" type="application\/json">([^<]*)</.exec(html)?.[1] ?? ''
    );
    expect(state).toEqual({ published: ['react-app'], env: 'production' });
  });

  it('survives a malformed LAB_APPS: nothing is open-able, everything is listed as unavailable', async () => {
    const res = await get('/lab/', '{not json');
    expect(res.status).toBe(200);
    const html = await res.text();
    expect(html).toContain('Open React app (unavailable)');
    expect(html).not.toContain('<a href="/lab/react-app/">');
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
  });

  it('answers unclaimed /lab paths with its own 404', async () => {
    const res = await get('/lab/not-deployed/');
    expect(res.status).toBe(404);
    expect(res.headers.get('Content-Type')).toBe('text/html; charset=utf-8');
    expect(await res.text()).toContain('/lab/not-deployed/');
  });

  it('rejects writes', async () => {
    const res = await handle(new Request('https://rohangautam.dev/lab/', { method: 'POST' }), {});
    expect(res.status).toBe(405);
  });
});

describe('built SPA files under /lab/assets/', () => {
  it('serves JS and CSS with the right type, immutable caching and nosniff', async () => {
    for (const [path, type] of [
      [WEB_ASSETS.js, 'text/javascript; charset=utf-8'],
      [WEB_ASSETS.css[0]!, 'text/css; charset=utf-8'],
    ] as const) {
      const res = await get(path);
      expect(res.status).toBe(200);
      // The Worker decides the type; it does not trust what the binding sent.
      expect(res.headers.get('Content-Type')).toBe(type);
      expect(res.headers.get('Cache-Control')).toBe('public, max-age=31536000, immutable');
      expect(res.headers.get('X-Content-Type-Options')).toBe('nosniff');
      expect(await res.text()).toBe('/* built */');
    }
  });

  it('supports HEAD without a body', async () => {
    const res = await get(WEB_ASSETS.js, apps, 'rohangautam.dev', 'HEAD');
    expect(res.status).toBe(200);
    expect(await res.text()).toBe('');
  });

  it('answers a missing built file with an uncached plain 404', async () => {
    const res = await get('/lab/assets/main-gone.js');
    expect(res.status).toBe(404);
    expect(res.headers.get('Content-Type')).toBe('text/plain; charset=utf-8');
    expect(res.headers.get('Cache-Control')).toBe('no-store');
  });

  it('serves only .js and .css; other names and folders get the hub 404', async () => {
    for (const path of [
      '/lab/assets/main.js.map',
      '/lab/assets/',
      '/lab/assets/a/b.js',
      '/lab/assets/x',
    ]) {
      const res = await get(path);
      expect(res.status, path).toBe(404);
      expect(res.headers.get('Content-Type'), path).toBe('text/html; charset=utf-8');
    }
  });

  it('has no binding in a bare environment and still answers 404, not 500', async () => {
    const res = await handle(new Request(`https://rohangautam.dev${WEB_ASSETS.js}`), {});
    expect(res.status).toBe(404);
  });

  it('is marked noindex on stage', async () => {
    const res = await get(WEB_ASSETS.js, apps, 'stage.rohangautam.dev');
    expect(res.headers.get('X-Robots-Tag')).toBe('noindex, nofollow');
  });
});

describe('lab-hub hardening', () => {
  // ADR-0010: was default-src 'none' with a style hash; now our own files only.
  const EXPECTED_CSP =
    "default-src 'none'; script-src 'self' https://static.cloudflareinsights.com; style-src 'self'; img-src 'self' data:; connect-src https://cloudflareinsights.com; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";

  it('sends the exact CSP and the other security headers on the index and the 404', async () => {
    expect(CSP).toBe(EXPECTED_CSP);
    for (const path of ['/lab/', '/lab/nope', '/lab/robots.txt']) {
      const res = await get(path);
      expect(res.headers.get('content-security-policy'), path).toBe(EXPECTED_CSP);
      expect(res.headers.get('x-content-type-options')).toBe('nosniff');
      expect(res.headers.get('x-frame-options')).toBe('DENY');
      expect(res.headers.get('referrer-policy')).toBe('strict-origin-when-cross-origin');
    }
    expect(EXPECTED_CSP).not.toContain('unsafe-inline');
    expect(EXPECTED_CSP).not.toContain('unsafe-eval');
  });

  it('answers HEAD with headers and no body', async () => {
    const res = await get('/lab/', apps, 'rohangautam.dev', 'HEAD');
    expect(res.status).toBe(200);
    expect(await res.text()).toBe('');
  });

  it('renders a document language, one main landmark and one h1 in the fallback', async () => {
    const d = await doc(await get('/lab/'));
    expect(d.documentElement.lang).toBe('en');
    expect(d.querySelectorAll('main')).toHaveLength(1);
    expect(d.querySelectorAll('h1')).toHaveLength(1);
  });
});

describe('tracker and ADR parsing', () => {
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
