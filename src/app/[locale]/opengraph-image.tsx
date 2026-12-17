import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { getTranslations } from 'next-intl/server';
import { ImageResponse } from 'next/og';
import { routing } from '@/i18n/routing';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const alt = 'Santiago Rojas';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

const font = readFile(join(process.cwd(), 'assets/fonts/BigShoulders-ExtraBold-latin.woff'));
const number3 = readFile(join(process.cwd(), 'public/brand/number3.svg'), 'utf8');

export default async function OpenGraphImage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale: routing.locales.includes(locale as 'es') ? locale : 'es', namespace: 'meta' });
  const svg = `data:image/svg+xml;base64,${Buffer.from(await number3).toString('base64')}`;

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: '#0B0B0C', color: '#F2EEE6' }}>
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', padding: '0 80px', gap: 56 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={svg} width={328} height={350} alt="" />
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ fontFamily: 'Big Shoulders', fontSize: 132, lineHeight: 0.9, textTransform: 'uppercase', display: 'flex', flexDirection: 'column' }}>
              <span>Santiago</span>
              <span>Rojas</span>
            </div>
            <div style={{ fontFamily: 'Big Shoulders', fontSize: 52, color: '#FF3B30', marginTop: 24, textTransform: 'uppercase' }}>{t('ogRole')}</div>
            <div style={{ fontSize: 26, color: '#A9A49B', marginTop: 18 }}>{t('ogStack')}</div>
          </div>
        </div>
        {/* tira de piano */}
        <div style={{ display: 'flex', height: 28 }}>
          {Array.from({ length: 30 }, (_, i) => (
            <div key={i} style={{ width: 40, height: 28, background: i % 2 ? '#F2EEE6' : '#E10600' }} />
          ))}
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: 'Big Shoulders', data: await font, style: 'normal', weight: 800 }] },
  );
}
