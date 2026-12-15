import { useTranslations } from 'next-intl';
import { CERTIFICATES } from '@/content/certificados';
import { CertGrid } from './CertGrid';

export function Trofeos() {
  const t = useTranslations('certs');
  return (
    <>
      <p className="max-w-2xl text-lg text-grey">{t('intro')}</p>
      <CertGrid certificates={CERTIFICATES} />
    </>
  );
}
