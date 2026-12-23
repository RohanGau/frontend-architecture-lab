// @vitest-environment jsdom
import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import { getPage, navGroups } from '@/modules/content';
import { DocsShell, InlineProse, PageFooter, PageHeader, Prose, StatusBadge } from './index.ts';

vi.mock('next/link', () => ({
  default: ({ href, children, ...props }: { href: string; children: ReactNode }) => (
    <a href={`/lab${href}`} {...props}>
      {children}
    </a>
  ),
}));

// jsdom does no layout, so color-contrast is off here; Lighthouse in `pnpm vitals` covers it (ADR-0007).
const audit = async (html: string) => {
  document.documentElement.lang = 'en';
  document.title = 'Test';
  document.body.innerHTML = html;
  return axe(document.documentElement, { rules: { 'color-contrast': { enabled: false } } });
};

describe('docs UI accessibility (axe)', () => {
  it('a topic page with nav, toc and notes has no violations', async () => {
    const page = getPage(['topics', 'least-worst-architecture']);
    if (!page) throw new Error('missing page');
    const html = renderToStaticMarkup(
      <DocsShell groups={navGroups()} activeHref={page.href} headings={page.doc.headings}>
        <article>
          <PageHeader eyebrow={page.eyebrow} title={page.title}>
            <StatusBadge status={page.status ?? 'todo'} />
            {page.livesIn ? <InlineProse tree={page.livesIn} /> : null}
          </PageHeader>
          <Prose tree={page.doc.hast} />
        </article>
        <PageFooter source={page.source} {...(page.next ? { next: page.next } : {})} />
      </DocsShell>
    );
    expect((await audit(html)).violations).toEqual([]);
  });

  it('marks the current page in the sidebar', () => {
    const html = renderToStaticMarkup(
      <DocsShell groups={navGroups()} activeHref="/docs/tracker/" headings={[]}>
        <p>x</p>
      </DocsShell>
    );
    expect(html).toMatch(
      /aria-current="page"[^>]*>Tracker|href="\/lab\/docs\/tracker\/"[^>]*aria-current="page"/
    );
  });
});
