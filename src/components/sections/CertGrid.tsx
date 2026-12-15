'use client';

import { useLocale, useTranslations } from 'next-intl';
import Image from 'next/image';
import { useRef, useState } from 'react';
import type { CertArea, Certificate, Locale } from '@/content/types';
import { availableAreas, filterCertificates } from '@/lib/cert-filter';
import { formatPeriod } from '@/lib/format';
import { CertModal, certTitle } from './CertModal';
import { EXTERNAL } from './ext';

export function CertGrid({ certificates }: { certificates: Certificate[] }) {
  const t = useTranslations('certs');
  const locale = useLocale() as Locale;
  const [area, setArea] = useState<CertArea | 'all'>('all');
  const [open, setOpen] = useState<Certificate | null>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);

  const visible = filterCertificates(certificates, area);
  const options: (CertArea | 'all')[] = ['all', ...availableAreas(certificates)];

  const close = () => {
    setOpen(null);
    trigger.current?.focus();
  };

  return (
    <>
      <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
        <div role="group" aria-label={t('filterLabel')} className="flex flex-wrap gap-2">
          {options.map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={area === option}
              onClick={() => setArea(option)}
              className="inline-flex h-10 items-center border border-asphalt-2 px-4 text-sm font-medium hover:border-bone aria-pressed:border-red aria-pressed:bg-red aria-pressed:text-white"
            >
              {option === 'all' ? t('all') : t(`areas.${option}`)}
            </button>
          ))}
        </div>
        <p role="status" className="font-mono text-sm text-grey">
          {t('count', { count: visible.length })}
        </p>
      </div>

      <ul aria-label={t('listLabel')} className="mt-6 divide-y divide-asphalt border-y border-asphalt">
        {visible.map((cert) => {
          const title = certTitle(cert, locale);
          const viewable = Boolean(cert.image || cert.file);
          return (
            <li key={cert.id} className="grid gap-x-8 gap-y-3 py-5 md:grid-cols-[8rem_minmax(0,1fr)_11rem]">
              <div className="flex items-baseline gap-3 font-mono text-sm md:flex-col md:gap-1.5">
                <span className="text-bone">{formatPeriod(cert.date, locale)}</span>
                <span className="text-grey">{t(`areas.${cert.area}`)}</span>
              </div>
              <div className="min-w-0">
                <h3 className="text-2xl font-bold">{title}</h3>
                <p className="mt-1 flex flex-wrap gap-x-4 text-grey">
                  <span>{cert.issuer}</span>
                  {cert.hours && <span className="font-mono text-sm leading-6">{t('hours', { hours: cert.hours })}</span>}
                </p>
                {cert.verifyUrl && (
                  <a href={cert.verifyUrl} {...EXTERNAL} className="mt-2 inline-block underline decoration-asphalt-2 underline-offset-4 hover:decoration-red">
                    {t('verify')}
                  </a>
                )}
                {cert.badges && (
                  <>
                    <p className="mt-3 font-mono text-sm text-grey">{t('badges')}</p>
                    <ul className="mt-1.5 grid gap-x-6 gap-y-1 text-sm lg:grid-cols-2">
                      {cert.badges.map((badge) => (
                        <li key={badge.verifyUrl}>
                          <a href={badge.verifyUrl} {...EXTERNAL} className="underline decoration-asphalt-2 underline-offset-4 hover:decoration-red">
                            {badge.title}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
              {viewable && (
                <button
                  type="button"
                  aria-label={t('viewLabel', { title })}
                  onClick={(event) => {
                    trigger.current = event.currentTarget;
                    setOpen(cert);
                  }}
                  className="group flex w-44 flex-col gap-2 text-left text-sm font-medium md:w-auto"
                >
                  {cert.image && (
                    <span className="relative block aspect-[4/3] overflow-hidden border border-asphalt-2 bg-white group-hover:border-bone">
                      <Image src={cert.image} alt="" fill sizes="11rem" className="object-cover object-top" />
                    </span>
                  )}
                  <span className="underline decoration-red decoration-2 underline-offset-4">
                    {t('view')}
                  </span>
                </button>
              )}
            </li>
          );
        })}
      </ul>

      <CertModal cert={open} onClose={close} />
    </>
  );
}
