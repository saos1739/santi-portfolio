import type { Certificate, Project, ProjectId, StackGroupId, TechDef } from '@/content/types';

export interface TechUsage {
  tech: TechDef;
  projects: { id: ProjectId; position: number }[];
  certs: { id: string; issuer: string; year: string }[];
  site: boolean;
}

const GROUPS: StackGroupId[] = ['frontend', 'mobile', 'backend', 'data', 'cloud'];

/** Para cada tecnología, en qué proyectos y cursos se usó. Omite las que no tienen ninguna fuente. */
export function buildTechIndex(
  techs: TechDef[],
  projects: Project[],
  certs: Certificate[],
): Record<StackGroupId, TechUsage[]> {
  const sortedProjects = [...projects].sort((a, b) => a.position - b.position);
  const index = Object.fromEntries(GROUPS.map((g) => [g, [] as TechUsage[]])) as Record<StackGroupId, TechUsage[]>;

  for (const tech of techs) {
    const usage: TechUsage = {
      tech,
      projects: sortedProjects
        .filter((p) => p.stack.includes(tech.id))
        .map((p) => ({ id: p.id, position: p.position })),
      certs: certs
        .filter((c) => c.stack?.includes(tech.id))
        .map((c) => ({ id: c.id, issuer: c.issuer, year: c.date.slice(0, 4) })),
      site: Boolean(tech.site),
    };
    if (usage.projects.length || usage.certs.length || usage.site) index[tech.group].push(usage);
  }
  return index;
}

/** Nombre de la tecnología en el idioma pedido. */
export function techLabel(tech: TechDef, locale: 'es' | 'en'): string {
  return typeof tech.label === 'string' ? tech.label : tech.label[locale];
}
