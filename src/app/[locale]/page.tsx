import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Section } from '@/components/layout/Section';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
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
        <section id="inicio" aria-labelledby="inicio-title" className="wrap py-24">
          <h1 id="inicio-title" className="text-6xl font-extrabold uppercase">
            Santiago Rojas
          </h1>
        </section>
        <Section id="sobre-mi" index="01" label={t('nav.about')} title={t('about.title')} />
        <Section id="stack" index="02" label={t('nav.stack')} title={t('stack.title')} />
        <Section id="proyectos" index="03" label={t('nav.projects')} title={t('projects.title')} />
        <Section id="github" index="04" label={t('nav.github')} title={t('github.title')} />
        <Section id="certificados" index="05" label={t('nav.certs')} title={t('certs.title')} />
        <Section id="formacion" index="06" label={t('nav.education')} title={t('education.title')} />
        <Section id="contacto" index="07" label={t('nav.contact')} title={t('contact.title')} />
      </main>
      <SiteFooter locale={locale} />
    </>
  );
}
