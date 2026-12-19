import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { CertGrid } from '@/components/sections/CertGrid';
import { certTitle } from '@/components/sections/CertModal';
import { filterCertificates } from '@/lib/cert-filter';
import { CERTIFICATES } from '@/content/certificados';
import type { Certificate } from '@/content/types';
import { renderWithIntl } from './render';

const titles = () =>
  within(screen.getByRole('list', { name: /certificados|certificates/i }))
    .getAllByRole('heading', { level: 3 })
    .map((h) => h.textContent);

const expand = () => userEvent.click(screen.getByRole('button', { name: /Ver todos/ }));

const cardOf = (title: string) => screen.getByRole('heading', { level: 3, name: title }).closest('li')!;

describe('CertGrid', () => {
  it('Machine Learning se verifica en Open Badge Factory, con un texto que no dice Credly', () => {
    renderWithIntl(<CertGrid certificates={CERTIFICATES} />);
    const link = within(cardOf('Machine Learning')).getByRole('link', { name: /Verificar credencial/ });
    expect(link).toHaveAttribute('href', 'https://openbadgefactory.com/obv3/credentials/2adee6a1c3ac065f5e131687eab7551a266c7b4b');
    expect(within(cardOf('Google Cloud Computing Foundations')).getByRole('link', { name: /Verificar en Credly/ })).toBeInTheDocument();
  });

  it('los links de verificación llevan el título del certificado después del texto visible', () => {
    renderWithIntl(<CertGrid certificates={CERTIFICATES} />);
    expect(within(cardOf('Machine Learning')).getByRole('link', { name: 'Verificar credencial: Machine Learning' })).toBeInTheDocument();
    expect(
      within(cardOf('Google Cloud Computing Foundations')).getByRole('link', { name: 'Verificar en Credly: Google Cloud Computing Foundations' }),
    ).toBeInTheDocument();
  });

  it('empieza con "Todas" presionado y muestra solo los 6 más recientes', () => {
    renderWithIntl(<CertGrid certificates={CERTIFICATES} />);
    expect(screen.getByRole('button', { name: 'Todas' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Datos' })).toHaveAttribute('aria-pressed', 'false');
    expect(titles()).toHaveLength(6);
    expect(titles()).toEqual(filterCertificates(CERTIFICATES, 'all').slice(0, 6).map((c) => certTitle(c, 'es')));
  });

  it('el botón "Ver todos (N)" muestra el total, expande y "Ver menos" vuelve a 6', async () => {
    renderWithIntl(<CertGrid certificates={CERTIFICATES} />);
    const button = screen.getByRole('button', { name: `Ver todos (${CERTIFICATES.length})` });
    const list = screen.getByRole('list', { name: /certificados/i });
    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(button).toHaveAttribute('aria-controls', list.id);
    expect(list.id).not.toBe('');
    await userEvent.click(button);
    expect(titles()).toHaveLength(CERTIFICATES.length);
    const less = screen.getByRole('button', { name: 'Ver menos' });
    expect(less).toHaveAttribute('aria-expanded', 'true');
    expect(less).toHaveFocus();
    await userEvent.click(less);
    expect(titles()).toHaveLength(6);
    expect(screen.getByRole('button', { name: /Ver todos/ })).toHaveFocus();
  });

  it('con un área elegida muestra todos sus certificados y sin botón de colapso', async () => {
    renderWithIntl(<CertGrid certificates={CERTIFICATES} />);
    await userEvent.click(screen.getByRole('button', { name: 'Cloud' }));
    expect(titles()).toHaveLength(CERTIFICATES.filter((c) => c.area === 'cloud').length);
    expect(screen.queryByRole('button', { name: /Ver todos|Ver menos/ })).toBeNull();
  });

  it('al elegir "Datos" solo quedan los de datos, del más nuevo al más viejo', async () => {
    renderWithIntl(<CertGrid certificates={CERTIFICATES} />);
    await userEvent.click(screen.getByRole('button', { name: 'Datos' }));
    expect(titles()).toEqual(['Machine Learning', 'Data Analytics con Python', 'Business Intelligence']);
    expect(screen.getByRole('button', { name: 'Datos' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Todas' })).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('status')).toHaveTextContent('3 certificados');
  });

  it('la lista no muestra miniaturas: la acción de cada fila es texto (ver o verificar)', async () => {
    renderWithIntl(<CertGrid certificates={CERTIFICATES} />);
    await expand();
    const list = screen.getByRole('list', { name: /certificados|certificates/i });
    expect(within(list).queryAllByRole('img')).toHaveLength(0);
    expect(within(cardOf('Business Intelligence')).getByRole('button', { name: /Ver certificado: Business Intelligence/ })).toHaveTextContent('Ver certificado');
    const credly = within(cardOf('Google Cloud Computing Foundations')).getByRole('link', { name: /Verificar en Credly/ });
    expect(credly.closest('[data-cert-action]')).not.toBeNull();
  });

  it('una card sin imagen ni archivo no tiene botón "Ver"', async () => {
    renderWithIntl(<CertGrid certificates={CERTIFICATES} />);
    await expand();
    expect(within(cardOf('#SeProgramar')).queryByRole('button')).toBeNull();
    expect(within(cardOf('Business Intelligence')).getByRole('button', { name: 'Ver certificado: Business Intelligence' })).toBeInTheDocument();
  });

  it('muestra emisor, período y horas', async () => {
    renderWithIntl(<CertGrid certificates={CERTIFICATES} />);
    await expand();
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

  it('en inglés usa titleEn si existe y si no el título original', async () => {
    renderWithIntl(<CertGrid certificates={CERTIFICATES} />, 'en');
    await userEvent.click(screen.getByRole('button', { name: /See all/ }));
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
