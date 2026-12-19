import type { Certificate } from './types';

/*
 * Cómo sumar un certificado:
 * 1. Agregá una entrada a esta lista (el orden no importa: el sitio los ordena por fecha).
 * 2. Si tenés la imagen, guardala en /public/certificados/<id>.webp y poné `image`.
 *    Si el original tiene DNI, CUIL, fecha de nacimiento, domicilio o un QR, NO lo subas tal cual:
 *    pasalo por scripts/certs/render_certs.py, que tapa esos datos (ver README).
 * 3. `area` es una de: cloud, data, dev, automation, crm (los nombres están en messages).
 * 4. `stack` (opcional) suma el certificado como fuente en la sección Stack.
 */

const credly = (id: string) => `https://www.credly.com/badges/${id}`;

export const CERTIFICATES: Certificate[] = [
  {
    id: 'gcp-engineering',
    title: 'Google Cloud Engineering Certificate',
    issuer: 'Google Cloud Career Launchpad · Talento Tech',
    area: 'cloud',
    date: '2026-11',
    verifyUrl: credly('52c471b1-11dd-4e6e-b776-9283c86753ea'),
    stack: ['gcp', 'gke'],
  },
  {
    id: 'gcp-foundations',
    title: 'Google Cloud Computing Foundations',
    issuer: 'Google Cloud',
    area: 'cloud',
    date: '2026-10',
    verifyUrl: credly('d8d75362-1ae3-48dc-8a9c-e924233d748d'),
    stack: ['gcp'],
  },
  {
    id: 'gcp-skill-badges',
    title: 'Google Cloud: 6 insignias de habilidad',
    titleEn: 'Google Cloud: 6 skill badges',
    issuer: 'Google Cloud',
    area: 'cloud',
    date: '2026-10/2026-11',
    badges: [
      { title: 'Build Infrastructure with Terraform on Google Cloud', verifyUrl: credly('9aae842b-1e54-405e-9284-36940668ab0d') },
      { title: 'Develop Your Google Cloud Network', verifyUrl: credly('c4001402-5b7e-424d-b9be-329059438a56') },
      { title: 'Build a Secure Google Cloud Network', verifyUrl: credly('7e06bbcb-4dd1-4644-b10d-363d93080097') },
      { title: 'Prepare Data for ML APIs on Google Cloud', verifyUrl: credly('869d55ba-9da7-4a6a-b80d-ddce1ea1784f') },
      { title: 'Set Up an App Dev Environment on Google Cloud', verifyUrl: credly('ac8df9c9-9295-4b74-9aac-dec42ee036b6') },
      { title: 'Implement Load Balancing on Compute Engine', verifyUrl: credly('02121868-8f21-4a44-a345-b792173b36e3') },
    ],
    stack: ['gcp', 'terraform'],
  },
  {
    id: 'aws-academy',
    title: 'AWS Academy Graduate – Cloud Foundations',
    issuer: 'Amazon Web Services',
    area: 'cloud',
    date: '2026-06',
    verifyUrl: credly('0f2f0f2c-5f15-4c74-8dcc-58954030c51d'),
    stack: ['aws'],
  },
  {
    id: 'machine-learning',
    title: 'Machine Learning',
    issuer: 'Talento Tech',
    area: 'data',
    date: '2026-08',
    verifyUrl: 'https://openbadgefactory.com/obv3/credentials/2adee6a1c3ac065f5e131687eab7551a266c7b4b',
    stack: ['python-data'],
  },
  {
    id: 'data-analytics',
    title: 'Data Analytics con Python',
    titleEn: 'Data Analytics with Python',
    issuer: 'Talento Tech',
    area: 'data',
    date: '2025-12',
    hours: 80,
    image: '/certificados/data-analytics.webp',
    stack: ['python-data', 'pandas'],
  },
  {
    id: 'bi',
    title: 'Business Intelligence',
    issuer: 'Talento Tech',
    area: 'data',
    date: '2025-07',
    hours: 80,
    image: '/certificados/bi.webp',
  },
  {
    id: 'n8n-mcp',
    title: 'n8n + MCP: automatización y agentes de IA',
    titleEn: 'n8n + MCP: automation and AI agents',
    issuer: 'DevTalles',
    area: 'automation',
    date: '2025',
    hours: 19,
    stack: ['n8n', 'mcp-agents'],
  },
  {
    id: 'aws-security',
    title: 'AWS Cloud Security & Fundamentals',
    issuer: 'Amazon Web Services',
    area: 'cloud',
    date: '2024',
    stack: ['aws'],
  },
  {
    id: 'salesforce',
    title: 'Salesforce Platform Developer',
    issuer: 'Talento Tech',
    area: 'crm',
    date: '2024-12',
    image: '/certificados/salesforce.webp',
    stack: ['salesforce'],
  },
  {
    id: 'fullstack-js',
    title: 'Desarrollo Web Full Stack: JavaScript y Node.js',
    titleEn: 'Full Stack Web Development: JavaScript and Node.js',
    issuer: 'Codo a Codo 4.0',
    area: 'dev',
    date: '2023/2024',
    hours: 208,
    image: '/certificados/fullstack-js.webp',
    stack: ['javascript', 'nodejs', 'html-css', 'mysql'],
  },
  {
    id: 'fullstack-python',
    title: 'Full Stack con Python',
    titleEn: 'Full Stack with Python',
    issuer: 'Codo a Codo 4.0',
    area: 'dev',
    date: '2023/2024',
    hours: 198,
    image: '/certificados/fullstack-python.webp',
    stack: ['python'],
  },
  {
    id: 'seprogramar',
    title: '#SeProgramar',
    issuer: 'Argentina Programa',
    area: 'dev',
    date: '2022',
  },
  {
    id: 'coderhouse-web',
    title: 'Desarrollo Web',
    titleEn: 'Web Development',
    issuer: 'CoderHouse',
    area: 'dev',
    date: '2022-03',
    hours: 38,
    image: '/certificados/coderhouse-web.webp',
    stack: ['html-css'],
  },
];
