import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/content/perfil';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: '/*/car-preview' },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
