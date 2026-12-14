import { describe, expect, it } from 'vitest';
import { handle } from './worker.ts';

const apps = JSON.stringify([
  { slug: 'react-app', title: 'React app', topic: 'Pragmatic architecture' },
  { slug: 'Bad Slug', title: 'dropped' },
  { slug: 'x-app', title: '<script>alert(1)</script>' },
]);
const get = (path: string, LAB_APPS = apps) =>
  handle(new Request(`https://rohangautam.dev${path}`), { LAB_APPS });

describe('lab-hub', () => {
  it('redirects /lab to /lab/ keeping the query', () => {
    const res = get('/lab?x=1');
    expect(res.status).toBe(308);
    expect(res.headers.get('Location')).toBe('https://rohangautam.dev/lab/?x=1');
  });

  it('lists only valid apps, escaped, with links under /lab/<slug>/', async () => {
    const res = get('/lab/');
    const html = await res.text();
    expect(res.status).toBe(200);
    expect(res.headers.get('Content-Security-Policy')).toContain("default-src 'none'");
    expect(html).toContain('<a href="/lab/react-app/">React app</a>');
    expect(html).not.toContain('Bad Slug');
    expect(html).toContain('&lt;script&gt;');
    expect(html).not.toContain('<script>');
  });

  it('survives a malformed LAB_APPS', async () => {
    const res = get('/lab/', '{not json');
    expect(res.status).toBe(200);
    expect(await res.text()).toContain('No lab is live yet.');
  });

  it('answers unclaimed /lab paths with its own 404', async () => {
    const res = get('/lab/not-deployed/');
    expect(res.status).toBe(404);
    expect(await res.text()).toContain('/lab/not-deployed/');
  });

  it('rejects writes', () => {
    const res = handle(new Request('https://rohangautam.dev/lab/', { method: 'POST' }), {});
    expect(res.status).toBe(405);
  });
});
