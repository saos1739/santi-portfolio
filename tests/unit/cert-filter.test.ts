import { describe, expect, it } from 'vitest';
import { CERTIFICATES } from '@/content/certificados';
import type { Certificate } from '@/content/types';
import { availableAreas, filterCertificates } from '@/lib/cert-filter';

const startKey = (cert: Certificate) => {
  const [first] = cert.date.split('/');
  return first.length === 4 ? `${first}-00` : first;
};

describe('filterCertificates', () => {
  it('"all" devuelve las 14 entradas, de la más nueva a la más vieja', () => {
    const all = filterCertificates(CERTIFICATES, 'all');
    expect(all).toHaveLength(14);
    expect(all[0].id).toBe('gcp-engineering');
    const keys = all.map(startKey);
    expect(keys).toEqual([...keys].sort().reverse());
  });

  it('"crm" devuelve solo Salesforce', () => {
    expect(filterCertificates(CERTIFICATES, 'crm').map((c) => c.id)).toEqual(['salesforce']);
  });

  it('no muta el arreglo original', () => {
    const before = CERTIFICATES.map((c) => c.id);
    filterCertificates(CERTIFICATES, 'all');
    expect(CERTIFICATES.map((c) => c.id)).toEqual(before);
  });

  it('un año suelto queda después de los meses del mismo año', () => {
    const certs = [
      { id: 'a', title: 'A', issuer: 'X', area: 'data', date: '2026' },
      { id: 'b', title: 'B', issuer: 'X', area: 'data', date: '2026-06' },
    ] satisfies Certificate[];
    expect(filterCertificates(certs, 'all').map((c) => c.id)).toEqual(['b', 'a']);
  });
});

describe('availableAreas', () => {
  it('devuelve las 5 áreas en orden fijo', () => {
    expect(availableAreas(CERTIFICATES)).toEqual(['cloud', 'data', 'dev', 'automation', 'crm']);
  });

  it('omite áreas sin certificados', () => {
    const onlyData = CERTIFICATES.filter((c) => c.area === 'data');
    expect(availableAreas(onlyData)).toEqual(['data']);
  });
});
