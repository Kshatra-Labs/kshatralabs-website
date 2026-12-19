import type { MetadataRoute } from 'next';
import { siteOrigin } from '@/lib/site-search.mjs';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/' },
    sitemap: `${siteOrigin}/sitemap.xml`,
  };
}
