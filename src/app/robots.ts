import type { MetadataRoute } from 'next';
import { indexable, siteUrl } from '@/content/site';

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', ...(indexable ? { allow: '/' } : { disallow: '/' }) }, sitemap: `${siteUrl}/sitemap.xml` };
}
