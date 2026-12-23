import type { MetadataRoute } from 'next';
import { ORIGIN, SITE_ENV } from '@/modules/seo';

export const dynamic = 'force-static';

/** Same rules the old lab-hub Worker served: stage is closed, production points at the sitemap. */
export default function robots(): MetadataRoute.Robots {
  if (SITE_ENV === 'stage') return { rules: { userAgent: '*', disallow: '/' } };
  return {
    rules: { userAgent: '*', allow: '/lab/' },
    sitemap: `${ORIGIN}/lab/sitemap.xml`,
  };
}
