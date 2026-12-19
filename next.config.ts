import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin();

/** Headers de seguridad básicos para todas las respuestas. SAMEORIGIN deja que el visor muestre los PDF propios. */
const SECURITY_HEADERS = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()' },
];

const nextConfig: NextConfig = {
  devIndicators: false,
  images: {
    // imágenes de las insignias que muestra la ventana de cada credencial
    remotePatterns: [
      { protocol: 'https', hostname: 'images.credly.com', pathname: '/images/**' },
      { protocol: 'https', hostname: 'openbadgefactory.com', pathname: '/obv3/images/**' },
    ],
  },
  async headers() {
    return [{ source: '/:path*', headers: SECURITY_HEADERS }];
  },
  turbopack: {
    rules: {
      // Tailwind CSS v4 vía el loader de Turbopack (como lo genera create-next-app 16.5).
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
};

export default withNextIntl(nextConfig);
