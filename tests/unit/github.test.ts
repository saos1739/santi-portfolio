import { describe, expect, it, vi } from 'vitest';
import {
  HIDDEN_REPOS,
  aggregateLanguages,
  extractLastPush,
  getGithubTelemetry,
  hideFromSnapshot,
  normalizeRepos,
  type GithubTelemetry,
} from '@/lib/github';

const repo = (name: string, pushed: string, extra: Record<string, unknown> = {}) => ({
  name,
  description: `desc ${name}`,
  language: 'Python',
  pushed_at: pushed,
  html_url: `https://github.com/saos1739/${name}`,
  fork: false,
  ...extra,
});

const SNAPSHOT: GithubTelemetry = {
  fetchedAt: '2026-12-01T00:00:00Z',
  source: 'snapshot',
  repos: [{ name: 'rodando', description: null, language: 'Python', pushedAt: '2026-11-30T00:00:00Z', url: 'https://github.com/saos1739/rodando' }],
  languages: [{ name: 'Python', percent: 100 }],
  lastCommit: null,
};

describe('normalizeRepos', () => {
  it('saca forks, ordena por último push y corta en 6', () => {
    const raw = [
      repo('a', '2026-01-01T00:00:00Z'),
      repo('fork', '2026-12-01T00:00:00Z', { fork: true }),
      repo('b', '2026-06-01T00:00:00Z'),
      repo('c', '2026-03-01T00:00:00Z'),
      repo('d', '2026-02-01T00:00:00Z'),
      repo('e', '2026-05-01T00:00:00Z'),
      repo('f', '2026-04-01T00:00:00Z'),
      repo('g', '2025-01-01T00:00:00Z'),
    ];
    expect(normalizeRepos(raw).map((r) => r.name)).toEqual(['b', 'e', 'f', 'c', 'd', 'a']);
  });

  it('conserva description y language en null', () => {
    const [r] = normalizeRepos([repo('x', '2026-01-01T00:00:00Z', { description: null, language: null })]);
    expect(r).toEqual({ name: 'x', description: null, language: null, pushedAt: '2026-01-01T00:00:00Z', url: 'https://github.com/saos1739/x' });
  });

  it('devuelve [] con datos inesperados', () => {
    expect(normalizeRepos('basura')).toEqual([]);
    expect(normalizeRepos({ message: 'API rate limit exceeded' })).toEqual([]);
    expect(normalizeRepos([null, 3, { name: 1 }])).toEqual([]);
  });
});

describe('repos ocultos', () => {
  it('HIDDEN_REPOS incluye radar', () => {
    expect(HIDDEN_REPOS).toContain('radar');
  });

  it('normalizeRepos no devuelve los repos ocultos', () => {
    const raw = [repo('radar', '2026-12-12T00:00:00Z'), repo('x', '2026-01-01T00:00:00Z')];
    expect(normalizeRepos(raw).map((r) => r.name)).toEqual(['x']);
  });
});

describe('aggregateLanguages', () => {
  it('suma bytes de todos los repos y da enteros que suman 100', () => {
    const result = aggregateLanguages({
      a: { Python: 500, HTML: 100 },
      b: { TypeScript: 300, Python: 100 },
    });
    expect(result.map((l) => l.name)).toEqual(['Python', 'TypeScript', 'HTML']);
    expect(result.reduce((sum, l) => sum + l.percent, 0)).toBe(100);
    expect(result.every((l) => Number.isInteger(l.percent))).toBe(true);
  });

  it('agrupa desde el sexto lenguaje en "other"', () => {
    const result = aggregateLanguages({ a: { A: 60, B: 50, C: 40, D: 30, E: 20, F: 10, G: 5 } });
    expect(result.map((l) => l.name)).toEqual(['A', 'B', 'C', 'D', 'E', 'other']);
    expect(result.reduce((sum, l) => sum + l.percent, 0)).toBe(100);
  });

  it('sin datos devuelve []', () => {
    expect(aggregateLanguages({})).toEqual([]);
    expect(aggregateLanguages({ a: {} })).toEqual([]);
  });
});

