import { getTranslations } from 'next-intl/server';
import type { Locale } from '@/content/types';
import { relativeTime } from '@/lib/format';
import { getGithubTelemetry, GITHUB_USER } from '@/lib/github';
import { EXTERNAL } from './ext';

export async function GithubLive({ locale }: { locale: Locale }) {
  const [data, t] = await Promise.all([getGithubTelemetry(), getTranslations({ locale, namespace: 'github' })]);
  const now = new Date();
  const ago = (iso: string) => relativeTime(iso, now, locale);

  return (
    <>
      <p className="max-w-2xl text-lg text-grey">{t('intro')}</p>
      <div className="mt-12 grid gap-px border border-asphalt bg-asphalt lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
        <div className="bg-carbon-2 p-5 md:p-7">
          <h3 className="font-mono text-sm font-normal text-grey">{t('repos')}</h3>
          {data.repos.length === 0 ? (
            <p className="mt-4">{t('empty')}</p>
          ) : (
            <ol className="mt-3 divide-y divide-asphalt">
              {data.repos.map((repo) => (
                <li key={repo.name} className="py-3.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <a href={repo.url} {...EXTERNAL} className="break-all font-mono text-[0.95rem] text-bone underline decoration-asphalt-2 underline-offset-4 hover:decoration-red">
                      {repo.name}
                    </a>
                    <span className="font-mono text-xs text-grey">
                      {repo.language ?? t('noLanguage')} / {ago(repo.pushedAt)}
                    </span>
                  </div>
                  {repo.description && <p className="mt-1 text-sm text-grey [overflow-wrap:anywhere]">{repo.description}</p>}
                </li>
              ))}
            </ol>
          )}
        </div>
        <div className="grid gap-px bg-asphalt">
          <div className="bg-carbon-2 p-5 md:p-7">
            <h3 className="font-mono text-sm font-normal text-grey">{t('languages')}</h3>
            {data.languages.length === 0 ? (
              <p className="mt-4">{t('empty')}</p>
            ) : (
              <ul className="mt-4 space-y-3">
                {data.languages.map((language) => (
                  <li key={language.name}>
                    <div className="flex justify-between font-mono text-sm">
                      <span>{language.name === 'other' ? t('other') : language.name}</span>
                      <span className="text-grey">{language.percent}%</span>
                    </div>
                    <div aria-hidden="true" className="mt-1.5 h-1.5 bg-asphalt">
                      <div className="h-full bg-red" style={{ width: `${Math.max(language.percent, 1)}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="bg-carbon-2 p-5 md:p-7">
            <h3 className="font-mono text-sm font-normal text-grey">{t('lastCommit')}</h3>
            {data.lastCommit ? (
              <div className="mt-3">
                <a href={data.lastCommit.url} {...EXTERNAL} className="font-mono text-[0.95rem] underline decoration-asphalt-2 underline-offset-4 [overflow-wrap:anywhere] hover:decoration-red">
                  {data.lastCommit.message ?? t('pushOnly')}
                </a>
                <p className="mt-2 font-mono text-xs text-grey [overflow-wrap:anywhere]">
                  {data.lastCommit.repo} / {ago(data.lastCommit.date)}
                </p>
              </div>
            ) : (
              <p className="mt-3">{t('noCommit')}</p>
            )}
          </div>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 font-mono text-sm text-grey">
        <p>{data.source === 'snapshot' ? t('snapshot', { ago: ago(data.fetchedAt) }) : t('live')}</p>
        <a href={`https://github.com/${GITHUB_USER}`} {...EXTERNAL} className="underline underline-offset-4 hover:text-bone">
          {t('profile')}
        </a>
      </div>
    </>
  );
}
