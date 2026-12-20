import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';

export default function NotFound() {
  const t = useTranslations('notFound');
  return (
    <main id="contenido" tabIndex={-1} className="outline-none">
      <div className="wrap flex min-h-[70vh] flex-col justify-center py-20">
        <h1 className="text-6xl font-extrabold uppercase md:text-8xl">{t('title')}</h1>
        <p className="mt-4 text-lg text-grey">{t('body')}</p>
        <Link
          href="/"
          className="mt-10 inline-flex h-12 w-fit items-center bg-red px-6 font-medium text-white transition-colors hover:bg-[#c00500]"
        >
          {t('back')}
        </Link>
      </div>
    </main>
  );
}
