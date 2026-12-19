import snapshotData from '@/content/github-snapshot.json';
import { brandSafeOrNull, isBrandSafe } from './brand-guard';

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
  lastCommit: { repo: string; message: string | null; date: string; url: string } | null;
}

/** Repos que no se muestran en el panel (ni en repos, ni en lenguajes, ni como último commit). */
export const HIDDEN_REPOS: string[] = ['radar'];

/** Repos que no se publican: los de HIDDEN_REPOS y los que tienen en el nombre algo que rompe la regla de marca. */
const isHidden = (name: string) => {
  const repo = name.split('/').pop() ?? name;
  return HIDDEN_REPOS.includes(repo.toLowerCase()) || !isBrandSafe(repo.replace(/[-_]/g, ' '));
};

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

/** Datos de GitHub para la sección GitHub. Nunca lanza: ante cualquier falla devuelve el snapshot. */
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

    const events = await get(`/users/${GITHUB_USER}/events/public?per_page=30`).catch(() => []);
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
      lastCommit,
    });
  } catch {
    return brandSafe(hideFromSnapshot(snapshot));
  }
}
