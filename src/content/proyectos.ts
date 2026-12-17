import type { Project } from './types';

/**
 * Proyectos en orden de largada. Los textos (problema, qué hice, resultado) están en
 * messages/{es,en}.json bajo projects.items.<id>.
 */
export const PROJECTS: Project[] = [
  {
    id: 'innova',
    position: 1,
    tier: 'grid',
    kind: 'experience',
    period: '2026-05/2026-08',
    team: 'Modus',
    stack: ['react-native'],
    links: {},
  },
  {
    id: 'rodando',
    position: 2,
    tier: 'grid',
    kind: 'project',
    period: '2026-10/2026-11',
    team: 'BLP Technologies',
    stack: [
      'typescript', 'react', 'nextjs', 'react-native', 'expo', 'react-navigation', 'secure-store',
      'nodejs', 'express', 'rest', 'zod', 'postgresql', 'kysely', 'vitest', 'supertest',
    ],
    links: { repo: 'https://github.com/BLP-Technologies/rodando-x-mza' },
  },
  {
    id: 'radar',
    position: 3,
    tier: 'grid',
    kind: 'project',
    period: '2026',
    stack: ['python', 'flask', 'sqlite', 'github-actions'],
    links: { repo: 'https://github.com/saos1739/radar', demoKind: 'local' },
  },
  {
    id: 'cimientos',
    position: 4,
    tier: 'grid',
    kind: 'project',
    period: '2026-04/2026-05',
    stack: ['nodejs', 'express', 'rest', 'mongodb', 'pug'],
    links: { repo: 'https://github.com/Lean-R/cimientos-sustentables-api' },
  },
  {
    id: 'tc-la-plata',
    position: 5,
    tier: 'grid',
    kind: 'project',
    period: '2026-12',
    stack: ['python-data', 'pandas', 'matplotlib', 'jupyter', 'colab', 'eda'],
    links: {
      repo: 'https://github.com/saos1739/tc-la-plata-2026',
      demo: 'https://colab.research.google.com/github/saos1739/tc-la-plata-2026/blob/main/analisis_final_tc_la_plata.ipynb',
      demoKind: 'colab',
    },
  },
  {
    id: 'retail',
    position: 6,
    tier: 'grid',
    kind: 'project',
    period: '2025-12',
    stack: ['python-data', 'pandas', 'numpy', 'matplotlib', 'seaborn', 'colab', 'eda'],
    links: { repo: 'https://github.com/saos1739/Entrega-Final-Santiago-Rojas-Data-Analityc-25262' },
  },
  {
    id: 'flask-api',
    position: 7,
    tier: 'compact',
    kind: 'project',
    period: '2026-10',
    stack: ['python', 'flask', 'sqlite', 'rest'],
    links: {
      repo: 'https://github.com/saos1739/PFO2-REDES',
      demo: 'https://saos1739.github.io/PFO2-REDES/',
      demoKind: 'live',
    },
  },
  {
    id: 'chat-sockets',
    position: 8,
    tier: 'compact',
    kind: 'project',
    period: '2026',
    stack: ['python', 'sockets', 'sqlite'],
    links: { repo: 'https://github.com/saos1739/TP--Programacion-Sobre-Redes-1' },
  },
];
