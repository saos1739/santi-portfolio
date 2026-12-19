import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { MobileMenu } from '@/components/layout/MobileMenu';

const links = [
  { href: '#a', label: 'Uno' },
  { href: '#b', label: 'Dos' },
];
const cv = { href: '/cv.pdf', label: 'CV' };

const setup = () =>
  render(
    <div>
      <MobileMenu label="Menú" links={links} cv={cv} />
      <button type="button">Afuera</button>
    </div>,
  );

const toggle = () => screen.getByRole('button', { name: 'Menú' });

describe('MobileMenu', () => {
  it('Escape cierra y devuelve el foco al botón', async () => {
    setup();
    await userEvent.click(toggle());
    expect(toggle()).toHaveAttribute('aria-expanded', 'true');
    await userEvent.keyboard('{Escape}');
    expect(toggle()).toHaveAttribute('aria-expanded', 'false');
    expect(toggle()).toHaveFocus();
  });

  it('se cierra cuando el foco sale del menú (Tab pasado el último link)', async () => {
    setup();
    await userEvent.click(toggle());
    screen.getByRole('link', { name: 'CV' }).focus();
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Afuera' })).toHaveFocus();
    expect(toggle()).toHaveAttribute('aria-expanded', 'false');
  });

  it('seguir dentro del menú con Tab no lo cierra', async () => {
    setup();
    await userEvent.click(toggle());
    await userEvent.tab();
    expect(screen.getByRole('link', { name: 'Uno' })).toHaveFocus();
    expect(toggle()).toHaveAttribute('aria-expanded', 'true');
  });

  it('un pointerdown afuera lo cierra; adentro no', async () => {
    setup();
    await userEvent.click(toggle());
    fireEvent.pointerDown(screen.getByRole('navigation', { hidden: true }));
    expect(toggle()).toHaveAttribute('aria-expanded', 'true');
    fireEvent.pointerDown(document.body);
    expect(toggle()).toHaveAttribute('aria-expanded', 'false');
  });
});
