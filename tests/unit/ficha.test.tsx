import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Ficha } from '@/components/sections/Ficha';
import { renderWithIntl } from './render';

describe('Ficha', () => {
  it('lo que un recruiter busca primero (rol, qué busca, disponibilidad) va arriba', () => {
    const { container } = renderWithIntl(<Ficha />);
    const terms = [...container.querySelectorAll('dt')].map((dt) => dt.textContent);
    expect(terms.slice(0, 4)).toEqual(['Piloto', 'Rol', 'Busca', 'Disponibilidad']);
    expect(terms).not.toContain('Número');
    expect(screen.getByRole('img')).toBeInTheDocument();
  });
});
