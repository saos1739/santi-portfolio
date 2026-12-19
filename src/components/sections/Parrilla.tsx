import { useLocale, useTranslations } from 'next-intl';
import { PROJECTS } from '@/content/proyectos';
import type { Locale } from '@/content/types';
import { formatPeriod } from '@/lib/format';
import { EXTERNAL } from './ext';
import { ProjectCard } from './ProjectCard';

export function Parrilla() {
  const t = useTranslations('projects');
  const locale = useLocale() as Locale;
  const [featured, ...grid] = PROJECTS.filter((p) => p.tier === 'grid');
  const compact = PROJECTS.filter((p) => p.tier === 'compact');

  return (
    <>
      <p className="max-w-2xl text-lg text-grey">{t('intro')}</p>
      {/* P1 (experiencia laboral) destacado; P2-P5 en grilla 2x2 alineada */}
      <ol className="mt-14">
        <li>
          <ProjectCard project={featured} featured />
        </li>
      </ol>
      <ol className="mt-16 grid items-stretch gap-x-14 gap-y-16 md:grid-cols-2">
        {grid.map((project) => (
          <li key={project.id}>
            <ProjectCard project={project} />
          </li>
        ))}
      </ol>

      <h3 className="mt-20 text-3xl font-extrabold uppercase">{t('more')}</h3>
      <p className="mt-2 text-grey">{t('moreIntro')}</p>
      <ol className="mt-6 divide-y divide-asphalt border-y border-asphalt">
        {compact.map((project) => (
          <li key={project.id}>
            <article
              id={`p${project.position}`}
              aria-labelledby={`p${project.position}-title`}
              className="grid scroll-mt-24 gap-x-6 gap-y-2 py-5 md:grid-cols-[4rem_minmax(0,1fr)_auto] md:items-baseline"
            >
              <span className="font-display text-3xl font-black text-red">P{project.position}</span>
              <div className="min-w-0">
                <h4 id={`p${project.position}-title`} className="font-display text-2xl font-bold uppercase">
                  {t(`items.${project.id}.title`)}
                </h4>
                <p className="mt-1 font-mono text-sm text-grey">
                  {formatPeriod(project.period, locale)} / {t(`items.${project.id}.context`)}
                </p>
                <p className="mt-2 max-w-[70ch]">{t(`items.${project.id}.did`)}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {project.links.repo && (
                  <a href={project.links.repo} aria-label={`${t('repo')}: ${t(`items.${project.id}.title`)}`} {...EXTERNAL} className="inline-flex min-h-11 items-center border border-asphalt-2 px-4 hover:border-bone">
                    {t('repo')}
                  </a>
                )}
                {project.links.demo && (
                  <a href={project.links.demo} aria-label={`${t('demo')}: ${t(`items.${project.id}.title`)}`} {...EXTERNAL} className="inline-flex min-h-11 items-center border border-asphalt-2 px-4 hover:border-bone">
                    {t('demo')}
                  </a>
                )}
              </div>
            </article>
          </li>
        ))}
      </ol>
    </>
  );
}
