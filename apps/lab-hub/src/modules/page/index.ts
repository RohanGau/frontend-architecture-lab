import {
  AUTHOR_LD,
  SITE,
  buildHead,
  originFor,
  pageTitle,
  safeJson,
  type SiteEnv,
} from '../../../../../shared/site-meta.ts';
import { WEB_ASSETS } from '../assets/index.ts';
import { actionFor, type WalkData, type WalkEntry } from '../walkthrough/index.ts';

export type PageContext = {
  data: WalkData;
  /** Slugs of the apps the last gated deploy published (LAB_APPS). */
  published: readonly string[];
  env: SiteEnv;
};

// ADR-0010: the page is a small React app, so scripts and styles load from our own files only.
// No inline script or style, no third-party host except the Cloudflare Web Analytics beacon the
// zone injects (field Web Vitals, ADR-0007).
export const CSP = [
  "default-src 'none'",
  "script-src 'self' https://static.cloudflareinsights.com",
  "style-src 'self'",
  "img-src 'self' data:",
  'connect-src https://cloudflareinsights.com',
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'none'",
].join('; ');

export const escape = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] ?? c
  );

type PageMeta = {
  title: string;
  path: string;
  description?: string;
  jsonLd?: Record<string, unknown>;
  noindex?: boolean;
};

/** Document shell: shared head, the built stylesheet and script, then the body. No inline style or script. */
const page = (meta: PageMeta, body: string, env: SiteEnv, scripts = '') => `<!doctype html>
<html lang="${SITE.language}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${buildHead({ env, iconBase: '/lab/', ...meta })}
${WEB_ASSETS.css.map((href) => `<link rel="stylesheet" href="${escape(href)}">`).join('\n')}
</head>
<body>
${body}
${scripts}
</body>
</html>
`;

const STATUS_LABEL = { todo: 'to do', 'in progress': 'in progress', done: 'done' } as const;

function fallbackEntry(entry: WalkEntry, published: ReadonlySet<string>): string {
  const action = actionFor(entry, published);
  const open =
    action.type === 'open'
      ? `<p><a href="${escape(action.href)}">${escape(action.label)}</a></p>`
      : `<p>${escape(action.label)} (unavailable). ${escape(action.reason)}</p>`;
  const topics = entry.topics.length
    ? `<ul>${entry.topics
        .map((t) => `<li>${escape(t.title)} <small>${STATUS_LABEL[t.status]}</small></li>`)
        .join('')}</ul>`
    : '';
  const focus = entry.focus ? `<p><strong>Practises:</strong> ${escape(entry.focus)}</p>` : '';
  return `<li><h2>${escape(entry.title)}</h2>${open}${entry.overview
    .map((p) => `<p>${escape(p)}</p>`)
    .join('')}${focus}${topics}</li>`;
}

/**
 * The server-rendered, no-JS version of the walkthrough: every app with its Open link, overview
 * and topics as plain HTML. Crawlers and noscript users read this; the SPA replaces it on load.
 */
export function renderFallback({ data, published }: Pick<PageContext, 'data' | 'published'>) {
  const live = new Set(published);
  return `<div class="fallback">
<main id="content">
<h1>Frontend Architecture Lab</h1>
<p>${escape(SITE.description)} Each entry below is one practice app: its overview, a link to open it, and the topics it practises.</p>
<ol>${data.entries.map((e) => fallbackEntry(e, live)).join('\n')}</ol>
</main>
</div>`;
}

export function renderIndex({ data, published, env }: PageContext): string {
  const live = new Set(published);
  const state = { published: [...live], env };
  return page(
    {
      title: `${SITE.name} – ${SITE.author}`,
      path: '/lab/',
      description:
        'Techie walkthrough of every Frontend Architecture Lab practice app: its overview, a link to open it, and the topics it practises.',
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: SITE.name,
        description: SITE.description,
        url: `${originFor(env)}/lab/`,
        inLanguage: SITE.language,
        author: AUTHOR_LD,
        isPartOf: { '@type': 'WebSite', name: SITE.author, url: originFor(env) },
        hasPart: data.entries
          .filter((e) => e.kind === 'app' && live.has(e.id))
          .map((e) => ({
            '@type': 'WebApplication',
            name: e.title,
            url: `${originFor(env)}/lab/${e.id}/`,
          })),
      },
    },
    `<div id="root">${renderFallback({ data, published })}</div>`,
    env,
    // Data, not code: a JSON block is never executed, so script-src stays 'self'.
    `<script id="hub-state" type="application/json">${safeJson(state)}</script>
<script type="module" src="${escape(WEB_ASSETS.js)}"></script>`
  );
}

export function renderNotFound(path: string, env: SiteEnv): string {
  return page(
    { title: pageTitle('Lab not found'), path: '/lab/', noindex: true },
    `<div class="fallback"><main id="content">
<p>404</p>
<h1>Lab not found</h1>
<p>Nothing is published at <code>${escape(path)}</code>. A lab only appears after its checks pass and it deploys.</p>
<p><a href="/lab/">See all labs</a></p>
</main></div>`,
    env
  );
}
