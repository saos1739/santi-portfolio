import { useLocale, useTranslations } from 'next-intl';
import { Checkered } from '@/components/brand/Checkered';
import { CERTIFICATES } from '@/content/certificados';
import { PROJECTS } from '@/content/proyectos';
import { TEMPORADAS } from '@/content/temporadas';
import type { Locale, Season, SeasonItem } from '@/content/types';
import { formatPeriod } from '@/lib/format';

/** Los cursos sueltos no se listan: van resumidos en una línea por año. */
function isListed(item: SeasonItem) {
  return item.kind !== 'cert' || Boolean(item.featured);
}

/** Cantidad de cursos que resume la línea del año (se calcula con los datos). */
function summarized(season: Season) {
  return season.items.filter((item) => !isListed(item)).length;
}

function useEntry() {
  const t = useTranslations();
  const locale = useLocale() as Locale;

  return (item: SeasonItem) => {
    if (item.kind === 'cert') {
      const cert = CERTIFICATES.find((c) => c.id === item.id)!;
      const title = locale === 'en' && cert.titleEn ? cert.titleEn : cert.title;
      return { date: cert.date, title, detail: cert.issuer, highlight: false };
    }
    if (item.kind === 'project') {
      const project = PROJECTS.find((p) => p.id === item.id)!;
      return {
        date: project.period,
        title: t(`projects.items.${item.id}.title`),
        detail: t(`projects.items.${item.id}.context`),
        highlight: false,
      };
    }
    return { date: item.date, title: t(`education.milestones.${item.key}`), detail: '', highlight: Boolean(item.highlight) };
  };
}

export function Temporadas() {
  const t = useTranslations('education');
  const locale = useLocale() as Locale;
  const entry = useEntry();

  return (
    <>
      <p className="max-w-2xl text-lg text-grey">{t('intro')}</p>
      {/* la línea vertical es la pista; cada año, una temporada */}
      <ol className="mt-12 border-l-2 border-asphalt-2">
        {TEMPORADAS.map((season) => (
          <li key={season.year} className="relative pb-14 pl-6 last:pb-0 md:pl-12">
            <span aria-hidden="true" className="absolute -left-[9px] top-2 size-4 border-2 border-red bg-carbon" />
            <h3 className="text-4xl font-extrabold md:text-5xl">{formatPeriod(season.year, locale)}</h3>
            <ul className="mt-5 space-y-2">
              {season.items.filter(isListed).map((item) => {
                const e = entry(item);
                return (
                  <li
                    key={item.kind === 'milestone' ? item.key : item.id}
                    data-highlight={e.highlight}
                    className={`grid gap-x-6 gap-y-1 md:grid-cols-[11rem_minmax(0,1fr)] ${
                      e.highlight ? '-mx-4 bg-carbon-3 px-4 py-4' : 'py-2'
                    }`}
                  >
                    <span className="whitespace-nowrap font-mono text-sm text-grey">{formatPeriod(e.date, locale)}</span>
                    <span className="flex items-start justify-between gap-4">
                      <span>
                        <span className={e.highlight ? 'text-lg font-medium' : ''}>{e.title}</span>
                        {e.detail && <span className="block text-sm text-grey">{e.detail}</span>}
                      </span>
                      {e.highlight && <Checkered className="mt-1 h-6 w-9 shrink-0 [background-size:9px_9px]" />}
                    </span>
                  </li>
                );
              })}
              {summarized(season) > 0 && (
                <li data-highlight="false" className="grid gap-x-6 gap-y-1 py-2 md:grid-cols-[11rem_minmax(0,1fr)]">
                  <span aria-hidden="true" className="whitespace-nowrap font-mono text-sm text-grey" />
                  <a href="#certificados" className="w-fit text-grey underline underline-offset-4 hover:text-red-text">
                    {t('certsSummary', { count: summarized(season) })}
                  </a>
                </li>
              )}
            </ul>
          </li>
        ))}
      </ol>
    </>
  );
}
