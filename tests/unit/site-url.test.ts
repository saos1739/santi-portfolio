import { describe, expect, it } from 'vitest';
import { resolveSiteUrl } from '@/content/perfil';

describe('resolveSiteUrl', () => {
  it('usa NEXT_PUBLIC_SITE_URL si está (dominio propio), sin barra final', () => {
    expect(resolveSiteUrl({ NEXT_PUBLIC_SITE_URL: 'https://santirojas.dev/', VERCEL_PROJECT_PRODUCTION_URL: 'x.vercel.app' })).toBe('https://santirojas.dev');
  });

  it('en Vercel sin variable, usa el dominio de producción real del proyecto', () => {
    expect(resolveSiteUrl({ VERCEL_PROJECT_PRODUCTION_URL: 'santi-portfolio-abc.vercel.app' })).toBe('https://santi-portfolio-abc.vercel.app');
  });

  it('sin nada, cae en el dominio previsto', () => {
    expect(resolveSiteUrl({})).toBe('https://santi-portfolio-virid.vercel.app');
  });
});
