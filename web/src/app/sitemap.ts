import type { MetadataRoute } from 'next';
import { fetchProperties } from '@/lib/api';
import { SITE } from '@/lib/site';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const props = await fetchProperties();
  return [
    { url: SITE.url, changeFrequency: 'weekly', priority: 1 },
    { url: `${SITE.url}/propiedades`, changeFrequency: 'daily', priority: 0.9 },
    ...props.map((p) => ({ url: `${SITE.url}/propiedades/${p.id}`, lastModified: p.createdAt, priority: 0.7 })),
  ];
}
