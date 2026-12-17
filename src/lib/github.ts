import snapshotData from '@/content/github-snapshot.json';
import { brandSafeOrNull } from './brand-guard';

export const GITHUB_USER = 'saos1739';
const API = 'https://api.github.com';
const REVALIDATE_SECONDS = 3600;

export interface RepoSummary {
  name: string;
  description: string | null;
  language: string | null;
  pushedAt: string;
  url: string;
}

export interface LastPush {
  repo: string;
  sha: string;
  date: string;
  message?: string;
}

export interface GithubTelemetry {
  fetchedAt: string;
  source: 'live' | 'snapshot';
  repos: RepoSummary[];
  languages: { name: string; percent: number }[];
  lastCommit: { repo: string; message: string | null; date: string; url: string } | null;
}

/** Repos que no se muestran en el panel (ni en repos, ni en lenguajes, ni como último commit). */
export const HIDDEN_REPOS: string[] = ['radar'];

const isHidden = (name: string) => HIDDEN_REPOS.includes((name.split('/').pop() ?? name).toLowerCase());

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;
const str = (value: unknown) => (typeof value === 'string' ? value : null);

/** Todos los repos propios válidos (sin forks), del último push al más viejo. */
function parseRepos(raw: unknown): RepoSummary[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(isRecord)
    .filter((r) => r.fork !== true && str(r.name) && str(r.pushed_at) && str(r.html_url) && !isHidden(r.name as string))
    .map((r) => ({
      name: r.name as string,
      description: str(r.description),
      language: str(r.language),
      pushedAt: r.pushed_at as string,
      url: r.html_url as string,
    }))
    .sort((a, b) => b.pushedAt.localeCompare(a.pushedAt));
}

/** Los 6 repos propios con push más reciente. */
export function normalizeRepos(raw: unknown): RepoSummary[] {
  return parseRepos(raw).slice(0, 6);
}

/** Porcentaje de bytes por lenguaje: top 5 + 'other', enteros que suman 100 (resto mayor). */
export function aggregateLanguages(perRepo: Record<string, Record<string, number>>): { name: string; percent: number }[] {
  const totals = new Map<string, number>();
  for (const languages of Object.values(perRepo)) {
    if (!isRecord(languages)) continue;
    for (const [name, bytes] of Object.entries(languages)) {
      if (typeof bytes === 'number' && bytes > 0) totals.set(name, (totals.get(name) ?? 0) + bytes);
    }
  }
  const sorted = [...totals.entries()].sort((a, b) => b[1] - a[1]);
  const total = sorted.reduce((sum, [, bytes]) => sum + bytes, 0);
  if (total === 0) return [];

  const top = sorted.slice(0, 5);
  const rest = sorted.slice(5).reduce((sum, [, bytes]) => sum + bytes, 0);
  const groups = rest > 0 ? [...top, ['other', rest] as [string, number]] : top;

  const exact = groups.map(([name, bytes]) => ({ name, value: (bytes / total) * 100 }));
  const floored = exact.map((g) => ({ name: g.name, percent: Math.floor(g.value), remainder: g.value % 1 }));
  let missing = 100 - floored.reduce((sum, g) => sum + g.percent, 0);
  for (const g of [...floored].sort((a, b) => b.remainder - a.remainder)) {
    if (missing <= 0) break;
    g.percent += 1;
    missing -= 1;
  }
  return floored.map(({ name, percent }) => ({ name, percent }));
}

const firstLine = (message: unknown) => (typeof message === 'string' ? message.split('\n')[0].trim().slice(0, 140) : null);

