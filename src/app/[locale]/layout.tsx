import type { Metadata, Viewport } from 'next';
import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { SkipLink } from '@/components/layout/SkipLink';
import { perfil, SITE_URL } from '@/content/perfil';
import { routing } from '@/i18n/routing';
import '../globals.css';
import { body, display, mono } from './fonts';

type Props = {
  children: ReactNode;
  params: Promise<{ locale: string }>;
};

// Solo /es y /en existen: cualquier otro primer segmento (p. ej. /llms.txt, que no pasa
// por el proxy por tener punto) es 404 antes de renderizar nada con un idioma inválido.
export const dynamicParams = false;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: Omit<Props, 'children'>): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: 'meta' });
  const languages = Object.fromEntries(routing.locales.map((l) => [l, `/${l}`]));
  return {
    metadataBase: new URL(SITE_URL),
    title: t('title'),
    description: t('description'),
    alternates: { canonical: `/${locale}`, languages: { ...languages, 'x-default': `/${routing.defaultLocale}` } },
    openGraph: {
      type: 'profile',
      url: `/${locale}`,
      siteName: t('siteName'),
      title: t('title'),
      description: t('description'),
      locale: locale === 'es' ? 'es_AR' : 'en_US',
      alternateLocale: locale === 'es' ? ['en_US'] : ['es_AR'],
      firstName: 'Santiago',
      lastName: 'Rojas',
    },
    twitter: { card: 'summary_large_image', title: t('title'), description: t('description') },
  };
}

export const viewport: Viewport = { themeColor: '#0B0B0C', colorScheme: 'dark' };

/** Datos estructurados: quién es, dónde estudió y dónde más está. */
function personJsonLd(locale: string, jobTitle: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: perfil.name,
    url: `${SITE_URL}/${locale}`,
    image: `${SITE_URL}${perfil.photo}`,
    jobTitle,
    sameAs: [perfil.links.linkedin, perfil.links.github, perfil.links.credly],
    alumniOf: { '@type': 'EducationalOrganization', name: 'IFTS N.º 29' },
    knowsLanguage: ['es', 'en'],
    address: { '@type': 'PostalAddress', addressLocality: 'Buenos Aires', addressCountry: 'AR' },
    knowsAbout: ['TypeScript', 'React', 'React Native', 'Next.js', 'Node.js', 'Express', 'PostgreSQL', 'Python', 'Google Cloud'],
  };
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'nav' });
  const meta = await getTranslations({ locale, namespace: 'meta' });
  // al navegador solo viajan los textos que usan los componentes de cliente (certificados)
  const { certs } = await getMessages({ locale });
  const jsonLd = JSON.stringify(personJsonLd(locale, meta('ogRole'))).replace(/</g, '\\u003c');

  return (
    <html lang={locale} className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body>
        <SkipLink label={t('skip')} />
        <NextIntlClientProvider messages={{ certs }}>{children}</NextIntlClientProvider>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      </body>
    </html>
  );
}
