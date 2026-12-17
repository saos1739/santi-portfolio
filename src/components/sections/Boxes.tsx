import { useTranslations } from 'next-intl';
import { Checkered } from '@/components/brand/Checkered';
import { perfil } from '@/content/perfil';
import { CopyEmail } from './CopyEmail';
import { EXTERNAL } from './ext';

export function Boxes() {
  const t = useTranslations('contact');
  const others = [
    { href: perfil.links.linkedin, label: 'LinkedIn', external: true },
    { href: perfil.links.github, label: 'GitHub', external: true },
    { href: perfil.links.credly, label: 'Credly', external: true },
    { href: perfil.cv.es, label: t('cvEs'), external: false },
    { href: perfil.cv.en, label: t('cvEn'), external: false },
  ];

  return (
    <>
      <div className="grid gap-14 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:gap-20">
        <div>
          <p className="max-w-xl text-lg text-grey">{t('intro')}</p>
          <p className="mt-6 font-mono text-sm text-grey">{t('emailLabel')}</p>
          <a
            href={`mailto:${perfil.email}`}
            className="mt-1 inline-block font-display text-[clamp(1.5rem,6.8vw,4.25rem)] font-bold leading-none [overflow-wrap:anywhere] underline decoration-red decoration-2 underline-offset-[0.2em] hover:text-red-text"
          >
            {perfil.email}
          </a>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a href={`mailto:${perfil.email}`} className="inline-flex h-12 items-center bg-red px-6 font-medium text-white hover:bg-[#c00500]">
              {t('mail')}
            </a>
            <CopyEmail email={perfil.email} label={t('copy')} copied={t('copied')} failed={t('copyFailed', { email: perfil.email })} />
          </div>
        </div>
        <div>
          <h3 className="font-mono text-sm font-normal text-grey">{t('elsewhere')}</h3>
          <ul className="mt-3 divide-y divide-asphalt border-y border-asphalt text-lg">
            {others.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  {...(link.external ? EXTERNAL : { download: true })}
                  className="flex min-h-12 items-center justify-between py-2 hover:text-red-text"
                >
                  {link.label}
                  <span aria-hidden="true" className="font-mono text-sm text-grey">
                    {link.external ? new URL(link.href).hostname.replace('www.', '') : 'PDF'}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="mt-20 flex items-center gap-5">
        <Checkered className="h-12 w-28 shrink-0 md:w-44" />
        <p className="font-mono text-sm text-grey">{t('finish')}</p>
      </div>
    </>
  );
}
