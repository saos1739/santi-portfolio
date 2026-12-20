'use client';

import { useLocale, useTranslations } from 'next-intl';
import Image from 'next/image';
import { useEffect, useRef } from 'react';
import type { Locale } from '@/content/types';
import { credentialFor } from '@/lib/credentials';
import { formatPeriod } from '@/lib/format';
import { EXTERNAL } from './ext';

type Props = { verifyUrl: string | null; onClose: () => void };

const PROVIDER = { credly: 'Credly', obf: 'Open Badge Factory' } as const;

/**
 * Ventana de una credencial, sin salir de la página. Credly y Open Badge Factory no dejan mostrar su
 * página dentro de otro sitio, así que se muestran sus datos públicos (Open Badges) y el link oficial.
 */
export function CredentialModal({ verifyUrl, onClose }: Props) {
  const t = useTranslations('certs');
  const locale = useLocale() as Locale;
  const dialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const credential = verifyUrl ? credentialFor(verifyUrl) : null;

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (credential && !element.open) {
      element.showModal();
      closeButton.current?.focus();
    }
    if (!credential && element.open) element.close();
  }, [credential]);

  return (
    <dialog
      ref={dialog}
      aria-labelledby={credential ? 'credential-modal-title' : undefined}
      aria-modal="true"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[min(40rem,calc(100%-2rem))] overscroll-contain border border-asphalt-2 bg-carbon-2 p-0 text-bone backdrop:bg-carbon/85"
    >
      {credential && verifyUrl && (
        <div className="p-5 md:p-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
            <Image
              src={credential.image}
              alt=""
              width={128}
              height={128}
              className="size-28 shrink-0 object-contain sm:size-32"
            />
            <div className="min-w-0">
              <h3 id="credential-modal-title" className="text-2xl font-bold md:text-3xl">
                {credential.name}
              </h3>
              <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-2 font-mono text-sm">
                <div>
                  <dt className="text-grey">{t('issuer')}</dt>
                  <dd>{credential.issuer}</dd>
                </div>
                <div>
                  <dt className="text-grey">{t('credential.issuedOn')}</dt>
                  <dd>{formatPeriod(credential.issuedOn.slice(0, 7), locale)}</dd>
                </div>
              </dl>
            </div>
          </div>

          {credential.skills.length > 0 && (
            <>
              <h4 className="mt-6 font-mono text-sm text-grey">{t('credential.skills')}</h4>
              <ul className="mt-2 flex flex-wrap gap-2">
                {credential.skills.map((skill) => (
                  <li key={skill} className="border border-asphalt-2 px-2.5 py-1 font-mono text-xs text-bone">
                    {skill}
                  </li>
                ))}
              </ul>
            </>
          )}

          <p className="mt-6 text-sm text-grey">{t('credential.source', { provider: PROVIDER[credential.provider] })}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <a
              href={verifyUrl}
              target="_blank"
              {...EXTERNAL}
              className="inline-flex h-11 items-center bg-red px-5 font-medium text-white hover:bg-[#c00500]"
            >
              {t('credential.open', { provider: PROVIDER[credential.provider] })}
            </a>
            <button
              ref={closeButton}
              type="button"
              onClick={() => dialog.current?.close()}
              className="inline-flex h-11 items-center border border-bone/70 px-5 font-medium hover:bg-bone hover:text-carbon"
            >
              {t('close')}
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}