describe('extractLastPush', () => {
  it('toma el PushEvent más reciente (formato actual, sin commits)', () => {
    const events = [
      { type: 'CreateEvent', repo: { name: 'saos1739/x' }, created_at: '2026-12-13T00:00:00Z', payload: {} },
      { type: 'PushEvent', repo: { name: 'saos1739/rodando' }, created_at: '2026-12-12T14:23:28Z', payload: { head: 'abc123' } },
      { type: 'PushEvent', repo: { name: 'saos1739/old' }, created_at: '2026-12-01T00:00:00Z', payload: { head: 'def456' } },
    ];
    expect(extractLastPush(events)).toEqual({ repo: 'saos1739/rodando', sha: 'abc123', date: '2026-12-12T14:23:28Z' });
  });

  it('si el evento trae commits (formato viejo), usa el mensaje del último', () => {
    const events = [
      {
        type: 'PushEvent',
        repo: { name: 'saos1739/rodando' },
        created_at: '2026-12-12T00:00:00Z',
        payload: { head: 'zzz', commits: [{ sha: 'aaa', message: 'primero' }, { sha: 'zzz', message: 'feat: rodando diario\n\ncuerpo' }] },
      },
    ];
    expect(extractLastPush(events)).toEqual({ repo: 'saos1739/rodando', sha: 'zzz', date: '2026-12-12T00:00:00Z', message: 'feat: rodando diario' });
  });

  it('sin PushEvent o con datos raros devuelve null', () => {
    expect(extractLastPush([{ type: 'WatchEvent' }])).toBeNull();
    expect(extractLastPush('nada')).toBeNull();
    expect(extractLastPush([{ type: 'PushEvent', repo: {}, payload: {} }])).toBeNull();
  });
});

describe('extractLastPush con repos ocultos', () => {
  it('saltea los pushes a repos ocultos y toma el siguiente', () => {
    const events = [
      { type: 'PushEvent', repo: { name: 'saos1739/radar' }, created_at: '2026-12-13T00:00:00Z', payload: { head: 'h1' } },
      { type: 'PushEvent', repo: { name: 'saos1739/tc' }, created_at: '2026-12-12T00:00:00Z', payload: { head: 'h2' } },
    ];
    expect(extractLastPush(events)).toEqual({ repo: 'saos1739/tc', sha: 'h2', date: '2026-12-12T00:00:00Z' });
  });

  it('si todos los pushes son a repos ocultos, devuelve null', () => {
    const events = [{ type: 'PushEvent', repo: { name: 'saos1739/radar' }, created_at: '2026-12-13T00:00:00Z', payload: { head: 'h1' } }];
    expect(extractLastPush(events)).toBeNull();
  });
});

describe('hideFromSnapshot', () => {
  const base: GithubTelemetry = {
    fetchedAt: '2026-12-01T00:00:00Z',
    source: 'snapshot',
    repos: [
      { name: 'radar', description: null, language: 'Python', pushedAt: '2026-12-12T00:00:00Z', url: 'https://github.com/saos1739/radar' },
      { name: 'tc', description: null, language: null, pushedAt: '2026-12-10T00:00:00Z', url: 'https://github.com/saos1739/tc' },
    ],
    languages: [{ name: 'Python', percent: 100 }],
    lastCommit: { repo: 'saos1739/radar', message: 'x', date: '2026-12-12T00:00:00Z', url: 'https://github.com/saos1739/radar/commit/a' },
  };

  it('saca los repos ocultos y anula un lastCommit de repo oculto', () => {
    const out = hideFromSnapshot(base);
    expect(out.repos.map((r) => r.name)).toEqual(['tc']);
    expect(out.lastCommit).toBeNull();
  });

  it('conserva un lastCommit de un repo visible', () => {
    const lastCommit = { repo: 'saos1739/tc', message: 'y', date: '2026-12-10T00:00:00Z', url: 'https://github.com/saos1739/tc/commit/b' };
    expect(hideFromSnapshot({ ...base, lastCommit }).lastCommit).toEqual(lastCommit);
  });
});

function fakeGithub(overrides: Record<string, () => Response> = {}) {
  const routes: Record<string, () => Response> = {
    '/users/saos1739/repos': () => Response.json([repo('rodando', '2026-12-12T00:00:00Z'), repo('tc', '2026-12-10T00:00:00Z', { language: 'Jupyter Notebook' })]),
    '/repos/saos1739/rodando/languages': () => Response.json({ Python: 900, HTML: 100 }),
    '/repos/saos1739/tc/languages': () => Response.json({ 'Jupyter Notebook': 1000 }),
    '/users/saos1739/events/public': () =>
      Response.json([{ type: 'PushEvent', repo: { name: 'saos1739/rodando' }, created_at: '2026-12-12T14:00:00Z', payload: { head: 'abc' } }]),
    '/repos/saos1739/rodando/commits/abc': () => Response.json({ sha: 'abc', commit: { message: 'fix: puntajes\n\ndetalle' } }),
    ...overrides,
  };
  return vi.fn(async (input: string | URL | Request, _init?: RequestInit) => {
    const path = new URL(String(input)).pathname;
    const handler = routes[path];
    return handler ? handler() : new Response('not found', { status: 404 });
  });
}