/** El push público más reciente. La API actual no trae los commits en el evento, solo el SHA. */
export function extractLastPush(events: unknown): LastPush | null {
  if (!Array.isArray(events)) return null;
  const pushes = events
    .filter(isRecord)
    .filter((e) => e.type === 'PushEvent' && isRecord(e.repo) && str(e.repo.name) && !isHidden(e.repo.name as string) && isRecord(e.payload) && str(e.created_at))
    .sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));

  for (const event of pushes) {
    const payload = event.payload as Record<string, unknown>;
    const commits = Array.isArray(payload.commits) ? payload.commits.filter(isRecord) : [];
    const last = commits.at(-1);
    const sha = str(payload.head) ?? str(last?.sha);
    if (!sha) continue;
    const push: LastPush = { repo: (event.repo as Record<string, string>).name, sha, date: event.created_at as string };
    const message = firstLine(last?.message);
    if (message) push.message = message;
    return push;
  }
  return null;
}

type Options = {
  fetchImpl?: typeof fetch;
  token?: string;
  snapshot?: GithubTelemetry;
  now?: () => Date;
};

/** Datos de GitHub para la sección "Telemetría en vivo". Nunca lanza: ante cualquier falla devuelve el snapshot. */
/** Pasa los textos que vienen de GitHub por la regla de marca del sitio. */
function brandSafe(data: GithubTelemetry): GithubTelemetry {
  return {
    ...data,
    repos: data.repos.map((r) => ({ ...r, description: brandSafeOrNull(r.description) })),
    lastCommit: data.lastCommit && { ...data.lastCommit, message: brandSafeOrNull(data.lastCommit.message) },
  };
}

/** Saca de un snapshot los repos ocultos. Si su último commit es de un repo oculto, queda en null. */
export function hideFromSnapshot(data: GithubTelemetry): GithubTelemetry {
  return {
    ...data,
    repos: data.repos.filter((r) => !isHidden(r.name)),
    lastCommit: data.lastCommit && !isHidden(data.lastCommit.repo) ? data.lastCommit : null,
  };
}

const TIMEOUT_MS = 5000;

export async function getGithubTelemetry({
  fetchImpl = fetch,
  token = process.env.GITHUB_TOKEN,
  snapshot = { ...(snapshotData as GithubTelemetry), source: 'snapshot' },
  now = () => new Date(),
}: Options = {}): Promise<GithubTelemetry> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'portfolio-site',
    'X-GitHub-Api-Version': '2022-11-28',
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const get = async (path: string): Promise<unknown> => {
    const response = await fetchImpl(`${API}${path}`, {
      headers,
      signal: AbortSignal.timeout(TIMEOUT_MS),
      next: { revalidate: REVALIDATE_SECONDS },
    } as RequestInit);
    if (!response.ok) throw new Error(`GitHub ${response.status} en ${path}`);
    return response.json();
  };

  try {
    const all = parseRepos(await get(`/users/${GITHUB_USER}/repos?per_page=100&sort=pushed&type=owner`));
    if (all.length === 0) throw new Error('GitHub devolvió una lista de repos vacía o inesperada');

    const recent = all.slice(0, 10);
    const [languageLists, events] = await Promise.all([
      Promise.all(recent.map((r) => get(`/repos/${GITHUB_USER}/${r.name}/languages`).catch(() => ({})))),
      get(`/users/${GITHUB_USER}/events/public?per_page=30`).catch(() => []),
    ]);

    const perRepo = Object.fromEntries(recent.map((r, i) => [r.name, languageLists[i] as Record<string, number>]));
    const push = extractLastPush(events);
    let lastCommit: GithubTelemetry['lastCommit'] = null;
    if (push) {
      const message =
        push.message ??
        (await get(`/repos/${push.repo}/commits/${push.sha}`)
          .then((c) => firstLine(isRecord(c) && isRecord(c.commit) ? c.commit.message : null))
          .catch(() => null));
      lastCommit = { repo: push.repo, message, date: push.date, url: `https://github.com/${push.repo}/commit/${push.sha}` };
    }

    return brandSafe({
      fetchedAt: now().toISOString(),
      source: 'live',
      repos: all.slice(0, 6),
      languages: aggregateLanguages(perRepo),
      lastCommit,
    });
  } catch {
    return brandSafe(hideFromSnapshot(snapshot));
  }
}
