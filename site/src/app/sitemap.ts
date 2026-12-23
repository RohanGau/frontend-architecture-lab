import type { MetadataRoute } from 'next';
import { allPages, getHome } from '@/modules/content';
import { absoluteUrl, ORIGIN } from '@/modules/seo';

export const dynamic = 'force-static';

/** Every docs page plus every live lab. No lastmod: a static build cannot know when a lab changed. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: absoluteUrl('/') },
    ...allPages().map((p) => ({ url: absoluteUrl(p.href) })),
    ...getHome()
      .labs.filter((l) => l.live)
      .map((l) => ({ url: `${ORIGIN}${l.href}` })),
  ];
}
