import { useLocale, useTranslations } from 'next-intl';
import { CERTIFICATES } from '@/content/certificados';
import { PROJECTS } from '@/content/proyectos';
import { STACK_GROUPS, TECHS } from '@/content/stack';
import type { Locale } from '@/content/types';
import { buildTechIndex, techLabel, type TechUsage } from '@/lib/stack-index';

/** Fuentes de curso sin repetir (p. ej. tres certificados de Google Cloud del mismo año). */
function courseSources(usage: TechUsage) {
  const seen = new Map<string, { issuer: string; year: string }>();
  for (const cert of usage.certs) {
    const issuer = cert.issuer.split(' · ')[0];
    seen.set(`${issuer} ${cert.year}`, { issuer, year: cert.year });
  }
  return [...seen.entries()];
}

export function Telemetria() {
  const t = useTranslations('stack');
  const tp = useTranslations('projects');
  const locale = useLocale() as Locale;
  const index = buildTechIndex(TECHS, PROJECTS, CERTIFICATES);

  return (
    <>
      <p className="max-w-2xl text-lg text-grey">{t('intro')}</p>
      {/* columnas CSS: los grupos fluyen y se acomodan sin dejar huecos */}
      <div className="mt-12 gap-x-12 md:columns-2 xl:columns-3">
        {STACK_GROUPS.filter((group) => index[group].length > 0).map((group) => (
          <div key={group} className="mb-14 break-inside-avoid">
            <h3 className="flex items-baseline justify-between border-b-2 border-red pb-2 text-2xl font-bold uppercase">
              {t(`groups.${group}`)}
              <span className="font-mono text-sm font-normal text-grey">{index[group].length}</span>
            </h3>
            <ul className="divide-y divide-asphalt">
              {index[group].map((usage) => (
                <li key={usage.tech.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 py-2.5">
                  <span>{techLabel(usage.tech, locale)}</span>
                  <span className="flex flex-wrap gap-1.5 font-mono text-xs">
                    {usage.projects.map((project) => (
                      <a
                        key={project.id}
                        href={`#p${project.position}`}
                        aria-label={t('goTo', { position: `P${project.position}`, title: tp(`items.${project.id}.title`) })}
                        className="inline-flex min-h-7 min-w-9 items-center justify-center border border-asphalt-2 px-1.5 text-grey transition-colors hover:border-red hover:text-bone focus-visible:border-red focus-visible:text-bone"
                      >
                        P{project.position}
                      </a>
                    ))}
                    {courseSources(usage).map(([key, source]) => (
                      <span key={key} className="inline-flex min-h-7 items-center border border-dashed border-asphalt-2 px-1.5 text-grey">
                        <span className="sr-only">{t('course', source)}</span>
                        <span aria-hidden="true">{key}</span>
                      </span>
                    ))}
                    {usage.site && (
                      <span className="inline-flex min-h-7 items-center border border-asphalt-2 px-1.5 text-grey">{t('site')}</span>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </>
  );
}
