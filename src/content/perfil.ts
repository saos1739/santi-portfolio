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

/** URL pública del sitio (metadata, sitemap, Open Graph). */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://santi-portfolio.vercel.app').replace(/\/$/, '');
