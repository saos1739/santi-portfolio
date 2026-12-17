import type { Season } from './types';

/**
 * Formación y experiencia por año, de la más reciente a la más vieja.
 * Los cursos sin `featured` no se listan: cada año los resume en un enlace a Certificados.
 */
export const TEMPORADAS: Season[] = [
  {
    year: '2026',
    items: [
      { kind: 'milestone', key: 'graduation', date: '2026-11', highlight: true },
      { kind: 'milestone', key: 'gcp', date: '2026-10/2026-11' },
      { kind: 'project', id: 'rodando' },
      { kind: 'cert', id: 'aws-academy' },
      { kind: 'project', id: 'innova' },
      { kind: 'cert', id: 'machine-learning' },
    ],
  },
  {
    year: '2025',
    items: [
      { kind: 'cert', id: 'data-analytics' },
      { kind: 'cert', id: 'bi' },
      { kind: 'cert', id: 'n8n-mcp' },
    ],
  },
  {
    year: '2024',
    items: [
      { kind: 'milestone', key: 'tecnicatura-start', date: '2024' },
      { kind: 'cert', id: 'salesforce' },
      { kind: 'cert', id: 'aws-security' },
    ],
  },
  {
    year: '2023/2024',
    items: [
      { kind: 'cert', id: 'fullstack-js', featured: true },
      { kind: 'cert', id: 'fullstack-python', featured: true },
    ],
  },
  {
    year: '2022',
    items: [
      { kind: 'cert', id: 'coderhouse-web' },
      { kind: 'cert', id: 'seprogramar' },
    ],
  },
];
