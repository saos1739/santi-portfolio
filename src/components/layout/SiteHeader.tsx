import { getTranslations } from 'next-intl/server';
import { Number3 } from '@/components/brand/Number3';
import { perfil } from '@/content/perfil';
import type { Locale } from '@/content/types';
import { LocaleSwitcher } from './LocaleSwitcher';
import { MobileMenu } from './MobileMenu';
import { NAV_ITEMS } from './nav-items';
import { ScrollProgress } from './ScrollProgress';

export async function SiteHeader({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'nav' });
  const links = NAV_ITEMS.map((item) => ({ href: `#${item.anchor}`, label: t(item.key) }));
  const cv = { href: perfil.cv[locale], label: t('cv') };

  return (
    <header className="sticky top-0 z-40 border-b border-asphalt bg-carbon/92 backdrop-blur-md">
      <div className="wrap flex h-16 items-center gap-4 lg:gap-8">
        <a href="#inicio" className="flex shrink-0 items-center gap-3">
          <Number3 className="h-8 w-auto" outline={false} />
          <span className="font-display text-xl font-extrabold uppercase tracking-wide max-[400px]:text-lg max-[400px]:tracking-normal max-[359px]:sr-only">
            {perfil.name}
          </span>
        </a>
        <nav aria-label={t('main')} className="ml-auto hidden lg:block">
          <ul className="flex items-center gap-6 text-[0.95rem]">
            {links.map((link) => (
              <li key={link.href}>
                <a href={link.href} className="text-grey transition-colors hover:text-bone">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-2 lg:ml-0 lg:gap-5">
          <LocaleSwitcher current={locale} groupLabel={t('language')} names={{ es: t('languages.es'), en: t('languages.en') }} />
          <a
            href={cv.href}
            download
            className="hidden h-10 items-center bg-red px-4 font-medium text-white transition-colors hover:bg-[#c00500] lg:inline-flex"
          >
            {cv.label}
          </a>
          <MobileMenu label={t('menu')} links={links} cv={cv} />
        </div>
      </div>
      <ScrollProgress />
    </header>
  );
}
