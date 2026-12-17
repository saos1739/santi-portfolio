import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { CertGrid } from '@/components/sections/CertGrid';
import { CERTIFICATES } from '@/content/certificados';
import type { Certificate } from '@/content/types';
import { renderWithIntl } from './render';

const titles = () =>
  within(screen.getByRole('list', { name: /certificados|certificates/i }))
    .getAllByRole('heading', { level: 3 })
    .map((h) => h.textContent);

const cardOf = (title: string) => screen.getByRole('heading', { level: 3, name: title }).closest('li')!;

describe('CertGrid', () => {
  it('empieza con "Todas" presionado y muestra todos', () => {
    renderWithIntl(<CertGrid certificates={CERTIFICATES} />);
    expect(screen.getByRole('button', { name: 'Todas' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Datos' })).toHaveAttribute('aria-pressed', 'false');
    expect(titles()).toHaveLength(CERTIFICATES.length);
  });

  it('al elegir "Datos" solo quedan los de datos, del más nuevo al más viejo', async () => {
    renderWithIntl(<CertGrid certificates={CERTIFICATES} />);
    await userEvent.click(screen.getByRole('button', { name: 'Datos' }));
    expect(titles()).toEqual(['Machine Learning', 'Data Analytics con Python', 'Business Intelligence']);
    expect(screen.getByRole('button', { name: 'Datos' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Todas' })).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('status')).toHaveTextContent('3 certificados');
  });

  it('la lista no muestra miniaturas: la acción de cada fila es texto (ver o verificar)', () => {
    renderWithIntl(<CertGrid certificates={CERTIFICATES} />);
    const list = screen.getByRole('list', { name: /certificados|certificates/i });
    expect(within(list).queryAllByRole('img')).toHaveLength(0);
    expect(within(cardOf('Business Intelligence')).getByRole('button', { name: /Ver certificado: Business Intelligence/ })).toHaveTextContent('Ver certificado');
    const credly = within(cardOf('Google Cloud Computing Foundations')).getByRole('link', { name: /Verificar en Credly/ });
    expect(credly.closest('[data-cert-action]')).not.toBeNull();
  });

  it('una card sin imagen ni archivo no tiene botón "Ver"', () => {
    renderWithIntl(<CertGrid certificates={CERTIFICATES} />);
    expect(within(cardOf('#SeProgramar')).queryByRole('button')).toBeNull();
    expect(within(cardOf('Business Intelligence')).getByRole('button', { name: 'Ver certificado: Business Intelligence' })).toBeInTheDocument();
  });

  it('muestra emisor, período y horas', () => {
    renderWithIntl(<CertGrid certificates={CERTIFICATES} />);
    const card = within(cardOf('Business Intelligence'));
    expect(card.getByText('Talento Tech')).toBeInTheDocument();
    expect(card.getByText('jul. 2025')).toBeInTheDocument();
    expect(card.getByText('80 h')).toBeInTheDocument();
  });

  it('las insignias de Google Cloud se ven en la card, cada una con su link de Credly', () => {
    renderWithIntl(<CertGrid certificates={CERTIFICATES} />);
    const links = within(cardOf('Google Cloud: 6 insignias de habilidad')).getAllByRole('link');
    expect(links).toHaveLength(6);
    for (const link of links) {
      expect(link).toHaveAttribute('href', expect.stringMatching(/^https:\/\/www\.credly\.com\/badges\//));
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    }
  });

  it('un certificado con link de verificación lo muestra', () => {
    renderWithIntl(<CertGrid certificates={CERTIFICATES} />);
    expect(within(cardOf('Google Cloud Engineering Certificate')).getByRole('link', { name: /Verificar en Credly/ })).toHaveAttribute(
      'href',
      expect.stringContaining('credly.com/badges/52c471b1'),
    );
  });

  it('en inglés usa titleEn si existe y si no el título original', () => {
    renderWithIntl(<CertGrid certificates={CERTIFICATES} />, 'en');
    expect(screen.getByRole('heading', { level: 3, name: 'Data Analytics with Python' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: 'Business Intelligence' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('solo ofrece áreas que tienen certificados', () => {
    const onlyData: Certificate[] = CERTIFICATES.filter((c) => c.area === 'data');
    renderWithIntl(<CertGrid certificates={onlyData} />);
    expect(screen.queryByRole('button', { name: 'CRM' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Datos' })).toBeInTheDocument();
  });
});
