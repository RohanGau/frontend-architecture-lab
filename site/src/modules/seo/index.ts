// Next Metadata built from shared/site-meta.ts (docs/adr/0009), so /lab/ pages carry the same tags
// as every other lab. Paths are written with the /lab prefix: metadata URLs do not get basePath.
import type { Metadata } from 'next';
import {
  APPLE_TOUCH_ICON,
  AUTHOR_LD,
  ICON_LINKS,
  SITE,
  envFromCloudflare,
  originFor,
  robotsContent,
  safeJson,
  type SiteEnv,
} from '../../../../shared/site-meta.ts';

export const BASE = '/lab';
export const SITE_ENV: SiteEnv = envFromCloudflare(process.env.CLOUDFLARE_ENV);
export const ORIGIN = originFor(SITE_ENV);
export { SITE, safeJson };

/** Absolute URL of a site route ('/docs/adr/0004/' -> https://rohangautam.dev/lab/docs/adr/0004/). */
export const absoluteUrl = (route: string): string => `${ORIGIN}${BASE}${route}`;

const robots = (noindex: boolean): Metadata['robots'] => {
  if (noindex || SITE_ENV === 'stage') return { index: false, follow: false };
  return {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-snippet': -1,
      'max-image-preview': 'large',
      'max-video-preview': -1,
    },
  };
};

/** Defaults for every page; pages override title, description and canonical. */
export const rootMetadata: Metadata = {
  metadataBase: new URL(ORIGIN),
  title: { default: `${SITE.name} – ${SITE.author}`, template: `%s · ${SITE.name}` },
  description: SITE.description,
  keywords: [...SITE.keywords],
  authors: [{ name: SITE.author, url: SITE.origins.production }],
  creator: SITE.author,
  publisher: SITE.author,
  robots: robots(false),
  icons: {
    icon: ICON_LINKS.map((i) => ({
      url: `${BASE}/${i.file}`,
      ...('sizes' in i ? { sizes: i.sizes } : {}),
      ...('type' in i ? { type: i.type } : {}),
    })),
    apple: [{ url: `${BASE}/${APPLE_TOUCH_ICON.file}`, sizes: APPLE_TOUCH_ICON.sizes }],
  },
  openGraph: {
    type: 'website',
    siteName: SITE.name,
    locale: SITE.locale,
    images: [{ ...SITE.ogImage }],
  },
  twitter: { card: 'summary_large_image', images: [SITE.ogImage.url] },
};

export function pageMetadata(input: {
  route: string;
  title?: string;
  description: string;
  noindex?: boolean;
}): Metadata {
  const url = absoluteUrl(input.route);
  const fullTitle = input.title ? `${input.title} · ${SITE.name}` : `${SITE.name} – ${SITE.author}`;
  return {
    ...(input.title ? { title: input.title } : {}),
    description: input.description,
    alternates: { canonical: url },
    robots: robots(input.noindex ?? false),
    openGraph: {
      type: 'website',
      siteName: SITE.name,
      locale: SITE.locale,
      url,
      title: fullTitle,
      description: input.description,
      images: [{ ...SITE.ogImage }],
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description: input.description,
      images: [SITE.ogImage.url],
    },
  };
}

export const homeJsonLd = () => ({
  '@context': 'https://schema.org',
  '@type': 'CollectionPage',
  name: SITE.name,
  description: SITE.description,
  url: absoluteUrl('/'),
  inLanguage: SITE.language,
  author: AUTHOR_LD,
});

export { robotsContent };
