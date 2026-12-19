import type { Metadata } from 'next';
import { appSearchPages, siteOrigin } from './site-search.mjs';

export function pageMetadata(path: keyof typeof appSearchPages): Metadata {
  const { title, description } = appSearchPages[path];
  const url = new URL(path, siteOrigin).href;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, type: 'website', siteName: 'Kshatra Labs', locale: 'en_IN' },
    twitter: { card: 'summary', title, description },
  };
}
