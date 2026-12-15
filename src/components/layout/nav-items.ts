/** Anclas de la página (iguales en ambos idiomas) y su clave de texto en messages.nav. */
export const NAV_ITEMS = [
  { anchor: 'sobre-mi', key: 'about' },
  { anchor: 'stack', key: 'stack' },
  { anchor: 'proyectos', key: 'projects' },
  { anchor: 'github', key: 'github' },
  { anchor: 'certificados', key: 'certs' },
  { anchor: 'formacion', key: 'education' },
  { anchor: 'contacto', key: 'contact' },
] as const;

export type NavLink = { href: string; label: string };
