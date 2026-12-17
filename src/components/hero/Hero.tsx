import { getTranslations } from 'next-intl/server';
import { Kerb } from '@/components/brand/Kerb';
import { perfil } from '@/content/perfil';
import type { Locale } from '@/content/types';
import { CarStage } from './CarStage';
import { StartLights } from './StartLights';

export async function Hero({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'hero' });
  const facts = ['number', 'degree', 'school', 'english', 'location'] as const;

  return (
    <section id="inicio" aria-labelledby="inicio-title" className="relative overflow-hidden">
      <div className="wrap grid gap-12 pb-16 pt-8 md:pt-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-end lg:gap-8 lg:pb-24">
        <div className="relative z-10">
          <StartLights skipLabel={t('skip')} />
          <h1
            id="inicio-title"
            className="mt-8 text-[clamp(4.25rem,13vw,10rem)] font-black uppercase leading-[0.86] tracking-[-0.01em] md:mt-12"
          >
            <span className="block">Santiago</span>
            <span className="block">Rojas</span>
          </h1>
          <p className="mt-6 font-display text-3xl font-bold uppercase text-red md:text-4xl">{t('role')}</p>
          <p className="mt-4 max-w-xl text-lg text-grey">{t('summary')}</p>
          <ul className="mt-6 flex flex-wrap gap-y-2 font-mono text-sm text-bone">
            {facts.map((fact) => (
              <li key={fact} className="border-l border-asphalt-2 px-3 first:border-l-red first:pl-3">
                {t(`facts.${fact}`)}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href={perfil.cv[locale]}
              download
              className="inline-flex h-12 items-center bg-red px-6 font-medium text-white transition-colors hover:bg-[#c00500]"
            >
              {t('cv')}
            </a>
            <a
              href="#proyectos"
              className="inline-flex h-12 items-center border border-bone/70 px-6 font-medium transition-colors hover:border-bone hover:bg-bone hover:text-carbon"
            >
              {t('projects')}
            </a>
            <span className="flex gap-1 pl-2">
              <a href={perfil.links.github} rel="me noopener noreferrer" className="px-2 py-3 text-grey underline underline-offset-4 hover:text-bone">
                GitHub
              </a>
              <a href={perfil.links.linkedin} rel="me noopener noreferrer" className="px-2 py-3 text-grey underline underline-offset-4 hover:text-bone">
                LinkedIn
              </a>
            </span>
          </div>
        </div>
        <CarStage alt={t('carAlt')} />
      </div>
      <Kerb />
    </section>
  );
}
