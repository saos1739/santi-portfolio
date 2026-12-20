import { useLocale, useTranslations } from 'next-intl';
import { TECHS } from '@/content/stack';
import type { Locale, Project } from '@/content/types';
import { formatPeriod } from '@/lib/format';
import { techLabel } from '@/lib/stack-index';
import { EXTERNAL } from './ext';

const linkClass =
  'inline-flex min-h-11 items-center gap-2 border border-asphalt-2 px-4 font-medium transition-colors hover:border-bone';

export function ProjectCard({ project, featured = false }: { project: Project; featured?: boolean }) {
  const t = useTranslations('projects');
  const locale = useLocale() as Locale;
  const item = (field: string) => t(`items.${project.id}.${field}`);
  const anchor = `p${project.position}`;
  const stack = project.stack.map((id) => TECHS.find((tech) => tech.id === id)).filter((tech) => tech !== undefined);
  const { repo, demo, demoKind } = project.links;
  const demoLabel = demoKind === 'colab' ? t('colab') : t('demo');

  return (
    <article id={anchor} aria-labelledby={`${anchor}-title`} className={`relative scroll-mt-24 pt-7 ${featured ? '' : 'flex h-full flex-col'}`}>
      {/* caja de grilla pintada en el asfalto */}
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-5 border-x-2 border-t-2 border-bone/60" />
      <div className="flex items-start gap-5 px-1 sm:px-5">
        <span className="font-display text-6xl font-black leading-[0.8] text-red sm:text-7xl">P{project.position}</span>
        <div className="min-w-0">
          <h3 id={`${anchor}-title`} className="text-3xl font-extrabold uppercase sm:text-4xl">
            {item('title')}
          </h3>
          <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-sm text-grey">
            {project.kind === 'experience' && <span className="bg-red px-1.5 py-0.5 text-white">{t('experience')}</span>}
            <span className="whitespace-nowrap">{formatPeriod(project.period, locale)}</span>
            {project.team && <span className="whitespace-nowrap">{t('team', { team: project.team })}</span>}
          </p>
        </div>
      </div>
      <div className={`mt-5 px-1 sm:px-5 ${featured ? 'space-y-5 md:grid md:grid-cols-2 md:grid-rows-[auto_1fr] md:gap-x-14 md:gap-y-5 md:space-y-0' : 'flex flex-1 flex-col space-y-5'}`}>
        <p className={`text-grey ${featured ? 'md:col-start-1' : ''}`}>{item('context')}</p>
        <dl className={`space-y-4 ${featured ? 'md:col-start-2 md:row-span-2 md:row-start-1' : ''}`}>
          {(['problem', 'did', 'result'] as const).map((field) => (
            <div key={field}>
              <dt className="font-mono text-sm text-red-text">{t(`labels.${field}`)}</dt>
              <dd className="mt-1 max-w-[62ch]">{item(field)}</dd>
            </div>
          ))}
          <div>
            <dt className="font-mono text-sm text-red-text">{t('labels.stack')}</dt>
            <dd className="mt-2">
              <ul className="flex flex-wrap gap-1.5 font-mono text-xs">
                {stack.map((tech) => (
                  <li key={tech.id} className="border border-asphalt-2 px-2 py-1 text-bone">
                    {techLabel(tech, locale)}
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        </dl>
        <div className={`flex flex-wrap items-center gap-2 ${featured ? 'md:col-start-1 md:self-start' : 'mt-auto'}`}>
          {repo ? (
            <a href={repo} aria-label={`${t('repo')}: ${item('title')}`} {...EXTERNAL} className={linkClass}>
              {t('repo')}
            </a>
          ) : (
            <p className="font-mono text-sm text-grey">{t('noRepo')}</p>
          )}
          {demo && (
            <a href={demo} aria-label={`${demoLabel}: ${item('title')}`} {...EXTERNAL} className={linkClass}>
              {demoLabel}
            </a>
          )}
          {!demo && demoKind === 'local' && <p className="px-2 font-mono text-sm text-grey">{t('local')}</p>}
        </div>
      </div>
    </article>
  );
}
