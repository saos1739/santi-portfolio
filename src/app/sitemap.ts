import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/content/perfil';
import { routing } from '@/i18n/routing';

export default function sitemap(): MetadataRoute.Sitemap {
  const languages = {
    ...Object.fromEntries(routing.locales.map((locale) => [locale, `${SITE_URL}/${locale}`])),
    'x-default': `${SITE_URL}/${routing.defaultLocale}`,
  };
  return routing.locales.map((locale) => ({
    url: `${SITE_URL}/${locale}`,
    changeFrequency: 'monthly',
    priority: locale === routing.defaultLocale ? 1 : 0.9,
    alternates: { languages },
  }));
}
