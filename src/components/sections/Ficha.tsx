import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { Number3 } from '@/components/brand/Number3';
import { perfil } from '@/content/perfil';

const FIELDS = ['driver', 'number', 'role', 'base', 'degree', 'english', 'seeking', 'availability'] as const;

export function Ficha() {
  const t = useTranslations('about');

  return (
    <div className="grid gap-12 md:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] lg:gap-20">
      <figure className="relative max-w-[17rem] self-start">
        <Image
          src={perfil.photo}
          alt={t('photoAlt')}
          width={460}
          height={460}
          sizes="17rem"
          className="aspect-square w-full object-cover grayscale contrast-125"
        />
        {/* placa con el número */}
        <div aria-hidden="true" className="absolute -bottom-5 -right-5 bg-bone px-2.5 py-2">
          <Number3 className="h-12 w-auto" />
        </div>
      </figure>
      <div>
        <p className="max-w-[65ch] text-lg">{t('bio')}</p>
        <dl className="mt-10 divide-y divide-asphalt border-y border-asphalt">
          {FIELDS.map((field) => (
            <div key={field} className="grid gap-1 py-3.5 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-6">
              <dt className="font-mono text-sm text-grey">{t(`fields.${field}`)}</dt>
              <dd className={field === 'role' ? 'font-medium' : ''}>{t(`values.${field}`)}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
