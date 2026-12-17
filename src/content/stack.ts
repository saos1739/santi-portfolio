import type { StackGroupId, TechDef } from './types';

/**
 * Orden pensado para las 3 columnas de la sección (xl): Frontend + Datos (15 filas),
 * Backend (15) y Mobile + Cloud (13). Frontend va primero.
 */
export const STACK_GROUPS: StackGroupId[] = ['frontend', 'data', 'backend', 'mobile', 'cloud'];

/**
 * Tecnologías por grupo. No llevan nivel ni porcentaje: la sección Stack muestra
 * en qué proyectos o cursos se usó cada una (se calcula en `lib/stack-index.ts`).
 */
export const TECHS: TechDef[] = [
  { id: 'typescript', label: 'TypeScript', group: 'frontend', site: true },
  { id: 'javascript', label: 'JavaScript', group: 'frontend' },
  { id: 'react', label: 'React', group: 'frontend', site: true },
  { id: 'nextjs', label: 'Next.js', group: 'frontend', site: true },
  { id: 'html-css', label: 'HTML y CSS', group: 'frontend', site: true },
  { id: 'tailwind', label: 'Tailwind CSS', group: 'frontend', site: true },
  { id: 'responsive', label: { es: 'Diseño responsive', en: 'Responsive design' }, group: 'frontend', site: true },

  { id: 'react-native', label: 'React Native', group: 'mobile' },
  { id: 'expo', label: 'Expo', group: 'mobile' },
  { id: 'react-navigation', label: 'React Navigation', group: 'mobile' },
  { id: 'secure-store', label: 'expo-secure-store', group: 'mobile' },

  { id: 'nodejs', label: 'Node.js', group: 'backend' },
  { id: 'express', label: 'Express', group: 'backend' },
  { id: 'python', label: 'Python', group: 'backend' },
  { id: 'flask', label: 'Flask', group: 'backend' },
  { id: 'rest', label: { es: 'APIs REST', en: 'REST APIs' }, group: 'backend' },
  { id: 'zod', label: 'Zod', group: 'backend' },
  { id: 'postgresql', label: 'PostgreSQL + PostGIS', group: 'backend' },
  { id: 'kysely', label: 'Kysely', group: 'backend' },
  { id: 'mongodb', label: 'MongoDB + Mongoose', group: 'backend' },
  { id: 'mysql', label: 'MySQL', group: 'backend' },
  { id: 'sqlite', label: 'SQLite', group: 'backend' },
  { id: 'sockets', label: 'Sockets', group: 'backend' },
  { id: 'pug', label: 'Pug', group: 'backend' },
  { id: 'vitest', label: 'Vitest', group: 'backend', site: true },
  { id: 'supertest', label: 'Supertest', group: 'backend' },

  { id: 'python-data', label: 'Python', group: 'data' },
  { id: 'pandas', label: 'Pandas', group: 'data' },
  { id: 'numpy', label: 'NumPy', group: 'data' },
  { id: 'matplotlib', label: 'Matplotlib', group: 'data' },
  { id: 'seaborn', label: 'Seaborn', group: 'data' },
  { id: 'jupyter', label: 'Jupyter', group: 'data' },
  { id: 'colab', label: 'Google Colab', group: 'data' },
  { id: 'eda', label: { es: 'Análisis exploratorio (EDA)', en: 'Exploratory analysis (EDA)' }, group: 'data' },

  { id: 'gcp', label: 'Google Cloud', group: 'cloud' },
  { id: 'terraform', label: 'Terraform', group: 'cloud' },
  { id: 'gke', label: 'GKE', group: 'cloud' },
  { id: 'aws', label: 'AWS', group: 'cloud' },
  { id: 'github-actions', label: 'GitHub Actions', group: 'cloud' },
  { id: 'vercel', label: 'Vercel', group: 'cloud', site: true },
  { id: 'n8n', label: 'n8n', group: 'cloud' },
  { id: 'mcp-agents', label: { es: 'Agentes de IA con MCP', en: 'AI agents with MCP' }, group: 'cloud' },
  { id: 'salesforce', label: 'Salesforce', group: 'cloud' },
];
