import { getTranslations } from 'next-intl/server';
import { perfil } from '@/content/perfil';
import type { Locale } from '@/content/types';

export async function SiteFooter({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'footer' });
  return (
    <footer className="border-t border-asphalt py-8 text-sm text-grey">
      <div className="wrap flex flex-wrap items-center justify-between gap-4">
        <p>
          © 2026 {perfil.name}. {t('built')}
        </p>
        <a href="#inicio" className="underline-offset-4 hover:text-bone hover:underline">
          {t('top')}
        </a>
      </div>
    </footer>
  );
}
