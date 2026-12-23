// Markdown -> hast with headings for "On this page". Links are rewritten so a doc that links
// another rendered doc stays on the site, and anything else in the repo opens on GitHub.
import type { Element, Root as HastRoot } from 'hast';
import { toString as hastToString } from 'hast-util-to-string';
import type { Heading as MdHeading, Root as MdRoot, RootContent } from 'mdast';
import { posix } from 'node:path';
import rehypeSlug from 'rehype-slug';
import remarkGfm from 'remark-gfm';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import { unified } from 'unified';
import { visit } from 'unist-util-visit';
import { GITHUB_BLOB } from './repo.ts';

export type TocHeading = { id: string; text: string; depth: 2 | 3 };
export type RenderedDoc = { hast: HastRoot; headings: TocHeading[]; summary: string };

/** Repo-relative file path -> site route (without the /lab base path). */
export type RouteMap = ReadonlyMap<string, string>;

const SCHEME = /^[a-z][a-z0-9+.-]*:/i;

/** Resolves a relative link found in `fromFile` to a site route, a GitHub URL, or leaves it. */
export function resolveLink(url: string, fromFile: string, routes: RouteMap): string {
  if (!url || SCHEME.test(url) || url.startsWith('#') || url.startsWith('/')) return url;
  const hashAt = url.indexOf('#');
  const path = hashAt === -1 ? url : url.slice(0, hashAt);
  const hash = hashAt === -1 ? '' : url.slice(hashAt);
  const target = posix.normalize(posix.join(posix.dirname(fromFile), decodeURI(path)));
  if (target.startsWith('..')) return url;
  const route = routes.get(target.replace(/\/$/, ''));
  return route ? `${route}${hash}` : `${GITHUB_BLOB}/${target}${hash}`;
}

export type ParseOptions = {
  /** Repo-relative path of the source, for resolving relative links. */
  fromFile: string;
  routes: RouteMap;
  /** Drop the first `# Title`; the page renders its own h1. */
  dropTitle?: boolean;
  /** Push every heading down this many levels (a note nested under "My notes"). */
  demote?: number;
};

export function parseMarkdown(md: string, opts: ParseOptions): MdRoot {
  const tree = unified().use(remarkParse).use(remarkGfm).parse(md);
  if (opts.dropTitle) {
    const i = tree.children.findIndex((n) => n.type === 'heading' && n.depth === 1);
    if (i !== -1) tree.children.splice(i, 1);
  }
  visit(tree, (node) => {
    if (node.type === 'link' || node.type === 'definition') {
      node.url = resolveLink(node.url, opts.fromFile, opts.routes);
    }
    if (node.type === 'heading' && opts.demote) {
      node.depth = Math.min(6, node.depth + opts.demote) as MdHeading['depth'];
    }
  });
  return tree;
}

/** Joins parsed chunks into one document, so heading ids are unique across the page. */
export function renderMarkdown(chunks: readonly MdRoot[]): RenderedDoc {
  const children: RootContent[] = chunks.flatMap((c) => c.children);
  const mdast: MdRoot = { type: 'root', children };
  const processor = unified().use(remarkGfm).use(remarkRehype).use(rehypeSlug);
  const hast = processor.runSync(mdast) as HastRoot;

  const headings: TocHeading[] = [];
  let summary = '';
  visit(hast, 'element', (el: Element) => {
    if ((el.tagName === 'h2' || el.tagName === 'h3') && typeof el.properties.id === 'string') {
      headings.push({
        id: el.properties.id,
        text: hastToString(el),
        depth: el.tagName === 'h2' ? 2 : 3,
      });
    }
    if (!summary && el.tagName === 'p') summary = hastToString(el).replace(/\s+/g, ' ').trim();
  });
  return { hast, headings, summary };
}

/** Meta description: first sentence-ish, at most 160 characters. */
export function describe(text: string, fallback: string): string {
  const t = text.trim() || fallback;
  if (t.length <= 160) return t;
  const cut = t.slice(0, 157);
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[\s,.;:]+$/, '')}...`;
}
