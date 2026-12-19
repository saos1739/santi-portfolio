'use client';

import { useLocale, useTranslations } from 'next-intl';
import { type ReactNode, useId, useRef, useState } from 'react';
import type { CertArea, Certificate, Locale } from '@/content/types';
import { availableAreas, filterCertificates } from '@/lib/cert-filter';
import { credentialFor } from '@/lib/credentials';
import { formatPeriod } from '@/lib/format';
import { CertModal, certTitle } from './CertModal';
import { CredentialModal } from './CredentialModal';
import { isCredlyUrl } from './credly';
import { EXTERNAL } from './ext';

/** Acción de fila: botón de texto con borde, 44 px de alto (táctil). */
const ACTION =
  'inline-flex min-h-11 items-center justify-center border border-asphalt-2 px-4 text-sm font-medium transition-colors hover:border-bone focus-visible:border-bone';

const INITIAL = 6;

export function CertGrid({ certificates }: { certificates: Certificate[] }) {
  const t = useTranslations('certs');
  const locale = useLocale() as Locale;
  const [area, setArea] = useState<CertArea | 'all'>('all');
  const [open, setOpen] = useState<Certificate | null>(null);
  const [credential, setCredential] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const listId = useId();

  const filtered = filterCertificates(certificates, area);
  const collapsible = area === 'all' && filtered.length > INITIAL;
  const visible = collapsible && !expanded ? filtered.slice(0, INITIAL) : filtered;
  const options: (CertArea | 'all')[] = ['all', ...availableAreas(certificates)];

  const verifyLabel = (url: string) => (isCredlyUrl(url) ? t('verify') : t('verifyCredential'));

  const close = () => {
    setOpen(null);
    setCredential(null);
    trigger.current?.focus();
  };

  /** Abre la credencial en una ventana de la página; si no hay datos guardados, queda el link al sitio del emisor. */
  const verify = (url: string, label: string, className: string, children: ReactNode) =>
    credentialFor(url) ? (
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={label}
        onClick={(event) => {
          trigger.current = event.currentTarget;
          setCredential(url);
        }}
        className={className}
      >
        {children}
      </button>
    ) : (
      <a href={url} aria-label={label} {...EXTERNAL} className={className}>
        {children}
      </a>
    );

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
          {t('count', { count: filtered.length })}
        </p>
      </div>

      <ul id={listId} aria-label={t('listLabel')} className="mt-6 divide-y divide-asphalt border-y border-asphalt">
        {visible.map((cert) => {
          const title = certTitle(cert, locale);
          const viewable = Boolean(cert.image || cert.file);
          return (
            <li key={cert.id} className="grid gap-x-8 gap-y-3 py-5 md:grid-cols-[8rem_minmax(0,1fr)_12rem] md:items-start">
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
                {cert.badges && (
                  <>
                    <p className="mt-3 font-mono text-sm text-grey">{t('badges')}</p>
                    <ul className="mt-1.5 grid gap-x-6 gap-y-1 text-sm lg:grid-cols-2">
                      {cert.badges.map((badge) => (
                        <li key={badge.verifyUrl}>
                          {verify(
                            badge.verifyUrl,
                            badge.title,
                            'text-left underline decoration-asphalt-2 underline-offset-4 hover:decoration-red',
                            badge.title,
                          )}
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
              {(viewable || cert.verifyUrl) && (
                <div data-cert-action className="flex flex-wrap gap-2 md:flex-col md:items-stretch">
                  {viewable && (
                    <button
                      type="button"
                      aria-label={t('viewLabel', { title })}
                      onClick={(event) => {
                        trigger.current = event.currentTarget;
                        setOpen(cert);
                      }}
                      className={ACTION}
                    >
                      {t('view')}
                    </button>
                  )}
                  {cert.verifyUrl && verify(cert.verifyUrl, `${verifyLabel(cert.verifyUrl)}: ${title}`, ACTION, verifyLabel(cert.verifyUrl))}
                </div>
              )}
            </li>
          );
        })}
      </ul>

      {collapsible && (
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={listId}
          onClick={() => setExpanded((value) => !value)}
          className={`${ACTION} mt-6`}
        >
          {expanded ? t('showLess') : t('showAll', { count: filtered.length })}
        </button>
      )}

      <CertModal cert={open} onClose={close} />
      <CredentialModal verifyUrl={credential} onClose={close} />
    </>
  );
}
