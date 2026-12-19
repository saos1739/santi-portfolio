'use client';

import { useLocale, useTranslations } from 'next-intl';
import Image from 'next/image';
import { useEffect, useRef } from 'react';
import type { Certificate, Locale } from '@/content/types';
import { formatPeriod } from '@/lib/format';
import { isCredlyUrl } from './credly';
import { EXTERNAL } from './ext';

type Props = { cert: Certificate | null; onClose: () => void };

export const certTitle = (cert: Certificate, locale: Locale) => (locale === 'en' && cert.titleEn ? cert.titleEn : cert.title);

/** Visor con <dialog> nativo: showModal() deja inerte el resto, Esc cierra y el foco queda adentro. */
export function CertModal({ cert, onClose }: Props) {
  const t = useTranslations('certs');
  const locale = useLocale() as Locale;
  const dialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (cert && !element.open) {
      element.showModal();
      closeButton.current?.focus();
    }
    if (!cert && element.open) element.close();
  }, [cert]);

  const title = cert ? certTitle(cert, locale) : '';

  return (
    <dialog
      ref={dialog}
      aria-labelledby="cert-modal-title"
      aria-modal="true"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[min(64rem,calc(100%-2rem))] overscroll-contain border border-asphalt-2 bg-carbon-2 p-0 text-bone backdrop:bg-carbon/85"
    >
      {cert && (
        <div className="p-5 md:p-8">
          <div className="flex items-start justify-between gap-6">
            <h3 id="cert-modal-title" className="text-2xl font-bold md:text-4xl">
              {title}
            </h3>
            <button
              ref={closeButton}
              type="button"
              onClick={() => dialog.current?.close()}
              className="inline-flex h-11 shrink-0 items-center border border-bone/70 px-4 font-medium hover:bg-bone hover:text-carbon"
            >
              {t('close')}
            </button>
          </div>
          <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-2 font-mono text-sm">
            <div>
              <dt className="text-grey">{t('issuer')}</dt>
              <dd>{cert.issuer}</dd>
            </div>
            <div>
              <dt className="text-grey">{t('date')}</dt>
              <dd>{formatPeriod(cert.date, locale)}</dd>
            </div>
            {cert.hours && (
              <div>
                <dt className="text-grey">{t('duration')}</dt>
                <dd>{t('hours', { hours: cert.hours })}</dd>
              </div>
            )}
          </dl>
          {cert.image && (
            <Image
              src={cert.image}
              alt={t('imageAlt', { title, issuer: cert.issuer })}
              width={1600}
              height={1177}
              sizes="(min-width: 1024px) 60rem, 100vw"
              className="mx-auto mt-6 h-auto max-h-[calc(100dvh-14rem)] w-auto max-w-full bg-white"
            />
          )}
          {cert.file && (
            <>
              <iframe src={cert.file} title={title} className="mt-6 hidden h-[70vh] w-full bg-white md:block" />
              <a href={cert.file} {...EXTERNAL} className="mt-4 inline-flex h-11 items-center bg-red px-5 font-medium text-white hover:bg-[#c00500]">
                {t('openPdf')}
              </a>
            </>
          )}
          {cert.verifyUrl && (
            <a href={cert.verifyUrl} {...EXTERNAL} className="mt-6 inline-block underline underline-offset-4 hover:text-red-text">
              {isCredlyUrl(cert.verifyUrl) ? t('verify') : t('verifyCredential')}
            </a>
          )}
        </div>
      )}
    </dialog>
  );
}
