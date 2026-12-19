import type { MetadataRoute } from 'next';
import { appSearchPages, siteOrigin, staticSearchPages } from '@/lib/site-search.mjs';

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    ...Object.values(staticSearchPages).map(({ path }) => path),
    ...Object.keys(appSearchPages),
  ];
  return paths.map(path => ({ url: new URL(path, siteOrigin).href }));
}
