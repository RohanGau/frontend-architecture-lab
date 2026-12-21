import type { Element, Root } from 'hast';
import { toString } from 'hast-util-to-string';
import { visit } from 'unist-util-visit';
import { describe, expect, it } from 'vitest';
import { allPages, getHome, getPage, navGroups, readLabs, TOPICS } from './index.ts';

const links = (tree: Root): string[] => {
  const out: string[] = [];
  visit(tree, 'element', (el: Element) => {
    if (el.tagName === 'a' && typeof el.properties.href === 'string') out.push(el.properties.href);
  });
  return out;
};

describe('content catalog', () => {
  it('has one page per TRACKER topic, in TRACKER order, with unique slugs', () => {
    const topics = allPages().filter((p) => p.kind === 'topic');
    expect(topics).toHaveLength(TOPICS.length);
    expect(new Set(TOPICS.map((t) => t.slug)).size).toBe(TOPICS.length);
    const nav = navGroups();
    const core = nav.find((g) => g.id === 'core')?.items ?? [];
    expect(core.map((i) => i.prefix)).toEqual(['1', '2', '3', '4', '5', '6', '7', '8']);
    expect(getHome().total).toBe(TOPICS.length);
  });

  it('renders the curriculum on every topic page, and the note when one exists', () => {
    for (const page of allPages().filter((p) => p.kind === 'topic')) {
      const ids = page.doc.headings.map((h) => h.text);
      expect(ids, page.href).toContain('What this topic covers');
      expect(ids, page.href).toContain('My notes');
    }
    const lwa = getPage(['topics', 'least-worst-architecture']);
    expect(lwa?.doc.headings.some((h) => h.depth === 3)).toBe(true);
  });

  it('gives every heading on a page a unique id', () => {
    for (const page of allPages()) {
      const ids = page.doc.headings.map((h) => h.id);
      expect(new Set(ids).size, page.href).toBe(ids.length);
    }
  });

  it('rewrites every link: site routes exist, nothing stays relative to a repo file', () => {
    const routes = new Set(['/', ...allPages().map((p) => p.href)]);
    for (const page of allPages()) {
      for (const href of links(page.doc.hast)) {
        if (href.startsWith('/docs/'))
          expect(routes, `${page.href} -> ${href}`).toContain(href.split('#')[0]);
        else expect(href, page.href).toMatch(/^(?:https?:|mailto:|#|\/lab\/|\/)/);
      }
    }
  });

  it('renders roadmap text as text, never as HTML', () => {
    for (const page of allPages()) {
      visit(page.doc.hast, (node) => {
        expect(node.type, page.href).not.toBe('raw');
      });
    }
    const dom = getPage(['topics', 'dom-depth']);
    expect(dom && toString(dom.doc.hast)).toContain('from the root <html> node');
  });

  it('links prev/next in sidebar order', () => {
    const first = getPage(['tracker']);
    expect(first?.prev).toBeUndefined();
    expect(first?.next?.href).toBe('/docs/topics/browser-internals/');
    expect(getPage(['topics', 'component-design'])?.prev?.href).toBe(
      '/docs/topics/browser-internals/'
    );
  });
});

describe('readLabs', () => {
  it('lists every app with a lab manifest as live when LAB_APPS is unset', () => {
    const labs = readLabs('');
    expect(labs.map((l) => l.slug)).toContain('react-app');
    expect(labs.every((l) => l.live && l.href === `/lab/${l.slug}/`)).toBe(true);
  });

  it('marks labs missing from LAB_APPS as offline', () => {
    const labs = readLabs(JSON.stringify([]));
    expect(labs.find((l) => l.slug === 'react-app')?.live).toBe(false);
  });

  it('rejects a LAB_APPS value that is not an array', () => {
    expect(() => readLabs('{}')).toThrow(/JSON array/);
  });
});
