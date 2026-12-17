import { Barlow, Big_Shoulders, JetBrains_Mono } from 'next/font/google';

export const display = Big_Shoulders({
  subsets: ['latin'],
  weight: 'variable',
  axes: ['opsz'],
  variable: '--font-big-shoulders',
  display: 'swap',
  // Next no tiene métricas de esta familia para ajustar el fallback; usamos condensadas del sistema.
  adjustFontFallback: false,
  fallback: ['Arial Narrow', 'sans-serif'],
});

export const body = Barlow({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-barlow',
  display: 'swap',
});

export const mono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-jetbrains',
  display: 'swap',
});
