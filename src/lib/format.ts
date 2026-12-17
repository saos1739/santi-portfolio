import type { Locale } from '@/content/types';

const MONTHS: Record<Locale, string[]> = {
  es: ['ene.', 'feb.', 'mar.', 'abr.', 'may.', 'jun.', 'jul.', 'ago.', 'sep.', 'oct.', 'nov.', 'dic.'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
};

function formatPoint(point: string, locale: Locale): string {
  const [year, month] = point.split('-');
  if (!month) return year;
  return `${MONTHS[locale][Number(month) - 1]} ${year}`;
}

/** '2026-10/2026-11' → 'oct. 2026 – nov. 2026'; '2023/2024' → '2023 – 2024'; '2025-12' → 'dic. 2025'. */
export function formatPeriod(period: string, locale: Locale): string {
  return period
    .split('/')
    .map((point) => formatPoint(point, locale))
    .join(' – ');
}

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ['year', 365 * 24 * 3600],
  ['month', 30 * 24 * 3600],
  ['day', 24 * 3600],
  ['hour', 3600],
  ['minute', 60],
];

/** Tiempo relativo legible: 'hace 3 horas' / '3 hours ago'. */
export function relativeTime(iso: string, now: Date, locale: Locale): string {
  const seconds = Math.round((new Date(iso).getTime() - now.getTime()) / 1000);
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
  for (const [unit, size] of UNITS) {
    if (Math.abs(seconds) >= size) return rtf.format(Math.round(seconds / size), unit);
  }
  return rtf.format(0, 'minute');
}
