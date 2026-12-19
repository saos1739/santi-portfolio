import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ProjectCard } from '@/components/sections/ProjectCard';
import { PROJECTS } from '@/content/proyectos';
import { renderWithIntl } from './render';

const byId = (id: string) => PROJECTS.find((p) => p.id === id)!;

describe('ProjectCard', () => {
  it('muestra la posición, los rótulos y el ancla de la card', () => {
    const { container } = renderWithIntl(<ProjectCard project={byId('rodando')} />);
    const card = container.querySelector('article')!;
    expect(card.id).toBe('p2');
    expect(within(card).getByText('P2')).toBeInTheDocument();
    for (const label of ['El problema', 'Qué hice', 'Resultado', 'Stack']) {
      expect(within(card).getByText(label)).toBeInTheDocument();
    }
    expect(within(card).getByRole('heading', { name: /Rodando X MZA/ })).toBeInTheDocument();
  });

  it('enlaza al repositorio con rel seguro', () => {
    renderWithIntl(<ProjectCard project={byId('rodando')} />);
    const repo = screen.getByRole('link', { name: /Repositorio/ });
    expect(repo).toHaveAttribute('href', 'https://github.com/BLP-Technologies/rodando-x-mza');
    expect(repo).toHaveAttribute('rel', expect.stringContaining('noopener'));
    expect(repo).toHaveAttribute('rel', expect.stringContaining('noreferrer'));
  });

  it('los links dicen a qué proyecto pertenecen, empezando por el texto visible', () => {
    renderWithIntl(<ProjectCard project={byId('tc-la-plata')} />);
    expect(screen.getByRole('link', { name: /^Repositorio: \S/ })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /^Abrir en Colab: \S/ })).toBeInTheDocument();
  });

  it('sin repositorio público lo dice en vez de mostrar un link roto', () => {
    renderWithIntl(<ProjectCard project={byId('innova')} />);
    expect(screen.queryByRole('link', { name: /Repositorio/ })).toBeNull();
    expect(screen.getByText('Sin repositorio público')).toBeInTheDocument();
    expect(screen.getByText('Experiencia laboral')).toBeInTheDocument();
  });

  it('el análisis del TC ofrece abrir el notebook en Colab', () => {
    renderWithIntl(<ProjectCard project={byId('tc-la-plata')} />);
    expect(screen.getByRole('link', { name: /Abrir en Colab/ })).toHaveAttribute('href', expect.stringContaining('colab.research.google.com'));
  });

  it('muestra el período formateado y el equipo', () => {
    renderWithIntl(<ProjectCard project={byId('rodando')} />, 'en');
    expect(screen.getByText(/Oct 2026 – Nov 2026/)).toBeInTheDocument();
    expect(screen.getByText(/BLP Technologies/)).toBeInTheDocument();
  });

  it('lista el stack con nombres legibles', () => {
    renderWithIntl(<ProjectCard project={byId('cimientos')} />, 'en');
    expect(screen.getByText('REST APIs')).toBeInTheDocument();
    expect(screen.getByText('MongoDB + Mongoose')).toBeInTheDocument();
  });
});
