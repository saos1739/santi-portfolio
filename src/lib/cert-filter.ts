import type { CertArea, Certificate } from '@/content/types';

const AREA_ORDER: CertArea[] = ['cloud', 'data', 'dev', 'automation', 'crm'];

/** Clave ordenable del comienzo del período: 'YYYY-MM'; un año suelto cuenta como 'YYYY-00'. */
function startKey(date: string): string {
  const [first] = date.split('/');
  return first.length === 4 ? `${first}-00` : first;
}

/** Certificados de un área (o todos), del más nuevo al más viejo. */
export function filterCertificates(certs: Certificate[], area: CertArea | 'all'): Certificate[] {
  return certs
    .filter((c) => area === 'all' || c.area === area)
    .map((cert, i) => ({ cert, i }))
    .sort((a, b) => startKey(b.cert.date).localeCompare(startKey(a.cert.date)) || a.i - b.i)
    .map(({ cert }) => cert);
}

/** Áreas que tienen al menos un certificado, en orden fijo. */
export function availableAreas(certs: Certificate[]): CertArea[] {
  const present = new Set(certs.map((c) => c.area));
  return AREA_ORDER.filter((area) => present.has(area));
}
