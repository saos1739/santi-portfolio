/** Anclas de la página (iguales en ambos idiomas) y su clave de texto en messages.nav. GitHub y Certificados se alcanzan con el scroll. */
export const NAV_ITEMS = [
  { anchor: 'sobre-mi', key: 'about' },
  { anchor: 'proyectos', key: 'projects' },
  { anchor: 'stack', key: 'stack' },
  { anchor: 'formacion', key: 'education' },
  { anchor: 'contacto', key: 'contact' },
] as const;

export type NavLink = { href: string; label: string };
