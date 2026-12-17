import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { BANNED_TERMS } from '@/lib/brand-guard';
import { describe, expect, it } from 'vitest';
import en from '../../messages/en.json';
import es from '../../messages/es.json';
import { CERTIFICATES } from '@/content/certificados';
import { PROJECTS } from '@/content/proyectos';
import { TECHS } from '@/content/stack';
import { TEMPORADAS } from '@/content/temporadas';

type Tree = { [key: string]: string | Tree };
const get = (tree: Tree, path: string) =>
  path.split('.').reduce<string | Tree | undefined>((node, key) => (typeof node === 'object' ? node[key] : undefined), tree);

const techIds = new Set(TECHS.map((t) => t.id));

describe('contenido', () => {
  it.each(PROJECTS.map((p) => [p.id, p] as const))('el proyecto %s tiene sus textos en ES y EN', (id, project) => {
    const fields = project.tier === 'grid' ? ['title', 'context', 'problem', 'did', 'result'] : ['title', 'context', 'did'];
    for (const messages of [es, en] as Tree[]) {
      for (const field of fields) {
        expect(get(messages, `projects.items.${id}.${field}`), `${id}.${field}`).toEqual(expect.any(String));
      }
    }
  });

  it('las posiciones de la grilla son 1..5 y las compactas 6..7, sin repetir', () => {
    expect(PROJECTS.filter((p) => p.tier === 'grid').map((p) => p.position)).toEqual([1, 2, 3, 4, 5]);
    expect(PROJECTS.filter((p) => p.tier === 'compact').map((p) => p.position)).toEqual([6, 7]);
  });

  it('el sitio no menciona el proyecto Radar', () => {
    expect(PROJECTS.map((p) => p.id as string)).not.toContain('radar');
    expect(JSON.stringify(es)).not.toMatch(/radar/i);
    expect(JSON.stringify(en)).not.toMatch(/radar/i);
    expect(TECHS.map((t) => t.id)).not.toContain('github-actions');
  });

  it('cada área de certificados tiene su nombre en ES y EN', () => {
    for (const area of new Set(CERTIFICATES.map((c) => c.area))) {
      expect(get(es as Tree, `certs.areas.${area}`)).toEqual(expect.any(String));
      expect(get(en as Tree, `certs.areas.${area}`)).toEqual(expect.any(String));
    }
  });

  it('todo stack citado por proyectos y certificados existe en TECHS', () => {
    const cited = [...PROJECTS.flatMap((p) => p.stack), ...CERTIFICATES.flatMap((c) => c.stack ?? [])];
    expect(cited.filter((id) => !techIds.has(id))).toEqual([]);
  });

  it('los ids de certificados son únicos', () => {
    const ids = CERTIFICATES.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('los hitos de temporadas apuntan a certificados y proyectos que existen y tienen texto', () => {
    const certIds = new Set(CERTIFICATES.map((c) => c.id));
    const projectIds = new Set<string>(PROJECTS.map((p) => p.id));
    for (const season of TEMPORADAS) {
      for (const item of season.items) {
        if (item.kind === 'cert') expect(certIds.has(item.id), item.id).toBe(true);
        if (item.kind === 'project') expect(projectIds.has(item.id), item.id).toBe(true);
        if (item.kind === 'milestone') {
          expect(get(es as Tree, `education.milestones.${item.key}`)).toEqual(expect.any(String));
          expect(get(en as Tree, `education.milestones.${item.key}`)).toEqual(expect.any(String));
        }
      }
    }
  });

  it('ningún texto menciona marcas, pilotos ni el número 86', () => {
    const contentDir = join(process.cwd(), 'src/content');
    const sources = [
      JSON.stringify(es),
      JSON.stringify(en),
      ...readdirSync(contentDir)
        .filter((f) => f.endsWith('.ts'))
        .map((f) => readFileSync(join(contentDir, f), 'utf8')),
    ].join('\n');
    for (const banned of BANNED_TERMS) {
      expect(sources, String(banned)).not.toMatch(banned);
    }
  });
});
