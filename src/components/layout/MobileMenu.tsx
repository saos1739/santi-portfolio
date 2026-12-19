'use client';

import { useEffect, useRef, useState } from 'react';
import type { NavLink } from './nav-items';

type Props = {
  label: string;
  links: NavLink[];
  cv: NavLink;
};

const MENU_ID = 'menu-movil';

export function MobileMenu({ label, links, cv }: Props) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [open]);

  const close = () => setOpen(false);

  // el foco salió de todo el menú (botón + panel): se cierra sin mover el foco
  const onBlur = (event: React.FocusEvent<HTMLDivElement>) => {
    const next = event.relatedTarget as Node | null;
    if (next && !event.currentTarget.contains(next)) setOpen(false);
  };

  return (
    <div ref={containerRef} onBlur={onBlur} className="lg:hidden">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={MENU_ID}
        onClick={() => setOpen((value) => !value)}
        className="flex h-11 min-w-11 items-center justify-center gap-2 px-2 font-medium"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2">
          {open ? <path d="M5 5l14 14M19 5L5 19" /> : <path d="M3 7h18M3 12h18M3 17h12" />}
        </svg>
        {/* en pantallas muy angostas queda solo el ícono; el nombre sigue para lectores de pantalla */}
        <span className="max-[400px]:sr-only">{label}</span>
      </button>
      <div id={MENU_ID} hidden={!open} className="absolute inset-x-0 top-full border-b border-asphalt bg-carbon">
        <nav aria-label={label} className="wrap py-4">
          <ul className="divide-y divide-asphalt">
            {links.map((link) => (
              <li key={link.href}>
                <a href={link.href} onClick={close} className="block py-3 text-lg">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <a
            href={cv.href}
            download
            onClick={close}
            className="mt-4 inline-flex h-11 items-center bg-red px-5 font-medium text-white"
          >
            {cv.label}
          </a>
        </nav>
      </div>
    </div>
  );
}
