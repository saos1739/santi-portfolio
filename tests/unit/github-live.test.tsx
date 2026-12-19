import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { GithubTelemetry } from '@/lib/github';

const data: { current: GithubTelemetry } = { current: null as unknown as GithubTelemetry };

vi.mock('@/lib/github', () => ({
  GITHUB_USER: 'saos1739',
  getGithubTelemetry: async () => data.current,
}));
vi.mock('next-intl/server', () => ({
  getTranslations: async () => (key: string) => key,
}));

const LONG = 'src/components/sections/GithubLive.tsx-con-un-nombre-larguisimo-sin-espacios';

async function renderPanel(telemetry: GithubTelemetry) {
  data.current = telemetry;
  const { GithubLive } = await import('@/components/sections/GithubLive');
  return render(await GithubLive({ locale: 'es' }));
}

describe('GithubLive', () => {
  it('con datos mínimos (sin descripción, lenguaje ni commit) muestra los textos de "sin datos"', async () => {
    await renderPanel({
      fetchedAt: '2026-12-01T00:00:00Z',
      source: 'live',
      repos: [{ name: 'rodando', description: null, language: null, pushedAt: '2026-11-30T00:00:00Z', url: 'https://github.com/saos1739/rodando' }],
      lastCommit: null,
    });
    expect(screen.getByRole('link', { name: 'rodando' })).toBeInTheDocument();
    expect(screen.getByText(/noLanguage/)).toBeInTheDocument();
    expect(screen.getByText('noCommit')).toBeInTheDocument();
  });

  it('no muestra porcentajes de lenguajes', async () => {
    const { container } = await renderPanel({
      fetchedAt: '2026-12-01T00:00:00Z',
      source: 'live',
      repos: [{ name: 'rodando', description: null, language: 'TypeScript', pushedAt: '2026-11-30T00:00:00Z', url: 'https://github.com/saos1739/rodando' }],
      lastCommit: null,
    });
    expect(screen.queryByText('languages')).toBeNull();
    expect(container.textContent).not.toMatch(/\d+%/);
  });

  it('los textos que vienen de GitHub pueden cortarse en cualquier punto (sin scroll horizontal en mobile)', async () => {
    await renderPanel({
      fetchedAt: '2026-12-01T00:00:00Z',
      source: 'live',
      repos: [{ name: LONG, description: LONG, language: 'TypeScript', pushedAt: '2026-11-30T00:00:00Z', url: 'https://github.com/saos1739/x' }],
      lastCommit: { repo: `saos1739/${LONG}`, message: LONG, date: '2026-11-30T00:00:00Z', url: 'https://github.com/saos1739/x/commit/abc' },
    });
    const wraps = (el: HTMLElement) => /overflow-wrap:anywhere|break-all|break-words/.test(el.className);
    for (const el of screen.getAllByText(LONG)) expect(wraps(el), el.outerHTML.slice(0, 80)).toBe(true);
    expect(wraps(screen.getByText(new RegExp(`saos1739/${LONG}`)))).toBe(true);
  });
});
