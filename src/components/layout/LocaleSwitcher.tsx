'use client';

import type { MouseEvent } from 'react';
import type { Locale } from '@/content/types';

type Props = {
  current: Locale;
  groupLabel: string;
  names: Record<Locale, string>;
};

/** La sección visible ahora (la última cuyo borde superior ya pasó bajo la barra). */
function sectionInView(): string {
  let current = '';
  for (const section of document.querySelectorAll<HTMLElement>('main section[id]')) {
    if (section.getBoundingClientRect().top <= 120) current = section.id;
  }
  return current;
}

/** El elemento del # actual, o null si el # no es válido. */
function anchoredElement(hash: string): HTMLElement | null {
  if (!hash) return null;
  try {
    return document.getElementById(decodeURIComponent(hash.slice(1)));
  } catch {
    return null;
  }
}

function targetHash(): string {
  const { hash } = window.location;
  const anchored = anchoredElement(hash);
  // el # sigue valiendo solo si su elemento todavía se ve bajo la barra
  const rect = anchored?.getBoundingClientRect();
  if (rect && rect.bottom > 120 && rect.top < window.innerHeight) return hash;
  const section = sectionInView();
  return section && section !== 'inicio' ? `#${section}` : '';
}

/** ES / EN. Al cambiar de idioma conserva la sección en la que estaba la persona. */
export function LocaleSwitcher({ current, groupLabel, names }: Props) {
  const other: Locale = current === 'es' ? 'en' : 'es';

  const keepSection = (event: MouseEvent<HTMLAnchorElement>) => {
    event.currentTarget.href = `/${other}${targetHash()}`;
  };

  return (
    <div role="group" aria-label={groupLabel} className="flex items-center font-mono text-sm">
      {(['es', 'en'] as const).map((locale) =>
        locale === current ? (
          <span key={locale} aria-current="true" className="px-2 py-1 text-bone">
            <span aria-hidden="true">{locale.toUpperCase()}</span>
            <span className="sr-only">{names[locale]}</span>
          </span>
        ) : (
          <a
            key={locale}
            href={`/${locale}`}
            hrefLang={locale}
            lang={locale}
            onClick={keepSection}
            className="px-2 py-1 text-grey underline-offset-4 hover:text-bone hover:underline"
          >
            <span aria-hidden="true">{locale.toUpperCase()}</span>
            <span className="sr-only">{names[locale]}</span>
          </a>
        ),
      )}
    </div>
  );
}
