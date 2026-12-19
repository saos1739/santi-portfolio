/** Datos fijos del perfil (los textos traducibles están en messages). */
export const perfil = {
  name: 'Santiago Rojas',
  fullName: 'Santiago Agustín Rojas Casas',
  nickname: 'Santi',
  number: 3,
  email: 'santiirojas2000@gmail.com',
  links: {
    github: 'https://github.com/saos1739',
    linkedin: 'https://www.linkedin.com/in/rojasantiagoa/',
    credly: 'https://www.credly.com/users/santiago-rojas.1149d1df',
  },
  githubUser: 'saos1739',
  cv: { es: '/cv/cv-es.pdf', en: '/cv/cv-en.pdf' },
  photo: '/images/santi.jpg',
} as const;

type SiteEnv = { NEXT_PUBLIC_SITE_URL?: string; VERCEL_PROJECT_PRODUCTION_URL?: string };

/**
 * URL pública del sitio (metadata, sitemap, Open Graph). Orden: dominio propio configurado,
 * el dominio de producción que Vercel le asignó al proyecto, y por último el que tiene hoy.
 */
export function resolveSiteUrl(env: SiteEnv): string {
  const url =
    env.NEXT_PUBLIC_SITE_URL ||
    (env.VERCEL_PROJECT_PRODUCTION_URL && `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`) ||
    'https://santi-portfolio-virid.vercel.app';
  return url.replace(/\/$/, '');
}

export const SITE_URL = resolveSiteUrl({
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  VERCEL_PROJECT_PRODUCTION_URL: process.env.VERCEL_PROJECT_PRODUCTION_URL,
});
