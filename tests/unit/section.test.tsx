import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import en from '../../messages/en.json';
import es from '../../messages/es.json';
import { Section } from '@/components/layout/Section';

describe('Section', () => {
  it('el título es el nombre llano de la sección, sin número, sin repetirlo ni cajas rojas', () => {
    const { container } = render(<Section id="stack" title="Stack" />);
    const heading = screen.getByRole('heading', { level: 2 });
    expect(heading).toHaveAccessibleName('Stack');
    expect(heading.textContent).toBe('Stack');
    expect(container.querySelector('.border-red')).toBeNull();
  });
});

describe('títulos de sección', () => {
  const titles = (m: typeof es) => [m.about.title, m.stack.title, m.projects.title, m.github.title, m.certs.title, m.education.title, m.contact.title];
  it('son directos en español', () => {
    expect(titles(es)).toEqual(['Sobre mí', 'Stack', 'Proyectos', 'GitHub', 'Certificados', 'Formación', 'Contacto']);
  });
  it('y en inglés', () => {
    expect(titles(en as typeof es)).toEqual(['About', 'Stack', 'Projects', 'GitHub', 'Certificates', 'Education & Experience', 'Contact']);
  });
});
