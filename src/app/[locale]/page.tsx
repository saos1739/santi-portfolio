import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Hero } from '@/components/hero/Hero';
import { Section } from '@/components/layout/Section';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { Ficha } from '@/components/sections/Ficha';
import { GithubLive } from '@/components/sections/GithubLive';
import { Telemetria } from '@/components/sections/Telemetria';
import { Parrilla } from '@/components/sections/Parrilla';
import { Temporadas } from '@/components/sections/Temporadas';
import { Trofeos } from '@/components/sections/Trofeos';
import { Boxes } from '@/components/sections/Boxes';
import type { Locale } from '@/content/types';

type Props = { params: Promise<{ locale: string }> };

export default async function HomePage({ params }: Props) {
  const { locale } = (await params) as { locale: Locale };
  setRequestLocale(locale);
  const t = await getTranslations({ locale });

  return (
    <>
      <SiteHeader locale={locale} />
      <main id="contenido" tabIndex={-1} className="outline-none">
        <Hero locale={locale} />
        <Section id="sobre-mi" title={t('about.title')}>
          <Ficha />
        </Section>
        <Section id="proyectos" title={t('projects.title')}>
          <Parrilla />
        </Section>
        <Section id="stack" title={t('stack.title')}>
          <Telemetria />
        </Section>
        <Section id="github" title={t('github.title')}>
          <GithubLive locale={locale} />
        </Section>
        <Section id="certificados" title={t('certs.title')}>
          <Trofeos />
        </Section>
        <Section id="formacion" title={t('education.title')}>
          <Temporadas />
        </Section>
        <Section id="contacto" title={t('contact.title')}>
          <Boxes />
        </Section>
      </main>
      <SiteFooter locale={locale} />
    </>
  );
}