describe('getGithubTelemetry', () => {
  const now = () => new Date('2026-12-15T12:00:00Z');

  it('con la API respondiendo devuelve datos en vivo', async () => {
    const result = await getGithubTelemetry({ fetchImpl: fakeGithub(), snapshot: SNAPSHOT, now });
    expect(result.source).toBe('live');
    expect(result.fetchedAt).toBe('2026-12-15T12:00:00.000Z');
    expect(result.repos.map((r) => r.name)).toEqual(['rodando', 'tc']);
    expect(result.languages).toEqual([
      { name: 'Jupyter Notebook', percent: 50 },
      { name: 'Python', percent: 45 },
      { name: 'HTML', percent: 5 },
    ]);
    expect(result.lastCommit).toEqual({
      repo: 'saos1739/rodando',
      message: 'fix: puntajes',
      date: '2026-12-12T14:00:00Z',
      url: 'https://github.com/saos1739/rodando/commit/abc',
    });
  });

  it('excluye los repos ocultos de repos, lenguajes y último commit (en vivo)', async () => {
    const fetchImpl = fakeGithub({
      '/users/saos1739/repos': () =>
        Response.json([repo('radar', '2026-12-13T00:00:00Z'), repo('rodando', '2026-12-12T00:00:00Z'), repo('tc', '2026-12-10T00:00:00Z', { language: 'Jupyter Notebook' })]),
      '/repos/saos1739/radar/languages': () => Response.json({ Ruby: 100000 }),
      '/users/saos1739/events/public': () =>
        Response.json([
          { type: 'PushEvent', repo: { name: 'saos1739/radar' }, created_at: '2026-12-13T14:00:00Z', payload: { head: 'zzz' } },
          { type: 'PushEvent', repo: { name: 'saos1739/rodando' }, created_at: '2026-12-12T14:00:00Z', payload: { head: 'abc' } },
        ]),
    });
    const result = await getGithubTelemetry({ fetchImpl, snapshot: SNAPSHOT, now });
    expect(result.repos.map((r) => r.name)).toEqual(['rodando', 'tc']);
    expect(result.languages.map((l) => l.name)).not.toContain('Ruby');
    expect(result.lastCommit?.repo).toBe('saos1739/rodando');
    expect(fetchImpl.mock.calls.some(([url]) => String(url).includes('/repos/saos1739/radar'))).toBe(false);
  });

  it('si el único push reciente es a un repo oculto, lastCommit es null', async () => {
    const fetchImpl = fakeGithub({
      '/users/saos1739/repos': () => Response.json([repo('radar', '2026-12-13T00:00:00Z'), repo('rodando', '2026-12-12T00:00:00Z')]),
      '/users/saos1739/events/public': () =>
        Response.json([{ type: 'PushEvent', repo: { name: 'saos1739/radar' }, created_at: '2026-12-13T14:00:00Z', payload: { head: 'zzz' } }]),
    });
    const result = await getGithubTelemetry({ fetchImpl, snapshot: SNAPSHOT, now });
    expect(result.source).toBe('live');
    expect(result.lastCommit).toBeNull();
  });

  it('el snapshot también esconde los repos ocultos y su commit', async () => {
    const snapshot: GithubTelemetry = {
      ...SNAPSHOT,
      repos: [{ ...SNAPSHOT.repos[0], name: 'radar', url: 'https://github.com/saos1739/radar' }, ...SNAPSHOT.repos],
      lastCommit: { repo: 'saos1739/radar', message: 'x', date: '2026-12-12T00:00:00Z', url: 'https://github.com/saos1739/radar/commit/a' },
    };
    const data = await getGithubTelemetry({ fetchImpl: vi.fn(async () => { throw new Error('sin red'); }), snapshot, token: '' });
    expect(data.source).toBe('snapshot');
    expect(data.repos.map((r) => r.name)).toEqual(['rodando']);
    expect(data.lastCommit).toBeNull();
  });

  it('manda el token solo si existe y nunca lo devuelve', async () => {
    const fetchImpl = fakeGithub();
    const result = await getGithubTelemetry({ fetchImpl, token: 'ghp_secreto', snapshot: SNAPSHOT, now });
    const init = fetchImpl.mock.calls[0][1] as RequestInit;
    expect(new Headers(init.headers).get('authorization')).toBe('Bearer ghp_secreto');
    expect(JSON.stringify(result)).not.toContain('ghp_secreto');

    const anonymous = fakeGithub();
    await getGithubTelemetry({ fetchImpl: anonymous, token: undefined, snapshot: SNAPSHOT, now });
    expect(new Headers((anonymous.mock.calls[0][1] as RequestInit).headers).has('authorization')).toBe(false);
  });

  it('si fetch lanza (sin red), devuelve el snapshot', async () => {
    const fetchImpl = vi.fn(async () => {
      throw new TypeError('fetch failed');
    });
    expect(await getGithubTelemetry({ fetchImpl, snapshot: SNAPSHOT, now })).toEqual(SNAPSHOT);
  });

  it('si la API responde 403 (límite), devuelve el snapshot', async () => {
    const fetchImpl = fakeGithub({ '/users/saos1739/repos': () => Response.json({ message: 'rate limit' }, { status: 403 }) });
    expect(await getGithubTelemetry({ fetchImpl, snapshot: SNAPSHOT, now })).toEqual(SNAPSHOT);
  });

  it('si la lista de repos viene vacía o rara, devuelve el snapshot', async () => {
    const fetchImpl = fakeGithub({ '/users/saos1739/repos': () => Response.json({ unexpected: true }) });
    expect((await getGithubTelemetry({ fetchImpl, snapshot: SNAPSHOT, now })).source).toBe('snapshot');
  });

  it('si fallan los eventos o el commit, igual devuelve repos y lenguajes', async () => {
    const fetchImpl = fakeGithub({ '/users/saos1739/events/public': () => new Response('boom', { status: 500 }) });
    const result = await getGithubTelemetry({ fetchImpl, snapshot: SNAPSHOT, now });
    expect(result.source).toBe('live');
    expect(result.lastCommit).toBeNull();
  });

  it('si falla solo el mensaje del commit, muestra el push sin mensaje', async () => {
    const fetchImpl = fakeGithub({ '/repos/saos1739/rodando/commits/abc': () => new Response('x', { status: 404 }) });
    const result = await getGithubTelemetry({ fetchImpl, snapshot: SNAPSHOT, now });
    expect(result.lastCommit?.message).toBeNull();
    expect(result.lastCommit?.repo).toBe('saos1739/rodando');
  });

  it('esconde descripciones y mensajes que nombran marcas o pilotos (en vivo)', async () => {
    const fetchImpl = fakeGithub({
      '/users/saos1739/repos': () =>
        Response.json([repo('rodando', '2026-12-12T00:00:00Z'), repo('tc', '2026-12-10T00:00:00Z', { description: 'Final del Turismo Carretera: Canapino' })]),
      '/repos/saos1739/rodando/commits/abc': () => Response.json({ sha: 'abc', commit: { message: 'datos de la ACTC' } }),
    });
    const data = await getGithubTelemetry({ fetchImpl, snapshot: SNAPSHOT, token: '' });
    expect(data.repos.find((r) => r.name === 'tc')?.description).toBeNull();
    expect(data.repos.find((r) => r.name === 'rodando')?.description).toBe('desc rodando');
    expect(data.lastCommit?.message).toBeNull();
  });

  it('el snapshot también pasa por el filtro de marcas', async () => {
    const snapshot: GithubTelemetry = {
      ...SNAPSHOT,
      repos: [{ ...SNAPSHOT.repos[0], description: 'cronometraje oficial de la ACTC' }],
    };
    const data = await getGithubTelemetry({ fetchImpl: vi.fn(async () => { throw new Error('sin red'); }), snapshot, token: '' });
    expect(data.repos[0].description).toBeNull();
  });

  it('cada pedido a GitHub tiene un timeout (una API colgada no frena el build)', async () => {
    const fetchImpl = fakeGithub();
    await getGithubTelemetry({ fetchImpl, snapshot: SNAPSHOT, token: '' });
    for (const [, init] of fetchImpl.mock.calls) expect(init?.signal).toBeInstanceOf(AbortSignal);
  });
});

