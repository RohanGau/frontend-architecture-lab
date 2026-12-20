// Single source of site metadata for every lab app (docs/adr/0009). Dependency-free and
// platform-neutral (no DOM, no Node), so the lab-hub Worker and the react-app Vite build import
// the same file. Mirrors rohan-fullstack-lab/apps/web/src/app/layout.tsx; differences are in ADR-0009.

export type SiteEnv = 'production' | 'stage';

export const SITE = {
  name: 'Frontend Architecture Lab',
  author: 'Rohan Kumar',
  /** Same value as production viewport.themeColor. */
  themeColor: '#0ea5e9',
  locale: 'en_US',
  language: 'en',
  /** Used when a page has no description of its own. */
  description:
    'Frontend architecture and system design practice: small deployed labs, decision records and measured evidence.',
  keywords: ['Frontend Architecture', 'System Design', 'React', 'TypeScript', 'Performance'],
  origins: {
    production: 'https://rohangautam.dev',
    stage: 'https://stage.rohangautam.dev',
  },
  /** The production OG image URL, unchanged: no new host, and cards match the main site. */
  ogImage: {
    url: 'https://pub-92ca52f522664b02af9bc8a7906e3013.r2.dev/uploads/2025/08/10/og_image-3a0564a6.png?cb=1754843343426',
    width: 1200,
    height: 630,
    alt: 'Rohan Kumar, Senior Frontend Engineer',
  },
} as const;

/** Icon files, relative to the mount, in the order they are linked. */
export const ICON_LINKS = [
  { file: 'favicon.svg', type: 'image/svg+xml' },
  { file: 'favicon.ico', sizes: '48x48' },
  { file: 'icon-16.png', sizes: '16x16', type: 'image/png' },
  { file: 'icon-32.png', sizes: '32x32', type: 'image/png' },
  { file: 'icon-48.png', sizes: '48x48', type: 'image/png' },
  { file: 'icon-192.png', sizes: '192x192', type: 'image/png' },
] as const;
export const APPLE_TOUCH_ICON = { file: 'apple-touch-icon.png', sizes: '180x180' } as const;

export const envFromHost = (hostname: string): SiteEnv =>
  hostname.startsWith('stage.') ? 'stage' : 'production';

/** The Cloudflare env name used at build time (CLOUDFLARE_ENV=stage), anything else is production. */
export const envFromCloudflare = (value: string | undefined): SiteEnv =>
  value === 'stage' ? 'stage' : 'production';

export const originFor = (env: SiteEnv): string => SITE.origins[env];

/** '%s · Frontend Architecture Lab', the production '%s · Rohan Kumar' pattern. */
export const pageTitle = (title: string): string => `${title} · ${SITE.name}`;

/** Stage is never indexed; production uses the same directives as apps/web. */
export const robotsContent = (env: SiteEnv): string =>
  env === 'stage'
    ? 'noindex, nofollow'
    : 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1';

/** Header form of the stage rule, so non-HTML files (icons, sitemap) are covered too. */
export const STAGE_ROBOTS_HEADER = 'noindex, nofollow';

export const escapeHtml = (s: string): string =>
  s.replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] ?? c
  );

export type HeadInput = {
  env: SiteEnv;
  /** Full document title (already patterned, use pageTitle or SITE title). */
  title: string;
  description?: string;
  /** Absolute path on the site, e.g. '/lab/' or '/lab/react-app/'. */
  path: string;
  /** Where the icon files live, with trailing slash, e.g. '/lab/'. */
  iconBase: string;
  /** JSON-LD object; serialised as a non-executable application/ld+json block. */
  jsonLd?: Record<string, unknown>;
  /** Open Graph type; production uses 'website'. */
  ogType?: string;
  /** Error pages: never index, whatever the env. */
  noindex?: boolean;
};

/** JSON for a <script> block: '<' is escaped so the data can never close the tag. */
export const safeJson = (data: unknown): string =>
  JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/\u2028/g, '\\u2028');

/** Head tags shared by every lab page. Charset and viewport stay in each app's own markup. */
export function buildHead(input: HeadInput): string {
  const { env, title, path, iconBase, jsonLd, ogType = 'website' } = input;
  const robots = input.noindex ? STAGE_ROBOTS_HEADER : robotsContent(env);
  const description = input.description ?? SITE.description;
  const url = `${originFor(env)}${path}`;
  const t = escapeHtml(title);
  const d = escapeHtml(description);
  const img = SITE.ogImage;
  const tags = [
    `<title>${t}</title>`,
    `<meta name="description" content="${d}">`,
    `<meta name="keywords" content="${escapeHtml(SITE.keywords.join(', '))}">`,
    `<meta name="author" content="${SITE.author}">`,
    `<meta name="creator" content="${SITE.author}">`,
    `<meta name="publisher" content="${SITE.author}">`,
    `<meta name="robots" content="${robots}">`,
    // Production also sends googlebot directives; stage gets the same noindex so no bot reads index.
    `<meta name="googlebot" content="${robots}">`,
    `<meta name="theme-color" content="${SITE.themeColor}">`,
    `<link rel="canonical" href="${escapeHtml(url)}">`,
    ...ICON_LINKS.map((i) => {
      const sizes = 'sizes' in i ? ` sizes="${i.sizes}"` : '';
      const type = 'type' in i ? ` type="${i.type}"` : '';
      return `<link rel="icon" href="${iconBase}${i.file}"${sizes}${type}>`;
    }),
    `<link rel="apple-touch-icon" href="${iconBase}${APPLE_TOUCH_ICON.file}" sizes="${APPLE_TOUCH_ICON.sizes}">`,
    `<meta property="og:type" content="${ogType}">`,
    `<meta property="og:url" content="${escapeHtml(url)}">`,
    `<meta property="og:site_name" content="${SITE.name}">`,
    `<meta property="og:locale" content="${SITE.locale}">`,
    `<meta property="og:title" content="${t}">`,
    `<meta property="og:description" content="${d}">`,
    `<meta property="og:image" content="${escapeHtml(img.url)}">`,
    `<meta property="og:image:width" content="${img.width}">`,
    `<meta property="og:image:height" content="${img.height}">`,
    `<meta property="og:image:alt" content="${escapeHtml(img.alt)}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${t}">`,
    `<meta name="twitter:description" content="${d}">`,
    `<meta name="twitter:image" content="${escapeHtml(img.url)}">`,
  ];
  if (jsonLd) {
    tags.push(`<script type="application/ld+json">${safeJson(jsonLd)}</script>`);
  }
  return tags.join('\n');
}

/** schema.org Person reused as author in every JSON-LD block. */
export const AUTHOR_LD = { '@type': 'Person', name: SITE.author, url: SITE.origins.production };
