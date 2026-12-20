import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CopyEmail } from '@/components/sections/CopyEmail';

const props = { email: 'a@b.co', label: 'Copiar', copied: 'Copiado', failed: 'Falló' };

async function click() {
  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name: 'Copiar' }));
  });
}

describe('CopyEmail', () => {
  let writeText: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    vi.useFakeTimers();
    writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('copia el email y muestra el aviso', async () => {
    render(<CopyEmail {...props} />);
    await click();
    expect(writeText).toHaveBeenCalledWith('a@b.co');
    expect(screen.getByRole('status')).toHaveTextContent('Copiado');
  });

  it('cada copia reinicia el temporizador de 3 s', async () => {
    render(<CopyEmail {...props} />);
    await click();
    act(() => vi.advanceTimersByTime(2000));
    await click();
    act(() => vi.advanceTimersByTime(2000));
    expect(screen.getByRole('status')).toHaveTextContent('Copiado');
    act(() => vi.advanceTimersByTime(1100));
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('muestra el mensaje de error si falla el portapapeles', async () => {
    writeText.mockRejectedValue(new Error('denied'));
    render(<CopyEmail {...props} />);
    await click();
    expect(screen.getByRole('status')).toHaveTextContent('Falló');
  });
});
