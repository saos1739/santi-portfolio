import { describe, expect, it } from 'vitest';
import { CERTIFICATES } from '@/content/certificados';
import { PROJECTS } from '@/content/proyectos';
import { TECHS } from '@/content/stack';
import { buildTechIndex } from '@/lib/stack-index';

const index = buildTechIndex(TECHS, PROJECTS, CERTIFICATES);
const find = (id: string) => Object.values(index).flat().find((usage) => usage.tech.id === id);

describe('buildTechIndex', () => {
  it('React Native apunta a Innova Lab (P1, experiencia laboral) y Rodando X MZA (P2), en orden de posición', () => {
    expect(find('react-native')?.projects).toEqual([
      { id: 'innova', position: 1 },
      { id: 'rodando', position: 2 },
    ]);
  });

  it('Salesforce no tiene proyectos y cita el curso de Talento Tech 2024', () => {
    const usage = find('salesforce');
    expect(usage?.projects).toEqual([]);
    expect(usage?.certs).toEqual([{ id: 'salesforce', issuer: 'Talento Tech', year: '2024' }]);
  });

  it('el grupo Data incluye Pandas con el análisis del TC y el de retail', () => {
    const pandas = index.data.find((usage) => usage.tech.id === 'pandas');
    expect(pandas?.projects.map((p) => p.id)).toEqual(['tc-la-plata', 'retail']);
  });

  it('omite tecnologías sin proyectos, certificados ni uso en este sitio', () => {
    const empty = Object.values(index)
      .flat()
      .filter((usage) => usage.projects.length === 0 && usage.certs.length === 0 && !usage.site);
    expect(empty).toEqual([]);
  });

  it('marca las tecnologías usadas en este sitio', () => {
    expect(find('tailwind')?.site).toBe(true);
  });

  it('cada grupo respeta el orden definido en TECHS', () => {
    const order = TECHS.filter((t) => t.group === 'backend').map((t) => t.id);
    const shown = index.backend.map((u) => u.tech.id);
    expect(shown).toEqual(order.filter((id) => shown.includes(id)));
  });
});
